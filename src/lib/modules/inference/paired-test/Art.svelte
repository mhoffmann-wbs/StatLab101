<!-- Tile illustration: two columns of dots joined by lines that fade in on hover (a slope chart; see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	const before = [22, 36, 48, 60, 72, 84];
	const drop = [8, 10, 7, 9, 8, 10];
	const X0 = 80;
	const X1 = 160;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="40" x2="200" y1={BASE} y2={BASE} />
	{#each before as y, i (i)}
		<line
			class="line c3 fade"
			style="--d: {0.1 + i * 0.05}s"
			x1={X0}
			x2={X1}
			y1={y}
			y2={y + drop[i]}
			stroke-width="2"
		/>
		<circle class="dot c1" cx={X0} cy={y} r="5" />
		<circle class="dot c2" cx={X1} cy={y + drop[i]} r="5" />
	{/each}
</svg>
