<!-- Tile illustration: a scatter with a dashed diagonal and a flatter regression line; arrows pull the extreme points towards the middle (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';

	// Centre of the cloud and the plot area x ∈ [30, 210], y ∈ [12, 98].
	const C = 120;
	const M = 55;
	const mid = [
		[96, 70],
		[108, 52],
		[124, 66],
		[140, 46],
		[88, 60],
		[132, 58],
		[114, 76],
		[150, 62],
		[100, 44]
	];
	// Extreme points: [x, y at rest, y after moving]; high ones and low ones pull inwards.
	const top = [
		{ x: 170, y: 24, y1: 38 },
		{ x: 186, y: 30, y1: 44 }
	];
	const low = [
		{ x: 62, y: 90, y1: 76 },
		{ x: 76, y: 96, y1: 82 }
	];
	const flat = (x: number) => M - 0.2 * (x - C);
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M24,8V104H226" />
	<line class="guide" x1="34" y1="98" x2="206" y2="12" />
	<g class="c4">
		{#each mid as p, i (i)}
			<circle class="dot" cx={p[0]} cy={p[1]} r="3.5" opacity="0.6" />
		{/each}
	</g>
	{#each [{ pts: top, c: 'c1' }, { pts: low, c: 'c2' }] as g (g.c)}
		<g class={g.c}>
			{#each g.pts as p, i (i)}
				<circle class="ink" cx={p.x} cy={p.y} r="4.5" />
				<line
					class="line draw"
					style="--d: {0.1 + i * 0.1}s; stroke-width: 1.5"
					x1={p.x}
					x2={p.x}
					y1={p.y + Math.sign(p.y1 - p.y) * 6}
					y2={p.y1 - Math.sign(p.y1 - p.y) * 5}
					pathLength="1"
				/>
				<circle class="dot pop" style="--i: {i + 3}" cx={p.x} cy={p.y1} r="4.5" />
			{/each}
		</g>
	{/each}
	<line class="line c3" x1="34" y1={flat(34)} x2="206" y2={flat(206)} />
</svg>
