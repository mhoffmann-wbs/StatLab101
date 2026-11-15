<!-- Tile illustration: cumulative conversions of A and B climb as staircases, B pulling ahead. -->
<script lang="ts">
	import { ART_H, ART_W, polyline } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(11);
	const n = 60;
	function stairs(p: number): { path: string; end: number } {
		let k = 0;
		const pts: [number, number][] = [[20, 100]];
		for (let i = 1; i <= n; i++) {
			const x = 20 + (i / n) * 196;
			pts.push([x, 100 - k * 4.2]);
			if (rng.bernoulli(p)) k++;
			pts.push([x, 100 - k * 4.2]);
		}
		return { path: polyline(pts), end: 100 - k * 4.2 };
	}
	const a = stairs(0.22);
	const b = stairs(0.38);
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M20,10V100H220" />
	<path class="line c1 draw" style="--d: 0s" d={a.path} pathLength="1" />
	<path class="line c2 draw" style="--d: 0.1s" d={b.path} pathLength="1" />
	<g class="fade" style="--d: 1s">
		<path class="line c2 dashed" d="M218,{b.end}H226" />
		<path class="guide" d="M222,{b.end}V{a.end}" />
		<circle class="dot c1" cx="216" cy={a.end} r="4" />
		<circle class="dot c2" cx="216" cy={b.end} r="4" />
	</g>
</svg>
