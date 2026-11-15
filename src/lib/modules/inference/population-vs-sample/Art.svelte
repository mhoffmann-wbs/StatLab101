<!-- Tile illustration: a grid of population dots with a few sampled ones, and the sample mean x̄ landing close to μ (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(5);
	const cols = 16;
	const rows = 6;
	const picked = new Set<number>();
	while (picked.size < 8) picked.add(Math.floor(rng.next() * cols * rows));
	const dots = Array.from({ length: cols * rows }, (_, k) => ({
		x: 20 + (k % cols) * 13.6,
		y: 12 + Math.floor(k / cols) * 12,
		on: picked.has(k)
	}));
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	{#each dots as d, k (k)}
		{#if !d.on}<circle class="fill" style="opacity: 0.3" cx={d.x} cy={d.y} r="3.6" />{/if}
	{/each}
	{#each dots.filter((d) => d.on) as d, i (i)}
		<circle class="dot c2 pop" style="--i: {i + 2}" cx={d.x} cy={d.y} r="4.6" />
	{/each}
	<line class="axis" x1="16" x2="224" y1="98" y2="98" />
	<path class="line c1" d="M120,86V106" />
	<text class="label" x="120" y="118" text-anchor="middle">μ</text>
	<g class="fade" style="--d: 0.6s">
		<path class="line c2" d="M134,90V106" />
		<text class="label" x="134" y="118" text-anchor="middle">x̄</text>
	</g>
</svg>
