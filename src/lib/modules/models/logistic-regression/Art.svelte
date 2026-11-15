<!-- Tile illustration: dots in a bottom and a top row; an S-curve draws itself between them. -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';

	const no = [30, 46, 62, 78, 96, 118, 140];
	const yes = [100, 122, 144, 162, 180, 198, 214];
	const s = (x: number) => 100 - 88 / (1 + Math.exp(-(x - 120) / 15));
	const d = Array.from({ length: 41 }, (_, i) => {
		const x = 20 + i * 5;
		return `${i ? 'L' : 'M'}${x},${s(x).toFixed(1)}`;
	}).join(' ');
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M16,8V108H224" />
	<line class="guide" x1="16" x2="224" y1="56" y2="56" />
	{#each no as x, i (i)}
		<circle class="dot c1 pop" style="--i: {i}" cx={x} cy={100} r="4" />
	{/each}
	{#each yes as x, i (i)}
		<circle class="dot c1 pop" style="--i: {i}" cx={x} cy={12} r="4" />
	{/each}
	<path class="line c2 draw" {d} pathLength="1" style="--d: 0.15s" />
</svg>
