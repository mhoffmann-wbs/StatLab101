<!-- Tile illustration: squares of the deviations from the mean grow out of the points. -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	const mean = 120;
	const xs = [58, 88, 106, 138, 164, 188];
	const sq = xs.map((x) => ({ x: Math.min(x, mean), s: Math.abs(x - mean) * 0.9, px: x }));
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	{#each sq as q, i (i)}
		<g class="grow" style="--i: {i}; --c: var(--series-{q.px < mean ? 1 : 2})">
			<rect class="soft" x={q.x} y={BASE - q.s} width={Math.abs(q.px - mean)} height={q.s} />
			<rect
				class="line"
				style="stroke-width: 1.2"
				x={q.x}
				y={BASE - q.s}
				width={Math.abs(q.px - mean)}
				height={q.s}
			/>
		</g>
	{/each}
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	<line class="guide" x1={mean} x2={mean} y1="10" y2="112" />
	{#each sq as q, i (i)}
		<circle class="dot {q.px < mean ? 'c1' : 'c2'}" cx={q.px} cy={BASE} r="4.5" />
	{/each}
	<path class="fill c3" d="M{mean},102l-5,9h10z" />
</svg>
