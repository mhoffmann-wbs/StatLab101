<!-- Tile illustration: an empirical CDF staircase draws itself, the three quartiles are marked on it. -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(11);
	const n = 20;
	const data = Array.from({ length: n }, () => rng.normal(120, 34)).sort((a, b) => a - b);
	const yAt = (k: number) => BASE - (k / n) * 84;
	const d = `M24,${BASE}${data.map((x, k) => `H${x.toFixed(1)}V${yAt(k + 1).toFixed(1)}`).join('')}H216`;
	const quarts = [5, 10, 15].map((k) => ({ x: data[k - 1], y: yAt(k) }));
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M24,10V{BASE}H216" />
	<path class="line draw" style="--d: 0s; stroke-width: 2" {d} pathLength="1" />
	{#each quarts as q, i (i)}
		<g class="fade c2" style="--d: {0.5 + i * 0.25}s">
			<path class="guide" d="M24,{q.y}H{q.x}V{BASE}" />
			<circle class="dot" cx={q.x} cy={q.y} r="5" />
			<path class="fill" d="M{q.x},102l-5,9h10z" />
		</g>
	{/each}
</svg>
