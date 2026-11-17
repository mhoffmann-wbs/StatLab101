<!-- Tile illustration: a regression line with a narrow confidence band; the wide prediction band opens up on hover. -->
<script lang="ts">
	import { polyline } from '#lib/ui/art.ts';

	const xs = Array.from({ length: 25 }, (_, i) => 16 + i * 8.5);
	const mid = (x: number) => 84 - 0.3 * (x - 16);
	const lev = (x: number) => Math.sqrt(0.05 + ((x - 120) / 130) ** 2);
	const ci = (x: number) => 9 * lev(x);
	const pi = (x: number) => 20 * Math.sqrt(1 + lev(x) ** 2);
	const band = (h: (x: number) => number) =>
		polyline([
			...xs.map((x) => [x, mid(x) - h(x)] as [number, number]),
			...xs.map((x) => [x, mid(x) + h(x)] as [number, number]).reverse()
		]) + 'Z';
	const noise = [6, -9, 11, -4, 8, -12, 3, 13, -7, 5, -10, 9];
	const pts = noise.map((o, i) => ({ x: 24 + i * 17.5, y: mid(24 + i * 17.5) + o }));
</script>

<svg class="art" viewBox="0 0 240 120" aria-hidden="true" focusable="false">
	<path class="axis" d="M12,8V108H228" />
	<path class="soft c2 wide" d={band(pi)} />
	<path class="soft c1 narrow" d={band(ci)} />
	<path class="line c1" d={polyline(xs.map((x) => [x, mid(x)] as [number, number]))} />
	{#each pts as p, i (i)}
		<circle class="dot c1" cx={p.x} cy={p.y} r="3.5" />
	{/each}
</svg>

<style>
	.narrow {
		fill: color-mix(in srgb, var(--series-1) 40%, transparent);
	}
	.wide {
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(.tile:is(:hover, :focus-visible)) .wide {
			animation: wide 0.7s cubic-bezier(0.34, 1.3, 0.64, 1) both;
		}
	}
	@keyframes wide {
		from {
			transform: scaleY(0.2);
			opacity: 0.2;
		}
	}
</style>
