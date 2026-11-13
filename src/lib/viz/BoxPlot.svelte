<script lang="ts">
	import type { BoxStats } from '#lib/stats/descriptive.ts';
	import type { ContinuousScale } from './types';

	// Horizontal box plot (Tukey whiskers) centred on y; outliers drawn as hollow circles.
	let {
		stats,
		xScale,
		y,
		height = 28,
		color = 'var(--series-1)',
		showFences = false
	}: {
		stats: BoxStats;
		xScale: ContinuousScale;
		/** Vertical centre of the box in plot coordinates. */
		y: number;
		height?: number;
		color?: string;
		/** Draw the 1.5·IQR fences as faint dashed ticks. */
		showFences?: boolean;
	} = $props();

	const top = $derived(y - height / 2);
</script>

<g class="box">
	<line x1={xScale(stats.whiskerLow)} x2={xScale(stats.q1)} y1={y} y2={y} class="whisker" />
	<line x1={xScale(stats.q3)} x2={xScale(stats.whiskerHigh)} y1={y} y2={y} class="whisker" />
	{#each [stats.whiskerLow, stats.whiskerHigh] as w, i (i)}
		<line x1={xScale(w)} x2={xScale(w)} y1={y - height / 4} y2={y + height / 4} class="whisker" />
	{/each}
	<rect
		x={xScale(stats.q1)}
		y={top}
		width={Math.max(1, xScale(stats.q3) - xScale(stats.q1))}
		{height}
		rx="3"
		fill={color}
		fill-opacity="0.18"
		stroke={color}
		stroke-width="1.5"
	/>
	<line
		x1={xScale(stats.median)}
		x2={xScale(stats.median)}
		y1={top}
		y2={top + height}
		stroke={color}
		stroke-width="2.5"
	/>
	{#if showFences}
		{#each [stats.lowerFence, stats.upperFence] as f, i (i)}
			<line x1={xScale(f)} x2={xScale(f)} y1={top - 4} y2={top + height + 4} class="fence" />
		{/each}
	{/if}
	{#each stats.outliers as o, i (i)}
		<circle
			cx={xScale(o)}
			cy={y}
			r="4"
			fill="var(--surface)"
			stroke="var(--critical)"
			stroke-width="1.5"
		/>
	{/each}
</g>

<style>
	.whisker {
		stroke: var(--ink-2);
		stroke-width: 1.5;
	}
	.fence {
		stroke: var(--muted);
		stroke-dasharray: 3 3;
	}
</style>
