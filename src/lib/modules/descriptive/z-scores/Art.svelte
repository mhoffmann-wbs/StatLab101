<!-- Tile illustration: two differently scaled dot rows sit on one common axis; on hover they fall back to their raw scales. -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	const mid = 120;
	const rowA = [58, 70, 80, 90, 100, 108, 122, 140];
	const rowB = [140, 158, 172, 186, 198, 208, 222];
	const meanA = rowA.reduce((a, b) => a + b, 0) / rowA.length;
	const meanB = rowB.reduce((a, b) => a + b, 0) / rowB.length;
	const dots = [
		...rowA.map((x, i) => ({ x, off: mid + (x - meanA) * 0.8 - x, y: 38, c: 'c1', i })),
		...rowB.map((x, i) => ({ x, off: mid + (x - meanB) * 0.8 - x, y: 70, c: 'c2', i }))
	];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	<line class="guide" x1={mid} x2={mid} y1="16" y2={BASE} />
	{#each dots as d, i (i)}
		<g class="move" style="--x0: {d.off}px; --y0: 0px; --x1: 0px; --y1: 0px; --i: {d.i}">
			<circle class="dot {d.c}" cx={d.x} cy={d.y} r="5" />
		</g>
	{/each}
	<path class="fill c3" d="M{mid},{BASE - 2}l-5,-9h10z" />
</svg>
