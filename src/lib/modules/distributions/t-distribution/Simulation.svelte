<script lang="ts">
	import { untrack } from 'svelte';
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { normal, studentT } from '#lib/stats/distributions.ts';
	import { mean, sd } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const X_LIM = 6;
	const BIN = 0.25;
	const N_BINS = (2 * X_LIM) / BIN;
	const Y_MAX = 0.45;
	const Z_CRIT = 1.96;
	const TABLE_DF = [1, 2, 5, 10, 30];

	const text = {
		en: {
			n: 'Sample size n',
			dfLine: 'degrees of freedom df = n − 1 = {df}',
			draw1000: 'Draw 1,000 samples',
			draw100: 'Draw 100 samples',
			reset: 'Reset',
			density: 'Density',
			xAxis: 'Standardised sample mean',
			normalCurve: 'Normal N(0, 1)',
			tCurve: 't({df})',
			tailSw: 'tail beyond ±1.96 under the t curve',
			histSw: 't values of the simulated samples',
			critNormal: '±1.96',
			critT: '±{v}',
			tailTitle: 'Theory',
			tailRead: 'P(|T| > 1.96) = {t} instead of 5 %',
			critRead: '95 % critical value: t = {t} instead of z = 1.96',
			simTitle: 'Simulation ({k} samples of size {n})',
			noSim: 'Draw samples to see the simulation.',
			shareT: '|t| > 1.96 (s estimated)',
			shareZ: '|z| > 1.96 (σ known)',
			over: '{k} t values lie beyond ±6 and are counted in the shares but not drawn.',
			tableTitle: 'Critical value t(0.975, df)',
			df: 'df',
			crit: 'critical value',
			inf: '∞ (normal)',
			current: 'current',
			chartTheory:
				'Density curves of the normal distribution and the t distribution with the current degrees of freedom. Two-sided 95 % critical values are marked and the t tail beyond plus or minus 1.96 is shaded.',
			chartSim:
				'Histogram of t values from simulated samples with the t density and the normal density drawn on top.',
			table: 'Critical values of the t distribution by degrees of freedom'
		},
		de: {
			n: 'Stichprobengröße n',
			dfLine: 'Freiheitsgrade df = n − 1 = {df}',
			draw1000: '1.000 Stichproben ziehen',
			draw100: '100 Stichproben ziehen',
			reset: 'Zurücksetzen',
			density: 'Dichte',
			xAxis: 'Standardisiertes Stichprobenmittel',
			normalCurve: 'Normalverteilung N(0, 1)',
			tCurve: 't({df})',
			tailSw: 'Rand jenseits von ±1,96 unter der t-Kurve',
			histSw: 't-Werte der simulierten Stichproben',
			critNormal: '±1,96',
			critT: '±{v}',
			tailTitle: 'Theorie',
			tailRead: 'P(|T| > 1,96) = {t} statt 5 %',
			critRead: 'Kritischer Wert für 95 %: t = {t} statt z = 1,96',
			simTitle: 'Simulation ({k} Stichproben der Größe {n})',
			noSim: 'Zieh Stichproben, um die Simulation zu sehen.',
			shareT: '|t| > 1,96 (s geschätzt)',
			shareZ: '|z| > 1,96 (σ bekannt)',
			over: '{k} t-Werte liegen jenseits von ±6. Sie zählen in den Anteilen mit, werden aber nicht gezeichnet.',
			tableTitle: 'Kritischer Wert t(0,975; df)',
			df: 'df',
			crit: 'kritischer Wert',
			inf: '∞ (Normalverteilung)',
			current: 'aktuell',
			chartTheory:
				'Dichtekurven der Normalverteilung und der t-Verteilung mit den aktuellen Freiheitsgraden. Die zweiseitigen kritischen Werte für 95 % sind markiert, der t-Rand jenseits von plus oder minus 1,96 ist schattiert.',
			chartSim:
				'Histogramm der t-Werte simulierter Stichproben mit der t-Dichte und der Normaldichte darüber.',
			table: 'Kritische Werte der t-Verteilung nach Freiheitsgraden'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;

	let n = $state(5);
	let seed = $state(42);

	interface Sim {
		counts: number[];
		total: number;
		over: number;
		tBig: number;
		zBig: number;
	}
	const emptySim = (): Sim => ({
		counts: Array.from({ length: N_BINS }, () => 0),
		total: 0,
		over: 0,
		tBig: 0,
		zBig: 0
	});
	let sim = $state.raw<Sim>(emptySim());

	let rng: Rng | undefined;
	function draw(k: number) {
		rng ??= createRng(seed);
		const r = rng;
		const counts = sim.counts.slice();
		let { over, tBig, zBig } = sim;
		for (let i = 0; i < k; i++) {
			const x = Array.from({ length: n }, () => r.normal());
			const xbar = mean(x);
			const s = sd(x);
			const z = xbar * Math.sqrt(n);
			const tv = s > 0 ? xbar / (s / Math.sqrt(n)) : z > 0 ? Infinity : -Infinity;
			if (Math.abs(z) > Z_CRIT) zBig++;
			if (Math.abs(tv) > Z_CRIT) tBig++;
			if (Math.abs(tv) >= X_LIM) over++;
			else counts[Math.floor((tv + X_LIM) / BIN)]++;
		}
		sim = { counts, total: sim.total + k, over, tBig, zBig };
	}
	function reset() {
		rng = undefined;
		sim = emptySim();
	}
	function newSeed() {
		seed = randomSeed();
		reset();
	}
	// A different n means a different distribution: start the simulation over.
	$effect(() => {
		void n;
		untrack(reset);
	});

	const df = $derived(n - 1);
	const tDist = $derived(studentT(df));
	const std = normal();
	const tCrit = $derived(tDist.quantile(0.975));
	const tailP = $derived(2 * tDist.sf(Z_CRIT));

	const bins = $derived(
		sim.counts.map((c, i) => ({
			x0: -X_LIM + i * BIN,
			x1: -X_LIM + (i + 1) * BIN,
			count: sim.total ? c / (sim.total * BIN) : 0
		}))
	);

	const tableRows = $derived.by(() => {
		const dfs = [...new Set([...TABLE_DF, df])].sort((a, b) => a - b);
		return [
			...dfs.map((d) => ({ df: d, label: fmt(lang, d, 0), crit: studentT(d).quantile(0.975) })),
			{ df: Infinity, label: L.inf, crit: std.quantile(0.975) }
		];
	});
</script>

<div class="panel sim">
	<div class="controls">
		<Slider label={L.n} bind:value={n} min={2} max={50} step={1} format={(v) => fmt(lang, v, 0)} />
		<p class="dfline tabular">{fill(L.dfLine, { df: fmt(lang, df, 0) })}</p>
	</div>

	<Legend
		items={[
			{ label: L.normalCurve, color: 'var(--series-1)' },
			{ label: fill(L.tCurve, { df: fmt(lang, df, 0) }), color: 'var(--series-2)' },
			{ label: L.tailSw, color: 'var(--series-2)', kind: 'swatch', opacity: 0.45 }
		]}
	/>

	<Chart label={L.chartTheory} height={300}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([-X_LIM, X_LIM]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, Y_MAX]).range([innerHeight, 0])}
			<AxisY
				scale={y}
				{innerWidth}
				label={L.density}
				tickValues={[0, 0.1, 0.2, 0.3, 0.4]}
				format={(v) => fmt(lang, v, 1)}
			/>
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => fmt(lang, v, 0)} />
			<DensityCurve
				fn={(v) => tDist.pdf(v)}
				xScale={x}
				yScale={y}
				color="var(--series-2)"
				shade={[
					{ from: -Infinity, to: -Z_CRIT, color: 'var(--series-2)' },
					{ from: Z_CRIT, to: Infinity, color: 'var(--series-2)' }
				]}
			/>
			<DensityCurve fn={(v) => std.pdf(v)} xScale={x} yScale={y} color="var(--series-1)" />
			<RuleX value={-Z_CRIT} xScale={x} {innerHeight} color="var(--series-1-ink)" />
			<RuleX value={Z_CRIT} xScale={x} {innerHeight} color="var(--series-1-ink)" />
			{#if tCrit < X_LIM}
				<RuleX value={-tCrit} xScale={x} {innerHeight} color="var(--series-2-ink)" />
				<RuleX value={tCrit} xScale={x} {innerHeight} color="var(--series-2-ink)" />
			{/if}
			<text x={x(Z_CRIT) + 4} y={14} class="crit c1">{L.critNormal}</text>
			{#if tCrit < X_LIM && tCrit - Z_CRIT > 0.9}
				<text x={x(tCrit) + 4} y={30} class="crit c2"
					>{fill(L.critT, { v: fmt(lang, tCrit, 2) })}</text
				>
			{:else if tCrit < X_LIM}
				<text x={x(-tCrit) - 4} y={30} text-anchor="end" class="crit c2"
					>{fill(L.critT, { v: fmt(lang, tCrit, 2) })}</text
				>
			{/if}
		{/snippet}
	</Chart>

	<div class="board tabular">
		<section class="card">
			<h3>{L.tailTitle}</h3>
			<p class="big theory">{fill(L.tailRead, { t: pct(tailP, 1) })}</p>
			<p class="sub">
				{fill(L.critRead, { t: fmt(lang, tCrit, 2) })}
			</p>
		</section>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={() => draw(1000)}>{L.draw1000}</Button>
		<Button onclick={() => draw(100)}>{L.draw100}</Button>
		<Button onclick={reset} disabled={!sim.total}>{L.reset}</Button>
		<Button onclick={newSeed}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<h3 class="chart-title">
		{fill(L.simTitle, { k: fmt(lang, sim.total, 0), n: fmt(lang, n, 0) })}
	</h3>
	<Legend
		items={[
			{ label: L.histSw, color: 'var(--ink-2)', kind: 'swatch', opacity: 0.35 },
			{ label: fill(L.tCurve, { df: fmt(lang, df, 0) }), color: 'var(--series-2)' },
			{ label: L.normalCurve, color: 'var(--series-1)' }
		]}
	/>
	<Chart label={L.chartSim} height={260}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([-X_LIM, X_LIM]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, Y_MAX]).range([innerHeight, 0])}
			<AxisY
				scale={y}
				{innerWidth}
				label={L.density}
				tickValues={[0, 0.1, 0.2, 0.3, 0.4]}
				format={(v) => fmt(lang, v, 1)}
			/>
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => fmt(lang, v, 0)} />
			{#if sim.total}
				<g opacity={0.35}>
					<Histogram {bins} xScale={x} yScale={y} color="var(--ink-2)" />
				</g>
			{/if}
			<DensityCurve fn={(v) => std.pdf(v)} xScale={x} yScale={y} color="var(--series-1)" />
			<DensityCurve fn={(v) => tDist.pdf(v)} xScale={x} yScale={y} color="var(--series-2)" />
			<RuleX value={-Z_CRIT} xScale={x} {innerHeight} />
			<RuleX value={Z_CRIT} xScale={x} {innerHeight} />
		{/snippet}
	</Chart>

	<div class="board tabular">
		<section class="card">
			<h3>{L.shareT}</h3>
			<p class="big t">{sim.total ? pct(sim.tBig / sim.total) : '–'}</p>
			<p class="sub">{L.tailTitle}: {pct(tailP)}</p>
		</section>
		<section class="card">
			<h3>{L.shareZ}</h3>
			<p class="big z">{sim.total ? pct(sim.zBig / sim.total) : '–'}</p>
			<p class="sub">{L.tailTitle}: {pct(2 * std.sf(Z_CRIT))}</p>
		</section>
	</div>
	{#if !sim.total}
		<p class="note">{L.noSim}</p>
	{:else if sim.over}
		<p class="note">{fill(L.over, { k: fmt(lang, sim.over, 0) })}</p>
	{/if}

	<h3 class="chart-title">{L.tableTitle}</h3>
	<table class="crit-table tabular">
		<caption class="sr-only">{L.table}</caption>
		<thead>
			<tr>
				<th scope="col">{L.df}</th>
				<th scope="col">{L.crit}</th>
			</tr>
		</thead>
		<tbody>
			{#each tableRows as r (r.df)}
				<tr class:current={r.df === df}>
					<th scope="row">{r.label}{r.df === df ? ` (${L.current})` : ''}</th>
					<td>{fmt(lang, r.crit, 3)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<PythonPanel code={python({ n, total: Math.max(sim.total, 1000), seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.dfline {
		margin: 0;
		color: var(--ink-2);
		font-size: 0.95rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.board {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
	}
	.card h3 {
		font-size: 0.85rem;
		margin: 0 0 0.25rem;
		color: var(--ink-2);
	}
	.big {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 700;
		padding-left: 0.4rem;
	}
	.big.t,
	.big.theory {
		border-left: 4px solid var(--series-2);
	}
	.big.z {
		border-left: 4px solid var(--series-1);
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.note {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.chart-title {
		font-size: 1rem;
		margin: 0.5rem 0 0;
	}
	.crit {
		font-size: 12px;
		font-weight: 700;
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 3px;
	}
	.crit.c1 {
		fill: var(--series-1-ink);
	}
	.crit.c2 {
		fill: var(--series-2-ink);
	}
	.crit-table {
		border-collapse: collapse;
		width: 100%;
		max-width: 420px;
		font-size: 0.95rem;
	}
	.crit-table th,
	.crit-table td {
		text-align: left;
		padding: 0.3rem 0.6rem;
		border-bottom: 1px solid var(--axis);
		font-weight: normal;
	}
	.crit-table thead th {
		font-weight: 600;
		color: var(--ink-2);
	}
	.crit-table tr.current th,
	.crit-table tr.current td {
		background: var(--surface-2);
		font-weight: 700;
		color: var(--series-2-ink);
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
