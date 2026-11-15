<!-- Tile illustration: two bell curves slide apart on hover; the shared area between them shrinks (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE, bell, polyline } from '#lib/ui/art.ts';

	const SD = 22;
	const PEAK = 80;
	// Resting state: curves 1 sd apart. B starts on top of A (translate -SPREAD) and slides to its place.
	const MA = 94;
	const MB = 94 + 2 * SD;
	const pts: [number, number][] = [];
	for (let x = 16; x <= 224; x += 4) {
		const fa = Math.exp(-0.5 * ((x - MA) / SD) ** 2);
		const fb = Math.exp(-0.5 * ((x - MB) / SD) ** 2);
		pts.push([x, BASE - PEAK * Math.min(fa, fb)]);
	}
	const overlap = `${polyline(pts)}L224,${BASE}L16,${BASE}Z`;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="shared" d={overlap} />
	<g class="c1">
		<path class="line" d={bell(MA, SD, PEAK, 16, 224)} />
	</g>
	<g class="apart">
		<g class="c2">
			<path class="line" d={bell(MB, SD, PEAK, 16, 224)} />
		</g>
	</g>
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	<line class="guide" x1={MA} x2={MA} y1="14" y2={BASE} />
	<g class="apart">
		<line class="guide" x1={MB} x2={MB} y1="14" y2={BASE} />
	</g>
</svg>

<style>
	.shared {
		fill: color-mix(in srgb, var(--ink-2) 35%, transparent);
		transition: none;
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(.tile:is(:hover, :focus-visible)) .apart {
			animation: apart 0.8s cubic-bezier(0.3, 0.7, 0.4, 1) both;
		}
		:global(.tile:is(:hover, :focus-visible)) .shared {
			animation: shared 0.8s cubic-bezier(0.3, 0.7, 0.4, 1) both;
			transform-origin: 50% 100%;
		}
	}
	@keyframes apart {
		from {
			transform: translateX(-36px);
		}
	}
	@keyframes shared {
		from {
			opacity: 0.2;
		}
	}
</style>
