<!-- Tile illustration: a few noisy points, a smooth curve close to the truth, and a wiggly curve through every point. -->
<script lang="ts">
	import { curveCatmullRom, line } from 'd3';
	import { ART_H, ART_W, polyline } from '#lib/ui/art.ts';

	const smooth = (x: number) =>
		70 - 22 * Math.sin(((x - 20) / 200) * Math.PI * 1.3 - 0.4) - (x - 20) * 0.04;
	const xs = [26, 56, 82, 110, 138, 164, 190, 214];
	const off = [9, -12, 14, -10, 12, -14, 10, -8];
	const pts = xs.map((x, i): [number, number] => [x, smooth(x) + off[i]]);
	const trend = polyline(
		Array.from({ length: 48 }, (_, k): [number, number] => [20 + k * 4.2, smooth(20 + k * 4.2)])
	);
	const wiggle = line().curve(curveCatmullRom.alpha(0))(pts) ?? '';
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M16,8V108H224" />
	<path class="line c2 draw" style="--d: 0.3s; stroke-width: 1.5" d={wiggle} pathLength="1" />
	<path class="line c3 draw" style="--d: 0.1s; stroke-width: 2.5" d={trend} pathLength="1" />
	{#each pts as p, i (i)}
		<circle class="dot c1 pop" style="--i: {i}" cx={p[0]} cy={p[1]} r="4.5" />
	{/each}
</svg>
