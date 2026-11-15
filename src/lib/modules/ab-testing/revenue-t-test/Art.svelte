<!-- Tile illustration: heavily skewed revenue histogram with the means of A and B marked. -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	const bars = [92, 52, 30, 17, 10, 6, 4, 3, 2, 1.5, 1, 1.5, 1, 1];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	{#each bars as h, i (i)}
		<rect
			class="fill grow"
			style="--i: {i}"
			x={20 + i * 14.5}
			y={BASE - h}
			width="13"
			height={h}
			rx="1.5"
		/>
	{/each}
	<g class="c1">
		<line class="line" x1="46" x2="46" y1="14" y2={BASE} />
		<circle class="dot" cx="46" cy="14" r="4.5" />
	</g>
	<g class="c2 fade" style="--d: 0.5s" transform="translate(22 0)">
		<line class="line" x1="46" x2="46" y1="14" y2={BASE} />
		<circle class="dot" cx="46" cy="14" r="4.5" />
	</g>
</svg>
