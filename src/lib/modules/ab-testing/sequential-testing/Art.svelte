<!-- Tile illustration: a z path rises and crosses a funnel-shaped boundary early; the stop is legitimate. -->
<script lang="ts">
	import { ART_H, ART_W, polyline } from '#lib/ui/art.ts';

	const x0 = 24;
	const x1 = 222;
	const mid = 58;
	// O'Brien-Fleming-like boundary: wide at the start, narrowing towards the end.
	const bx = [0, 1, 2, 3, 4].map((i) => x0 + 22 + i * 44);
	const bh = [44, 30, 24, 21, 19];
	const upper = bx.map((x, i): [number, number] => [x, mid - bh[i]]);
	const lower = bx.map((x, i): [number, number] => [x, mid + bh[i]]);
	const pts: [number, number][] = [
		[x0, mid],
		[x0 + 22, mid - 12],
		[bx[1], mid - 18],
		[bx[2] - 20, mid - 10],
		[bx[2], mid - 27]
	];
	const stop = pts[4];
	const ghost = polyline([
		[x0, mid],
		[x0 + 22, mid + 10],
		[bx[1], mid + 4],
		[bx[2], mid + 14],
		[bx[3], mid + 8],
		[bx[4], mid + 16]
	]);
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M20,10V104H224" />
	<path class="soft bad" d="M{polyline(upper).slice(1)}L{x1},10L{x0 + 22},10Z" />
	<path
		class="soft bad"
		d="M{polyline(lower).slice(1)}L{x1},{ART_H - 16}L{x0 + 22},{ART_H - 16}Z"
	/>
	<path class="line bad dashed" d={polyline(upper)} />
	<path class="line bad dashed" d={polyline(lower)} />
	<path class="line ink" d={ghost} />
	<path class="line draw" d={polyline(pts)} pathLength="1" />
	<g class="fade" style="--d: 0.6s">
		<circle class="dot bad pop" style="--i: 0" cx={stop[0]} cy={stop[1]} r="5.5" />
	</g>
</svg>
