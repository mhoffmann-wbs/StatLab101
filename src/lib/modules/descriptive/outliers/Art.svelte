<!-- Tile illustration: dot strip and box plot; the whisker fences appear and the far point turns red. -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(5);
	const dots = Array.from({ length: 16 }, () => ({
		x: Math.min(160, Math.max(56, rng.normal(108, 24))),
		y: 98 + (rng.next() - 0.5) * 12
	}));
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="24" x2="216" y1="112" y2="112" />
	<g class="reveal c2" style="--d: 0.2s">
		<line class="line dashed" style="stroke-width: 2" x1="42" x2="42" y1="14" y2="84" />
		<line class="line dashed" style="stroke-width: 2" x1="176" x2="176" y1="14" y2="84" />
	</g>
	<g class="fade" style="--d: 0s">
		<line class="line" style="stroke-width: 2" x1="56" x2="160" y1="44" y2="44" />
		<line class="line" style="stroke-width: 2" x1="56" x2="56" y1="34" y2="54" />
		<line class="line" style="stroke-width: 2" x1="160" x2="160" y1="34" y2="54" />
		<rect class="soft" x="84" y="26" width="48" height="36" />
		<rect class="line" style="stroke-width: 2" x="84" y="26" width="48" height="36" />
		<line class="line" style="stroke-width: 3" x1="106" x2="106" y1="26" y2="62" />
	</g>
	{#each dots as d, i (i)}
		<circle class="dot" cx={d.x} cy={d.y} r="3.5" />
	{/each}
	<circle class="dot turn" style="--to: var(--critical)" cx="206" cy="98" r="5" />
	<circle class="dot bad pop" style="--i: 6" cx="206" cy="44" r="5" />
</svg>
