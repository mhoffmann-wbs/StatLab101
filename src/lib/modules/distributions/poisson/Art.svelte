<!-- Tile illustration: random arrivals on a timeline, split into windows, whose counts form the Poisson bars (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(11);
	const arrivals: number[] = [];
	for (let x = 16; ;) {
		x += -Math.log(1 - rng.next()) * 8.7;
		if (x > 224) break;
		arrivals.push(x);
	}
	const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));
	const pmf = Array.from({ length: 9 }, (_, k) => (Math.exp(-3) * 3 ** k) / fact(k));
	const scale = 50 / pmf[2];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	{#each [0, 1, 2, 3, 4, 5, 6, 7, 8] as w (w)}
		<line
			class="guide"
			style="stroke-dasharray: 2 3"
			x1={16 + w * 26}
			x2={16 + w * 26}
			y1="8"
			y2="40"
		/>
	{/each}
	<line class="axis" x1="16" x2="224" y1="40" y2="40" />
	{#each arrivals as x, i (i)}
		<line class="line tick c3 grow" style="--i: {i * 0.35}" x1={x} x2={x} y1="14" y2="38" />
	{/each}
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	{#each pmf as p, k (k)}
		<rect
			class="fill c3 grow"
			style="--i: {k + 8}"
			x={19 + k * 23}
			y={BASE - p * scale}
			width="18"
			height={p * scale}
			rx="2"
		/>
	{/each}
</svg>

<style>
	.line.tick {
		stroke-width: 1.6;
	}
</style>
