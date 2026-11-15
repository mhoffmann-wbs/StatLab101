<!-- Tile illustration: two power curves; the smaller effect needs far more users to reach 80 % power. -->
<script lang="ts">
	import { ART_H, ART_W, BASE, polyline } from '#lib/ui/art.ts';

	const curve = (mid: number) => {
		const pts: [number, number][] = [];
		for (let x = 20; x <= 220; x += 4)
			pts.push([x, BASE - 4 - 84 / (1 + Math.exp(-(x - mid) / 13))]);
		return polyline(pts);
	};
	// 80 % power sits at y = BASE - 4 - 0.8 * 84
	const y80 = BASE - 4 - 0.8 * 84;
	const hit = (mid: number) => mid + 13 * Math.log(4);
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M20,10V100H224" />
	<line class="guide" x1="20" x2="224" y1={y80} y2={y80} />
	<path class="line c1 draw" d={curve(70)} pathLength="1" />
	<path class="line c2 draw" style="--d: 0.4s" d={curve(150)} pathLength="1" />
	<circle class="dot c1 pop" style="--i: 12" cx={hit(70)} cy={y80} r="4.5" />
	<circle class="dot c2 pop" style="--i: 28" cx={hit(150)} cy={y80} r="4.5" />
	<g class="fade" style="--d: 1.1s">
		<line class="guide" x1={hit(70)} x2={hit(70)} y1={y80} y2={BASE} />
		<line class="guide" x1={hit(150)} x2={hit(150)} y1={y80} y2={BASE} />
	</g>
</svg>
