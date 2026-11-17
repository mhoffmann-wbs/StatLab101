<!-- Tile illustration: a row of failed trials ending in a success above the decaying geometric bars (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	const tries = 6;
	const p = 0.3;
	const pmf = Array.from({ length: 9 }, (_, i) => p * (1 - p) ** i);
	const scale = 62 / pmf[0];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	{#each Array.from({ length: tries }, (_, i) => i) as i (i)}
		<rect
			class="pop {i === tries - 1 ? 'fill c2' : 'soft'}"
			style="--i: {i}"
			x={28 + i * 28}
			y="8"
			width="18"
			height="18"
			rx="4"
		/>
	{/each}
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	{#each pmf as v, k (k)}
		<rect
			class="grow {k === tries - 1 ? 'fill c2' : 'soft'}"
			style="--i: {k + 4}"
			x={22 + k * 22.5}
			y={BASE - v * scale}
			width="18"
			height={v * scale}
			rx="2"
		/>
	{/each}
</svg>
