<!-- Tile illustration: sorted p-value dots against a threshold line; one dot dips below it and turns into an alarm. -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';

	// Sorted p-values (higher on screen = larger p); the first dot is below the line.
	const ys = [88, 52, 44, 38, 33, 30, 25, 22, 18, 15];
	const X0 = 32;
	const DX = 20;
	const THR = 74;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M20,10V104H224" />
	<line class="guide" x1="20" x2="224" y1={THR} y2={THR} />
	{#each ys as y, i (i)}
		{#if i > 0}
			<circle class="ink c1 pop" style="--i: {i}" cx={X0 + i * DX} cy={y} r="5" />
		{/if}
	{/each}
	<circle class="dot bad pop" style="--i: 0" cx={X0} cy={ys[0]} r="6.5" />
</svg>
