<!-- Tile illustration: a skewed population on the left, an arrow, and the bell-shaped pile of sample means on the right (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE, bell, polyline } from '#lib/ui/art.ts';

	const skew = Array.from({ length: 23 }, (_, k): [number, number] => {
		const t = k / 22;
		return [16 + t * 66, BASE - (70 * (t ** 0.6 * (1 - t) ** 2.4)) / 0.2];
	});
	const line = polyline(skew);
	const heights = [3, 9, 20, 36, 52, 62, 52, 36, 20, 9, 3];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="12" x2="228" y1={BASE} y2={BASE} />
	<g class="c2">
		<path class="soft grow" d="{line}L82,{BASE}L16,{BASE}Z" />
		<path class="line grow" d={line} />
	</g>
	<path class="line c8 draw" style="--d: 0.3s" d="M92,52H116M108,44L116,52L108,60" pathLength="1" />
	{#each heights as h, k (k)}
		<rect
			class="soft grow"
			style="--i: {6 - Math.abs(k - 5) + 4}"
			x={128 + k * 8.5}
			y={BASE - h}
			width="7"
			height={h}
			rx="1.5"
		/>
	{/each}
	<path class="line draw" style="--d: 0.7s" d={bell(173, 22, 62, 128, 220)} pathLength="1" />
</svg>
