<!-- Tile illustration: each group trends up, yet the pooled line (dashed red) trends down. -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(3);
	const group = (x0: number, y0: number) =>
		Array.from({ length: 9 }, (_, i) => ({
			x: x0 + i * 9 + rng.normal(0, 2),
			y: y0 - i * 3.8 + rng.normal(0, 4)
		}));
	const groups = [
		{ cls: 'c1', pts: group(26, 56), l: [26, 56, 98, 26] },
		{ cls: 'c2', pts: group(130, 98), l: [130, 98, 202, 68] }
	];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M16,8V108H224" />
	{#each groups as g (g.cls)}
		<g class={g.cls}>
			{#each g.pts as p, i (i)}
				<circle class="dot pop" style="--i: {i}" cx={p.x} cy={p.y} r="4" />
			{/each}
			<line
				class="line draw"
				style="--d: 0.5s"
				pathLength="1"
				x1={g.l[0]}
				y1={g.l[1]}
				x2={g.l[2]}
				y2={g.l[3]}
			/>
		</g>
	{/each}
	<line class="line bad dashed fade" style="--d: 1.1s" x1="22" y1="30" x2="206" y2="96" />
</svg>
