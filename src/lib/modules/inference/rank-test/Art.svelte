<!-- Tile illustration: two rows of dots, B gets one far-out dot on hover; a rank staircase on the right where the last step is only one step higher (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	const topXs = [40, 48, 54, 60, 66, 72, 80, 88];
	const botXs = [22, 30, 36, 42, 48, 54, 60, 66];
	const heights = [10, 18, 26, 34, 42, 50, 58, 66];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="8" x2="232" y1={BASE} y2={BASE} />
	{#each topXs as x, i (i)}
		<circle class="dot c1" cx={x} cy="34" r="5.5" />
	{/each}
	{#each botXs as x, i (i)}
		<circle class="dot c2" cx={x} cy="70" r="5.5" />
	{/each}
	<g class="c2">
		<circle class="dot reveal" style="--d: 0.1s" cx="108" cy="70" r="5.5" />
	</g>
	{#each heights as h, i (i)}
		<g class={i === 7 ? 'c2' : 'c1'}>
			<rect
				class="fill grow"
				style="--i: {i}"
				x={128 + i * 13}
				y={BASE - h}
				width="11"
				height={h}
				rx="2"
			/>
		</g>
	{/each}
</svg>
