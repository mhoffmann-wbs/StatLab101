<!-- Tile illustration: a tree with three branches and buy / no-buy leaves; hovering grows the "buy" branches. -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';

	const ys = [24, 60, 96];
	const rootX = 22;
	const midX = 100;
	const leafX = 196;
	const widths = [5, 3, 2];
	const buy = [0.3, 0.12, 0.5];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	{#each ys as y, i (i)}
		<path
			class="line c1"
			style="stroke-width: {widths[i]}; stroke-linecap: round"
			d="M{rootX},60 C{(rootX + midX) / 2},60 {(rootX + midX) / 2},{y} {midX},{y}"
		/>
		<path
			class="line c1"
			style="stroke-width: {2 + (1 - buy[i]) * 4}; stroke-linecap: round; opacity: 0.5"
			d="M{midX},{y} L{leafX},{y + 9}"
		/>
		<g class="grow-x" style="--i: {i}">
			<path
				class="line c2"
				style="stroke-width: {2 + buy[i] * 8}; stroke-linecap: round"
				d="M{midX},{y} L{leafX},{y - 9}"
			/>
		</g>
		<circle class="dot c1" cx={midX} cy={y} r="4" />
		<circle class="dot c2" cx={leafX} cy={y - 9} r="3.5" />
		<circle class="dot c1" cx={leafX} cy={y + 9} r="3" />
	{/each}
	<circle class="dot c1" cx={rootX} cy="60" r="5" />
</svg>
