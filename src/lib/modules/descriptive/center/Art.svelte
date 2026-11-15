<!-- Tile illustration: one value runs off to the right and drags the mean (x̄) along; the median (M) stays. -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	const xs = [40, 60, 76, 92, 110];
	const far = { x0: 140, x1: 226 };
	const mean = (last: number) => (xs.reduce((a, b) => a + b, 0) + last) / (xs.length + 1);
	const m0 = mean(far.x0);
	const m1 = mean(far.x1);
	const median = (xs[2] + xs[3]) / 2;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="16" x2="232" y1={BASE} y2={BASE} />
	<line class="line" style="stroke-width: 2" x1={median} x2={median} y1="22" y2={BASE} />
	<text class="label" x={median - 4} y="30" text-anchor="end">M</text>
	<g class="move c2" style="--x1: {m1 - m0}px">
		<line class="line dashed" style="stroke-width: 2" x1={m0} x2={m0} y1="14" y2={BASE} />
		<path class="fill" d="M{m0},102l-5,9h10z" />
		<text class="label" x={m0 + 4} y="22">x̄</text>
	</g>
	{#each xs as x, i (x)}
		<circle class="dot pop" style="--i: {i}" cx={x} cy={BASE - 6} r="5" />
	{/each}
	<g class="move turn" style="--x1: {far.x1 - far.x0}px; --to: var(--critical)">
		<circle class="dot" cx={far.x0} cy={BASE - 6} r="5" />
	</g>
</svg>
