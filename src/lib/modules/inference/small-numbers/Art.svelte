<!-- Tile illustration: a funnel plot – dots scatter widely on the left and tighten inside the narrowing funnel on the right; one dot escapes (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE, polyline } from '#lib/ui/art.ts';

	const X0 = 20;
	const X1 = 228;
	const MID = 56;
	const half = (x: number) => 40 * Math.sqrt(1 / (1 + ((x - X0) / (X1 - X0)) * 9));
	const xs = Array.from({ length: 53 }, (_, k) => X0 + (k / 52) * (X1 - X0));
	const upper = polyline(xs.map((x): [number, number] => [x, MID - half(x)]));
	const lower = polyline(xs.map((x): [number, number] => [x, MID + half(x)]));

	// Dots as [x, offset in units of the half-width]; deterministic, wide on the left, tight on the right.
	const dots: [number, number][] = [
		[28, 0.95],
		[32, -0.8],
		[38, 0.2],
		[44, -1.25],
		[50, 0.7],
		[58, -0.35],
		[66, 1.1],
		[78, -0.6],
		[88, 0.3],
		[100, -0.15],
		[114, 0.5],
		[128, -0.45],
		[142, 0.1],
		[158, 0.35],
		[172, -0.3],
		[188, 0.15],
		[204, -0.1],
		[218, 0.2]
	];
	const pts = dots.map(([x, o], i) => ({ x, y: MID + o * half(x), out: Math.abs(o) > 1, i }));
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="12" x2="232" y1={BASE} y2={BASE} />
	<line class="guide" x1={X0} x2={X1} y1={MID} y2={MID} />
	<g class="c4">
		<path class="line draw" d={upper} pathLength="1" />
		<path class="line draw" d={lower} pathLength="1" />
	</g>
	<g class="c1">
		{#each pts as p (p.i)}
			<circle
				class="dot pop"
				class:bad={p.out}
				style="--i: {p.i}"
				cx={p.x}
				cy={p.y}
				r={p.out ? 4.5 : 3.5}
			/>
		{/each}
	</g>
</svg>
