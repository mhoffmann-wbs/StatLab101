<!-- Tile illustration: histogram of A/A differences; the tail beyond the observed value is highlighted. -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	const bars = Array.from({ length: 15 }, (_, i) => 84 * Math.exp(-0.5 * ((i - 7) / 2.6) ** 2));
	const cut = 11; // first bar index inside the tail
	const x = (i: number) => 24 + i * 13;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	{#each bars as h, i (i)}
		<rect
			class="fill grow {i >= cut ? 'bad' : 'c1'}"
			style="--i: {i}"
			x={x(i)}
			y={BASE - h}
			width="11"
			height={h}
			rx="1.5"
		/>
	{/each}
	<g class="fade" style="--d: 0.6s">
		<line class="guide" x1={x(cut) - 1} x2={x(cut) - 1} y1="10" y2={BASE + 4} />
		<text class="label" x={x(cut) + 4} y="22">α</text>
	</g>
</svg>
