<!-- Tile illustration: H0 and H1 sampling distributions around a critical value, with the α and β areas shaded (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE, bell } from '#lib/ui/art.ts';

	const crit = 120;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<g class="c1">
		<path class="soft" d={bell(88, 24, 76, 16, 224, { closed: true })} />
		<path class="line" d={bell(88, 24, 76, 16, 224)} />
	</g>
	<g class="slide c2">
		<path class="soft" d={bell(152, 24, 76, 16, 224, { closed: true })} />
		<path class="line" d={bell(152, 24, 76, 16, 224)} />
	</g>
	<path class="area fade c1" style="--d: 0.6s" d={bell(88, 24, 76, crit, 224, { closed: true })} />
	<path class="area fade c2" style="--d: 0.6s" d={bell(152, 24, 76, 16, crit, { closed: true })} />
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	<line class="guide" x1={crit} x2={crit} y1="10" y2="108" />
	<text class="label" x="106" y="118" text-anchor="middle">β</text>
	<text class="label" x="138" y="118" text-anchor="middle">α</text>
</svg>

<style>
	.area {
		fill: color-mix(in srgb, var(--c) 70%, transparent);
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(.tile:is(:hover, :focus-visible)) .slide {
			animation: slide 0.7s cubic-bezier(0.3, 0.7, 0.4, 1) both;
		}
	}
	@keyframes slide {
		from {
			transform: translateX(60px);
		}
	}
</style>
