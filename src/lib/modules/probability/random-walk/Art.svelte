<!-- Tile illustration: random paths between ruin (0) and a target; most end at the floor (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, polyline } from '#lib/ui/art.ts';
	import { createRng } from '#lib/stats/rng.ts';

	const rng = createRng(11);
	const top = 20;
	const bottom = 96;
	const levels = 12;
	const startLevel = 5;
	const yOf = (b: number) => bottom - (b / levels) * (bottom - top);
	const walks: { d: string; won: boolean; x: number; y: number }[] = [];
	for (let w = 0; w < 4; w++) {
		let b = startLevel;
		const pts: [number, number][] = [[28, yOf(b)]];
		let i = 0;
		while (b > 0 && b < levels && i < 60) {
			b += rng.bernoulli(0.46) ? 1 : -1;
			i++;
			pts.push([28 + i * 3.2, yOf(b)]);
		}
		const [x, y] = pts[pts.length - 1];
		walks.push({ d: polyline(pts), won: b === levels, x, y });
	}
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<path class="axis" d="M24,12V100H228" />
	<line class="guide" x1="24" x2="228" y1={top} y2={top} />
	{#each walks as w, i (i)}
		<g class={w.won ? 'c1' : 'c2'}>
			<path class="line draw" style="--d: {i * 0.2}s" d={w.d} pathLength="1" />
			<circle class="dot pop" style="--i: {i + 4}" cx={w.x} cy={w.y} r="4" />
		</g>
	{/each}
</svg>
