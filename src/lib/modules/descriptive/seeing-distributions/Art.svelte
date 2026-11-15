<!-- Tile illustration: a two-peaked histogram with its density curve, next to a violin and a box plot of the same data – the box hides the two peaks (see art.css). -->
<script lang="ts">
	import { ART_H, ART_W, BASE, polyline } from '#lib/ui/art.ts';

	// Two-peaked density on t ∈ [0, 1].
	const f = (t: number) =>
		Math.exp(-0.5 * ((t - 0.3) / 0.1) ** 2) + Math.exp(-0.5 * ((t - 0.7) / 0.1) ** 2);
	const fMax = f(0.3);

	// Left: histogram (8 bars) and curve over x ∈ [16, 128].
	const X0 = 16;
	const X1 = 128;
	const bars = Array.from({ length: 8 }, (_, i) => {
		const t = (i + 0.5) / 8;
		return { x: X0 + i * 14, h: 74 * (f(t) / fMax) };
	});
	const curve = polyline(
		Array.from({ length: 57 }, (_, k): [number, number] => {
			const t = k / 56;
			return [X0 + t * (X1 - X0), BASE - 74 * (f(t) / fMax)];
		})
	);

	// Right: vertical violin and box plot; values run from y = 96 (t = 0) up to y = 12 (t = 1).
	const yAt = (t: number) => 96 - t * 84;
	const VX = 166;
	const ts = Array.from({ length: 41 }, (_, k) => 0.05 + (0.9 * k) / 40);
	const right = ts.map((t): [number, number] => [VX + 18 * (f(t) / fMax), yAt(t)]);
	const left = [...ts].reverse().map((t): [number, number] => [VX - 18 * (f(t) / fMax), yAt(t)]);
	const violin = `${polyline([...right, ...left])}Z`;
	const BX = 210;
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	<line class="axis" x1="12" x2="134" y1={BASE} y2={BASE} />
	<g class="c1">
		{#each bars as b, i (i)}
			<rect
				class="soft grow"
				style="--i: {i}"
				x={b.x}
				y={BASE - b.h}
				width="12"
				height={b.h}
				rx="2"
			/>
		{/each}
	</g>
	<path class="line c1 draw" style="--d: 0.3s" d={curve} pathLength="1" />
	<g class="c2 fade" style="--d: 0.5s">
		<path class="soft" d={violin} />
		<path class="line" style="stroke-width: 1.5" d={violin} />
	</g>
	<g class="c4 fade" style="--d: 0.75s">
		<line class="line" style="stroke-width: 1.5" x1={BX} x2={BX} y1={yAt(0.08)} y2={yAt(0.92)} />
		<rect class="soft" x={BX - 11} y={yAt(0.7)} width="22" height={yAt(0.3) - yAt(0.7)} rx="2" />
		<rect
			class="line"
			style="stroke-width: 1.5"
			x={BX - 11}
			y={yAt(0.7)}
			width="22"
			height={yAt(0.3) - yAt(0.7)}
			rx="2"
		/>
		<line class="line" x1={BX - 11} x2={BX + 11} y1={yAt(0.5)} y2={yAt(0.5)} />
	</g>
</svg>
