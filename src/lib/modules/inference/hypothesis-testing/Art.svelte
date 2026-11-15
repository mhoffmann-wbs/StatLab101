<!-- Tile illustration: a null distribution with a shaded tail; the observed statistic slides in from the left into that tail (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE, bell } from '#lib/ui/art.ts';

	const obs = 172;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="soft" d={bell(100, 28, 78, 16, 224, { closed: true })} />
	<path class="tail fade" style="--d: 0.6s" d={bell(100, 28, 78, 152, 224, { closed: true })} />
	<path class="line" d={bell(100, 28, 78, 16, 224)} />
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	<line class="guide" x1="152" x2="152" y1="46" y2={BASE} />
	<g class="slide c2">
		<line class="line" x1={obs} x2={obs} y1="10" y2={BASE} />
		<circle class="dot" cx={obs} cy="10" r="5.5" />
	</g>
</svg>

<style>
	.tail {
		fill: color-mix(in srgb, var(--critical) 55%, transparent);
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(.tile:is(:hover, :focus-visible)) .slide {
			animation: slide 0.7s cubic-bezier(0.3, 0.7, 0.4, 1) both;
		}
	}
	@keyframes slide {
		from {
			transform: translateX(-110px);
		}
	}
</style>
