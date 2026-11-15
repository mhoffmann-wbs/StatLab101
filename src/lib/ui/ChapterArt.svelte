<!--
	Decorative illustration for a chapter tile on the start page (vocabulary in art.css). The resting
	state is the finished picture; hovering or focusing the surrounding `.tile` plays the animation.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, bell } from './art.ts';

	let { chapter }: { chapter: string } = $props();

	// 1 – histogram with mean line and box plot
	const hist = [18, 38, 62, 78, 56, 32, 14];

	// 3 – Binomial(10, 0.5) bars with the normal approximation on top
	const binom = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1].map((c) => (c / 252) * 78);
	const normalLine = bell(120, 28.5, 80, 24, 216);

	// 4 – confidence intervals around the true value; on hover they move, and one misses
	const intervals = [
		{ x0: -18, x1: 9, w: 45 },
		{ x0: 14, x1: -21, w: 39 },
		{ x0: -8, x1: 33, w: 48 },
		{ x0: 24, x1: -9, w: 42 },
		{ x0: -14, x1: 57, w: 42, miss: true },
		{ x0: 4, x1: -24, w: 51 },
		{ x0: 9, x1: 15, w: 42 }
	];

	// 5 – two groups, drawn centred at 0 and shifted on hover
	const groupArea = bell(0, 26, 66, -80, 80, { closed: true });
	const groupLine = bell(0, 26, 66, -80, 80);

	// 6 – scatter around a line, with residuals
	const lineAt = (x: number) => 98 - 0.32 * (x - 24);
	const noise = [6, -8, 3, 10, -5, 8, -9, 4, -6, 9, -3, -10, 5, -4];
	const scatter = [32, 44, 58, 66, 80, 92, 104, 116, 128, 142, 154, 168, 182, 198].map((x, i) => ({
		x,
		y: lineAt(x) + noise[i]
	}));
</script>

<svg class="art" viewBox="0 0 {ART_W} {ART_H}" aria-hidden="true" focusable="false">
	{#if chapter === 'descriptive'}
		<line class="axis" x1="24" x2="216" y1={BASE} y2={BASE} />
		{#each hist as h, i (i)}
			<rect
				class="fill grow"
				style="--i: {i}"
				x={36 + i * 24}
				y={BASE - h}
				width="20"
				height={h}
				rx="2"
			/>
		{/each}
		<line class="line c2 dashed drop" x1="118" x2="118" y1="10" y2={BASE} />
		<g class="ink fade" style="--d: 0.5s">
			<line x1="40" x2="196" y1="111" y2="111" />
			<rect x="84" y="106" width="66" height="10" rx="2" />
			<line x1="114" x2="114" y1="106" y2="116" />
		</g>
	{:else if chapter === 'probability'}
		<ellipse class="shadow" cx="72" cy="104" rx="30" ry="4" />
		<ellipse class="shadow late" cx="170" cy="104" rx="26" ry="4" />
		<g class="die">
			<rect class="ink" x="42" y="28" width="60" height="60" rx="11" />
			{#each [[56, 42], [88, 42], [72, 58], [56, 74], [88, 74]] as [cx, cy] (`${cx}-${cy}`)}
				<circle class="fill" {cx} {cy} r="5.5" />
			{/each}
		</g>
		<g class="coin c4">
			<circle class="fill" cx="170" cy="58" r="30" />
			<circle class="rim" cx="170" cy="58" r="22" />
			<path class="rim" d="M163 50 L170 44 V72 M162 72 H178" />
		</g>
	{:else if chapter === 'distributions'}
		<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
		{#each binom as h, k (k)}
			<rect
				class="half grow"
				style="--i: {Math.abs(k - 5)}"
				x={22 + k * 18}
				y={BASE - h}
				width="16"
				height={h}
				rx="2"
			/>
		{/each}
		<path class="line c2 thick draw" style="--d: 0.3s" d={normalLine} pathLength="1" />
	{:else if chapter === 'inference'}
		<line class="guide" x1="120" x2="120" y1="8" y2="112" />
		{#each intervals as ci, i (i)}
			<g transform="translate(120 {18 + i * 14})">
				<g
					class="move"
					class:turn={ci.miss}
					style="--x0: {ci.x0}px; --x1: {ci.x1}px; --i: {i}; --to: var(--critical)"
				>
					<path class="line" d="M{-ci.w},-4V4M{-ci.w},0H{ci.w}M{ci.w},-4V4" />
					<circle class="fill" r="3.5" />
				</g>
			</g>
		{/each}
	{:else if chapter === 'ab-testing'}
		<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
		{#each [{ c: 'c1', x: 108, dx: -14 }, { c: 'c2', x: 132, dx: 18 }] as g (g.c)}
			<g class={g.c} transform="translate({g.x} 0)">
				<g class="move" style="--x1: {g.dx}px">
					<path class="soft" d={groupArea} />
					<path class="line" d={groupLine} />
					<line class="line thin dashed" x1="0" x2="0" y1="34" y2={BASE} />
				</g>
			</g>
		{/each}
		<path class="guide solid reveal" style="--d: 0.35s" d="M94,17V27M94,22H150M150,17V27" />
	{:else if chapter === 'models'}
		<path class="axis" d="M16,8V110H224" />
		{#each scatter as p, i (i)}
			<line
				class="guide reveal"
				style="--i: {i}; --d: 0.4s; stroke-dasharray: 2 2"
				x1={p.x}
				x2={p.x}
				y1={p.y}
				y2={lineAt(p.x)}
			/>
		{/each}
		<line class="line c2 thick swing" x1="24" x2="216" y1={lineAt(24)} y2={lineAt(216)} />
		{#each scatter as p, i (i)}
			<circle class="dot pop" style="--i: {i}" cx={p.x} cy={p.y} r="4.5" />
		{/each}
	{/if}
</svg>

<style>
	.half {
		fill: color-mix(in srgb, var(--c) 55%, transparent);
		transform-box: fill-box;
	}
	.line.thick {
		stroke-width: 3;
	}
	.line.thin {
		stroke-width: 1.5;
	}
	.guide.solid {
		stroke-dasharray: none;
	}
	.coin .rim {
		fill: none;
		stroke: color-mix(in srgb, var(--ink) 35%, var(--c));
		stroke-width: 2.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.shadow {
		fill: var(--ink);
		opacity: 0.1;
	}
	.die,
	.coin,
	.shadow,
	.swing,
	.drop {
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}

	@media (prefers-reduced-motion: no-preference) {
		:global(.tile:is(:hover, :focus-visible)) .drop {
			animation: drop 0.5s 0.4s ease-out both;
		}
		:global(.tile:is(:hover, :focus-visible)) .die {
			animation: roll 0.9s cubic-bezier(0.3, 0.7, 0.4, 1) both;
		}
		:global(.tile:is(:hover, :focus-visible)) .coin {
			animation: flip 0.9s 0.1s ease-in-out both;
		}
		:global(.tile:is(:hover, :focus-visible)) .shadow {
			animation: shrink 0.9s ease both;
		}
		:global(.tile:is(:hover, :focus-visible)) .shadow.late {
			animation-delay: 0.1s;
		}
		:global(.tile:is(:hover, :focus-visible)) .swing {
			animation: swing 0.8s cubic-bezier(0.34, 1.5, 0.64, 1) both;
		}
	}

	@keyframes drop {
		from {
			opacity: 0;
			transform: translateY(-14px);
		}
	}
	@keyframes roll {
		40% {
			transform: translateY(-22px) rotate(200deg);
		}
		75% {
			transform: translateY(0) rotate(345deg);
		}
		88% {
			transform: translateY(-4px) rotate(360deg);
		}
		to {
			transform: rotate(360deg);
		}
	}
	@keyframes flip {
		25% {
			transform: translateY(-24px) scaleX(-1);
		}
		50% {
			transform: translateY(-30px) scaleX(1);
		}
		75% {
			transform: translateY(-12px) scaleX(-1);
		}
	}
	@keyframes shrink {
		40% {
			transform: scale(0.6);
			opacity: 0.05;
		}
	}
	@keyframes swing {
		from {
			transform: rotate(-16deg);
		}
	}
</style>
