<!-- Tile illustration: the running share of heads wanders, then settles at 0.5 (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, polyline } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(7);
	const n = 180;
	let heads = 0;
	const pts: [number, number][] = [];
	for (let i = 1; i <= n; i++) {
		if (rng.bernoulli(0.5)) heads++;
		pts.push([24 + (i / n) * 192, 100 - (heads / i) * 84]);
	}
	const run = polyline(pts);
	// Funnel of ±2 standard errors around 0.5, narrowing like 1/√n.
	const xs = pts.map(([x], k) => ({ x, se: Math.min(0.5, 2 * Math.sqrt(0.25 / (k + 1))) }));
	const upper = xs.map(({ x, se }): [number, number] => [x, 58 - se * 84]);
	const lower = xs.map(({ x, se }): [number, number] => [x, 58 + se * 84]).reverse();
	const funnel = `${polyline(upper)}L${polyline(lower).slice(1)}Z`;
	const flips = Array.from({ length: 10 }, () => rng.bernoulli(0.5));
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="soft fade" style="--d: 0s" d={funnel} />
	<path class="axis" d="M24,12V100H216" />
	<line class="guide" x1="24" x2="216" y1="58" y2="58" />
	<path class="line draw" style="--d: 0.15s" d={run} pathLength="1" />
	{#each flips as h, i (i)}
		<circle class="dot pop {h ? 'c4' : 'c7'}" style="--i: {i}" cx={34 + i * 12} cy="112" r="4" />
	{/each}
</svg>
