<script lang="ts">
	import { area } from 'd3';
	import type { BoxStats } from '#lib/stats/descriptive.ts';
	import type { ContinuousScale } from './types';

	// Horizontal violin: a density curve mirrored around y. Pass the same `max` to several violins to compare them.
	let {
		fn,
		xScale,
		y,
		from,
		to,
		max,
		height = 60,
		samples = 160,
		color = 'var(--series-1)',
		stats
	}: {
		fn: (x: number) => number;
		xScale: ContinuousScale;
		/** Vertical centre in plot coordinates. */
		y: number;
		/** Range to draw, usually the data range (a violin should not extend far beyond the data). */
		from: number;
		to: number;
		/** Density that fills the full height. */
		max: number;
		/** Total height in px at the widest point. */
		height?: number;
		samples?: number;
		color?: string;
		/** Draw the IQR as a thin bar and the median as a dot inside the violin. */
		stats?: BoxStats;
	} = $props();

	const d = $derived.by(() => {
		if (!(to > from) || !(max > 0)) return null;
		const half = height / 2;
		const pts = Array.from({ length: samples + 1 }, (_, i) => {
			const x = from + ((to - from) * i) / samples;
			return { x, w: (half * fn(x)) / max };
		});
		return area<{ x: number; w: number }>()
			.x((p) => xScale(p.x))
			.y0((p) => y - p.w)
			.y1((p) => y + p.w)(pts);
	});
</script>

<g class="violin">
	{#if d}
		<path {d} fill={color} fill-opacity="0.22" stroke={color} stroke-width="1.5" />
	{/if}
	{#if stats}
		<line
			x1={xScale(stats.q1)}
			x2={xScale(stats.q3)}
			y1={y}
			y2={y}
			stroke="var(--ink-2)"
			stroke-width="5"
			stroke-linecap="round"
		/>
		<circle cx={xScale(stats.median)} cy={y} r="3.5" fill="var(--surface)" stroke="var(--ink)" />
	{/if}
</g>
