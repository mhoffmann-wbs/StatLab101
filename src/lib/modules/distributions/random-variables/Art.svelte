<!-- Tile illustration: probability bars on a beam that balances on a fulcrum at the mean; on hover the bars grow in and the beam tips into balance (see art.css). -->
<script lang="ts">
	import { ART_W, BASE } from '#lib/ui/art.ts';

	// Bars at x = 1..7; heights in px. Mean = 4.2 → x position below.
	const bars = [8, 18, 34, 50, 40, 22, 10];
	const X0 = 34;
	const STEP = 26;
	const probs = bars.map((b) => b / bars.reduce((s, v) => s + v, 0));
	const mean = probs.reduce((s, p, i) => s + p * (X0 + i * STEP), 0);
	const TOP = BASE + 4;
</script>

<svg class="art" viewBox="0 0 {ART_W} 120" aria-hidden="true" focusable="false">
	<g class="c1">
		{#each bars as h, i (i)}
			<rect
				class="soft grow"
				style="--i: {i}"
				x={X0 + i * STEP - 9}
				y={BASE - h}
				width="18"
				height={h}
				rx="2"
			/>
		{/each}
	</g>
	<line class="axis" x1="12" x2={ART_W - 12} y1={BASE} y2={BASE} />
	<g class="c2 fade" style="--d: 0.4s">
		<path class="fill" d="M{mean - 9},{TOP + 14}L{mean},{TOP}L{mean + 9},{TOP + 14}Z" />
	</g>
</svg>
