<!-- Tile illustration: switching units spreads the cloud out – the covariance jumps, r stays (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(5);
	const pts: { u: number; v: number }[] = [];
	while (pts.length < 26) {
		const u = rng.normal(0, 1);
		const v = 0.8 * u + 0.6 * rng.normal(0, 1);
		if (Math.abs(u) < 2.2 && Math.abs(v) < 2.2) pts.push({ u, v });
	}
	// Positions in the "large units" view; at rest the cloud is shrunk towards the centre by `s`.
	const s = 0.45;
	const dots = pts.map(({ u, v }) => ({ x: 104 + u * 40, y: 62 - v * 22 }));
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M16,8V112H224" />
	{#each dots as d, i (i)}
		<g class="move" style="--x0: {(s - 1) * (d.x - 104)}px; --y0: {(s - 1) * (d.y - 62)}px">
			<circle class="dot" cx={d.x} cy={d.y} r="4" />
		</g>
	{/each}
	<text class="label small" x="222" y="20" text-anchor="end">r = 0.8</text>
	<text class="label small before" x="222" y="36" text-anchor="end">cov = 0.3</text>
	<text class="label small reveal" style="--d: 0.15s" x="222" y="36" text-anchor="end"
		>cov = 30</text
	>
</svg>

<style>
	.label.small {
		font-size: 11px;
	}
	.before {
		transition: opacity 0.2s;
	}
	:global(.tile:is(:hover, :focus-visible)) .before {
		opacity: 0;
	}
</style>
