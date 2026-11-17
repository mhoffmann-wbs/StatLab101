<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { sd as sdOf } from '#lib/stats/descriptive.ts';
	import { summarize, twoSampleTTest, type TTestResult } from '#lib/stats/tests.ts';
	import { cuped } from '#lib/stats/experiments.ts';
	import { sampleSizeTwoMeans } from '#lib/stats/power.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const REPEATS = 200;
	const ALPHA = 0.05;
	const MU = 60;
	const SIGMA = 20;
	const N_OPTIONS = [100, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000];
	const MAX_POINTS = 200; // per group
	const BINS = 32;
	const SPAN = 4; // histogram half-width in standard errors of the raw estimate
	const VIEW_MIN = MU - 3.5 * SIGMA;
	const VIEW_MAX = MU + 3.5 * SIGMA;

	const text = {
		en: {
			rho: 'Correlation before ↔ during ρ',
			effect: 'True effect of B (minutes per week)',
			n: 'Users per group n',
			sample: 'New sample',
			repeat: 'Repeat {k} experiments',
			reset: 'Clear repetitions',
			view: 'Scatter plot shows',
			viewRaw: 'Raw values',
			viewAdj: 'After CUPED adjustment',
			groupA: 'A · control',
			groupB: 'B · variant',
			xAxis: 'Minutes per week before the test (x)',
			yAxis: 'Minutes per week during the test',
			yAxisAdj: 'Adjusted minutes y − θ·(x − x̄)',
			thetaLine: 'regression line, slope θ = {v}',
			meanLine: 'adjusted values have no trend left',
			thinned: 'Showing {k} of {n} users per group.',
			scatterChart:
				'Scatter plot of minutes per week before the test against minutes during the test for users in group A and B, with the CUPED slope line',
			scatterChartAdj:
				'Scatter plot of CUPED-adjusted minutes during the test against minutes before the test; the adjusted values spread much less vertically',
			theta: 'θ (pooled slope)',
			r2: 'Observed r²',
			vr: 'Variance reduction',
			vrNote: 'expected 1 − ρ² = {v} of the variance remains',
			needRaw: 'Users per group for 80 % power, raw',
			needCuped: 'Users per group for 80 % power, CUPED',
			needNone: '– (no effect)',
			needNote: 'at the true effect and σ = 20 min',
			resultTitle: 'This sample: estimate of B − A',
			raw: 'Raw',
			adj: 'CUPED',
			diff: 'B − A',
			ci: '95 % CI',
			width: 'CI width',
			pValue: 'p-value',
			sig: 'significant',
			notSig: 'not significant',
			truth: 'true effect',
			zero: 'no effect',
			minutes: 'min',
			estAxis: 'Estimated effect B − A (minutes per week)',
			estChart:
				'Estimated difference B minus A with 95 percent confidence interval for the raw and the CUPED analysis, with the true effect marked',
			repTitle: 'Check by repetition: {k} experiments',
			repIntro:
				'Same settings, {k} fresh samples. Every sample is analysed both ways. The true effect stays the same; only the spread of the estimates differs.',
			repNone: 'Press “Repeat {k} experiments” to compare.',
			spread: 'Spread of the estimates (SD)',
			power: 'Share significant (power)',
			ratioVar: 'Variance of the estimates, CUPED ÷ raw: {v}',
			repAxis: 'Estimate of B − A (minutes per week)',
			repY: 'Share of experiments (%)',
			repChart:
				'Histogram of the estimated difference B minus A in repeated experiments, raw and CUPED, around the true effect; the CUPED estimates are more concentrated',
			tipRange: '{a} to {b}',
			tailNote: 'Estimates beyond the axis are collected in the outer bins.'
		},
		de: {
			rho: 'Korrelation vorher ↔ währenddessen ρ',
			effect: 'Wahrer Effekt von B (Minuten pro Woche)',
			n: 'Nutzer pro Gruppe n',
			sample: 'Neue Stichprobe',
			repeat: '{k} Experimente wiederholen',
			reset: 'Wiederholungen löschen',
			view: 'Streudiagramm zeigt',
			viewRaw: 'Rohwerte',
			viewAdj: 'Nach CUPED-Anpassung',
			groupA: 'A · Kontrolle',
			groupB: 'B · Variante',
			xAxis: 'Minuten pro Woche vor dem Test (x)',
			yAxis: 'Minuten pro Woche während des Tests',
			yAxisAdj: 'Angepasste Minuten y − θ·(x − x̄)',
			thetaLine: 'Regressionsgerade, Steigung θ = {v}',
			meanLine: 'angepasste Werte haben keinen Trend mehr',
			thinned: 'Gezeigt werden {k} von {n} Nutzern pro Gruppe.',
			scatterChart:
				'Streudiagramm der Minuten pro Woche vor dem Test gegen die Minuten während des Tests für Nutzer in Gruppe A und B, mit der CUPED-Steigungsgeraden',
			scatterChartAdj:
				'Streudiagramm der CUPED-angepassten Minuten während des Tests gegen die Minuten vor dem Test; die angepassten Werte streuen vertikal deutlich weniger',
			theta: 'θ (gemeinsame Steigung)',
			r2: 'Beobachtetes r²',
			vr: 'Varianzreduktion',
			vrNote: 'erwartet: 1 − ρ² = {v} der Varianz bleiben übrig',
			needRaw: 'Nutzer pro Gruppe für 80 % Power, roh',
			needCuped: 'Nutzer pro Gruppe für 80 % Power, CUPED',
			needNone: '– (kein Effekt)',
			needNote: 'beim wahren Effekt und σ = 20 Min.',
			resultTitle: 'Diese Stichprobe: Schätzung von B − A',
			raw: 'Roh',
			adj: 'CUPED',
			diff: 'B − A',
			ci: '95-%-KI',
			width: 'Breite des KI',
			pValue: 'p-Wert',
			sig: 'signifikant',
			notSig: 'nicht signifikant',
			truth: 'wahrer Effekt',
			zero: 'kein Effekt',
			minutes: 'Min.',
			estAxis: 'Geschätzter Effekt B − A (Minuten pro Woche)',
			estChart:
				'Geschätzte Differenz B minus A mit 95-%-Konfidenzintervall für die Roh- und die CUPED-Auswertung, mit markiertem wahrem Effekt',
			repTitle: 'Gegenprobe durch Wiederholung: {k} Experimente',
			repIntro:
				'Gleiche Einstellungen, {k} neue Stichproben. Jede Stichprobe wird auf beide Arten ausgewertet. Der wahre Effekt bleibt gleich; nur die Streuung der Schätzungen unterscheidet sich.',
			repNone: 'Drücke „{k} Experimente wiederholen“, um zu vergleichen.',
			spread: 'Streuung der Schätzungen (SD)',
			power: 'Anteil signifikant (Power)',
			ratioVar: 'Varianz der Schätzungen, CUPED ÷ roh: {v}',
			repAxis: 'Schätzung von B − A (Minuten pro Woche)',
			repY: 'Anteil der Experimente (%)',
			repChart:
				'Histogramm der geschätzten Differenz B minus A in wiederholten Experimenten, roh und CUPED, um den wahren Effekt; die CUPED-Schätzungen liegen enger beieinander',
			tipRange: '{a} bis {b}',
			tailNote: 'Schätzungen außerhalb der Achse stehen in den äußeren Balken.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let rho = $state(0.7);
	let lift = $state(2);
	let nIdx = $state(N_OPTIONS.indexOf(500));
	let seed = $state(42);
	let view = $state<'raw' | 'adj'>('raw');
	let rep = $state.raw<{ raw: number[]; adj: number[]; sigRaw: number; sigAdj: number } | null>(
		null
	);

	const n = $derived(N_OPTIONS[nIdx]);

	const num = (v: number, d = 1) => fmt(lang, v, d);
	const signed = (v: number, d = 1) => `${v < 0 ? '−' : '+'}${num(Math.abs(v), d)}`;
	const fmtP = (p: number) => (p < 0.001 ? `< ${fmt(lang, 0.001, 3)}` : fmt(lang, p, 3));
	const pct = (v: number, d = 0) => `${num(v, d)} %`;

	/**
	 * One experiment: x = minutes before the test, y = minutes during it (correlation rho),
	 * both with mean MU and SD SIGMA. The first n users are A, the next n are B (+effect on y).
	 */
	function simulate(rng: Rng, size: number) {
		const x = new Float64Array(2 * size);
		const y = new Float64Array(2 * size);
		const k = Math.sqrt(1 - rho * rho);
		for (let i = 0; i < 2 * size; i++) {
			const z1 = rng.normal();
			const z2 = rng.normal();
			x[i] = MU + SIGMA * z1;
			y[i] = MU + SIGMA * (rho * z1 + k * z2) + (i >= size ? lift : 0);
		}
		return { x, y };
	}
	/** Welch test on B − A for a pooled array (first n entries are A). */
	function test(v: ArrayLike<number>, size: number): TTestResult {
		const arr = Array.from(v);
		return twoSampleTTest(summarize(arr.slice(0, size)), summarize(arr.slice(size)));
	}
	function analyse(rng: Rng, size: number) {
		const { x, y } = simulate(rng, size);
		const c = cuped(y, x);
		return { x, y, c, raw: test(y, size), adj: test(c.adjusted, size) };
	}

	const sample = $derived(analyse(createRng(seed), n));

	function repeatExperiments() {
		const rng = createRng(seed);
		const raw: number[] = [];
		const adj: number[] = [];
		let sigRaw = 0;
		let sigAdj = 0;
		for (let i = 0; i < REPEATS; i++) {
			const r = analyse(rng, n);
			raw.push(r.raw.diff);
			adj.push(r.adj.diff);
			if (r.raw.pValue < ALPHA) sigRaw++;
			if (r.adj.pValue < ALPHA) sigAdj++;
		}
		rep = { raw, adj, sigRaw, sigAdj };
	}
	$effect(() => {
		void [n, rho, lift, seed];
		rep = null;
	});

	// --- Scatter ---
	const points = $derived.by(() => {
		const k = Math.min(n, MAX_POINTS);
		const ys = view === 'raw' ? sample.y : sample.c.adjusted;
		const mk = (off: number) =>
			Array.from({ length: k }, (_, i) => ({ x: sample.x[off + i], y: ys[off + i] }));
		return { a: mk(0), b: mk(n), k };
	});
	const mean = (v: ArrayLike<number>) => Array.from(v).reduce((s, a) => s + a, 0) / v.length;
	const mx = $derived(mean(sample.x));
	const my = $derived(mean(view === 'raw' ? sample.y : sample.c.adjusted));
	const clampV = (v: number) => Math.min(VIEW_MAX, Math.max(VIEW_MIN, v));
	const thetaLine = $derived(
		[VIEW_MIN, VIEW_MAX].map((x) => ({
			x,
			y: view === 'raw' ? my + sample.c.theta * (x - mx) : my
		}))
	);

	// --- Readouts ---
	const rhoSq = $derived(rho * rho);
	const sdRaw = $derived(SIGMA);
	const sdAdj = $derived(SIGMA * Math.sqrt(1 - rhoSq));
	const need = (sd: number) => (lift === 0 ? null : sampleSizeTwoMeans({ delta: lift, sd }));
	const needRaw = $derived(need(sdRaw));
	const needAdj = $derived(need(sdAdj));
	const showNeed = (v: number | null) => (v === null ? L.needNone : v.toLocaleString(lang));

	// --- Estimate chart for this sample ---
	const estRows = $derived([
		{ key: 'raw', label: L.raw, r: sample.raw, color: 'var(--series-3)' },
		{ key: 'adj', label: L.adj, r: sample.adj, color: 'var(--series-4)' }
	]);
	const estDomain = $derived.by((): [number, number] => {
		const vals = [lift, 0, ...estRows.flatMap((e) => e.r.ci)];
		const lo = Math.min(...vals);
		const hi = Math.max(...vals);
		const pad = (hi - lo) * 0.12 || 1;
		return [lo - pad, hi + pad];
	});

	// --- Repetition histogram ---
	const seRaw = $derived(SIGMA * Math.sqrt(2 / n));
	const histDomain = $derived<[number, number]>([lift - SPAN * seRaw, lift + SPAN * seRaw]);
	const binsOf = (vals: number[]) => {
		const [lo, hi] = histDomain;
		const w = (hi - lo) / BINS;
		const eps = w / 1e3;
		const inner = Array.from({ length: BINS - 1 }, (_, i) => lo + (i + 1) * w);
		return binValues(
			vals.map((v) => Math.min(hi - eps, Math.max(lo + eps, v))),
			inner,
			[lo, hi]
		).map((b) => ({ ...b, count: vals.length ? (b.count / vals.length) * 100 : 0 }));
	};
	const repBins = $derived(rep ? { raw: binsOf(rep.raw), adj: binsOf(rep.adj) } : null);
	const repYMax = $derived(
		repBins
			? Math.max(1, ...repBins.raw.map((b) => b.count), ...repBins.adj.map((b) => b.count)) * 1.15
			: 1
	);
	const repStats = $derived(
		rep
			? {
					sdRaw: sdOf(rep.raw),
					sdAdj: sdOf(rep.adj),
					powRaw: (rep.sigRaw / REPEATS) * 100,
					powAdj: (rep.sigAdj / REPEATS) * 100
				}
			: null
	);
	const outside = $derived(
		rep ? [...rep.raw, ...rep.adj].some((v) => v < histDomain[0] || v > histDomain[1]) : false
	);

	const legendItems = $derived([
		{ label: L.groupA, color: 'var(--series-1)', kind: 'dot' as const },
		{ label: L.groupB, color: 'var(--series-2)', kind: 'dot' as const },
		{
			label: view === 'raw' ? fill(L.thetaLine, { v: num(sample.c.theta, 2) }) : L.meanLine,
			color: 'var(--ink-2)',
			dashed: true
		}
	]);
	const repLegend = $derived([
		{ label: L.raw, color: 'var(--series-3)', kind: 'swatch' as const, opacity: 0.55 },
		{ label: L.adj, color: 'var(--series-4)', kind: 'swatch' as const, opacity: 0.55 },
		{ label: L.truth, color: 'var(--ink-2)', dashed: true }
	]);
</script>

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.rho}
			bind:value={rho}
			min={0}
			max={0.95}
			step={0.05}
			format={(v) => fmt(lang, v, 2)}
		/>
		<Slider
			label={L.effect}
			bind:value={lift}
			min={0}
			max={6}
			step={0.5}
			format={(v) => `${v > 0 ? '+' : '±'}${num(v, 1)}`}
		/>
		<Slider
			label={L.n}
			bind:value={nIdx}
			min={0}
			max={N_OPTIONS.length - 1}
			step={1}
			format={() => n.toLocaleString(lang)}
		/>
	</div>
	<div class="buttons">
		<Button variant="primary" onclick={() => (seed = randomSeed())}
			>{t(lang, 'controls.newSeed')}</Button
		>
		<span class="view">
			<span class="sub">{L.view}</span>
			<SegmentedControl
				label={L.view}
				bind:value={view}
				options={[
					{ value: 'raw', label: L.viewRaw },
					{ value: 'adj', label: L.viewAdj }
				]}
			/>
		</span>
	</div>

	<Legend items={legendItems} />
	<Chart label={view === 'raw' ? L.scatterChart : L.scatterChartAdj} height={320}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([VIEW_MIN, VIEW_MAX]).range([0, innerWidth])}
			{@const y = scaleLinear()
				.domain([VIEW_MIN, VIEW_MAX + 10])
				.range([innerHeight, 0])}
			<AxisY
				scale={y}
				{innerWidth}
				label={view === 'raw' ? L.yAxis : L.yAxisAdj}
				format={(v) => fmt(lang, v, 0)}
			/>
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => fmt(lang, v, 0)} />
			{#each [{ pts: points.a, color: 'var(--series-1)' }, { pts: points.b, color: 'var(--series-2)' }] as g (g.color)}
				{#each g.pts as p, i (i)}
					<circle cx={x(clampV(p.x))} cy={y(clampV(p.y))} r="3" fill={g.color} fill-opacity="0.5" />
				{/each}
			{/each}
			<Line points={thetaLine} xScale={x} yScale={y} color="var(--ink-2)" dashed />
		{/snippet}
	</Chart>
	{#if n > MAX_POINTS}
		<p class="sub caption">{fill(L.thinned, { k: points.k, n: n.toLocaleString(lang) })}</p>
	{/if}

	<div class="board tabular">
		<section class="card">
			<dl>
				<dt>{L.theta}</dt>
				<dd class="big">{num(sample.c.theta, 2)}</dd>
				<dt>{L.r2}</dt>
				<dd>{num(sample.c.varianceReduction, 2)}</dd>
				<dt>{L.vr}</dt>
				<dd>{pct(sample.c.varianceReduction * 100)}</dd>
			</dl>
			<p class="sub">{fill(L.vrNote, { v: num(1 - rhoSq, 2) })}</p>
		</section>
		<section class="card">
			<dl>
				<dt>{L.needRaw}</dt>
				<dd class="big">{showNeed(needRaw)}</dd>
				<dt>{L.needCuped}</dt>
				<dd class="big good">{showNeed(needAdj)}</dd>
			</dl>
			<p class="sub">{L.needNote}</p>
		</section>
	</div>

	<h3 class="rep-title">{L.resultTitle}</h3>
	<div class="board tabular two">
		{#each estRows as e (e.key)}
			{@const sig = e.r.pValue < ALPHA}
			<section class="card" class:sig>
				<h3><span class="swatch" style:background={e.color}></span>{e.label}</h3>
				<dl>
					<dt>{L.diff}</dt>
					<dd class="big">{signed(e.r.diff, 2)} {L.minutes}</dd>
					<dt>{L.ci}</dt>
					<dd>{signed(e.r.ci[0], 2)} … {signed(e.r.ci[1], 2)}</dd>
					<dt>{L.width}</dt>
					<dd>{num(e.r.ci[1] - e.r.ci[0], 2)}</dd>
					<dt>{L.pValue}</dt>
					<dd>{fmtP(e.r.pValue)}</dd>
				</dl>
				<p class="verdict" role="status">
					<span aria-hidden="true">{sig ? '✓' : '–'}</span>
					{sig ? L.sig : L.notSig}
				</p>
			</section>
		{/each}
	</div>
	<Chart label={L.estChart} height={170} margin={{ top: 12, right: 24, bottom: 44, left: 24 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain(estDomain).range([0, innerWidth])}
			<AxisX scale={x} {innerHeight} label={L.estAxis} format={(v) => fmt(lang, v, 1)} />
			<line x1={x(0)} x2={x(0)} y1={0} y2={innerHeight} stroke="var(--axis)" stroke-width="1.5" />
			<RuleX value={lift} xScale={x} {innerHeight} color="var(--ink-2)" />
			{#each estRows as e, i (e.key)}
				{@const cy = innerHeight * (0.3 + 0.4 * i)}
				<text class="rowlabel" x={x(e.r.ci[0])} y={cy - 12}>{e.label}</text>
				<line
					x1={x(e.r.ci[0])}
					x2={x(e.r.ci[1])}
					y1={cy}
					y2={cy}
					stroke={e.color}
					stroke-width="3"
					stroke-linecap="round"
				/>
				<circle
					cx={x(e.r.diff)}
					{cy}
					r="5.5"
					fill={e.color}
					stroke="var(--surface)"
					stroke-width="1.5"
				/>
			{/each}
		{/snippet}
	</Chart>
	<p class="sub caption">
		{L.truth}: {signed(lift, 1)}
		{L.minutes} · {L.zero}: 0
	</p>

	<h3 class="rep-title">{fill(L.repTitle, { k: REPEATS.toLocaleString(lang) })}</h3>
	<p class="sub">{fill(L.repIntro, { k: REPEATS.toLocaleString(lang) })}</p>
	<div class="buttons">
		<Button variant="primary" onclick={repeatExperiments}>
			{fill(L.repeat, { k: REPEATS.toLocaleString(lang) })}
		</Button>
		<Button onclick={() => (rep = null)} disabled={!rep}>{L.reset}</Button>
	</div>

	{#if rep && repBins && repStats}
		<div class="board tabular two">
			{#each [{ key: 'raw', label: L.raw, color: 'var(--series-3)', sd: repStats.sdRaw, pow: repStats.powRaw }, { key: 'adj', label: L.adj, color: 'var(--series-4)', sd: repStats.sdAdj, pow: repStats.powAdj }] as g (g.key)}
				<section class="card">
					<h3><span class="swatch" style:background={g.color}></span>{g.label}</h3>
					<dl>
						<dt>{L.spread}</dt>
						<dd>{num(g.sd, 2)}</dd>
						<dt>{L.power}</dt>
						<dd class="big">{pct(g.pow)}</dd>
					</dl>
				</section>
			{/each}
		</div>
		<p class="sub">
			{fill(L.ratioVar, { v: num((repStats.sdAdj / repStats.sdRaw) ** 2, 2) })}
		</p>
		<Legend items={repLegend} />
		{#each [{ key: 'raw', bins: repBins.raw, color: 'var(--series-3)', label: L.raw }, { key: 'adj', bins: repBins.adj, color: 'var(--series-4)', label: L.adj }] as g (g.key)}
			<Chart label={`${L.repChart} (${g.label})`} height={190}>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear().domain(histDomain).range([0, innerWidth])}
					{@const y = scaleLinear().domain([0, repYMax]).range([innerHeight, 0])}
					<AxisY scale={y} {innerWidth} label={L.repY} format={(v) => fmt(lang, v, 0)} />
					<AxisX scale={x} {innerHeight} label={L.repAxis} format={(v) => fmt(lang, v, 1)} />
					<Histogram bins={g.bins} xScale={x} yScale={y} color={g.color} />
					<RuleX value={lift} xScale={x} {innerHeight} color="var(--ink-2)" />
					<text class="rowlabel" x={6} y={12}>{g.label}</text>
				{/snippet}
			</Chart>
		{/each}
		{#if outside}<p class="sub caption">{L.tailNote}</p>{/if}
	{:else}
		<p class="sub">{fill(L.repNone, { k: REPEATS.toLocaleString(lang) })}</p>
	{/if}
</div>

<PythonPanel code={python({ rho, effect: lift, n, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem 1rem;
		align-items: center;
	}
	.view {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
	}
	.board {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
		border: 1px solid transparent;
	}
	.card h3 {
		font-size: 0.95rem;
		margin: 0 0 0.35rem;
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}
	.rep-title {
		font-size: 1.05rem;
		margin: 0.5rem 0 0;
	}
	.swatch {
		width: 12px;
		height: 12px;
		border-radius: 3px;
	}
	dl {
		display: grid;
		grid-template-columns: 1fr auto;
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
	.good {
		color: var(--good);
	}
	.big {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 700;
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.caption {
		margin: 0;
	}
	.verdict {
		margin: 0.5rem 0 0;
		font-weight: 700;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.card.sig {
		border-color: var(--good);
	}
	.card.sig .verdict {
		color: var(--good);
	}
	:global(.rowlabel) {
		font-size: 12px;
		fill: var(--ink-2);
	}
	@media (max-width: 560px) {
		.board {
			grid-template-columns: 1fr;
		}
		.board.two {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
