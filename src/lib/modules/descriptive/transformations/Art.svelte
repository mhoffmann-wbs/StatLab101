<!-- Tile illustration: a right-skewed histogram, an arrow, and the same data after a log transform as a symmetric hill (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	// Log-normal-like heights on the left, bell-like heights on the right (8 bars each).
	const skewed = [34, 74, 52, 32, 20, 12, 7, 4];
	const sym = [8, 22, 48, 72, 72, 48, 22, 8];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="12" x2="106" y1={BASE} y2={BASE} />
	<line class="axis" x1="134" x2="228" y1={BASE} y2={BASE} />
	<g class="c1">
		{#each skewed as h, i (i)}
			<rect class="soft" x={14 + i * 11.5} y={BASE - h} width="10" height={h} rx="2" />
			<rect
				class="line"
				style="stroke-width: 1.5"
				x={14 + i * 11.5}
				y={BASE - h}
				width="10"
				height={h}
				rx="2"
			/>
		{/each}
	</g>
	<g class="c2">
		{#each sym as h, i (i)}
			<rect
				class="soft grow"
				style="--i: {i}"
				x={136 + i * 11.5}
				y={BASE - h}
				width="10"
				height={h}
				rx="2"
			/>
		{/each}
	</g>
	<g class="c4 fade" style="--d: 0.2s">
		<path class="line" d="M112,52L126,52M121,46L127,52L121,58" />
	</g>
</svg>
