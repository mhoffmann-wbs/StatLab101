<!-- Tile illustration: a small sample (dots) is resampled; an arrow leads to the histogram of the resampled statistics (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	const dots = [
		[20, 34],
		[34, 52],
		[44, 30],
		[56, 48],
		[66, 32],
		[78, 54],
		[88, 38],
		[100, 50],
		[24, 66],
		[60, 68]
	];
	const bars = [6, 16, 32, 50, 62, 48, 30, 16, 6];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="136" x2="228" y1={BASE} y2={BASE} />
	<g class="c1">
		{#each bars as h, i (i)}
			<rect
				class="soft grow"
				style="--i: {i}"
				x={138 + i * 10}
				y={BASE - h}
				width="8"
				height={h}
				rx="2"
			/>
		{/each}
	</g>
	<g class="c2 fade" style="--d: 0.3s">
		<path class="line" d="M108,60C120,60 126,70 134,78" />
		<path class="line" d="M127,76L134,78L131,71" />
	</g>
	<g class="c1">
		{#each dots as [x, y], i (i)}
			<circle class="dot pop" style="--i: {i}" cx={x} cy={y} r="5" />
		{/each}
	</g>
	<g class="c2">
		{#each [2, 5, 7] as k (k)}
			<circle class="dot reveal" style="--d: 0.2s" cx={dots[k][0]} cy={dots[k][1]} r="5" />
		{/each}
	</g>
</svg>
