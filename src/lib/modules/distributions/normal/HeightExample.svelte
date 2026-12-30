<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { normal } from '#lib/stats/distributions.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'height' | 'scores' | 'measurement' } = $props();

	const X_MIN = 120;
	const X_MAX = 225;
	const Y_MAX = 0.15;
	const N_PEOPLE = 1000;
	const BIN = 2.5;

	type Mode = 'between' | 'below' | 'above';
	type Band = 0 | 1 | 2 | 3;

	const text = {
		en: {
			mu: 'Mean μ',
			sigma: 'Standard deviation σ',
			cm: 'cm',
			mode: 'Probability that a person is …',
			between: 'between a and b',
			below: 'below a',
			above: 'above b',
			limitA: 'Limit a',
			limitB: 'Limit b',
			band: 'Show the 68–95–99.7 band',
			off: 'off',
			draw: 'Draw 1,000 people',
			clear: 'Clear sample',
			density: 'Density',
			xAxis: 'Height (cm)',
			curve: 'Normal curve N(μ, σ)',
			swProb: 'selected probability',
			swBand: 'band μ ± kσ',
			sample: 'sample of 1,000 people',
			probCard: 'Selected probability',
			probBetween: 'P({a} ≤ X ≤ {b})',
			probBelow: 'P(X ≤ {a})',
			probAbove: 'P(X ≥ {b})',
			inSample: 'in the sample: {v}',
			bandCard: 'Band μ ± {k}σ',
			bandRange: '{lo} to {hi} cm',
			bandTheory: 'theory {v}',
			bandSample: 'sample {v}',
			noSample: 'Draw people to compare.',
			zTitle: 'Standardised: z = (x − μ) / σ',
			zA: 'a = {x} cm → z = {z}',
			zB: 'b = {x} cm → z = {z}',
			zProb: 'same area on N(0, 1): {v}',
			zAxis: 'z (standard deviations from the mean)',
			tipX: 'Height {x} cm',
			tipD: 'Density {v}',
			tipP: 'Percentile {v}',
			tipZ: 'z = {z}',
			chart:
				'Normal density curve of adult body height with the selected probability shaded, an optional band around the mean and an optional histogram of 1,000 sampled people',
			zChart:
				'Standard normal density curve with the same probability shaded, showing the standardised version of the selected area'
		},
		de: {
			mu: 'Mittelwert μ',
			sigma: 'Standardabweichung σ',
			cm: 'cm',
			mode: 'Wahrscheinlichkeit, dass eine Person …',
			between: 'zwischen a und b liegt',
			below: 'unter a liegt',
			above: 'über b liegt',
			limitA: 'Grenze a',
			limitB: 'Grenze b',
			band: '68-95-99,7-Band anzeigen',
			off: 'aus',
			draw: '1.000 Personen ziehen',
			clear: 'Stichprobe löschen',
			density: 'Dichte',
			xAxis: 'Körpergröße (cm)',
			curve: 'Normalverteilung N(μ, σ)',
			swProb: 'gewählte Wahrscheinlichkeit',
			swBand: 'Band μ ± kσ',
			sample: 'Stichprobe von 1.000 Personen',
			probCard: 'Gewählte Wahrscheinlichkeit',
			probBetween: 'P({a} ≤ X ≤ {b})',
			probBelow: 'P(X ≤ {a})',
			probAbove: 'P(X ≥ {b})',
			inSample: 'in der Stichprobe: {v}',
			bandCard: 'Band μ ± {k}σ',
			bandRange: '{lo} bis {hi} cm',
			bandTheory: 'Theorie {v}',
			bandSample: 'Stichprobe {v}',
			noSample: 'Zieh Personen, um zu vergleichen.',
			zTitle: 'Standardisiert: z = (x − μ) / σ',
			zA: 'a = {x} cm → z = {z}',
			zB: 'b = {x} cm → z = {z}',
			zProb: 'gleiche Fläche unter N(0, 1): {v}',
			zAxis: 'z (Standardabweichungen vom Mittelwert)',
			tipX: 'Größe {x} cm',
			tipD: 'Dichte {v}',
			tipP: 'Perzentil {v}',
			tipZ: 'z = {z}',
			chart:
				'Dichtekurve der Normalverteilung für die Körpergröße Erwachsener mit der gewählten Wahrscheinlichkeit schattiert, optionalem Band um den Mittelwert und optionalem Histogramm von 1.000 gezogenen Personen',
			zChart:
				'Dichtekurve der Standardnormalverteilung mit derselben schattierten Wahrscheinlichkeit, die die standardisierte Version der gewählten Fläche zeigt'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const cm = (v: number) => `${fmt(lang, v, 0)} ${L.cm}`;

	let mu = $state(172);
	let sigma = $state(9);
	let mode = $state<Mode>('between');
	let a = $state(165);
	let b = $state(180);
	let band = $state<Band>(0);
	let seed = $state(42);
	// Standard-normal draws; heights are mu + sigma * z, so the same people follow μ and σ.
	let zs = $state.raw<number[]>([]);
	let hoverX = $state<number | null>(null);

	$effect(() => {
		if (mode === 'between' && a > b) b = a;
	});

	const dist = $derived(normal(mu, sigma));
	const std = normal();

	const range = $derived(
		mode === 'below'
			? { from: -Infinity, to: a }
			: mode === 'above'
				? { from: b, to: Infinity }
				: { from: a, to: b }
	);
	const prob = $derived(
		mode === 'below' ? dist.cdf(a) : mode === 'above' ? dist.sf(b) : dist.cdf(b) - dist.cdf(a)
	);
	const zA = $derived((a - mu) / sigma);
	const zB = $derived((b - mu) / sigma);
	const zRange = $derived({
		from: range.from === -Infinity ? -Infinity : (range.from - mu) / sigma,
		to: range.to === Infinity ? Infinity : (range.to - mu) / sigma
	});
	const zProb = $derived(
		mode === 'below' ? std.cdf(zA) : mode === 'above' ? std.sf(zB) : std.cdf(zB) - std.cdf(zA)
	);

	const people = $derived(zs.map((z) => mu + sigma * z));
	const sharePeople = (lo: number, hi: number) =>
		people.length ? people.filter((x) => x >= lo && x <= hi).length / people.length : 0;
	const probSample = $derived(sharePeople(range.from, range.to));

	const bandLo = $derived(mu - band * sigma);
	const bandHi = $derived(mu + band * sigma);
	const bandTheory = $derived(band ? std.cdf(band) - std.cdf(-band) : 0);
	const bandSample = $derived(sharePeople(bandLo, bandHi));

	const bins = $derived.by(() => {
		const edges = Array.from(
			{ length: (X_MAX - X_MIN) / BIN - 1 },
			(_, i) => X_MIN + BIN * (i + 1)
		);
		return binValues(people, edges, [X_MIN, X_MAX]).map((d) => ({
			...d,
			count: d.count / (N_PEOPLE * BIN)
		}));
	});

	let rng: Rng | undefined;
	function draw() {
		rng ??= createRng(seed);
		const r = rng;
		zs = Array.from({ length: N_PEOPLE }, () => r.normal());
	}
	function newRun() {
		seed = randomSeed();
		rng = undefined;
		zs = [];
	}

	const modeOptions = $derived([
		{ value: 'between' as const, label: L.between },
		{ value: 'below' as const, label: L.below },
		{ value: 'above' as const, label: L.above }
	]);
	const bandOptions = $derived(
		([0, 1, 2, 3] as const).map((k) => ({ value: k, label: k ? `±${k}σ` : L.off }))
	);
	const probLabel = $derived(
		fill(mode === 'between' ? L.probBetween : mode === 'below' ? L.probBelow : L.probAbove, {
			a: fmt(lang, a, 0),
			b: fmt(lang, b, 0)
		})
	);
</script>

{#snippet swatch(color: string, opacity: number)}
	<svg width="18" height="12" aria-hidden="true">
		<rect x="1" y="1" width="16" height="10" rx="2" fill={color} fill-opacity={opacity} />
	</svg>
{/snippet}

<div class="panel sim">
	<ExampleSwitch bind:example />
	<div class="controls">
		<Slider label={L.mu} bind:value={mu} min={150} max={195} step={1} format={(v) => cm(v)} />
		<Slider
			label={L.sigma}
			bind:value={sigma}
			min={3}
			max={20}
			step={0.5}
			format={(v) => `${fmt(lang, v, 1)} ${L.cm}`}
		/>
		<div class="seg wide">
			<span class="label">{L.mode}</span>
			<SegmentedControl label={L.mode} options={modeOptions} bind:value={mode} />
		</div>
		{#if mode !== 'above'}
			<Slider
				label={L.limitA}
				bind:value={a}
				min={X_MIN}
				max={mode === 'between' ? b : X_MAX}
				step={1}
				format={(v) => cm(v)}
			/>
		{/if}
		{#if mode !== 'below'}
			<Slider
				label={L.limitB}
				bind:value={b}
				min={mode === 'between' ? a : X_MIN}
				max={X_MAX}
				step={1}
				format={(v) => cm(v)}
			/>
		{/if}
		<div class="seg">
			<span class="label">{L.band}</span>
			<SegmentedControl label={L.band} options={bandOptions} bind:value={band} />
		</div>
	</div>

	<div class="legend">
		<Legend items={[{ label: L.curve, color: 'var(--series-1)' }]} />
		<ul class="swatches">
			<li>{@render swatch('var(--series-1)', 0.45)}<span>{L.swProb}</span></li>
			{#if band}<li>{@render swatch('var(--series-2)', 0.3)}<span>{L.swBand}</span></li>{/if}
			{#if zs.length}<li>{@render swatch('var(--ink-2)', 0.3)}<span>{L.sample}</span></li>{/if}
		</ul>
	</div>

	<Chart label={L.chart} height={340}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([X_MIN, X_MAX]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, Y_MAX]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.density} format={(v) => fmt(lang, v, 2)} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => fmt(lang, v, 0)} />
			{#if zs.length}
				<g opacity={0.3}>
					<Histogram {bins} xScale={x} yScale={y} color="var(--ink-2)" />
				</g>
			{/if}
			{#if band}
				<g opacity={0.65}>
					<DensityCurve
						fn={(v) => dist.pdf(v)}
						xScale={x}
						yScale={y}
						color="none"
						shade={[{ from: bandLo, to: bandHi, color: 'var(--series-2)' }]}
					/>
				</g>
				<RuleX value={bandLo} xScale={x} {innerHeight} />
				<RuleX value={bandHi} xScale={x} {innerHeight} />
				<text x={x(mu)} y={11} text-anchor="middle" class="band-label">
					±{band}σ ≈ {pct(bandTheory)}
				</text>
			{/if}
			<DensityCurve
				fn={(v) => dist.pdf(v)}
				xScale={x}
				yScale={y}
				color="var(--series-1)"
				shade={[{ ...range, color: 'var(--series-1)' }]}
			/>
			{@const mid = x((Math.max(X_MIN, range.from) + Math.min(X_MAX, range.to)) / 2)}
			<text x={mid} y={innerHeight - 8} text-anchor="middle" class="prob-label">
				{pct(prob)}
			</text>
			{#if hoverX !== null && hoverX >= X_MIN && hoverX <= X_MAX}
				{@const hx = x(hoverX)}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<circle cx={hx} cy={y(dist.pdf(hoverX))} r={4} fill="var(--series-1)" />
				<Tooltip
					x={hx}
					y={y(dist.pdf(hoverX)) + 70}
					{innerWidth}
					lines={[
						fill(L.tipX, { x: fmt(lang, hoverX, 1) }),
						fill(L.tipD, { v: fmt(lang, dist.pdf(hoverX), 3) }),
						fill(L.tipP, { v: pct(dist.cdf(hoverX)) }),
						fill(L.tipZ, { z: fmt(lang, (hoverX - mu) / sigma, 2) })
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>

	<div class="buttons">
		<Button variant="primary" onclick={draw}>{L.draw}</Button>
		<Button onclick={() => (zs = [])} disabled={!zs.length}>{L.clear}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<div class="board tabular">
		<section class="card">
			<h3>{L.probCard}</h3>
			<p class="big prob">{pct(prob, 2)}</p>
			<p class="sub">{probLabel}</p>
			{#if zs.length}<p class="sub">{fill(L.inSample, { v: pct(probSample) })}</p>{/if}
		</section>
		{#if band}
			<section class="card">
				<h3>{fill(L.bandCard, { k: band })}</h3>
				<p class="big band">{pct(bandTheory, 2)}</p>
				<p class="sub">
					{fill(L.bandRange, { lo: fmt(lang, bandLo, 1), hi: fmt(lang, bandHi, 1) })}
				</p>
				<p class="sub">
					{zs.length
						? `${fill(L.bandTheory, { v: pct(bandTheory) })} · ${fill(L.bandSample, { v: pct(bandSample) })}`
						: L.noSample}
				</p>
			</section>
		{/if}
	</div>

	<h3 class="chart-title">{L.zTitle}</h3>
	<div class="zrow">
		<ul class="zlist tabular">
			{#if mode !== 'above'}<li>{fill(L.zA, { x: fmt(lang, a, 0), z: fmt(lang, zA, 2) })}</li>{/if}
			{#if mode !== 'below'}<li>{fill(L.zB, { x: fmt(lang, b, 0), z: fmt(lang, zB, 2) })}</li>{/if}
			<li><strong>{fill(L.zProb, { v: pct(zProb, 2) })}</strong></li>
		</ul>
		<Chart label={L.zChart} height={200}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([-4, 4]).range([0, innerWidth])}
				{@const y = scaleLinear().domain([0, 0.45]).range([innerHeight, 0])}
				<AxisY
					scale={y}
					{innerWidth}
					label={L.density}
					tickValues={[0, 0.2, 0.4]}
					format={(v) => fmt(lang, v, 1)}
				/>
				<AxisX scale={x} {innerHeight} label={L.zAxis} format={(v) => fmt(lang, v, 0)} />
				<DensityCurve
					fn={(v) => std.pdf(v)}
					xScale={x}
					yScale={y}
					color="var(--series-1)"
					shade={[{ ...zRange, color: 'var(--series-1)' }]}
				/>
				{@const zmid = x((Math.max(-4, zRange.from) + Math.min(4, zRange.to)) / 2)}
				<text x={zmid} y={innerHeight - 8} text-anchor="middle" class="prob-label">
					{pct(zProb)}
				</text>
			{/snippet}
		</Chart>
	</div>
</div>

<PythonPanel code={python({ mu, sigma, mode, a, b, band, seed })} />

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
	.seg.wide {
		grid-column: 1 / -1;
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
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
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
	.big.prob {
		border-left: 4px solid var(--series-1);
	}
	.big.band {
		border-left: 4px solid var(--series-2);
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.8rem;
		color: var(--ink-2);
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
	.chart-title {
		font-size: 1rem;
		margin: 0.5rem 0 0;
	}
	.zrow {
		display: grid;
		grid-template-columns: minmax(180px, 1fr) minmax(0, 2fr);
		gap: 0.5rem 1.5rem;
		align-items: center;
	}
	.zlist {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.4rem;
		font-size: 0.95rem;
	}
	.crosshair {
		stroke: var(--axis);
	}
	.band-label {
		font-size: 12px;
		fill: var(--ink-2);
	}
	.prob-label {
		font-size: 13px;
		font-weight: 700;
		fill: var(--ink);
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 3px;
	}
	@media (max-width: 560px) {
		.zrow {
			grid-template-columns: 1fr;
		}
	}
</style>
