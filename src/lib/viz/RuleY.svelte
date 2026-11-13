<script lang="ts">
	import type { ContinuousScale } from './types';

	let {
		value,
		yScale,
		innerWidth,
		label,
		dashed = true,
		color = 'var(--ink-2)'
	}: {
		value: number;
		yScale: ContinuousScale;
		innerWidth: number;
		label?: string;
		dashed?: boolean;
		color?: string;
	} = $props();

	const y = $derived(yScale(value));
</script>

<line
	x1={0}
	x2={innerWidth}
	y1={y}
	y2={y}
	stroke={color}
	stroke-dasharray={dashed ? '5 4' : undefined}
/>
{#if label}<text x={4} y={y - 6}>{label}</text>{/if}

<style>
	text {
		font-size: 12px;
		fill: var(--ink-2);
	}
</style>
