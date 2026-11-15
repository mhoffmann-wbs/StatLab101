<!-- Tile illustration: random arrival ticks on a line above a decaying exponential curve (see art.css). -->
<script lang="ts">
	import { ART_W, ART_H, BASE, polyline } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(5);
	const arrivals: number[] = [];
	for (let x = 16; ;) {
		x += rng.exponential(1 / 14);
		if (x > 224) break;
		arrivals.push(x);
	}
	const curve = polyline(
		Array.from({ length: 53 }, (_, k): [number, number] => {
			const x = 16 + k * 4;
			return [x, BASE - 56 * Math.exp(-(x - 16) / 52)];
		})
	);
	const area = `${curve}L${16 + 52 * 4},${BASE}L16,${BASE}Z`;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="16" x2="224" y1="28" y2="28" />
	{#each arrivals as x, i (i)}
		<line class="line c3 grow tick" style="--i: {i * 0.4}" x1={x} x2={x} y1="14" y2="28" />
	{/each}
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	<path class="soft c1 grow-x" d={area} />
	<path class="line c1 draw" pathLength="1" d={curve} />
</svg>

<style>
	.line.tick {
		stroke-width: 1.8;
	}
</style>
