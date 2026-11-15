<!-- Tile illustration: a p-value path wandering, dipping under the α line; stopping there is the mistake. -->
<script lang="ts">
	import { ART_H, ART_W, polyline } from '#lib/ui/art.ts';

	const ys = [30, 24, 40, 34, 52, 44, 36, 58, 70, 60, 74, 66, 40, 28, 18, 30, 46, 38, 22, 32, 20];
	const pts = ys.map((y, i): [number, number] => [22 + i * 9.8, y + 16]);
	const stop = pts[10];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M20,10V104H224" />
	<rect class="soft bad" x="20" y="88" width="204" height="16" />
	<line class="guide" x1="20" x2="224" y1="88" y2="88" />
	<path class="line draw" d={polyline(pts)} pathLength="1" />
	<g class="fade" style="--d: 0.6s">
		<circle class="dot bad pop" style="--i: 0" cx={stop[0]} cy={stop[1]} r="5.5" />
		<path
			class="line bad"
			d="M{stop[0] - 3},{stop[1] - 3}l6,6m0,-6l-6,6"
			style="stroke:var(--surface)"
		/>
	</g>
</svg>
