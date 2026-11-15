<script lang="ts">
	import { line, scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { beta, probBGreaterA } from '#lib/stats/distributions.ts';
	import { quantile } from '#lib/stats/descriptive.ts';
	import { twoProportionZTest } from '#lib/stats/tests.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import Line from '#lib/viz/Line.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const MAX_DAYS = 60;
	const DRAWS = 20000;
	const PRIOR_RATE = 0.1;

	const text = {
		en: {
			rateA: 'True conversion rate A',
			uplift: 'True relative uplift of B',
			perDay: 'Visitors per variant and day',
			prior: 'Prior',
			flat: 'Flat Beta(1, 1)',
			informed: 'Informed',
			strength: 'Prior strength (visitors)',
			priorHint:
				'Prior: Beta({a}, {b}) – as if you had already seen {n} visitors with 10 % conversions.',
			flatHint: 'Prior: Beta(1, 1) – every conversion rate from 0 % to 100 % is equally plausible.',
			next: 'Next day',
			run30: 'Run 30 days',
			day: 'Day {d} of {max}',
			groupA: 'A · control',
			groupB: 'B · variant',
			visitors: 'Visitors',
			conversions: 'Conversions',
			observed: 'Observed rate',
			postMean: 'Posterior mean',
			bayes: 'Bayesian result',
			probB: 'P(B > A)',
			exactNote: 'exact; Monte Carlo: {p}',
			cri: 'Uplift, 95 % credible interval',
			loss: 'Expected loss of choosing B',
			freq: 'For comparison',
			pValue: 'z-test p-value',
			pNote: 'two-sided, same data',
			noData: 'Press "Next day" to collect data. Until then you see the prior.',
			pp: 'pp',
			rateAxis: 'Conversion rate',
			densityAxis: 'Density',
			upliftAxis: 'Relative uplift (B − A) / A',
			shareAxis: 'Share of draws (%)',
			dayAxis: 'Day',
			probAxis: 'P(B > A) in %',
			postA: 'posterior of A',
			postB: 'posterior of B',
			priorCurve: 'prior',
			ciBars: '95 % credible interval',
			outside: 'outside the interval',
			zero: 'no uplift',
			chartPost:
				'Posterior densities of the conversion rates of A and B, with the prior as a dashed curve',
			chartUplift:
				'Histogram of the relative uplift of B over A from simulated draws, with the 95 % credible interval highlighted',
			chartProb: 'Probability that B is better than A after each day, with lines at 95 % and 5 %'
		},
		de: {
			rateA: 'Wahre Conversion-Rate A',
			uplift: 'Wahrer relativer Uplift von B',
			perDay: 'Besucher pro Variante und Tag',
			prior: 'Prior',
			flat: 'Flach Beta(1, 1)',
			informed: 'Informiert',
			strength: 'Stärke des Priors (Besucher)',
			priorHint:
				'Prior: Beta({a}, {b}) – als hättest du schon {n} Besucher mit 10 % Conversions gesehen.',
			flatHint: 'Prior: Beta(1, 1) – jede Conversion-Rate von 0 % bis 100 % ist gleich plausibel.',
			next: 'Nächster Tag',
			run30: '30 Tage laufen',
			day: 'Tag {d} von {max}',
			groupA: 'A · Kontrolle',
			groupB: 'B · Variante',
			visitors: 'Besucher',
			conversions: 'Conversions',
			observed: 'Beobachtete Rate',
			postMean: 'Posterior-Mittel',
			bayes: 'Bayessches Ergebnis',
			probB: 'P(B > A)',
			exactNote: 'exakt; Monte Carlo: {p}',
			cri: 'Uplift, 95-%-Glaubwürdigkeitsintervall',
			loss: 'Erwarteter Verlust bei Wahl von B',
			freq: 'Zum Vergleich',
			pValue: 'p-Wert des z-Tests',
			pNote: 'zweiseitig, gleiche Daten',
			noData: 'Drücke „Nächster Tag“, um Daten zu sammeln. Bis dahin siehst du den Prior.',
			pp: 'Pp.',
			rateAxis: 'Conversion-Rate',
			densityAxis: 'Dichte',
			upliftAxis: 'Relativer Uplift (B − A) / A',
			shareAxis: 'Anteil der Ziehungen (%)',
			dayAxis: 'Tag',
			probAxis: 'P(B > A) in %',
			postA: 'Posterior von A',
			postB: 'Posterior von B',
			priorCurve: 'Prior',
			ciBars: '95-%-Glaubwürdigkeitsintervall',
			outside: 'außerhalb des Intervalls',
			zero: 'kein Uplift',
			chartPost:
				'Posterior-Dichten der Conversion-Raten von A und B, der Prior als gestrichelte Kurve',
			chartUplift:
				'Histogramm des relativen Uplifts von B gegenüber A aus simulierten Ziehungen, das 95-%-Glaubwürdigkeitsintervall hervorgehoben',
			chartProb:
				'Wahrscheinlichkeit, dass B besser ist als A, nach jedem Tag, mit Linien bei 95 % und 5 %'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const spct = (v: number, digits = 1) =>
		`${v > 0 ? '+' : v < 0 ? '−' : ''}${pct(Math.abs(v), digits)}`;

	let rateA = $state(0.1);
	let uplift = $state(10); // percent
	let perDay = $state(500);
	let priorKind = $state<'flat' | 'informed'>('flat');
	let strength = $state(200);
	let seed = $state(31);
	let days = $state(0);

	const rateB = $derived(rateA * (1 + uplift / 100));
	const prior = $derived(
		priorKind === 'flat'
			? { a: 1, b: 1 }
			: { a: strength * PRIOR_RATE, b: strength * (1 - PRIOR_RATE) }
	);

	// Daily conversions of both variants and their running totals (the same visitors are replayed when a slider moves).
	const cum = $derived.by(() => {
		const rng = createRng(seed);
		const a: number[] = [];
		const b: number[] = [];
		let sa = 0;
		let sb = 0;
		for (let d = 0; d < MAX_DAYS; d++) {
			sa += rng.binomial(perDay, rateA);
			sb += rng.binomial(perDay, rateB);
			a.push(sa);
			b.push(sb);
		}
		return { a, b };
	});

	const post = (x: number, n: number) => ({ a: prior.a + x, b: prior.b + n - x });
	const probOver = (d: number) => {
		const n = d * perDay;
		const xa = d ? cum.a[d - 1] : 0;
		const xb = d ? cum.b[d - 1] : 0;
		const pa = post(xa, n);
		const pb = post(xb, n);
		return probBGreaterA(pa.a, pa.b, pb.a, pb.b);
	};
	const probCurve = $derived(
		Array.from({ length: days }, (_, i) => ({ x: i + 1, y: probOver(i + 1) }))
	);

	const snap = $derived.by(() => {
		const n = days * perDay;
		const xA = days ? cum.a[days - 1] : 0;
		const xB = days ? cum.b[days - 1] : 0;
		const pa = post(xA, n);
		const pb = post(xB, n);
		const distA = beta(pa.a, pa.b);
		const distB = beta(pb.a, pb.b);

		// Monte Carlo from a fixed seed per state, so the picture is stable while nothing changes.
		const rng = createRng(seed * 7919 + days);
		const ups: number[] = [];
		let loss = 0;
		let wins = 0;
		for (let i = 0; i < DRAWS; i++) {
			const a = rng.beta(pa.a, pa.b);
			const b = rng.beta(pb.a, pb.b);
			ups.push((b - a) / a);
			if (b > a) wins++;
			else loss += a - b;
		}
		const lo = quantile(ups, 0.025);
		const hi = quantile(ups, 0.975);
		const test =
			days > 0 ? twoProportionZTest({ successesA: xA, nA: n, successesB: xB, nB: n }) : undefined;
		return {
			n,
			xA,
			xB,
			distA,
			distB,
			ups,
			ci: [lo, hi] as [number, number],
			loss: loss / DRAWS,
			mcProb: wins / DRAWS,
			prob: probBGreaterA(pa.a, pa.b, pb.a, pb.b),
			test
		};
	});

	// Chart 1: zoom to where the posteriors are.
	const priorDist = $derived(beta(prior.a, prior.b));
	const rateDomain = $derived.by(() => {
		const { distA, distB } = snap;
		const lo = Math.min(distA.mean - 5 * distA.sd, distB.mean - 5 * distB.sd);
		const hi = Math.max(distA.mean + 5 * distA.sd, distB.mean + 5 * distB.sd);
		return [Math.max(0, lo), Math.min(1, hi)] as [number, number];
	});
	const densityMax = $derived.by(() => {
		const [lo, hi] = rateDomain;
		let m = 0;
		const fns = [
			snap.distA.pdf,
			snap.distB.pdf,
			...(priorKind === 'informed' ? [priorDist.pdf] : [])
		];
		for (const f of fns)
			for (let i = 0; i <= 200; i++) m = Math.max(m, f(lo + ((hi - lo) * i) / 200));
		return m * 1.08;
	});

	// Chart 2: histogram of the relative uplift.
	const upDomain = $derived.by(() => {
		const q0 = quantile(snap.ups, 0.005);
		const q1 = quantile(snap.ups, 0.995);
		const lo = Math.min(q0, 0);
		const hi = Math.max(q1, 0);
		const pad = (hi - lo) * 0.04;
		return [lo - pad, hi + pad] as [number, number];
	});
	const upBins = $derived(
		binValues(snap.ups, 50, upDomain).map((b) => ({ ...b, count: b.count / DRAWS }))
	);
	const upMax = $derived(Math.max(...upBins.map((b) => b.count)) * 1.1);
	const inCri = (b: { x0: number; x1: number }) =>
		(b.x0 + b.x1) / 2 >= snap.ci[0] && (b.x0 + b.x1) / 2 <= snap.ci[1];

	function advance(k: number) {
		days = Math.min(MAX_DAYS, days + k);
	}
	function reset() {
		days = 0;
	}
	function newRun() {
		days = 0;
		seed = randomSeed();
	}

	const priorOptions = $derived([
		{ value: 'flat' as const, label: L.flat },
		{ value: 'informed' as const, label: L.informed }
	]);
	const dayTicks = [0, 10, 20, 30, 40, 50, 60];
	const fmtP = (p: number) => (p < 0.0001 ? `< ${fmt(lang, 0.0001, 4)}` : fmt(lang, p, 4));
	const ppLoss = (v: number) => `${fmt(lang, v * 100, 3)} ${L.pp}`;
</script>

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.rateA}
			bind:value={rateA}
			min={0.02}
			max={0.3}
			step={0.005}
			format={(v) => pct(v)}
		/>
		<Slider
			label={L.uplift}
			bind:value={uplift}
			min={-20}
			max={30}
			step={1}
			format={(v) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)} %`}
		/>
		<Slider
			label={L.perDay}
			bind:value={perDay}
			min={100}
			max={5000}
			step={100}
			format={(v) => v.toLocaleString(lang)}
		/>
		<div class="seg">
			<span class="label">{L.prior}</span>
			<SegmentedControl label={L.prior} options={priorOptions} bind:value={priorKind} />
		</div>
		{#if priorKind === 'informed'}
			<Slider
				label={L.strength}
				bind:value={strength}
				min={10}
				max={2000}
				step={10}
				format={(v) => v.toLocaleString(lang)}
			/>
		{/if}
	</div>
	<p class="hint">
		{priorKind === 'flat'
			? L.flatHint
			: fill(L.priorHint, {
					a: fmt(lang, prior.a, 0),
					b: fmt(lang, prior.b, 0),
					n: strength.toLocaleString(lang)
				})}
	</p>

	<div class="buttons">
		<Button variant="primary" onclick={() => advance(1)} disabled={days >= MAX_DAYS}
			>{L.next}</Button
		>
		<Button onclick={() => advance(30)} disabled={days >= MAX_DAYS}>{L.run30}</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		<span class="day tabular">{fill(L.day, { d: days, max: MAX_DAYS })}</span>
	</div>

	<div class="board tabular">
		{#each [{ key: 'A', label: L.groupA, x: snap.xA, mean: snap.distA.mean, color: 'var(--series-1)' }, { key: 'B', label: L.groupB, x: snap.xB, mean: snap.distB.mean, color: 'var(--series-2)' }] as g (g.key)}
			<section class="card">
				<h3><span class="swatch" style:background={g.color}></span>{g.label}</h3>
				<dl>
					<dt>{L.visitors}</dt>
					<dd>{snap.n.toLocaleString(lang)}</dd>
					<dt>{L.conversions}</dt>
					<dd>{g.x.toLocaleString(lang)}</dd>
					<dt>{L.observed}</dt>
					<dd>{days ? pct(g.x / snap.n, 2) : '–'}</dd>
					<dt>{L.postMean}</dt>
					<dd class="big">{pct(g.mean, 2)}</dd>
				</dl>
			</section>
		{/each}
		<section class="card result">
			<h3>{L.bayes}</h3>
			<dl>
				<dt>{L.probB}</dt>
				<dd class="big">{pct(snap.prob, 1)}</dd>
			</dl>
			<p class="sub">{fill(L.exactNote, { p: pct(snap.mcProb, 1) })}</p>
			<dl>
				<dt>{L.cri}</dt>
				<dd class="nowrap">{spct(snap.ci[0], 1)} … {spct(snap.ci[1], 1)}</dd>
				<dt>{L.loss}</dt>
				<dd>{ppLoss(snap.loss)}</dd>
			</dl>
		</section>
		<section class="card">
			<h3>{L.freq}</h3>
			{#if snap.test}
				<dl>
					<dt>{L.pValue}</dt>
					<dd class="big">{fmtP(snap.test.pValue)}</dd>
				</dl>
				<p class="sub">{L.pNote}</p>
			{:else}
				<p class="sub">{L.noData}</p>
			{/if}
		</section>
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.postA, color: 'var(--series-1)' },
				{ label: L.postB, color: 'var(--series-2)' },
				...(priorKind === 'informed'
					? [{ label: L.priorCurve, color: 'var(--ink-2)', dashed: true }]
					: [])
			]}
		/>
	</div>
	<Chart label={L.chartPost} height={280}>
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
			<DensityCurve
				fn={snap.distA.pdf}
				xScale={x}
				yScale={y}
				color="var(--series-1)"
				fill
				fillOpacity={0.15}
			/>
			<DensityCurve
				fn={snap.distB.pdf}
				xScale={x}
				yScale={y}
				color="var(--series-2)"
				fill
				fillOpacity={0.15}
			/>
			{#if priorKind === 'informed'}
				<path
					d={line<number>()
						.x((v) => x(v))
						.y((v) => y(priorDist.pdf(v)))(
						Array.from(
							{ length: 201 },
							(_, i) => rateDomain[0] + ((rateDomain[1] - rateDomain[0]) * i) / 200
						)
					) ?? ''}
					fill="none"
					stroke="var(--ink-2)"
					stroke-width="1.5"
					stroke-dasharray="5 4"
				/>
			{/if}
		{/snippet}
	</Chart>

	<div class="legend">
		<Legend
			items={[
				{ label: L.ciBars, color: 'var(--series-3)', kind: 'swatch' },
				{ label: L.outside, color: 'var(--muted)', kind: 'swatch' }
			]}
		/>
	</div>
	<Chart label={L.chartUplift} height={260}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain(upDomain).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, upMax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.shareAxis} format={(v) => fmt(lang, v * 100, 0)} />
			<AxisX scale={x} {innerHeight} label={L.upliftAxis} format={(v) => pct(v, 0)} />
			<Histogram
				bins={upBins}
				xScale={x}
				yScale={y}
				color="var(--muted)"
				highlight={inCri}
				highlightColor="var(--series-3)"
			/>
			<RuleX value={0} xScale={x} {innerHeight} dashed={false} color="var(--ink)" label={L.zero} />
		{/snippet}
	</Chart>

	<Chart label={L.chartProb} height={220}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, MAX_DAYS]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
			<AxisY
				scale={y}
				{innerWidth}
				label={L.probAxis}
				tickValues={[0, 0.25, 0.5, 0.75, 1]}
				format={(v) => fmt(lang, v * 100, 0)}
			/>
			<AxisX scale={x} {innerHeight} label={L.dayAxis} tickValues={dayTicks} />
			<RuleY value={0.95} yScale={y} {innerWidth} labelAnchor="end" label="95 %" />
			<RuleY value={0.05} yScale={y} {innerWidth} labelAnchor="end" label="5 %" />
			<Line points={probCurve} xScale={x} yScale={y} color="var(--ink)" />
		{/snippet}
	</Chart>
</div>

<PythonPanel
	code={python({
		rateA,
		uplift: Number((uplift / 100).toFixed(2)),
		perDay,
		days: Math.max(days, 1),
		priorA: prior.a,
		priorB: prior.b,
		seed
	})}
/>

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
	.day {
		margin-left: auto;
		color: var(--ink-2);
		font-weight: 600;
	}
	.board {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
	}
	.card h3 {
		font-size: 0.95rem;
		margin: 0 0 0.35rem;
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}
	.swatch {
		width: 12px;
		height: 12px;
		border-radius: 3px;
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
		margin: 0.25rem 0 0.4rem;
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.nowrap {
		white-space: nowrap;
	}
</style>
