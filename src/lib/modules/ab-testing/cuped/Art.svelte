<!-- Tile illustration: a tilted scatter along its regression line; on hover the points snap towards the line (noise removed). -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';

	// [x, offset from the line (px, positive = below)]
	const pts: [number, number][] = [
		[34, 14],
		[44, -10],
		[54, 8],
		[62, -16],
		[72, 12],
		[80, -6],
		[90, 18],
		[98, -12],
		[108, 6],
		[118, -18],
		[126, 10],
		[136, -4],
		[146, 16],
		[154, -12],
		[164, 4],
		[174, -14],
		[184, 12],
		[194, -8],
		[204, 6]
	];
	const lineY = (x: number) => 92 - (x - 24) * 0.42;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M20,10V104H224" />
	<line class="guide" x1="24" x2="216" y1={lineY(24)} y2={lineY(216)} />
	{#each pts as [x, off], i (i)}
		<circle
			class="dot move {i % 2 ? 'c2' : 'c1'}"
			style="--i: {i % 6}; --x0: 0px; --y0: 0px; --x1: 0px; --y1: {-off * 0.85}px"
			cx={x}
			cy={lineY(x) + off}
			r="4"
		/>
	{/each}
</svg>
