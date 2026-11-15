<!--
	Decorative illustration for a chapter tile on the start page. The resting state is the finished
	picture; hovering or focusing the surrounding `.tile` link plays a short animation.
-->
<script lang="ts">
	let { chapter }: { chapter: string } = $props();

	const W = 240;
	const BASE = 100;

	/** Normal density scaled to `peak` px, as a closed area path (or open line) over [x0, x1]. */
	function bell(mu: number, sd: number, peak: number, x0: number, x1: number, closed: boolean) {
		const pts: string[] = [];
		for (let x = x0; x <= x1; x += 4) {
			const y = BASE - peak * Math.exp(-0.5 * ((x - mu) / sd) ** 2);
			pts.push(`${x},${y.toFixed(1)}`);
		}
		const line = `M${pts.join('L')}`;
		return closed ? `${line}L${x1},${BASE}L${x0},${BASE}Z` : line;
	}

	// 1 – histogram with mean line and box plot
	const hist = [18, 38, 62, 78, 56, 32, 14];

	// 3 – Binomial(10, 0.5) bars with the normal approximation on top
	const binom = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1].map((c) => (c / 252) * 78);
	const normalLine = bell(120, 28.5, 80, 24, 216, false);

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

	// 5 – two groups, drawn centred at 0 and shifted with CSS
	const groupArea = bell(0, 26, 66, -80, 80, true);
	const groupLine = bell(0, 26, 66, -80, 80, false);

	// 6 – scatter around a line, with residuals
	const lineAt = (x: number) => 98 - 0.32 * (x - 24);
	const noise = [6, -8, 3, 10, -5, 8, -9, 4, -6, 9, -3, -10, 5, -4];
	const scatter = [32, 44, 58, 66, 80, 92, 104, 116, 128, 142, 154, 168, 182, 198].map((x, i) => ({
		x,
		y: lineAt(x) + noise[i]
	}));
</script>

<svg class="art" viewBox="0 0 {W} 120" aria-hidden="true" focusable="false">
	{#if chapter === 'descriptive'}
		<line class="axis" x1="24" x2="216" y1={BASE} y2={BASE} />
		{#each hist as h, i (i)}
			<rect
				class="bar grow"
				style="--i: {i}"
				x={36 + i * 24}
				y={BASE - h}
				width="20"
				height={h}
				rx="2"
			/>
		{/each}
		<line class="mean drop" x1="118" x2="118" y1="10" y2={BASE} />
		<g class="box fade">
			<line x1="40" x2="196" y1="111" y2="111" />
			<rect x="84" y="106" width="66" height="10" rx="2" />
			<line x1="114" x2="114" y1="106" y2="116" />
		</g>
	{:else if chapter === 'probability'}
		<ellipse class="shadow s-die" cx="72" cy="104" rx="30" ry="4" />
		<ellipse class="shadow s-coin" cx="170" cy="104" rx="26" ry="4" />
		<g class="die">
			<rect x="42" y="28" width="60" height="60" rx="11" />
			{#each [[56, 42], [88, 42], [72, 58], [56, 74], [88, 74]] as [cx, cy] (`${cx}-${cy}`)}
				<circle class="pip" {cx} {cy} r="5.5" />
			{/each}
		</g>
		<g class="coin">
			<circle cx="170" cy="58" r="30" />
			<circle class="rim" cx="170" cy="58" r="22" />
			<path class="rim" d="M163 50 L170 44 V72 M162 72 H178" />
		</g>
	{:else if chapter === 'distributions'}
		<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
		{#each binom as h, k (k)}
			<rect
				class="bar soft grow"
				style="--i: {Math.abs(k - 5)}"
				x={22 + k * 18}
				y={BASE - h}
				width="16"
				height={h}
				rx="2"
			/>
		{/each}
		<path class="curve draw" d={normalLine} pathLength="1" />
	{:else if chapter === 'inference'}
		<line class="truth" x1="120" x2="120" y1="8" y2="112" />
		{#each intervals as ci, i (i)}
			<g
				class="ci"
				class:miss={ci.miss}
				style="--x0: {ci.x0}px; --x1: {ci.x1}px; --i: {i}"
				transform="translate(120 {18 + i * 14})"
			>
				<g class="shift">
					<line x1={-ci.w} x2={ci.w} />
					<line x1={-ci.w} x2={-ci.w} y1="-4" y2="4" />
					<line x1={ci.w} x2={ci.w} y1="-4" y2="4" />
					<circle r="3.5" />
				</g>
			</g>
		{/each}
	{:else if chapter === 'ab-testing'}
		<line class="axis" x1="16" x2="224" y1={BASE} y2={BASE} />
		<g class="group a" transform="translate(108 0)">
			<g class="shift">
				<path class="area" d={groupArea} />
				<path class="edge" d={groupLine} />
				<line class="center" x1="0" x2="0" y1="34" y2={BASE} />
			</g>
		</g>
		<g class="group b" transform="translate(132 0)">
			<g class="shift">
				<path class="area" d={groupArea} />
				<path class="edge" d={groupLine} />
				<line class="center" x1="0" x2="0" y1="34" y2={BASE} />
			</g>
		</g>
		<g class="delta fade">
			<line x1="94" x2="150" y1="22" y2="22" />
			<line x1="94" x2="94" y1="17" y2="27" />
			<line x1="150" x2="150" y1="17" y2="27" />
		</g>
	{:else if chapter === 'models'}
		<line class="axis" x1="16" x2="224" y1="110" y2="110" />
		<line class="axis" x1="16" x2="16" y1="8" y2="110" />
		{#each scatter as p, i (i)}
			<line class="resid" style="--i: {i}" x1={p.x} x2={p.x} y1={p.y} y2={lineAt(p.x)} />
		{/each}
		<line class="fit" x1="24" x2="216" y1={lineAt(24)} y2={lineAt(216)} />
		{#each scatter as p, i (i)}
			<circle class="pt" style="--i: {i}" cx={p.x} cy={p.y} r="4.5" />
		{/each}
	{/if}
</svg>

<style>
	.art {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.axis {
		stroke: var(--axis);
		stroke-width: 1.5;
	}

	/* 1 + 3 – bars */
	.bar {
		fill: var(--series-1);
		transform-box: fill-box;
		transform-origin: 50% 100%;
	}
	.bar.soft {
		fill: color-mix(in srgb, var(--series-1) 55%, transparent);
	}
	.mean {
		stroke: var(--series-2);
		stroke-width: 2.5;
		stroke-dasharray: 5 4;
	}
	.box line,
	.box rect {
		stroke: var(--ink-2);
		stroke-width: 1.5;
		fill: var(--surface);
	}
	.curve {
		fill: none;
		stroke: var(--series-2);
		stroke-width: 3;
		stroke-linecap: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 0;
	}

	/* 2 – die and coin */
	.die rect {
		fill: var(--surface);
		stroke: var(--ink-2);
		stroke-width: 2;
	}
	.pip {
		fill: var(--series-1);
	}
	.die,
	.coin {
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.coin > circle:first-child {
		fill: var(--series-4);
	}
	.coin .rim {
		fill: none;
		stroke: color-mix(in srgb, var(--ink) 35%, var(--series-4));
		stroke-width: 2.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.shadow {
		fill: var(--ink);
		opacity: 0.1;
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}

	/* 4 – intervals */
	.truth {
		stroke: var(--ink-2);
		stroke-width: 1.5;
		stroke-dasharray: 4 4;
	}
	.ci line {
		stroke: var(--series-1);
		stroke-width: 2.5;
		stroke-linecap: round;
		transition: stroke 0.3s;
	}
	.ci circle {
		fill: var(--series-1);
		transition: fill 0.3s;
	}
	.ci .shift {
		transform: translateX(var(--x0));
	}

	/* 5 – A/B */
	.group.a {
		--c: var(--series-1);
		--dx: -14px;
	}
	.group.b {
		--c: var(--series-2);
		--dx: 18px;
	}
	.group .area {
		fill: color-mix(in srgb, var(--c) 25%, transparent);
	}
	.group .edge {
		fill: none;
		stroke: var(--c);
		stroke-width: 2.5;
	}
	.group .center {
		stroke: var(--c);
		stroke-width: 1.5;
		stroke-dasharray: 3 3;
	}
	.delta line {
		stroke: var(--ink-2);
		stroke-width: 1.5;
	}
	.delta {
		opacity: 0;
	}

	/* 6 – regression */
	.fit {
		stroke: var(--series-2);
		stroke-width: 3;
		stroke-linecap: round;
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.pt {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 1.5;
		transform-box: fill-box;
		transform-origin: 50% 50%;
	}
	.resid {
		stroke: var(--ink-2);
		stroke-width: 1.5;
		stroke-dasharray: 2 2;
		opacity: 0;
	}

	@media (prefers-reduced-motion: no-preference) {
		.ci .shift,
		.group .shift {
			transition: transform 0.6s cubic-bezier(0.34, 1.4, 0.64, 1);
			transition-delay: calc(var(--i, 0) * 40ms);
		}
		.delta,
		.resid {
			transition: opacity 0.3s;
		}

		:global(.tile:is(:hover, :focus-visible)) .grow {
			animation: grow 0.55s cubic-bezier(0.34, 1.3, 0.64, 1) both;
			animation-delay: calc(var(--i) * 60ms);
		}
		:global(.tile:is(:hover, :focus-visible)) .drop {
			animation: drop 0.5s 0.4s ease-out both;
		}
		:global(.tile:is(:hover, :focus-visible)) .fade {
			animation: fade 0.4s 0.5s ease-out both;
		}
		:global(.tile:is(:hover, :focus-visible)) .draw {
			animation: draw 0.9s 0.3s ease-in-out both;
		}

		:global(.tile:is(:hover, :focus-visible)) .die {
			animation: roll 0.9s cubic-bezier(0.3, 0.7, 0.4, 1) both;
		}
		:global(.tile:is(:hover, :focus-visible)) .coin {
			animation: flip 0.9s 0.1s ease-in-out both;
		}
		:global(.tile:is(:hover, :focus-visible)) .s-die {
			animation: shrink 0.9s ease both;
		}
		:global(.tile:is(:hover, :focus-visible)) .s-coin {
			animation: shrink 0.9s 0.1s ease both;
		}

		:global(.tile:is(:hover, :focus-visible)) .ci .shift {
			transform: translateX(var(--x1));
		}
		:global(.tile:is(:hover, :focus-visible)) .ci.miss line {
			stroke: var(--critical);
		}
		:global(.tile:is(:hover, :focus-visible)) .ci.miss circle {
			fill: var(--critical);
		}

		:global(.tile:is(:hover, :focus-visible)) .group .shift {
			transform: translateX(var(--dx));
		}
		:global(.tile:is(:hover, :focus-visible)) .delta {
			opacity: 1;
			transition-delay: 0.35s;
		}

		:global(.tile:is(:hover, :focus-visible)) .fit {
			animation: swing 0.8s cubic-bezier(0.34, 1.5, 0.64, 1) both;
		}
		:global(.tile:is(:hover, :focus-visible)) .pt {
			animation: pop 0.4s ease-out both;
			animation-delay: calc(var(--i) * 35ms);
		}
		:global(.tile:is(:hover, :focus-visible)) .resid {
			opacity: 1;
			transition-delay: calc(0.4s + var(--i) * 35ms);
		}
	}

	@keyframes grow {
		from {
			transform: scaleY(0.05);
		}
	}
	@keyframes drop {
		from {
			opacity: 0;
			transform: translateY(-14px);
		}
	}
	@keyframes fade {
		from {
			opacity: 0;
		}
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 1;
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
	@keyframes pop {
		from {
			transform: scale(0);
		}
	}
</style>
