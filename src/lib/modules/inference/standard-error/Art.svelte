<!-- Tile illustration: scattered values with a wide SD bar and a narrow SE bar that sits inside it (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(11);
	const dots = Array.from({ length: 26 }, (_, k) => {
		const u = rng.next() + rng.next() + rng.next() - 1.5;
		return { x: 120 + u * 70, y: 14 + (k % 5) * 11 + rng.next() * 6 };
	});
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	{#each dots as d, k (k)}
		<circle class="fill c1 pop" style="opacity: 0.45; --i: {k % 8}" cx={d.x} cy={d.y} r="3.4" />
	{/each}
	<path class="guide" d="M120,8V104" />
	<g class="c2 fade" style="--d: 0.3s">
		<path class="line" d="M60,76H180M60,70V82M180,70V82" />
		<text class="label" x="190" y="80">SD</text>
	</g>
	<g class="c1 fade" style="--d: 0.5s">
		<path class="line" style="stroke-width: 6" d="M108,94H132" />
		<text class="label" x="142" y="98">SE</text>
	</g>
	<path class="axis" d="M16,108H224" />
</svg>
