<!-- Tile illustration: four variants A–D, one bar beats the rest by chance and gets flagged. -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	const hs = [52, 56, 49, 70];
	const letters = ['A', 'B', 'C', 'D'];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	<line class="guide" x1="16" x2="224" y1={BASE - 52} y2={BASE - 52} />
	{#each hs as h, i (i)}
		<rect
			class="fill grow c{i + 1}{i === 3 ? ' turn' : ''}"
			style="--i: {i}; --to: var(--critical)"
			x={30 + i * 48}
			y={BASE - h}
			width="34"
			height={h}
			rx="3"
		/>
		<text class="label" x={47 + i * 48} y="115" text-anchor="middle">{letters[i]}</text>
	{/each}
	<g class="reveal" style="--d: 0.7s">
		<circle class="dot bad" cx="191" cy="18" r="9" />
		<text
			x="191"
			y="23"
			text-anchor="middle"
			style="fill: var(--surface); font: 700 14px var(--font)">!</text
		>
	</g>
</svg>
