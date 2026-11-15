<!-- Tile illustration: residuals around the zero line form a U shape, so a straight line was the wrong model. -->
<script lang="ts">
	import { ART_H, ART_W, polyline } from '#lib/ui/art.ts';

	const noise = [3, -4, 5, -2, 4, -5, 2, -3, 4, -4, 3, -2, 5];
	const at = (x: number) => 58 - (0.0043 * (x - 120) ** 2 - 22);
	const xs = Array.from({ length: 13 }, (_, i) => 24 + i * 16);
	const dots = xs.map((x, i) => ({ x, y: at(x) + noise[i] }));
	const trend = polyline(xs.map((x): [number, number] => [x, at(x)]));
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M16,8V108H224" />
	<line class="guide" x1="16" x2="224" y1="58" y2="58" />
	{#each dots as p, i (i)}
		<line
			class="line c2 fade"
			style="--d: {0.3 + i * 0.03}s; stroke-width: 1.5"
			x1={p.x}
			x2={p.x}
			y1="58"
			y2={p.y}
		/>
		<circle class="dot c1" cx={p.x} cy={p.y} r="4.5" />
	{/each}
	<path class="line c2 draw" style="--d: 0.1s" d={trend} pathLength="1" />
</svg>
