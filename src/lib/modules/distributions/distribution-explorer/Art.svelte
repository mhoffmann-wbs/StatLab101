<!-- Tile illustration: four data shapes (uniform, normal, skewed, two-peaked) that share the same mean marker (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE, polyline } from '#lib/ui/art.ts';

	const W = 44;
	const shapes = [
		{ c: 'c4', f: () => 1 },
		{ c: 'c1', f: (t: number) => Math.exp(-0.5 * ((t - 0.5) / 0.17) ** 2) },
		{ c: 'c2', f: (t: number) => t ** 0.8 * (1 - t) ** 3.2 },
		{
			c: 'c7',
			f: (t: number) =>
				Math.exp(-0.5 * ((t - 0.22) / 0.1) ** 2) + Math.exp(-0.5 * ((t - 0.78) / 0.1) ** 2)
		}
	].map(({ c, f }, i) => {
		const ts = Array.from({ length: 41 }, (_, k) => k / 40);
		const ys = ts.map(f);
		const max = Math.max(...ys);
		const mean = ts.reduce((s, t, k) => s + t * ys[k], 0) / ys.reduce((s, y) => s + y, 0);
		// shift so that the mean sits at the panel centre
		const x0 = 16 + i * 54 + (0.5 - mean) * W;
		const pts = ts.map((t, k): [number, number] => [x0 + t * W, BASE - 74 * (ys[k] / max)]);
		const top = i === 0 ? `M${x0},${BASE - 74}H${x0 + W}` : polyline(pts);
		const area =
			i === 0
				? `M${x0},${BASE}V${BASE - 74}H${x0 + W}V${BASE}Z`
				: `${top}L${x0 + W},${BASE}L${x0},${BASE}Z`;
		return { c, top, area, cx: 16 + i * 54 + W / 2 };
	});
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="12" x2="228" y1={BASE} y2={BASE} />
	{#each shapes as s, i (i)}
		<g class={s.c}>
			<path class="soft grow" style="--i: {i * 2}" d={s.area} />
			<path class="line grow" style="--i: {i * 2}" d={s.top} />
		</g>
		<line class="guide fade" style="--d: 0.6s" x1={s.cx} x2={s.cx} y1="10" y2="108" />
	{/each}
</svg>
