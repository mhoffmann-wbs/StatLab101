<!-- Tile illustration: 2 x 2 mosaic of A and not-A by B; hovering narrows the view to the A column, P(B|A). -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';

	const top = 14;
	const h = 88;
	const wA = 76;
	const x0 = 24;
	const wN = 192 - wA;
	const pA = 0.7; // share of B within A
	const pN = 0.25; // share of B within not-A
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<rect class="fill c1" x={x0} y={top} width={wA} height={h * pA} />
	<rect class="soft c1" x={x0} y={top + h * pA} width={wA} height={h * (1 - pA)} />
	<rect class="fill c2" x={x0 + wA} y={top} width={wN} height={h * pN} />
	<rect class="soft c2" x={x0 + wA} y={top + h * pN} width={wN} height={h * (1 - pN)} />
	<rect class="mask reveal" x={x0 + wA} y={top} width={wN} height={h} />
	<g class="reveal" style="--d: 0.15s">
		<rect
			class="line"
			style="stroke: var(--ink-2); stroke-width: 2"
			x={x0}
			y={top}
			width={wA}
			height={h}
		/>
		<line class="guide" x1={x0} x2={x0 + wA} y1={top + h * pA} y2={top + h * pA} />
	</g>
	<text class="label" x={x0 + wA / 2} y="114" text-anchor="middle">P(B|A)</text>
</svg>

<style>
	.mask {
		fill: var(--surface);
		fill-opacity: 0.75;
	}
</style>
