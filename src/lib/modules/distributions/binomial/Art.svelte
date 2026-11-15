<!-- Tile illustration: eight yes/no trials above the Binomial(8, 0.3) bars, the bar for the observed count highlighted (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';

	const n = 8;
	const trials = [0, 1, 0, 0, 1, 0, 1, 0];
	const k0 = trials.reduce((a, b) => a + b, 0);
	const choose = (a: number, b: number): number =>
		b === 0 ? 1 : (choose(a, b - 1) * (a - b + 1)) / b;
	const pmf = Array.from({ length: n + 1 }, (_, k) => choose(n, k) * 0.3 ** k * 0.7 ** (n - k));
	const scale = 68 / Math.max(...pmf);
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	{#each trials as t, i (i)}
		<circle class="pop {t ? 'dot' : 'ink'}" style="--i: {i}" cx={34 + i * 24.5} cy="14" r="6" />
	{/each}
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	{#each pmf as p, k (k)}
		<rect
			class="grow {k === k0 ? 'fill' : 'soft'}"
			style="--i: {k + 6}"
			x={22 + k * 22.5}
			y={BASE - p * scale}
			width="18"
			height={p * scale}
			rx="2"
		/>
	{/each}
</svg>
