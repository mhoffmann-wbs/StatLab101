<!-- Tile illustration: a branching tree of 3 x 2 x 1 choices draws itself (3! = 6 orderings). -->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';

	const xs = [24, 86, 146, 208];
	const leafY = (k: number) => 16 + k * 17;
	const mid = (a: number, b: number) => (a + b) / 2;
	const tops = [0, 1, 2].map((t) => {
		const kids = [0, 1].map((u) => {
			const y = mid(leafY(t * 2 + u), leafY(t * 2 + u));
			return { y, leaf: leafY(t * 2 + u) };
		});
		return { y: mid(kids[0].y, kids[1].y), kids };
	});
	const rootY = tops[1].y;
	const edge = (x1: number, y1: number, x2: number, y2: number) => {
		const m = (x1 + x2) / 2;
		return `M${x1},${y1}C${m},${y1} ${m},${y2} ${x2},${y2}`;
	};
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	{#each tops as t, i (i)}
		{@const c = ['c1', 'c2', 'c4'][i]}
		<g class={c}>
			<path
				class="line draw"
				style="--d: 0.1s; stroke-width: 2"
				d={edge(xs[0], rootY, xs[1], t.y)}
				pathLength="1"
			/>
			<circle class="dot pop" style="--i: {i}" cx={xs[1]} cy={t.y} r="4.5" />
			{#each t.kids as k, j (j)}
				<path
					class="line draw"
					style="--d: 0.4s; stroke-width: 2"
					d={edge(xs[1], t.y, xs[2], k.y)}
					pathLength="1"
				/>
				<circle class="dot pop" style="--i: {4 + i * 2 + j}" cx={xs[2]} cy={k.y} r="4.5" />
				<path
					class="line draw"
					style="--d: 0.7s; stroke-width: 2"
					d={edge(xs[2], k.y, xs[3], k.leaf)}
					pathLength="1"
				/>
				<circle class="dot pop" style="--i: {12 + i * 2 + j}" cx={xs[3]} cy={k.leaf} r="4.5" />
			{/each}
		</g>
	{/each}
	<circle class="dot c3" cx={xs[0]} cy={rootY} r="5.5" />
</svg>
