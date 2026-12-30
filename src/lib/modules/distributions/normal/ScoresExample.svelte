<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { normal } from '#lib/stats/distributions.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { pythonScores } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'height' | 'scores' | 'measurement' } = $props();

	const X_MIN = 20;
	const X_MAX = 180;
	const Z_TICKS = [-3, -2, -1, 0, 1, 2, 3];

	const text = {
		en: {
			intro:
				'An IQ-style test score scale is built so that scores have mean μ = 100 and standard deviation σ = 15. Drag the score and read off its z-score, its percentile and how rare it is.',
			mu: 'Mean μ',
			sigma: 'Standard deviation σ',
			score: 'Score x',
			reset: 'Reset to 100 / 15',
			density: 'Density',
			xAxis: 'Test score',
			zAxis: 'z',
			curve: 'Normal curve N(μ, σ)',
			zCard: 'z-score',
			zFormula: 'z = (x − μ) / σ = ({x} − {mu}) / {sigma}',
			pctCard: 'Percentile',
			pctSub: '{v} of people score below {x}',
			rareCard: 'How rare',
			rareHigh: '1 in {n} people score {x} or higher',
			rareLow: '1 in {n} people score {x} or lower',
			sameShare: 'Share at or above: {v}',
			back: 'Back from z: x = μ + z·σ = {mu} + {z} · {sigma} = {x}',
			tipX: 'Score {x}',
			tipZ: 'z = {z}',
			tipP: 'Percentile {v}',
			chart:
				'Normal density curve of test scores with the area below the selected score shaded and a second z-score axis along the top'
		},
		de: {
			intro:
				'Eine Testwert-Skala im IQ-Stil ist so gebaut, dass die Werte den Mittelwert μ = 100 und die Standardabweichung σ = 15 haben. Zieh am Wert und lies z-Wert, Perzentil und Seltenheit ab.',
			mu: 'Mittelwert μ',
			sigma: 'Standardabweichung σ',
			score: 'Wert x',
			reset: 'Zurück auf 100 / 15',
			density: 'Dichte',
			xAxis: 'Testwert',
			zAxis: 'z',
			curve: 'Normalverteilung N(μ, σ)',
			zCard: 'z-Wert',
			zFormula: 'z = (x − μ) / σ = ({x} − {mu}) / {sigma}',
			pctCard: 'Perzentil',
			pctSub: '{v} der Menschen liegen unter {x}',
			rareCard: 'Wie selten',
			rareHigh: '1 von {n} Menschen erreicht {x} oder mehr',
			rareLow: '1 von {n} Menschen erreicht {x} oder weniger',
			sameShare: 'Anteil bei oder über dem Wert: {v}',
			back: 'Zurück von z: x = μ + z·σ = {mu} + {z} · {sigma} = {x}',
			tipX: 'Wert {x}',
			tipZ: 'z = {z}',
			tipP: 'Perzentil {v}',
			chart:
				'Dichtekurve der Normalverteilung für Testwerte mit der Fläche unter dem gewählten Wert schattiert und einer zweiten z-Achse am oberen Rand'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;

	let mu = $state(100);
	let sigma = $state(15);
	let x = $state(130);
	let hoverX = $state<number | null>(null);

	const dist = $derived(normal(mu, sigma));
	const z = $derived((x - mu) / sigma);
	const below = $derived(dist.cdf(x));
	const above = $derived(dist.sf(x));
	// Tail on the side of the score that is farther from the middle.
	const oneIn = $derived(1 / (z >= 0 ? above : below));
	const nText = $derived(oneIn < 10 ? fmt(lang, oneIn, 1) : fmt(lang, Math.round(oneIn), 0));
	const yMax = $derived(dist.pdf(mu) * 1.15);

	function reset() {
		mu = 100;
		sigma = 15;
		x = 130;
	}
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<p class="intro">{L.intro}</p>

	<div class="controls">
		<Slider
			label={L.score}
			bind:value={x}
			min={X_MIN}
			max={X_MAX}
			step={1}
			format={(v) => fmt(lang, v, 0)}
		/>
		<Slider
			label={L.mu}
			bind:value={mu}
			min={70}
			max={130}
			step={1}
			format={(v) => fmt(lang, v, 0)}
		/>
		<Slider
			label={L.sigma}
			bind:value={sigma}
			min={5}
			max={25}
			step={1}
			format={(v) => fmt(lang, v, 0)}
		/>
		<div class="reset"><Button onclick={reset}>{L.reset}</Button></div>
	</div>

	<Chart label={L.chart} height={320} margin={{ top: 34, right: 16, bottom: 44, left: 52 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const sx = scaleLinear().domain([X_MIN, X_MAX]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			<AxisY
				scale={y}
				{innerWidth}
				label={L.density}
				tickValues={[0, 0.01, 0.02, 0.03]}
				format={(v) => fmt(lang, v, 2)}
			/>
			<AxisX scale={sx} {innerHeight} label={L.xAxis} ticks={9} format={(v) => fmt(lang, v, 0)} />
			<DensityCurve
				fn={(v) => dist.pdf(v)}
				xScale={sx}
				yScale={y}
				color="var(--series-1)"
				shade={[{ from: -Infinity, to: x, color: 'var(--series-1)' }]}
			/>
			<RuleX value={x} xScale={sx} {innerHeight} dashed={false} color="var(--series-2)" />
			{#each Z_TICKS as k (k)}
				{@const px = sx(mu + k * sigma)}
				{#if px >= 0 && px <= innerWidth}
					<line x1={px} x2={px} y1={-6} y2={0} class="ztick" />
					<text x={px} y={-10} text-anchor="middle" class="zlabel">{fmt(lang, k, 0)}</text>
				{/if}
			{/each}
			<text x={0} y={-22} class="zlabel zname">{L.zAxis}</text>
			{#if hoverX !== null && hoverX >= X_MIN && hoverX <= X_MAX}
				{@const hx = sx(hoverX)}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<circle cx={hx} cy={y(dist.pdf(hoverX))} r={4} fill="var(--series-1)" />
				<Tooltip
					x={hx}
					y={y(dist.pdf(hoverX)) + 70}
					{innerWidth}
					lines={[
						fill(L.tipX, { x: fmt(lang, hoverX, 1) }),
						fill(L.tipZ, { z: fmt(lang, (hoverX - mu) / sigma, 2) }),
						fill(L.tipP, { v: pct(dist.cdf(hoverX)) })
					]}
				/>
			{/if}
			<HoverLayer xScale={sx} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>

	<div class="board tabular">
		<section class="card">
			<h3>{L.zCard}</h3>
			<p class="big zv">{fmt(lang, z, 2)}</p>
			<p class="sub">
				{fill(L.zFormula, {
					x: fmt(lang, x, 0),
					mu: fmt(lang, mu, 0),
					sigma: fmt(lang, sigma, 0)
				})}
			</p>
		</section>
		<section class="card">
			<h3>{L.pctCard}</h3>
			<p class="big pv">{pct(below, 2)}</p>
			<p class="sub">{fill(L.pctSub, { v: pct(below, 1), x: fmt(lang, x, 0) })}</p>
		</section>
		<section class="card">
			<h3>{L.rareCard}</h3>
			<p class="big rv">1 : {nText}</p>
			<p class="sub">
				{fill(z >= 0 ? L.rareHigh : L.rareLow, { n: nText, x: fmt(lang, x, 0) })}
			</p>
			<p class="sub">{fill(L.sameShare, { v: pct(above, 3) })}</p>
		</section>
	</div>
	<p class="sub tabular">
		{fill(L.back, {
			mu: fmt(lang, mu, 0),
			z: fmt(lang, z, 2),
			sigma: fmt(lang, sigma, 0),
			x: fmt(lang, mu + z * sigma, 0)
		})}
	</p>
</div>

<PythonPanel code={pythonScores({ mu, sigma, x })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.intro {
		margin: 0;
		font-size: 0.95rem;
		color: var(--ink-2);
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.reset {
		display: flex;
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
		border-left: 4px solid var(--series-1);
	}
	.big.rv {
		border-left-color: var(--series-2);
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	p.sub {
		margin-top: 0;
	}
	.crosshair {
		stroke: var(--axis);
	}
	.ztick {
		stroke: var(--axis);
	}
	.zlabel {
		font-size: 11px;
		fill: var(--ink-2);
	}
</style>
