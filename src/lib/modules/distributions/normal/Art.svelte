<!-- Tile illustration: a bell curve whose ±1σ and ±2σ bands (68 / 95 %) fade in (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE, bell } from '#lib/ui/art.ts';

	const band = (a: number, b: number) => bell(120, 30, 84, a, b, { closed: true });
	const ticks = [-2, -1, 0, 1, 2];
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="soft" d={band(20, 220)} />
	<path class="soft c2 fade" style="--d: 0.1s" d={band(60, 180)} />
	<path class="soft c2 fade" style="--d: 0.45s" d={band(90, 150)} />
	<path class="line draw" d={bell(120, 30, 84, 16, 224)} pathLength="1" />
	<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
	{#each ticks as z (z)}
		<line class="axis" x1={120 + z * 30} x2={120 + z * 30} y1={BASE} y2={BASE + 6} />
	{/each}
	<line class="guide fade" style="--d: 0.7s" x1="120" x2="120" y1="14" y2={BASE} />
</svg>
