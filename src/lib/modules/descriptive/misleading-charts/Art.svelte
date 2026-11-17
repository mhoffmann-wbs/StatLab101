<!-- Tile illustration: two bars on a cut-off axis – the second one swells on hover – next to a line with a zoomed-in dip (see art.css). -->
<script lang="ts">
	import { BASE, polyline } from '#lib/ui/art.ts';

	const series = [52, 56, 50, 58, 54, 62, 57, 64, 60, 66, 61, 68];
	const pts = series.map((v, i): [number, number] => [136 + i * 8.5, BASE - v]);
	const line = polyline(pts);
	const dipX0 = pts[5][0];
	const dipX1 = pts[7][0];
</script>

<svg class="art" viewBox="0 0 240 120" aria-hidden="true" focusable="false">
	<line class="axis" x1="12" x2="124" y1={BASE} y2={BASE} />
	<g class="c1">
		<rect class="soft grow" style="--i: 0" x="24" y={BASE - 40} width="34" height="40" rx="2" />
	</g>
	<g class="c2">
		<rect class="soft grow" style="--i: 1" x="72" y={BASE - 46} width="34" height="46" rx="2" />
	</g>
	<line class="guide" x1="16" x2="120" y1={BASE - 38} y2={BASE - 38} />
	<line class="axis" x1="132" x2="228" y1={BASE} y2={BASE} />
	<rect class="soft fade c2" style="--d: 0.3s" x={dipX0} y="14" width={dipX1 - dipX0} height="86" />
	<path class="line c1 draw" style="--d: 0.2s" d={line} pathLength="1" />
</svg>
