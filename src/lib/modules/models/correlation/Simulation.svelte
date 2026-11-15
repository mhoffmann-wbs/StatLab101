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
	import Panel from './Panel.svelte';
	import {
		ANSCOMBE_X_DOMAIN,
		ANSCOMBE_Y_DOMAIN,
		anscombeSets,
		fitLine,
		generatePoints,
		referenceThumbs,
		X_DOMAIN,
		Y_DOMAIN,
		type Pt
	} from './data.ts';
	import Line from '#lib/viz/Line.svelte';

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
			noSpread: 'r is undefined: all values of x or y are equal',
			none: 'no linear relationship',
			weak: 'weak',
			moderate: 'moderate',
			strong: 'strong',
			veryStrong: 'very strong',
			positive: 'positive',
			negative: 'negative',
			refTitle: 'What different values of r look like',
			uShape: 'r ≈ 0, but clearly related',
			point: '{x} °C, {y} scoops',
			example: 'Example',
			exIce: 'Ice cream',
			exAnscombe: "Anscombe's quartet",
			anscombeIntro:
				"Anscombe's (1973) four datasets of 11 points each have almost the same mean, variance, r and regression line – and look completely different. Click a panel to load it into the large plot, then drag its points.",
			sets: ['Dataset I', 'Dataset II', 'Dataset III', 'Dataset IV'],
			kinds: ['linear', 'curved', 'one outlier', 'one leverage point'],
			load: 'Click to load',
			loaded: 'Shown below',
			aHint: 'Drag a point to move it. The four panels above update with it.',
			aXAxis: 'x',
			aYAxis: 'y',
			aScatter: 'Scatter plot of the selected Anscombe dataset. The points can be dragged.',
			aPoint: 'x = {x}, y = {y}',
			regLine: 'regression line',
			dataset: 'Dataset',
			line: 'Line',
			noLine: 'undefined (no spread in x)'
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
			noSpread: 'r ist nicht definiert: alle x- oder alle y-Werte sind gleich',
			none: 'kein linearer Zusammenhang',
			weak: 'schwacher',
			moderate: 'mittlerer',
			strong: 'starker',
			veryStrong: 'sehr starker',
			positive: 'positiver',
			negative: 'negativer',
			refTitle: 'So sehen verschiedene Werte von r aus',
			uShape: 'r ≈ 0, aber klarer Zusammenhang',
			point: '{x} °C, {y} Kugeln',
			example: 'Beispiel',
			exIce: 'Eiscreme',
			exAnscombe: 'Anscombe-Quartett',
			anscombeIntro:
				'Die vier Datensätze von Anscombe (1973) mit je 11 Punkten haben fast gleiche Mittelwerte, Varianzen, r und Regressionsgerade – und sehen völlig verschieden aus. Klick auf ein Feld, um den Datensatz in das große Diagramm zu laden, und zieh dann an seinen Punkten.',
			sets: ['Datensatz I', 'Datensatz II', 'Datensatz III', 'Datensatz IV'],
			kinds: ['linear', 'gekrümmt', 'ein Ausreißer', 'ein Hebelpunkt'],
			load: 'Klicken zum Laden',
			loaded: 'Unten angezeigt',
			aHint: 'Zieh einen Punkt, um ihn zu verschieben. Die vier Felder oben ziehen mit.',
			aXAxis: 'x',
			aYAxis: 'y',
			aScatter:
				'Streudiagramm des gewählten Anscombe-Datensatzes. Die Punkte lassen sich verschieben.',
			aPoint: 'x = {x}, y = {y}',
			regLine: 'Regressionsgerade',
			dataset: 'Datensatz',
			line: 'Gerade',
			noLine: 'nicht definiert (keine Streuung in x)'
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
	let example = $state<'ice' | 'anscombe'>('ice');
	// Anscombe: all four (editable) datasets live here; `sel` is the one in the large plot.
	let sets = $state<Pt[][]>(anscombeSets());
	let sel = $state(0);
	const isIce = $derived(example === 'ice');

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
	function resetQuartet() {
		sets = anscombeSets();
	}

	const active = $derived(isIce ? points : sets[sel]);
	const xs = $derived(active.map((p) => p.x));
	const ys = $derived(active.map((p) => p.y));
	const mx = $derived(mean(xs));
	const my = $derived(mean(ys));
	const r = $derived(active.length >= 3 ? correlation(xs, ys) : NaN);
	const valid = $derived(Number.isFinite(r));

	// Verbal bands for |r|: < 0.1 none, < 0.3 weak, < 0.6 moderate, < 0.85 strong, otherwise very strong.
	function verbal(v: number): string {
		const a = Math.abs(v);
		if (a < 0.1) return L.none;
		const size = a < 0.3 ? L.weak : a < 0.6 ? L.moderate : a < 0.85 ? L.strong : L.veryStrong;
		const sign = v > 0 ? L.positive : L.negative;
		return lang === 'de' ? `${size} ${sign} linearer Zusammenhang` : `${size} ${sign}`;
	}
	const label = $derived(valid ? verbal(r) : active.length < 3 ? L.noR : L.noSpread);

	const nOptions = [10, 30, 100].map((v) => ({ value: v, label: String(v) }));
	const thumbs = referenceThumbs();

	let boxWidth = $state(0);
	const chartHeight = $derived(Math.round(Math.min(Math.max(boxWidth, 300), 520)));

	const legendItems = $derived([
		{ label: L.meanLine, color: 'var(--ink-2)', dashed: true },
		{ label: L.quadPos, color: 'var(--series-1)', kind: 'swatch' as const, opacity: 0.18 },
		{ label: L.quadNeg, color: 'var(--series-2)', kind: 'swatch' as const, opacity: 0.18 },
		...(isIce ? [] : [{ label: L.regLine, color: 'var(--series-2)', kind: 'line' as const }])
	]);
	const exOptions = $derived([
		{ value: 'ice' as const, label: L.exIce },
		{ value: 'anscombe' as const, label: L.exAnscombe }
	]);
	const fit = $derived(fitLine(active));
	const num = (v: number, d = 2) => fmt(lang, v, d);
	const lineText = $derived(
		fit
			? `ŷ = ${num(fit.intercept)} ${fit.slope < 0 ? '−' : '+'} ${num(Math.abs(fit.slope))}·x`
			: L.noLine
	);
	const rText = $derived(valid ? fmt(lang, r, 2) : '–');
	const fmtNum = (v: number) => v.toLocaleString(lang);
</script>

<div class="panel sim">
	<div class="field example">
		<span class="label">{L.example}</span>
		<SegmentedControl label={L.example} options={exOptions} bind:value={example} />
	</div>

	{#if !isIce}
		<p class="intro">{L.anscombeIntro}</p>
		<div class="quartet">
			{#each sets as set, k (k)}
				<Panel
					points={set}
					title={L.sets[k]}
					kind={L.kinds[k]}
					selected={sel === k}
					hint={sel === k ? L.loaded : L.load}
					onselect={() => (sel = k)}
				/>
			{/each}
		</div>
		<div class="buttons">
			<Button onclick={resetQuartet}>{t(lang, 'controls.reset')}</Button>
		</div>
	{:else}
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
	{/if}

	<div class="main">
		<div class="plot" bind:clientWidth={boxWidth}>
			<Chart label={isIce ? L.scatter : L.aScatter} height={chartHeight}>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear()
						.domain(isIce ? X_DOMAIN : ANSCOMBE_X_DOMAIN)
						.range([0, innerWidth])}
					{@const y = scaleLinear()
						.domain(isIce ? Y_DOMAIN : ANSCOMBE_Y_DOMAIN)
						.range([innerHeight, 0])}
					{#if valid || points.length}
						{@const px = x(mx)}
						{@const py = y(my)}
						<rect x={0} y={0} width={px} height={py} class="q-neg" />
						<rect x={px} y={0} width={innerWidth - px} height={py} class="q-pos" />
						<rect x={0} y={py} width={px} height={innerHeight - py} class="q-pos" />
						<rect x={px} y={py} width={innerWidth - px} height={innerHeight - py} class="q-neg" />
					{/if}
					<AxisY
						scale={y}
						{innerWidth}
						label={isIce ? L.yAxis : L.aYAxis}
						grid
						format={isIce ? fmtNum : (v) => fmt(lang, v, 0)}
					/>
					<AxisX
						scale={x}
						{innerHeight}
						label={isIce ? L.xAxis : L.aXAxis}
						ticks={isIce ? 7 : 10}
						format={isIce ? fmtNum : (v) => fmt(lang, v, 0)}
					/>
					{#if active.length}
						<RuleX value={mx} xScale={x} {innerHeight} />
						<RuleY value={my} yScale={y} {innerWidth} />
					{/if}
					{#if !isIce && fit}
						<Line
							points={ANSCOMBE_X_DOMAIN.map((v) => ({ x: v, y: fit.intercept + fit.slope * v }))}
							xScale={x}
							yScale={y}
							color="var(--series-2)"
						/>
					{/if}
					{#if isIce}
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
					{:else}
						<DraggablePoints
							bind:points={sets[sel]}
							xScale={x}
							yScale={y}
							{innerWidth}
							{innerHeight}
							stepX={0.1}
							stepY={0.1}
							radius={6}
							describe={(p) => fill(L.aPoint, { x: fmt(lang, p.x, 1), y: fmt(lang, p.y, 1) })}
						/>
					{/if}
				{/snippet}
			</Chart>
			<p class="hint">{isIce ? L.hint : L.aHint}</p>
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
				{#if isIce}
					<dt>{L.target}</dt>
					<dd>{fmt(lang, rho, 2)}</dd>
				{:else}
					<dt>{L.dataset}</dt>
					<dd>{L.sets[sel].split(' ')[1]}</dd>
				{/if}
				<dt>{L.points}</dt>
				<dd>{active.length.toLocaleString(lang)}</dd>
				{#if !isIce}
					<dt>{L.line}</dt>
					<dd>{lineText}</dd>
				{/if}
			</dl>
		</div>
	</div>

	{#if isIce}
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
	{/if}
</div>

<PythonPanel code={python({ example, points, sets })} />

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
	.example {
		justify-items: start;
	}
	.intro {
		margin: 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.quartet {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.75rem;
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
	@media (max-width: 560px) {
		.quartet {
			grid-template-columns: minmax(0, 1fr);
		}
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
