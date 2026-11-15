<!-- Tile illustration: a loose point cloud snaps onto a rising trend line. -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(3);
	const n = 18;
	const pts = Array.from({ length: n }, (_, i) => {
		const x = 28 + (i / (n - 1)) * 184;
		const y = 94 - ((x - 24) / 192) * 76 + rng.normal(0, 4);
		return { x, y, y0: 12 + rng.next() * 88 - y };
	});
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M20,10V104H220" />
	<line class="line c2 dashed fade" style="--d: 0.5s" x1="26" x2="214" y1="94" y2="16" />
	{#each pts as p, i (i)}
		<g class="move" style="--i: {i % 6}; --x0: 0px; --y0: {p.y0}px; --y1: 0px">
			<circle class="dot" cx={p.x} cy={p.y} r="4" />
		</g>
	{/each}
</svg>
