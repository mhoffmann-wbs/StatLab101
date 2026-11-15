<!-- Tile illustration: two correlated predictors trade weight back and forth while the prediction stays put. -->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	<rect class="fill c1 b1" x="30" y={BASE - 46} width="32" height="46" rx="3" />
	<rect class="fill c2 b2" x="70" y={BASE - 46} width="32" height="46" rx="3" />
	<text class="label" x="116" y="64" text-anchor="middle">=</text>
	<rect class="fill c4" x="156" y={BASE - 92} width="36" height="92" rx="3" />
	<line class="guide" x1="130" x2="224" y1={BASE - 92} y2={BASE - 92} />
	<text class="label" x="46" y="115" text-anchor="middle">β₁</text>
	<text class="label" x="86" y="115" text-anchor="middle">β₂</text>
	<text class="label" x="174" y="115" text-anchor="middle">ŷ</text>
</svg>

<style>
	.b1,
	.b2 {
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(.tile:is(:hover, :focus-visible)) .b1 {
			animation: wob-up 1.2s ease-in-out both;
		}
		:global(.tile:is(:hover, :focus-visible)) .b2 {
			animation: wob-down 1.2s ease-in-out both;
		}
	}
	@keyframes wob-up {
		25% {
			transform: scaleY(1.6);
		}
		75% {
			transform: scaleY(0.4);
		}
	}
	@keyframes wob-down {
		25% {
			transform: scaleY(0.4);
		}
		75% {
			transform: scaleY(1.6);
		}
	}
</style>
