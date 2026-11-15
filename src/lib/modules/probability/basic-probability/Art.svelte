<!-- Tile illustration: 6 x 6 grid of two-dice outcomes with the "sum is 7" cells popping, next to the sum distribution. -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	const cells = Array.from({ length: 36 }, (_, k) => ({
		a: (k % 6) + 1,
		b: Math.floor(k / 6) + 1
	}));
	const sums = Array.from({ length: 11 }, (_, k) => ({ s: k + 2, n: 6 - Math.abs(k - 5) }));
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	{#each cells as c, i (i)}
		<rect
			class="soft"
			x={20 + (c.a - 1) * 15}
			y={10 + (c.b - 1) * 15}
			width="13"
			height="13"
			rx="2"
		/>
	{/each}
	{#each cells.filter((c) => c.a + c.b === 7) as c, i (i)}
		<rect
			class="fill c2 pop"
			style="--i: {i * 2}"
			x={20 + (c.a - 1) * 15}
			y={10 + (c.b - 1) * 15}
			width="13"
			height="13"
			rx="2"
		/>
	{/each}
	<line class="axis" x1="128" x2="224" y1={BASE} y2={BASE} />
	{#each sums as s, i (i)}
		<rect
			class="fill grow {s.s === 7 ? 'c2' : 'c1'}"
			style="--i: {i}"
			x={130 + i * 8.6}
			y={BASE - s.n * 14}
			width="7"
			height={s.n * 14}
			rx="1.5"
		/>
	{/each}
</svg>
