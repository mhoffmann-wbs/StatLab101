<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { normal } from '#lib/stats/distributions.ts';
	import { criticalValues, pValue, type Alternative } from '#lib/stats/tests.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const BATCH = 1000;
	const MAX_SIMS = 10000;
	const SPAN = 4.5; // x axis (and histogram) covers ±SPAN standard errors at least
	const BIN_W = 0.25; // bin width in standard errors
	const EPS = 1e-9;

	const text = {
		en: {
			rate: 'Baseline conversion rate',
			n: 'Users per group n',
			diff: 'Observed difference B − A',
			alternative: 'Alternative hypothesis',
			twoSided: 'two-sided',
			greater: 'B better than A',
			alpha: 'Significance level α',
			simulate: 'Simulate {k} A/A tests',
			simulateMore: 'Simulate {k} more',
			maxReached: 'Maximum of {k} reached',
			reset: 'Clear simulations',
			calculated: 'Calculated p-value',
			calculatedSub: 'from the null distribution (normal curve)',
			simulated: 'Simulated',
			simulatedSub: '{x} of {n} A/A tests were at least this extreme',
			simulatedNone: 'Press “Simulate A/A tests” to compare.',
			se: 'Standard error under H₀',
			z: 'z = difference ÷ SE₀',
			significant: 'Significant at α = {a}',
			notSignificant: 'Not significant at α = {a}',
			pp: 'pp',
			observed: 'observed {d}',
			nullCurve: 'null distribution (A = B)',
			simHist: 'simulated A/A tests',
			simHistExtreme: 'simulated, at least as extreme',
			critical: 'critical value for α',
			pArea: 'p-value area',
			rejection: 'rejection region',
			xAxis: 'Observed difference B − A (percentage points)',
			yAxis: 'Density',
			tipDiff: 'B − A: {d}',
			tipZ: 'z = {z}',
			tipDensity: 'density {v}',
			chart:
				'Distribution of the difference between B and A if both groups were identical, with the observed difference, the p-value area, the rejection region and simulated A/A tests'
		},
		de: {
			rate: 'Basis-Conversion-Rate',
			n: 'Nutzer pro Gruppe n',
			diff: 'Beobachteter Unterschied B − A',
			alternative: 'Alternativhypothese',
			twoSided: 'zweiseitig',
			greater: 'B besser als A',
			alpha: 'Signifikanzniveau α',
			simulate: '{k} A/A-Tests simulieren',
			simulateMore: '{k} weitere simulieren',
			maxReached: 'Maximum von {k} erreicht',
			reset: 'Simulationen löschen',
			calculated: 'Berechneter p-Wert',
			calculatedSub: 'aus der Nullverteilung (Normalkurve)',
			simulated: 'Simuliert',
			simulatedSub: '{x} von {n} A/A-Tests waren mindestens so extrem',
			simulatedNone: 'Drücke „A/A-Tests simulieren“, um zu vergleichen.',
			se: 'Standardfehler unter H₀',
			z: 'z = Unterschied ÷ SE₀',
			significant: 'Signifikant bei α = {a}',
			notSignificant: 'Nicht signifikant bei α = {a}',
			pp: 'Pp.',
			observed: 'beobachtet {d}',
			nullCurve: 'Nullverteilung (A = B)',
			simHist: 'simulierte A/A-Tests',
			simHistExtreme: 'simuliert, mindestens so extrem',
			critical: 'kritischer Wert für α',
			pArea: 'p-Wert-Fläche',
			rejection: 'Ablehnungsbereich',
			xAxis: 'Beobachteter Unterschied B − A (Prozentpunkte)',
			yAxis: 'Dichte',
			tipDiff: 'B − A: {d}',
			tipZ: 'z = {z}',
			tipDensity: 'Dichte {v}',
			chart:
				'Verteilung des Unterschieds zwischen B und A, wenn beide Gruppen identisch wären, mit beobachtetem Unterschied, p-Wert-Fläche, Ablehnungsbereich und simulierten A/A-Tests'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let ratePct = $state(10);
	let n = $state(5000);
	let diffPp = $state(0.8);
	let alternative = $state<'two-sided' | 'greater'>('two-sided');
	let alpha = $state(0.05);
	let seed = $state(42);
	let hoverX = $state<number | null>(null);

	// Simulated A/A differences B − A in percentage points. Not reactive inside: replaced as a whole.
	let sims = $state.raw<number[]>([]);
	let rng: Rng | undefined;

	const rate = $derived(ratePct / 100);
	const alt = $derived<Alternative>(alternative);

	const pct = (v: number, digits = 1) => `${fmt(lang, v, digits)} %`;
	const pp = (v: number, digits = 2) =>
		`${v > EPS ? '+' : v < -EPS ? '−' : '±'}${fmt(lang, Math.abs(v), digits)} ${L.pp}`;
	const fmtP = (p: number) =>
		p < 0.0001 ? `< ${fmt(lang, 0.01, 2)} %` : pct(p * 100, p < 0.01 ? 2 : 1);

	// Null distribution of the difference in percentage points: H₀ means both groups convert at `rate`.
	const se = $derived(Math.sqrt((2 * rate * (1 - rate)) / n) * 100);
	const nullDist = $derived(normal(0, se));
	const z = $derived(diffPp / se);
	const p = $derived(pValue(z, normal(), alt));
	const significant = $derived(p < alpha);
	const crit = $derived.by(() => {
		const c = criticalValues(normal(), alpha, alt);
		return { lower: c.lower * se, upper: c.upper * se };
	});

	// Simulation. Changing n or the baseline makes old simulations meaningless, so they are cleared.
	function clearSims() {
		sims = [];
		rng = undefined;
	}
	$effect(() => {
		void [rate, n];
		clearSims();
	});
	function simulate() {
		rng ??= createRng(seed);
		const next = sims.slice();
		const k = Math.min(BATCH, MAX_SIMS - next.length);
		for (let i = 0; i < k; i++) {
			const a = rng.binomial(n, rate);
			const b = rng.binomial(n, rate);
			next.push(((b - a) / n) * 100);
		}
		sims = next;
	}
	function newRun() {
		seed = randomSeed();
		clearSims();
	}

	const isExtreme = (d: number) =>
		alternative === 'greater' ? d >= diffPp - EPS : Math.abs(d) >= Math.abs(diffPp) - EPS;
	const extremeCount = $derived(sims.filter(isExtreme).length);
	const simShare = $derived(sims.length ? extremeCount / sims.length : 0);

	// Histogram on a grid of fixed width in SE units, symmetric around 0.
	const binK = Math.ceil(SPAN / BIN_W);
	const bins = $derived.by(() => {
		const w = BIN_W * se;
		const edges = Array.from({ length: 2 * binK + 1 }, (_, i) => (i - binK) * w);
		return binValues(sims, edges.slice(1, -1), [edges[0], edges.at(-1)!]).map((b) => ({
			...b,
			count: sims.length ? b.count / (sims.length * (b.x1 - b.x0)) : 0
		}));
	});
	const binExtreme = (b: { x0: number; x1: number }) => {
		const c = (b.x0 + b.x1) / 2;
		return alternative === 'greater' ? c >= diffPp : Math.abs(c) >= Math.abs(diffPp);
	};

	const halfWidth = $derived(Math.max(SPAN * se, Math.abs(diffPp) * 1.15 + 0.05));
	const yMax = $derived(Math.max(nullDist.pdf(0), ...bins.map((b) => b.count)) * 1.25);

	const alphaOptions = [0.1, 0.05, 0.01].map((a) => ({ value: a, label: fmt(lang, a, 2) }));
	const altOptions = $derived([
		{ value: 'two-sided' as const, label: L.twoSided },
		{ value: 'greater' as const, label: L.greater }
	]);

	const pTail = $derived.by(() => {
		const a = Math.abs(diffPp);
		return alternative === 'greater'
			? [{ from: diffPp, to: Infinity }]
			: [
					{ from: -Infinity, to: -a },
					{ from: a, to: Infinity }
				];
	});
	const rejection = $derived(
		alternative === 'greater'
			? [{ from: crit.upper, to: Infinity }]
			: [
					{ from: -Infinity, to: crit.lower },
					{ from: crit.upper, to: Infinity }
				]
	);

	const critValues = $derived(alternative === 'greater' ? [crit.upper] : [crit.lower, crit.upper]);
</script>

{#snippet swatch(color: string, opacity: number, outline: boolean)}
	<svg width="18" height="12" aria-hidden="true">
		<rect
			x="1"
			y="1"
			width="16"
			height="10"
			rx="2"
			fill={outline ? 'none' : color}
			fill-opacity={opacity}
			stroke={outline ? color : 'none'}
			stroke-dasharray={outline ? '3 2' : undefined}
		/>
	</svg>
{/snippet}

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.rate}
			bind:value={ratePct}
			min={2}
			max={30}
			step={0.5}
			format={(v) => pct(v)}
		/>
		<Slider
			label={L.n}
			bind:value={n}
			min={500}
			max={20000}
			step={500}
			format={(v) => v.toLocaleString(lang)}
		/>
		<Slider label={L.diff} bind:value={diffPp} min={-2} max={2} step={0.05} format={(v) => pp(v)} />
		<div class="seg">
			<span class="label">{L.alternative}</span>
			<SegmentedControl label={L.alternative} options={altOptions} bind:value={alternative} />
		</div>
		<div class="seg">
			<span class="label">{L.alpha}</span>
			<SegmentedControl label={L.alpha} options={alphaOptions} bind:value={alpha} />
		</div>
	</div>

	<div class="board tabular">
		<section class="card" class:sig={significant}>
			<h3>{L.calculated}</h3>
			<p class="big">p {p < 0.0001 ? '' : '= '}{fmtP(p)}</p>
			<p class="sub">{L.calculatedSub}</p>
			<p class="sub">
				{L.se}: {fmt(lang, se, 3)}
				{L.pp} · z = {fmt(lang, z, 2)}
			</p>
			<p class="verdict" role="status">
				<span aria-hidden="true">{significant ? '✓' : '–'}</span>
				{fill(significant ? L.significant : L.notSignificant, { a: fmt(lang, alpha, 2) })}
			</p>
		</section>
		<section class="card">
			<h3>{L.simulated}</h3>
			{#if sims.length}
				<p class="big">{pct(simShare * 100, simShare > 0 && simShare < 0.01 ? 2 : 1)}</p>
				<p class="sub">
					{fill(L.simulatedSub, {
						x: extremeCount.toLocaleString(lang),
						n: sims.length.toLocaleString(lang)
					})}
				</p>
			{:else}
				<p class="big">–</p>
				<p class="sub">{L.simulatedNone}</p>
			{/if}
		</section>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={simulate} disabled={sims.length >= MAX_SIMS}>
			{sims.length
				? sims.length >= MAX_SIMS
					? fill(L.maxReached, { k: MAX_SIMS.toLocaleString(lang) })
					: fill(L.simulateMore, { k: BATCH.toLocaleString(lang) })
				: fill(L.simulate, { k: BATCH.toLocaleString(lang) })}
		</Button>
		<Button onclick={clearSims} disabled={!sims.length}>{L.reset}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.nullCurve, color: 'var(--series-1)' },
				{ label: fill(L.observed, { d: pp(diffPp) }), color: 'var(--ink)' },
				{ label: L.critical, color: 'var(--ink-2)', dashed: true }
			]}
		/>
		<ul class="swatches">
			<li>{@render swatch('var(--series-2)', 0.5, false)}<span>{L.pArea}</span></li>
			<li>{@render swatch('var(--ink-2)', 0.35, false)}<span>{L.rejection}</span></li>
			{#if sims.length}
				<li>{@render swatch('var(--series-1)', 0.35, false)}<span>{L.simHist}</span></li>
				<li>{@render swatch('var(--series-2)', 0.6, false)}<span>{L.simHistExtreme}</span></li>
			{/if}
		</ul>
	</div>

	<Chart label={L.chart} height={340}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([-halfWidth, halfWidth]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v, 1)} />
			<AxisX
				scale={x}
				{innerHeight}
				label={L.xAxis}
				format={(v) => fmt(lang, v, Math.abs(halfWidth) < 1 ? 2 : 1)}
			/>
			<g opacity={0.35}>
				<DensityCurve
					fn={(v) => nullDist.pdf(v)}
					xScale={x}
					yScale={y}
					color="none"
					shade={rejection.map((r) => ({ ...r, color: 'var(--ink-2)' }))}
				/>
			</g>
			<g opacity={0.35}>
				<Histogram {bins} xScale={x} yScale={y} color="var(--series-1)" />
			</g>
			{#if sims.length}
				<Histogram bins={bins.filter(binExtreme)} xScale={x} yScale={y} color="var(--series-2)" />
			{/if}
			<DensityCurve
				fn={(v) => nullDist.pdf(v)}
				xScale={x}
				yScale={y}
				shade={pTail.map((r) => ({ ...r, color: 'var(--series-2)' }))}
			/>
			{#each critValues as c (c)}
				<RuleX value={c} xScale={x} {innerHeight} />
			{/each}
			<RuleX
				value={diffPp}
				xScale={x}
				{innerHeight}
				dashed={false}
				color="var(--ink)"
				label={fill(L.observed, { d: pp(diffPp) })}
			/>
			{#if hoverX !== null}
				{@const hx = x(hoverX)}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<Tooltip
					x={hx}
					y={y(nullDist.pdf(hoverX)) + 30}
					{innerWidth}
					lines={[
						fill(L.tipDiff, { d: pp(hoverX) }),
						fill(L.tipZ, { z: fmt(lang, hoverX / se, 2) }),
						fill(L.tipDensity, { v: fmt(lang, nullDist.pdf(hoverX), 2) })
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>
</div>

<PythonPanel code={python({ rate, n, diffPp, alternative, alpha, seed, sims: sims.length })} />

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
	.seg {
		display: grid;
		gap: 0.25rem;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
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
		margin: 0 0 0.25rem;
	}
	.big {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 700;
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.8rem;
		color: var(--ink-2);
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
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
	}
	.swatches {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.swatches li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.crosshair {
		stroke: var(--axis);
	}
	@media (max-width: 560px) {
		.board {
			grid-template-columns: 1fr;
		}
	}
</style>
