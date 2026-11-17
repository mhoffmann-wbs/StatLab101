<!-- Tile illustration: a normal bell with a lower, heavier-tailed t curve whose tails fade in (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE, bell, polyline } from '#lib/ui/art.ts';

	// t density with 3 df (unnormalised shape), peak 64 px high.
	const tShape = (u: number) => (1 + (u * u) / 3) ** -2;
	const pts = (a: number, b: number): [number, number][] => {
		const out: [number, number][] = [];
		for (let x = a; x <= b; x += 4) out.push([x, BASE - 64 * tShape((x - 120) / 30)]);
		return out;
	};
	const tLine = polyline(pts(16, 224));
	const tail = (a: number, b: number) => `${polyline(pts(a, b))}L${b},${BASE}L${a},${BASE}Z`;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="soft c2 fade" style="--d: 0.2s" d={tail(16, 60)} />
	<path class="soft c2 fade" style="--d: 0.2s" d={tail(180, 224)} />
	<path class="line c1" d={bell(120, 30, 84, 16, 224)} />
	<path class="line c2 draw" d={tLine} pathLength="1" />
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	<line class="guide fade" style="--d: 0.5s" x1="60" x2="60" y1="30" y2={BASE} />
	<line class="guide fade" style="--d: 0.5s" x1="180" x2="180" y1="30" y2={BASE} />
</svg>
