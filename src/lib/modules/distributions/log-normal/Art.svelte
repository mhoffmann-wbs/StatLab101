<!-- Tile illustration: a right-skewed log-normal curve with its median and (larger) mean marked (see art.css). -->
<script lang="ts">
	import { ART_W, ART_H, BASE, polyline } from '#lib/ui/art.ts';

	const mu = 0;
	const s = 0.6;
	const x0 = 22;
	const scale = 60;
	const pdf = (v: number) =>
		v <= 0 ? 0 : Math.exp(-0.5 * ((Math.log(v) - mu) / s) ** 2) / (v * s * Math.sqrt(2 * Math.PI));
	const pts = Array.from({ length: 49 }, (_, k): [number, number] => {
		const v = 0.02 + (k / 48) * 3.6;
		return [x0 + v * scale, BASE - pdf(v) * 150];
	});
	const line = polyline(pts);
	const median = x0 + Math.exp(mu) * scale;
	const meanX = x0 + Math.exp(mu + (s * s) / 2) * scale;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="12" x2="228" y1={BASE} y2={BASE} />
	<g class="c2">
		<path class="soft grow" d="{line}L{pts.at(-1)![0]},{BASE}L{pts[0][0]},{BASE}Z" />
	</g>
	<path class="line draw" d={line} pathLength="1" />
	<line class="guide fade" style="--d: 0.5s" x1={median} x2={median} y1="22" y2={BASE} />
	<line class="guide c2 fade" style="--d: 0.7s" x1={meanX} x2={meanX} y1="22" y2={BASE} />
</svg>
