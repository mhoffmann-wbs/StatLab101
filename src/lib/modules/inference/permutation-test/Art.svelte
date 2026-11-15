<!-- Tile illustration: two rows of dots whose colours get mixed up on hover, next to a histogram of shuffled differences with a marked tail (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	const xs = [14, 26, 38, 50, 62, 74, 86, 98];
	// Dots that change colour when the labels are shuffled.
	const swapTop = [false, true, false, false, true, false, true, false];
	const swapBot = [true, false, false, true, false, true, false, false];

	// Histogram of shuffled differences, 8 bars; the two right-most are the tail.
	const heights = [8, 20, 40, 58, 52, 30, 14, 6];
	const HX = 118;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="8" x2="232" y1={BASE} y2={BASE} />
	{#each xs as x, i (i)}
		<circle
			class="dot c1 {swapTop[i] ? 'turn' : ''}"
			style="--to: var(--series-2)"
			cx={x}
			cy="34"
			r="5.5"
		/>
		<circle
			class="dot c2 {swapBot[i] ? 'turn' : ''}"
			style="--to: var(--series-1)"
			cx={x}
			cy="70"
			r="5.5"
		/>
	{/each}
	{#each heights as h, i (i)}
		<g class={i >= 6 ? 'c2' : 'c3'}>
			<rect
				class="fill grow"
				style="--i: {i}"
				x={HX + 6 + i * 13}
				y={BASE - h}
				width="11"
				height={h}
				rx="2"
			/>
		</g>
	{/each}
	<line class="guide" x1={HX + 6 + 6 * 13 - 1} x2={HX + 6 + 6 * 13 - 1} y1="14" y2={BASE} />
</svg>
