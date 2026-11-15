<!-- Tile illustration: a population spread along a value axis, sampled only from the easy-to-reach right end, so x̄ lands far from μ (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(21);
	const dots = Array.from({ length: 70 }, () => ({
		x: Math.min(222, Math.max(18, rng.normal(120, 36))),
		y: 12 + rng.next() * 58
	}));
	const sample = dots.filter((d) => d.x > 150).slice(0, 7);
	const rest = dots.filter((d) => !sample.includes(d));
	const xbar = sample.reduce((s, d) => s + d.x, 0) / sample.length;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<rect class="soft c2 fade" style="--d: 0.1s" x="148" y="6" width="78" height="70" rx="6" />
	{#each rest as d, k (k)}
		<circle class="fill" style="opacity: 0.35" cx={d.x} cy={d.y} r="3.6" />
	{/each}
	{#each sample as d, i (i)}
		<circle class="dot c2 pop" style="--i: {i + 2}" cx={d.x} cy={d.y} r="4.6" />
	{/each}
	<line class="axis" x1="16" x2="224" y1="94" y2="94" />
	<line class="guide" x1="120" x2="120" y1="8" y2="106" />
	<path class="line bad draw" style="--d: 0.6s" d="M120,94H{xbar - 6}" pathLength="1" />
	<circle class="dot c2 pop" style="--i: 12" cx={xbar} cy="94" r="5.5" />
	<text class="label" x="120" y="118" text-anchor="middle">μ</text>
	<text class="label fade" style="--d: 0.7s" x={xbar} y="118" text-anchor="middle">x̄</text>
</svg>
