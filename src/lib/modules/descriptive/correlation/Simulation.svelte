<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { correlation, mean } from '#lib/stats/descriptive.ts';
	import { randomSeed } from '#lib/stats/rng.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import DraggablePoints from '#lib/viz/DraggablePoints.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import { generatePoints, referenceThumbs, X_DOMAIN, Y_DOMAIN, type Pt } from './data.ts';

	const DEFAULT_RHO = 0.6;
	const DEFAULT_N = 30;

	const text = {
		en: {
			rho: 'Target correlation ρ',
			n: 'Number of points n',
			hint: 'Drag a point to move it. Click an empty spot to add a point, double-click a point to remove it.',
			actual: 'Actual r of these points',
			target: 'target ρ',
			points: 'points',
			xAxis: 'Temperature (°C)',
			yAxis: 'Ice-cream sales (scoops per day)',
			meanLine: 'means x̄ and ȳ',
			quadPos: 'both deviations same sign: product +',
			quadNeg: 'deviations opposite: product −',
			scatter:
				'Scatter plot of daily temperature against ice-cream sales. The points can be dragged.',
			gaugeLabel: 'Position of r between −1 and +1',
			noR: 'Needs at least 3 points',
			none: 'no linear relationship',
			weak: 'weak',
			moderate: 'moderate',
			strong: 'strong',
			veryStrong: 'very strong',
			positive: 'positive',
			negative: 'negative',
			refTitle: 'What different values of r look like',
			uShape: 'r ≈ 0, but clearly related',
			point: '{x} °C, {y} scoops'
		},
		de: {
			rho: 'Ziel-Korrelation ρ',
			n: 'Anzahl der Punkte n',
			hint: 'Zieh einen Punkt, um ihn zu verschieben. Klick auf eine freie Stelle, um einen Punkt zu ergänzen, Doppelklick auf einen Punkt entfernt ihn.',
			actual: 'Tatsächliches r dieser Punkte',
			target: 'Ziel-ρ',
			points: 'Punkte',
			xAxis: 'Temperatur (°C)',
			yAxis: 'Eisverkauf (Kugeln pro Tag)',
			meanLine: 'Mittelwerte x̄ und ȳ',
			quadPos: 'Abweichungen gleiches Vorzeichen: Produkt +',
			quadNeg: 'Abweichungen entgegengesetzt: Produkt −',
			scatter:
				'Streudiagramm der Tagestemperatur gegen den Eisverkauf. Die Punkte lassen sich verschieben.',
			gaugeLabel: 'Lage von r zwischen −1 und +1',
			noR: 'Braucht mindestens 3 Punkte',
			none: 'kein linearer Zusammenhang',
			weak: 'schwacher',
			moderate: 'mittlerer',
			strong: 'starker',
			veryStrong: 'sehr starker',
			positive: 'positiver',
			negative: 'negativer',
			refTitle: 'So sehen verschiedene Werte von r aus',
			uShape: 'r ≈ 0, aber klarer Zusammenhang',
			point: '{x} °C, {y} Kugeln'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let rho = $state(DEFAULT_RHO);
	let n = $state(DEFAULT_N);
	let seed = $state(7);
	let version = $state(0);
	let points = $state<Pt[]>(generatePoints(7, DEFAULT_RHO, DEFAULT_N));

	// Any change of ρ, n or seed (or a reset) draws a fresh cloud, replacing manual edits.
	$effect(() => {
		void version;
		points = generatePoints(seed, rho, n);
	});

	function newRun() {
		seed = randomSeed();
	}
	function reset() {
		rho = DEFAULT_RHO;
		n = DEFAULT_N;
		version++;
	}

	const xs = $derived(points.map((p) => p.x));
	const ys = $derived(points.map((p) => p.y));
	const mx = $derived(mean(xs));
	const my = $derived(mean(ys));
	const r = $derived(points.length >= 3 ? correlation(xs, ys) : NaN);
	const valid = $derived(Number.isFinite(r));

	// Verbal bands for |r|: < 0.1 none, < 0.3 weak, < 0.6 moderate, < 0.85 strong, otherwise very strong.
	function verbal(v: number): string {
		const a = Math.abs(v);
		if (a < 0.1) return L.none;
		const size = a < 0.3 ? L.weak : a < 0.6 ? L.moderate : a < 0.85 ? L.strong : L.veryStrong;
		const sign = v > 0 ? L.positive : L.negative;
		return lang === 'de' ? `${size} ${sign} linearer Zusammenhang` : `${size} ${sign}`;
	}
	const label = $derived(valid ? verbal(r) : L.noR);

	const nOptions = [10, 30, 100].map((v) => ({ value: v, label: String(v) }));
	const thumbs = referenceThumbs();

	let boxWidth = $state(0);
	const chartHeight = $derived(Math.round(Math.min(Math.max(boxWidth, 300), 520)));

	const legendItems = $derived([
		{ label: L.meanLine, color: 'var(--ink-2)', dashed: true },
		{ label: L.quadPos, color: 'var(--series-1)', kind: 'swatch' as const, opacity: 0.18 },
		{ label: L.quadNeg, color: 'var(--series-2)', kind: 'swatch' as const, opacity: 0.18 }
	]);
	const rText = $derived(valid ? fmt(lang, r, 2) : '–');
	const fmtNum = (v: number) => v.toLocaleString(lang);
</script>

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.rho}
			bind:value={rho}
			min={-1}
			max={1}
			step={0.05}
			format={(v) => fmt(lang, v, 2)}
		/>
		<div class="field">
			<span class="label">{L.n}</span>
			<SegmentedControl label={L.n} options={nOptions} bind:value={n} />
		</div>
	</div>
	<div class="buttons">
		<Button variant="primary" onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
	</div>

	<div class="main">
		<div class="plot" bind:clientWidth={boxWidth}>
			<Chart label={L.scatter} height={chartHeight}>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear().domain(X_DOMAIN).range([0, innerWidth])}
					{@const y = scaleLinear().domain(Y_DOMAIN).range([innerHeight, 0])}
					{#if valid || points.length}
						{@const px = x(mx)}
						{@const py = y(my)}
						<rect x={0} y={0} width={px} height={py} class="q-neg" />
						<rect x={px} y={0} width={innerWidth - px} height={py} class="q-pos" />
						<rect x={0} y={py} width={px} height={innerHeight - py} class="q-pos" />
						<rect x={px} y={py} width={innerWidth - px} height={innerHeight - py} class="q-neg" />
					{/if}
					<AxisY scale={y} {innerWidth} label={L.yAxis} grid format={fmtNum} />
					<AxisX scale={x} {innerHeight} label={L.xAxis} ticks={7} format={fmtNum} />
					{#if points.length}
						<RuleX value={mx} xScale={x} {innerHeight} />
						<RuleY value={my} yScale={y} {innerWidth} />
					{/if}
					<DraggablePoints
						bind:points
						xScale={x}
						yScale={y}
						{innerWidth}
						{innerHeight}
						stepX={0.1}
						stepY={1}
						addOnClick
						removable
						radius={6}
						describe={(p) => fill(L.point, { x: fmt(lang, p.x, 1), y: fmtNum(p.y) })}
					/>
				{/snippet}
			</Chart>
			<p class="hint">{L.hint}</p>
			<Legend items={legendItems} />
		</div>

		<div class="readout tabular" role="status">
			<div class="r-label">{L.actual}</div>
			<div class="r-big" class:muted={!valid}>{rText}</div>
			<div class="verbal">{label}</div>
			<div class="gauge" role="img" aria-label="{L.gaugeLabel}: {rText}">
				<div class="track">
					<span class="zero"></span>
					{#if valid}
						<span class="marker" style:left="{((r + 1) / 2) * 100}%"></span>
					{/if}
				</div>
				<div class="ticks"><span>−1</span><span>0</span><span>+1</span></div>
			</div>
			<dl>
				<dt>{L.target}</dt>
				<dd>{fmt(lang, rho, 2)}</dd>
				<dt>{L.points}</dt>
				<dd>{points.length.toLocaleString(lang)}</dd>
			</dl>
		</div>
	</div>

	<section class="refs">
		<h3>{L.refTitle}</h3>
		<div class="thumbs">
			{#each thumbs as th (th.id)}
				{@const sx = scaleLinear().domain([-3.4, 3.4]).range([6, 94])}
				{@const sy = scaleLinear().domain([-3.4, 3.4]).range([94, 6])}
				<figure class:u={th.id === 'u'}>
					<svg viewBox="0 0 100 100" aria-hidden="true">
						<rect x="0.5" y="0.5" width="99" height="99" class="frame" />
						{#each th.points as p, i (i)}
							<circle cx={sx(p.x)} cy={sy(p.y)} r="2.2" />
						{/each}
					</svg>
					<figcaption class="tabular">
						{th.id === 'u' ? L.uShape : `r = ${fmt(lang, th.r, 1)}`}
					</figcaption>
				</figure>
			{/each}
		</div>
	</section>
</div>

<PythonPanel code={python({ points })} />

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
	.field {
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
	.main {
		display: grid;
		grid-template-columns: minmax(0, 520px) minmax(180px, 1fr);
		gap: 1rem 1.5rem;
		align-items: start;
	}
	.plot {
		min-width: 0;
	}
	.hint {
		margin: 0.25rem 0 0.5rem;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.q-pos {
		fill: var(--series-1);
		opacity: 0.1;
	}
	.q-neg {
		fill: var(--series-2);
		opacity: 0.1;
	}
	.readout {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.8rem 1rem;
	}
	.r-label {
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.r-big {
		font-size: 3rem;
		font-weight: 700;
		line-height: 1.1;
	}
	.r-big.muted {
		color: var(--muted);
	}
	.verbal {
		font-weight: 600;
		margin-bottom: 0.8rem;
		min-height: 1.5em;
	}
	.track {
		position: relative;
		height: 10px;
		border-radius: 5px;
		background: var(--grid);
		margin: 0 7px;
	}
	.zero {
		position: absolute;
		left: 50%;
		top: -3px;
		bottom: -3px;
		width: 1px;
		background: var(--ink-2);
	}
	.marker {
		position: absolute;
		top: -4px;
		width: 14px;
		height: 18px;
		margin-left: -7px;
		border-radius: 4px;
		background: var(--series-1);
		border: 2px solid var(--surface);
		box-sizing: border-box;
	}
	.ticks {
		display: flex;
		justify-content: space-between;
		font-size: 0.8rem;
		color: var(--muted);
		margin-top: 0.3rem;
	}
	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.1rem 0.75rem;
		margin: 0.9rem 0 0;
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
	.refs h3 {
		font-size: 0.95rem;
		margin: 0 0 0.5rem;
	}
	.thumbs {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 0.6rem;
	}
	figure {
		margin: 0;
	}
	svg {
		width: 100%;
		height: auto;
		display: block;
	}
	.frame {
		fill: none;
		stroke: var(--axis);
	}
	figure circle {
		fill: var(--series-1);
		opacity: 0.85;
	}
	figure.u circle {
		fill: var(--series-2);
	}
	figcaption {
		font-size: 0.8rem;
		color: var(--ink-2);
		text-align: center;
		margin-top: 0.2rem;
	}
	@media (max-width: 720px) {
		.main {
			grid-template-columns: minmax(0, 1fr);
		}
		.thumbs {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
