<script lang="ts">
	import { line, scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { beta } from '#lib/stats/distributions.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Area from '#lib/viz/Area.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const BATCH = 50; // visitors per posterior update
	const WINDOW = 10; // batches in the moving window of the traffic-share chart
	const DRAWS = 2000; // Monte Carlo draws for P(best)
	const COLORS = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)'];
	const NAMES = ['A', 'B', 'C', 'D'];

	const text = {
		en: {
			variants: 'Number of variants',
			rate: 'True conversion rate {v}',
			visitors: 'Total visitors',
			run: 'Run',
			pause: 'Pause',
			step: 'Step',
			progress: '{n} of {max} visitors',
			batchNote:
				'Thompson sampling updates its beliefs after every {b} visitors. Within a batch, each visitor gets their own draw from the current posteriors.',
			sumTitle: 'Lost conversions so far',
			abLabel: 'A/B test (equal split)',
			tsLabel: 'Thompson sampling',
			lost: 'Expected lost conversions',
			conv: 'Conversions',
			saved: 'Saved by the bandit',
			lostNote: 'Regret: for every visitor, best rate − rate of the variant shown.',
			variant: 'Variant',
			visitorsCol: 'Visitors',
			convCol: 'Conversions',
			rateCol: 'Rate',
			ciCol: '95 % interval',
			bestCol: 'P(best)',
			trueRate: 'true {v}',
			shareAxis: 'Share of traffic (%)',
			visitorsAxis: 'Visitors so far',
			regretAxis: 'Cumulative regret (lost conversions)',
			rateAxis: 'Conversion rate',
			densityAxis: 'Density',
			equalSplit: 'A/B: equal split',
			solid: 'Thompson sampling (solid)',
			dashed: 'A/B test (dashed)',
			chartShare:
				'Stacked area chart of the share of traffic each variant receives under Thompson sampling, against visitors so far',
			chartRegret:
				'Cumulative regret of the A/B test and of Thompson sampling against visitors so far',
			chartPost:
				'Posterior densities of the conversion rate of each variant, solid for Thompson sampling and dashed for the A/B test',
			shareTitle: 'Where the visitors go (Thompson sampling)',
			shareHint:
				'Share of the last {n} visitors. An A/B test would keep every band at the same height.',
			regretTitle: 'What the wait costs',
			postTitle: 'What each strategy has learned',
			tableTitle: 'Per variant'
		},
		de: {
			variants: 'Anzahl der Varianten',
			rate: 'Wahre Conversion-Rate {v}',
			visitors: 'Besucher insgesamt',
			run: 'Start',
			pause: 'Pause',
			step: 'Schritt',
			progress: '{n} von {max} Besuchern',
			batchNote:
				'Thompson Sampling aktualisiert sein Wissen nach jeweils {b} Besuchern. Innerhalb eines Pakets bekommt jeder Besucher seine eigene Ziehung aus den aktuellen Posteriors.',
			sumTitle: 'Bisher verlorene Conversions',
			abLabel: 'A/B-Test (gleiche Aufteilung)',
			tsLabel: 'Thompson Sampling',
			lost: 'Erwartete verlorene Conversions',
			conv: 'Conversions',
			saved: 'Vom Banditen gespart',
			lostNote: 'Regret: für jeden Besucher beste Rate − Rate der gezeigten Variante.',
			variant: 'Variante',
			visitorsCol: 'Besucher',
			convCol: 'Conversions',
			rateCol: 'Rate',
			ciCol: '95-%-Intervall',
			bestCol: 'P(beste)',
			trueRate: 'wahr {v}',
			shareAxis: 'Anteil am Verkehr (%)',
			visitorsAxis: 'Bisherige Besucher',
			regretAxis: 'Kumulierter Regret (verlorene Conversions)',
			rateAxis: 'Conversion-Rate',
			densityAxis: 'Dichte',
			equalSplit: 'A/B: gleiche Aufteilung',
			solid: 'Thompson Sampling (durchgezogen)',
			dashed: 'A/B-Test (gestrichelt)',
			chartShare:
				'Gestapeltes Flächendiagramm: Anteil des Verkehrs, den jede Variante bei Thompson Sampling erhält, gegen die bisherigen Besucher',
			chartRegret:
				'Kumulierter Regret von A/B-Test und Thompson Sampling gegen die bisherigen Besucher',
			chartPost:
				'Posterior-Dichten der Conversion-Rate jeder Variante, durchgezogen für Thompson Sampling und gestrichelt für den A/B-Test',
			shareTitle: 'Wohin die Besucher gehen (Thompson Sampling)',
			shareHint:
				'Anteil an den letzten {n} Besuchern. Ein A/B-Test würde alle Bänder gleich hoch halten.',
			regretTitle: 'Was das Warten kostet',
			postTitle: 'Was jede Strategie gelernt hat',
			tableTitle: 'Je Variante'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const int = (v: number) => v.toLocaleString(lang);

	let k = $state(2);
	let rates = $state([0.04, 0.046, 0.038, 0.042]);
	let visitors = $state(10000);
	let seed = $state(31);
	let shown = $state(0); // visitors seen so far (a multiple of BATCH)
	let running = $state(false);

	const p = $derived(rates.slice(0, k));
	const nb = $derived(Math.floor(visitors / BATCH));
	const cur = $derived(Math.min(Math.floor(shown / BATCH), nb)); // batches played

	interface Run {
		/** n[b][v], c[b][v]: cumulative visitors / conversions of variant v after b batches. */
		n: number[][];
		c: number[][];
		/** Cumulative expected lost conversions after b batches. */
		regret: number[];
		/** Visitors per variant within each batch. */
		batch: number[][];
	}

	// Both strategies see the whole run in advance; the player only reveals it step by step.
	// (The same visitors are replayed when a slider moves, as in the other modules.)
	const sim = $derived.by(() => {
		const pp = p;
		const K = pp.length;
		const top = Math.max(...pp);
		const runStrategy = (rngSeed: number, thompson: boolean): Run => {
			const rng = createRng(rngSeed);
			const succ = new Array<number>(K).fill(0);
			const fail = new Array<number>(K).fill(0);
			const out: Run = {
				n: [new Array<number>(K).fill(0)],
				c: [new Array<number>(K).fill(0)],
				regret: [0],
				batch: []
			};
			let regret = 0;
			for (let b = 0; b < nb; b++) {
				const counts = new Array<number>(K).fill(0);
				for (let i = 0; i < BATCH; i++) {
					let who = (b * BATCH + i) % K;
					if (thompson) {
						let hi = -1;
						for (let v = 0; v < K; v++) {
							const d = rng.beta(1 + succ[v], 1 + fail[v]);
							if (d > hi) {
								hi = d;
								who = v;
							}
						}
					}
					counts[who]++;
				}
				for (let v = 0; v < K; v++) {
					const conv = rng.binomial(counts[v], pp[v]);
					succ[v] += conv;
					fail[v] += counts[v] - conv;
					regret += counts[v] * (top - pp[v]);
				}
				out.n.push(succ.map((s, v) => s + fail[v]));
				out.c.push([...succ]);
				out.regret.push(regret);
				out.batch.push(counts);
			}
			return out;
		};
		return { ab: runStrategy(seed + 1000003, false), ts: runStrategy(seed, true) };
	});

	// Posterior summary and Monte Carlo P(best) of one strategy at the current batch.
	function summarize(run: Run, salt: number) {
		const rng = createRng(seed * 7919 + cur * 2 + salt);
		const wins = new Array<number>(k).fill(0);
		const dists = p.map((_, v) => beta(1 + run.c[cur][v], 1 + run.n[cur][v] - run.c[cur][v]));
		for (let i = 0; i < DRAWS; i++) {
			let hi = -1;
			let who = 0;
			for (let v = 0; v < k; v++) {
				const d = rng.beta(1 + run.c[cur][v], 1 + run.n[cur][v] - run.c[cur][v]);
				if (d > hi) {
					hi = d;
					who = v;
				}
			}
			wins[who]++;
		}
		return p.map((_, v) => ({
			n: run.n[cur][v],
			c: run.c[cur][v],
			dist: dists[v],
			lo: dists[v].quantile(0.025),
			hi: dists[v].quantile(0.975),
			best: wins[v] / DRAWS
		}));
	}
	const abRows = $derived(summarize(sim.ab, 0));
	const tsRows = $derived(summarize(sim.ts, 1));

	const regretAB = $derived(sim.ab.regret[cur]);
	const regretTS = $derived(sim.ts.regret[cur]);
	const convAB = $derived(sim.ab.c[cur].reduce((s, v) => s + v, 0));
	const convTS = $derived(sim.ts.c[cur].reduce((s, v) => s + v, 0));

	// Chart 1: traffic share in a moving window of WINDOW batches.
	const shareData = $derived.by(() => {
		const rows: { x: number; shares: number[] }[] = [{ x: 0, shares: p.map(() => 1 / k) }];
		for (let b = 1; b <= cur; b++) {
			const sums = new Array<number>(k).fill(0);
			for (let j = Math.max(0, b - WINDOW); j < b; j++)
				for (let v = 0; v < k; v++) sums[v] += sim.ts.batch[j][v];
			const tot = sums.reduce((s, x) => s + x, 0);
			rows.push({ x: b * BATCH, shares: sums.map((s) => s / tot) });
		}
		return rows;
	});
	const bands = $derived(
		p.map((_, v) =>
			shareData.map((r) => {
				const y0 = r.shares.slice(0, v).reduce((s, x) => s + x, 0);
				return { x: r.x, y0, y1: y0 + r.shares[v] };
			})
		)
	);

	// Chart 2: regret curves; the y range is fixed by the A/B total so the axis does not jump.
	const regretMax = $derived(Math.max(1, sim.ab.regret[nb]) * 1.05);
	const regretPoints = (r: number[]) =>
		Array.from({ length: cur + 1 }, (_, b) => ({ x: b * BATCH, y: r[b] }));

	// Chart 3: posterior densities.
	const rateDomain = $derived.by(() => {
		const all = [...abRows, ...tsRows].map((r) => r.dist);
		const lo = Math.min(...all.map((d) => d.mean - 4.5 * d.sd));
		const hi = Math.max(...all.map((d) => d.mean + 4.5 * d.sd));
		return [Math.max(0, lo), Math.min(1, hi)] as [number, number];
	});
	const densityMax = $derived.by(() => {
		const [lo, hi] = rateDomain;
		let m = 0;
		for (const r of [...abRows, ...tsRows])
			for (let i = 0; i <= 150; i++) m = Math.max(m, r.dist.pdf(lo + ((hi - lo) * i) / 150));
		return m * 1.08;
	});

	const abPath = (
		fn: (v: number) => number,
		x: (v: number) => number,
		y: (v: number) => number
	) => {
		const [lo, hi] = rateDomain;
		const xs = Array.from({ length: 201 }, (_, i) => lo + ((hi - lo) * i) / 200);
		return (
			line<number>()
				.x((v) => x(v))
				.y((v) => y(fn(v)))(xs) ?? ''
		);
	};

	// Playback.
	const stepBatches = $derived(Math.max(1, Math.round(nb / 20)));
	const perFrame = $derived(Math.max(1, Math.round(nb / 400)));
	function advance(batches: number) {
		shown = Math.min(nb, cur + batches) * BATCH;
		if (cur >= nb) running = false;
	}
	$effect(() => {
		if (!running) return;
		let raf = requestAnimationFrame(function tick() {
			advance(perFrame);
			if (running) raf = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(raf);
	});
	function toggle() {
		if (cur >= nb) shown = 0;
		running = !running;
	}
	function reset() {
		running = false;
		shown = 0;
	}
	function newSeed() {
		reset();
		seed = randomSeed();
	}

	const variantIdx = $derived(Array.from({ length: k }, (_, i) => i));
	const xTicks = $derived(scaleLinear().domain([0, visitors]).ticks(5));
	const yShareTicks = [0, 0.25, 0.5, 0.75, 1];
	const lostFmt = (v: number) => fmt(lang, v, 1);
</script>

<div class="panel sim">
	<div class="controls">
		<div class="seg">
			<span class="label">{L.variants}</span>
			<SegmentedControl
				label={L.variants}
				options={[2, 3, 4].map((v) => ({ value: v, label: String(v) }))}
				bind:value={k}
			/>
		</div>
		<Slider
			label={L.visitors}
			bind:value={visitors}
			min={1000}
			max={50000}
			step={1000}
			format={(v) => int(v)}
		/>
	</div>
	<div class="rates">
		{#each variantIdx as v (v)}
			<div class="rate">
				<span class="swatch" style:background={COLORS[v]}></span>
				<Slider
					label={fill(L.rate, { v: NAMES[v] })}
					bind:value={rates[v]}
					min={0.005}
					max={0.15}
					step={0.001}
					format={(x) => pct(x)}
				/>
			</div>
		{/each}
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={toggle}>{running ? L.pause : L.run}</Button>
		<Button onclick={() => advance(stepBatches)} disabled={cur >= nb}>{L.step}</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newSeed}>{t(lang, 'controls.newSeed')}</Button>
		<span class="progress tabular" aria-live="off"
			>{fill(L.progress, { n: int(cur * BATCH), max: int(nb * BATCH) })}</span
		>
	</div>
	<p class="hint">{fill(L.batchNote, { b: BATCH })}</p>

	<h3 class="h">{L.shareTitle}</h3>
	<div class="legend">
		<Legend
			items={variantIdx.map((v) => ({
				label: NAMES[v],
				color: COLORS[v],
				kind: 'swatch' as const,
				opacity: 0.7
			}))}
		/>
	</div>
	<Chart label={L.chartShare} height={240}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, visitors]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
			<AxisY
				scale={y}
				{innerWidth}
				label={L.shareAxis}
				tickValues={yShareTicks}
				format={(v) => fmt(lang, v * 100, 0)}
			/>
			<AxisX
				scale={x}
				{innerHeight}
				label={L.visitorsAxis}
				tickValues={xTicks}
				format={(v) => int(v)}
			/>
			{#each bands as band, v (v)}
				<Area data={band} xScale={x} yScale={y} color={COLORS[v]} opacity={0.7} />
			{/each}
			{#each variantIdx.slice(1) as v (v)}
				<RuleY
					value={v / k}
					yScale={y}
					{innerWidth}
					color="var(--ink)"
					label={v === 1 ? L.equalSplit : undefined}
					labelAnchor="end"
				/>
			{/each}
		{/snippet}
	</Chart>
	<p class="hint">{fill(L.shareHint, { n: int(WINDOW * BATCH) })}</p>

	<h3 class="h">{L.regretTitle}</h3>
	<div class="board tabular">
		<section class="card">
			<h4>{L.abLabel}</h4>
			<dl>
				<dt>{L.lost}</dt>
				<dd class="big">{lostFmt(regretAB)}</dd>
				<dt>{L.conv}</dt>
				<dd>{int(convAB)}</dd>
			</dl>
		</section>
		<section class="card">
			<h4>{L.tsLabel}</h4>
			<dl>
				<dt>{L.lost}</dt>
				<dd class="big">{lostFmt(regretTS)}</dd>
				<dt>{L.conv}</dt>
				<dd>{int(convTS)}</dd>
			</dl>
		</section>
		<section class="card">
			<h4>{L.saved}</h4>
			<dl>
				<dt>{L.lost}</dt>
				<dd class="big">{lostFmt(regretAB - regretTS)}</dd>
			</dl>
			<p class="sub">{L.lostNote}</p>
		</section>
	</div>
	<div class="legend">
		<Legend
			items={[
				{ label: L.abLabel, color: 'var(--ink-2)', dashed: true },
				{ label: L.tsLabel, color: 'var(--ink)' }
			]}
		/>
	</div>
	<Chart label={L.chartRegret} height={240}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, visitors]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, regretMax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.regretAxis} format={(v) => int(v)} />
			<AxisX
				scale={x}
				{innerHeight}
				label={L.visitorsAxis}
				tickValues={xTicks}
				format={(v) => int(v)}
			/>
			<Line
				points={regretPoints(sim.ab.regret)}
				xScale={x}
				yScale={y}
				color="var(--ink-2)"
				dashed
			/>
			<Line points={regretPoints(sim.ts.regret)} xScale={x} yScale={y} color="var(--ink)" />
		{/snippet}
	</Chart>

	<h3 class="h">{L.postTitle}</h3>
	<div class="legend">
		<Legend
			items={[
				...variantIdx.map((v) => ({ label: NAMES[v], color: COLORS[v] })),
				{ label: L.solid, color: 'var(--ink)' },
				{ label: L.dashed, color: 'var(--ink)', dashed: true }
			]}
		/>
	</div>
	<Chart label={L.chartPost} height={260}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain(rateDomain).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, densityMax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.densityAxis} format={(v) => fmt(lang, v, 0)} />
			<AxisX
				scale={x}
				{innerHeight}
				label={L.rateAxis}
				format={(v) => pct(v, rateDomain[1] - rateDomain[0] < 0.08 ? 1 : 0)}
			/>
			{#each tsRows as r, v (v)}
				<DensityCurve
					fn={r.dist.pdf}
					xScale={x}
					yScale={y}
					color={COLORS[v]}
					fill
					fillOpacity={0.12}
				/>
			{/each}
			{#each abRows as r, v (v)}
				<path
					d={abPath(r.dist.pdf, x, y)}
					fill="none"
					stroke={COLORS[v]}
					stroke-width="1.5"
					stroke-dasharray="5 4"
				/>
			{/each}
		{/snippet}
	</Chart>

	<h3 class="h">{L.tableTitle}</h3>
	<div class="tables tabular">
		{#each [{ label: L.abLabel, rows: abRows }, { label: L.tsLabel, rows: tsRows }] as tb (tb.label)}
			<section class="card">
				<h4>{tb.label}</h4>
				<div class="scroll">
					<table>
						<thead>
							<tr>
								<th scope="col">{L.variant}</th>
								<th scope="col">{L.visitorsCol}</th>
								<th scope="col">{L.convCol}</th>
								<th scope="col">{L.rateCol}</th>
								<th scope="col">{L.ciCol}</th>
								<th scope="col">{L.bestCol}</th>
							</tr>
						</thead>
						<tbody>
							{#each tb.rows as r, v (v)}
								<tr>
									<th scope="row"
										><span class="swatch" style:background={COLORS[v]}></span>{NAMES[v]}
										<span class="true">({fill(L.trueRate, { v: pct(p[v]) })})</span></th
									>
									<td>{int(r.n)}</td>
									<td>{int(r.c)}</td>
									<td>{r.n ? pct(r.c / r.n, 2) : '–'}</td>
									<td class="nowrap">{pct(r.lo, 1)} – {pct(r.hi, 1)}</td>
									<td>{pct(r.best, 0)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</section>
		{/each}
	</div>
</div>

<PythonPanel
	code={python({ rates: p, visitors: nb * BATCH, batch: BATCH, window: WINDOW, seed })}
/>

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.sim > :global(*),
	.tables > * {
		min-width: 0;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.rates {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.75rem 1.5rem;
	}
	.rate {
		display: flex;
		align-items: flex-end;
		gap: 0.5rem;
	}
	.rate :global(> :last-child) {
		flex: 1;
		min-width: 0;
	}
	.rate .swatch {
		margin-bottom: 0.35rem;
	}
	.seg {
		display: grid;
		gap: 0.25rem;
		justify-items: start;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
	}
	.progress {
		margin-left: auto;
		color: var(--ink-2);
		font-weight: 600;
	}
	.h {
		margin: 0.5rem 0 0;
		font-size: 1.05rem;
	}
	.board {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
		gap: 0.6rem;
	}
	.tables {
		display: grid;
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
	}
	.card h4 {
		font-size: 0.95rem;
		margin: 0 0 0.35rem;
	}
	.swatch {
		display: inline-block;
		width: 12px;
		height: 12px;
		border-radius: 3px;
		flex: none;
	}
	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.1rem 0.75rem;
		margin: 0;
		font-size: 0.9rem;
	}
	dt {
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		text-align: right;
		font-weight: 600;
	}
	dd.big {
		font-size: 1.15rem;
	}
	.sub {
		margin: 0.25rem 0 0;
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.scroll {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.88rem;
	}
	th,
	td {
		padding: 0.2rem 0.5rem;
		text-align: right;
		white-space: nowrap;
	}
	thead th:first-child {
		text-align: left;
	}
	thead th {
		color: var(--ink-2);
		font-weight: 600;
	}
	tbody th {
		text-align: left;
		font-weight: 600;
	}
	tbody th .swatch {
		margin-right: 0.4rem;
		vertical-align: -1px;
	}
	.true {
		color: var(--ink-2);
		font-weight: 400;
	}
	.nowrap {
		white-space: nowrap;
	}
</style>
