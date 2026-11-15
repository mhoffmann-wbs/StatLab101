<!-- Tile illustration: vertical error bars grow out from their sample means around a horizontal true value; the one that misses is red (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';

	const mu = 60;
	const half = 17;
	const offsets = [-7, 9, -3, 12, 4, -10, 28, -2, 8, -12];
	const bars = offsets.map((o, i) => ({ x: 26 + i * 21.5, y: mu + o, miss: Math.abs(o) > half }));
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="guide" x1="12" x2="228" y1={mu} y2={mu} />
	{#each bars as b, i (i)}
		<g class={b.miss ? 'bad' : 'c1'}>
			<path
				class="line out"
				style="--i: {i}"
				d="M{b.x - 5},{b.y - half}H{b.x + 5}M{b.x},{b.y - half}V{b.y + half}M{b.x - 5},{b.y +
					half}H{b.x + 5}"
			/>
			<circle class="dot pop" style="--i: {i}" cx={b.x} cy={b.y} r="4" />
		</g>
	{/each}
</svg>

<style>
	.out {
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(.tile:is(:hover, :focus-visible)) .out {
			animation: out 0.55s cubic-bezier(0.34, 1.3, 0.64, 1) calc(var(--i) * 70ms) both;
		}
	}
	@keyframes out {
		from {
			transform: scaleY(0.05);
		}
	}
</style>
