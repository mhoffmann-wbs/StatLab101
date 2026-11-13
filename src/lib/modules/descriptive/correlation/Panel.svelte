<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { correlation, mean, variance } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import { ANSCOMBE_X_DOMAIN, ANSCOMBE_Y_DOMAIN, fitLine, type Pt } from './data.ts';

	// One small static scatter plot of Anscombe's quartet: regression line plus the usual summary numbers.
	let {
		points,
		title,
		kind,
		selected,
		hint,
		onselect
	}: {
		points: Pt[];
		title: string;
		kind: string;
		selected: boolean;
		hint: string;
		onselect: () => void;
	} = $props();

	const lang = $derived(currentLang());
	const xs = $derived(points.map((p) => p.x));
	const ys = $derived(points.map((p) => p.y));
	const r = $derived(correlation(xs, ys));
	const fit = $derived(fitLine(points));
	const num = (v: number, d = 2) => (Number.isFinite(v) ? fmt(lang, v, d) : '–');
	const lineText = $derived(
		fit
			? `ŷ = ${num(fit.intercept)} ${fit.slope < 0 ? '−' : '+'} ${num(Math.abs(fit.slope))}·x`
			: '–'
	);
</script>

<button type="button" class="panel-btn" class:selected aria-pressed={selected} onclick={onselect}>
	<span class="head"><strong>{title}</strong> <span class="kind">{kind}</span></span>
	<Chart label="{title}: {kind}" height={190} margin={{ top: 8, right: 10, bottom: 26, left: 30 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain(ANSCOMBE_X_DOMAIN).range([0, innerWidth])}
			{@const y = scaleLinear().domain(ANSCOMBE_Y_DOMAIN).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} ticks={4} grid />
			<AxisX scale={x} {innerHeight} ticks={5} />
			{#if fit}
				<Line
					points={ANSCOMBE_X_DOMAIN.map((v) => ({ x: v, y: fit.intercept + fit.slope * v }))}
					xScale={x}
					yScale={y}
					color="var(--series-2)"
					width={1.5}
				/>
			{/if}
			{#each points as p, i (i)}
				<circle cx={x(p.x)} cy={y(p.y)} r="4" class="dot" />
			{/each}
		{/snippet}
	</Chart>
	<span class="stats tabular">
		<span>x̄ = {num(mean(xs), 1)}</span>
		<span>ȳ = {num(mean(ys))}</span>
		<span>s²ₓ = {num(variance(xs), 1)}</span>
		<span>s²ᵧ = {num(variance(ys))}</span>
		<span><strong>r = {num(r, 3)}</strong></span>
		<span>{lineText}</span>
	</span>
	<span class="pick">{hint}</span>
</button>

<style>
	.panel-btn {
		display: grid;
		gap: 0.2rem;
		width: 100%;
		min-width: 0;
		padding: 0.5rem 0.6rem;
		text-align: left;
		font: inherit;
		color: var(--ink);
		background: var(--surface);
		border: 1px solid var(--grid);
		border-radius: 8px;
		cursor: pointer;
	}
	.panel-btn:hover {
		border-color: var(--axis);
	}
	.panel-btn.selected {
		border-color: var(--series-1);
		box-shadow: 0 0 0 1px var(--series-1);
	}
	.panel-btn:focus-visible {
		outline: 2px solid var(--series-1);
		outline-offset: 2px;
	}
	.kind {
		color: var(--ink-2);
		font-size: 0.9rem;
	}
	.dot {
		fill: var(--series-1);
		opacity: 0.9;
	}
	.stats {
		display: flex;
		flex-wrap: wrap;
		gap: 0 0.8rem;
		font-size: 0.82rem;
		color: var(--ink-2);
	}
	.stats strong {
		color: var(--ink);
	}
	.pick {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
</style>
