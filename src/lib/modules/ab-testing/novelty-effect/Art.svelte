<!-- Tile illustration: daily lift dots decay from a novelty spike to a dashed long-run level; weekend days are shaded. -->
<script lang="ts">
	import { ART_W, ART_H, polyline } from '#lib/ui/art.ts';

	const days = 14;
	const x = (d: number) => 24 + (d - 0.5) * 14.2;
	const long = 62;
	const truth = (d: number): number => long - 44 * Math.exp(-(d - 1) / 3.5);
	const wob = [5, -6, 4, -3, 7, -5, 3, -4, 5, -2, 3, -4, 2, -1];
	const curve = Array.from({ length: days }, (_, i): [number, number] => [x(i + 1), truth(i + 1)]);
	const dots = Array.from({ length: days }, (_, i) => ({
		cx: x(i + 1),
		cy: truth(i + 1) + wob[i]
	}));
	const weekends = [6, 7, 13, 14];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	{#each weekends as d (d)}
		<rect class="soft c3" x={x(d) - 7.1} y="10" width="14.2" height="90" />
	{/each}
	<path class="axis" d="M20,10V100H224" />
	<line class="guide" x1="20" x2="224" y1={long} y2={long} />
	<path class="line c2 draw" d={polyline(curve)} pathLength="1" />
	{#each dots as p, i (i)}
		<circle class="dot pop" style="--i: {i}" cx={p.cx} cy={p.cy} r="3.5" />
	{/each}
</svg>
