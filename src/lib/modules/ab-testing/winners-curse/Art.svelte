<!-- Tile illustration: a histogram of estimated lifts; only the far-right bars are significant, so their mean sits well right of the true lift. -->
<script lang="ts">
	import { BASE, ART_H, ART_W } from '#lib/ui/art.ts';

	const heights = [4, 8, 16, 28, 42, 54, 56, 46, 32, 20, 12, 6, 3];
	const x0 = 22;
	const w = 15;
	const crit = 9; // bars from this index on are "significant"
	const trueX = x0 + 6.5 * w;
	const meanX = x0 + 10.5 * w;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	{#each heights as h, i (i)}
		<rect
			class="grow"
			class:fill={i >= crit}
			class:c1={i >= crit}
			style="--i: {i}; {i < crit ? 'fill: var(--ink-2); opacity: 0.3' : ''}"
			x={x0 + i * w + 1}
			y={BASE - h}
			width={w - 2}
			height={h}
		/>
	{/each}
	<path class="axis" d="M20,10V{BASE}H224" />
	<line class="guide" x1={trueX} x2={trueX} y1="14" y2={BASE} />
	<g class="fade" style="--d: 0.5s">
		<line class="line c1" x1={meanX} x2={meanX} y1="14" y2={BASE} />
		<path class="line c1" d="M{trueX + 4},26H{meanX - 3}m-5,-4l5,4l-5,4" />
	</g>
</svg>
