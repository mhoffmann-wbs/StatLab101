<!-- Tile illustration: a split bar with a planned 50 % marker; B's side leaks dots that fall away on hover. -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';

	const leak = [0, 1, 2];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<rect class="fill c1" x="30" y="40" width="94" height="26" rx="4" />
	<rect class="fill c2" x="124" y="40" width="86" height="26" rx="4" />
	<line class="guide" x1="120" x2="120" y1="26" y2="80" />
	<text class="label" x="120" y="20" text-anchor="middle">50 %</text>
	{#each leak as i (i)}
		<g
			class="move"
			style="--x0: 0px; --y0: 0px; --x1: {6 + i * 8}px; --y1: {28 + i * 6}px; --i: {i}"
		>
			<circle class="dot bad" cx={150 + i * 18} cy="76" r="4.5" />
		</g>
	{/each}
</svg>
