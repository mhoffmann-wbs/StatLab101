<!-- Tile illustration: stacked traffic bands – the equal split on the left shifts towards the best variant (see art.css). -->
<script lang="ts">
	import { polyline } from '#lib/ui/art.ts';

	// Boundaries between three bands over x = 20 … 220 (top = 14, bottom = 100).
	const xs = [20, 60, 100, 140, 180, 220];
	const b1 = [0.33, 0.3, 0.2, 0.12, 0.08, 0.06]; // variant 1 share
	const b2 = [0.33, 0.37, 0.33, 0.25, 0.2, 0.17]; // variant 2 share
	const y = (s: number) => 100 - s * 86;
	const top = (v: number[]) => v.map((s, i) => [xs[i], y(s)] as [number, number]);
	const cum1 = b1;
	const cum2 = b1.map((s, i) => s + b2[i]);
	const bottom = xs.map((x) => [x, 100] as [number, number]);
	const topAll = xs.map((x) => [x, 14] as [number, number]);
	const band = (lo: [number, number][], hi: [number, number][]) =>
		polyline([...hi, ...[...lo].reverse()]) + 'Z';
</script>

<svg class="art" viewBox="0 0 240 120" aria-hidden="true" focusable="false">
	<path class="axis" d="M20,10V100H220" />
	<g class="grow-x" style="--i: 0">
		<path class="soft c1" d={band(bottom, top(cum1))} />
		<path class="soft c2" d={band(top(cum1), top(cum2))} />
		<path class="soft c3" d={band(top(cum2), topAll)} />
		<path class="line c1" d={polyline(top(cum1))} />
		<path class="line c2" d={polyline(top(cum2))} />
	</g>
	<path class="guide fade" style="--d: 0.5s" d="M20,{y(0.333)}H220M20,{y(0.667)}H220" />
</svg>
