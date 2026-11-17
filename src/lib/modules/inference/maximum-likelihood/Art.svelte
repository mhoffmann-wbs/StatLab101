<!-- Tile illustration: data dots with sticks up to a bell curve; on hover the curve drifts off the data. -->
<script lang="ts">
	import { BASE, ART_H, ART_W, bell } from '#lib/ui/art.ts';

	const xs = [86, 98, 106, 114, 122, 130, 142];
	const h = (x: number) => 62 * Math.exp(-0.5 * ((x - 114) / 22) ** 2);
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	<g class="c2 move" style="--x0: 0px; --x1: 40px">
		<path class="soft" d={bell(114, 22, 62, 40, 188, { closed: true })} />
		<path class="line" d={bell(114, 22, 62, 40, 188)} />
	</g>
	<g class="c1">
		{#each xs as x, i (i)}
			<line class="line" x1={x} x2={x} y1={BASE} y2={BASE - h(x)} />
			<circle class="dot" cx={x} cy={BASE - 4} r="4" />
		{/each}
	</g>
</svg>
