<!-- Tile illustration: Q-Q points that follow a dashed reference line in the middle and bend away at both ends (heavy tails), see art.css. -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';

	// Heavy-tailed pattern: y = z·exp(h z²/2) (Tukey's h), drawn around the line through the centre.
	const pts = Array.from({ length: 15 }, (_, k) => {
		const z = -2.1 + (4.2 * k) / 14;
		const y = z * Math.exp((0.18 * z * z) / 2);
		return { x: 120 + z * 44, y: 60 - y * 22, i: k };
	});
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M24,8V112H216" />
	<line
		class="line c2 dashed draw"
		style="--d: 0s"
		x1="28"
		x2="212"
		y1={60 + (92 / 44) * 22}
		y2={60 - (92 / 44) * 22}
		pathLength="1"
	/>
	{#each pts as p (p.i)}
		<circle class="dot pop c1" style="--i: {Math.abs(p.i - 7)}" cx={p.x} cy={p.y} r="4.5" />
	{/each}
</svg>
