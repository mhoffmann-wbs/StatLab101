<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { binomial, normal } from '#lib/stats/distributions.ts';
	import { mean, sd } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import Line from '#lib/viz/Line.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { pythonGalton } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'freethrow' | 'galton' | 'guess' } = $props();

	const MAX_BALLS = 20000;
	/** At most this many balls are animated at once; the rest of a drop lands instantly. */
	const MAX_ANIMATED = 25;
	const STAGGER_MS = 70;
	const LEVEL_MS = 80;

	const text = {
		en: {
			n: 'Rows of pegs n',
			p: 'Probability of bouncing right p',
			drop1: 'Drop 1',
			drop100: 'Drop 100',
			drop1000: 'Drop 1,000',
			scenario:
				'A ball falls through n rows of pegs. At every peg it bounces right with probability p and left otherwise. The bin it ends in is its number of right bounces, which is binomial(n, p).',
			balls: 'Balls',
			meanLabel: 'Mean',
			sdLabel: 'Standard deviation',
			theory: 'Theory',
			simulated: 'Simulated',
			showNormal: 'Show normal approximation',
			legendBars: 'balls per bin',
			legendPmf: 'binomial(n, p) × balls',
			legendNormal: 'normal N(n·p, n·p·(1−p)) × balls',
			xAxis: 'Bin = number of right bounces k',
			yAxis: 'Balls',
			tipK: 'k = {k}',
			tipCount: 'balls: {v}',
			tipExp: 'expected: {v}',
			hint: 'Drop some balls to fill the bins.',
			board:
				'Galton board with {n} rows of pegs above a histogram of the bins. Balls fall through the pegs and pile up in the bins.',
			chart:
				'Galton board with pegs and falling balls above a histogram of balls per bin, with the expected binomial counts as dots and optionally a normal curve'
		},
		de: {
			n: 'Reihen von Nägeln n',
			p: 'Wahrscheinlichkeit für rechts p',
			drop1: '1 Kugel',
			drop100: '100 Kugeln',
			drop1000: '1.000 Kugeln',
			scenario:
				'Eine Kugel fällt durch n Reihen von Nägeln. An jedem Nagel springt sie mit Wahrscheinlichkeit p nach rechts, sonst nach links. Das Fach, in dem sie landet, ist ihre Anzahl an Rechtssprüngen – binomialverteilt mit (n, p).',
			balls: 'Kugeln',
			meanLabel: 'Mittelwert',
			sdLabel: 'Standardabweichung',
			theory: 'Theorie',
			simulated: 'Simuliert',
			showNormal: 'Normalverteilung als Näherung zeigen',
			legendBars: 'Kugeln pro Fach',
			legendPmf: 'Binomial(n, p) × Kugeln',
			legendNormal: 'Normal N(n·p, n·p·(1−p)) × Kugeln',
			xAxis: 'Fach = Anzahl Rechtssprünge k',
			yAxis: 'Kugeln',
			tipK: 'k = {k}',
			tipCount: 'Kugeln: {v}',
			tipExp: 'erwartet: {v}',
			hint: 'Lass einige Kugeln fallen, um die Fächer zu füllen.',
			board:
				'Galtonbrett mit {n} Nagelreihen über einem Histogramm der Fächer. Kugeln fallen durch die Nägel und sammeln sich in den Fächern.',
			chart:
				'Galtonbrett mit Nägeln und fallenden Kugeln über einem Histogramm der Kugeln pro Fach, mit den erwarteten Binomialhäufigkeiten als Punkte und optional einer Normalverteilungskurve'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, key) => String(vars[key]));

	let n = $state(10);
	let p = $state(0.5);
	let showNormal = $state(false);
	let seed = $state(42);
	let hoverX = $state<number | null>(null);

	// Counts belong to one (n, p); they are replaced as a whole and ignored once n or p change.
	type Board = { n: number; p: number; counts: number[]; total: number };
	type Ball = { n: number; p: number; start: number; bits: boolean[]; bin: number };
	let board = $state.raw<Board | null>(null);
	let balls = $state.raw<Ball[]>([]);
	let now = $state(0);
	let rng: Rng | undefined;

	const cur = $derived(board && board.n === n && board.p === p ? board : null);
	const total = $derived(cur?.total ?? 0);
	const counts = $derived(cur?.counts ?? new Array<number>(n + 1).fill(0));
	const flying = $derived(balls.filter((b) => b.n === n && b.p === p));
	const remaining = $derived(MAX_BALLS - total - flying.length);
	const running = $derived(balls.length > 0);

	const duration = (b: Ball) => b.n * LEVEL_MS;

	function drop(k: number) {
		rng ??= createRng(seed);
		const k2 = Math.min(k, remaining);
		if (k2 <= 0) return;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const animated = reduce ? 0 : Math.min(k2, Math.max(0, MAX_ANIMATED - flying.length));
		const next = (cur?.counts ?? new Array<number>(n + 1).fill(0)).slice();
		for (let i = 0; i < k2 - animated; i++) next[rng.binomial(n, p)]++;
		const t0 = performance.now();
		const fresh: Ball[] = Array.from({ length: animated }, (_, i) => {
			const bits = Array.from({ length: n }, () => rng!.bernoulli(p));
			return { n, p, start: t0 + i * STAGGER_MS, bits, bin: bits.filter(Boolean).length };
		});
		board = { n, p, counts: next, total: (cur?.total ?? 0) + k2 - animated };
		balls = [...balls.filter((b) => b.n === n && b.p === p), ...fresh];
	}
	function reset() {
		board = null;
		balls = [];
		rng = undefined;
	}
	function newRun() {
		seed = randomSeed();
		reset();
	}

	// One animation loop, running only while balls are in the air.
	$effect(() => {
		if (!running) return;
		let id = 0;
		const tick = (ts: number) => {
			now = ts;
			const done = balls.filter((b) => ts >= b.start + duration(b));
			if (done.length) {
				const live = done.filter((b) => board && b.n === board.n && b.p === board.p);
				if (board && live.length) {
					const c = board.counts.slice();
					for (const b of live) c[b.bin]++;
					board = { ...board, counts: c, total: board.total + live.length };
				}
				balls = balls.filter((b) => !done.includes(b));
			}
			id = requestAnimationFrame(tick);
		};
		id = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(id);
	});

	const dist = $derived(binomial(n, p));
	const ks = $derived(Array.from({ length: n + 1 }, (_, i) => i));
	const expected = $derived(ks.map((i) => dist.pmf(i) * total));
	const approx = $derived(normal(dist.mean, dist.sd));
	const curve = $derived(
		Array.from({ length: 121 }, (_, i) => {
			const x = -0.5 + ((n + 1) * i) / 120;
			return { x, y: approx.pdf(x) * total };
		})
	);
	const bins = $derived(ks.map((i) => ({ x0: i - 0.5, x1: i + 0.5, count: counts[i] })));
	const values = $derived(counts.flatMap((c, k) => new Array<number>(c).fill(k)));
	const simMean = $derived(total >= 2 ? mean(values) : NaN);
	const simSd = $derived(total >= 2 ? sd(values) : NaN);

	const yMax = $derived(
		Math.max(1, ...counts, ...expected, ...(showNormal ? curve.map((c) => c.y) : [])) * 1.15
	);
	const tickStep = $derived(n <= 10 ? 1 : 2);
	const tickValues = $derived(ks.filter((i) => i % tickStep === 0));

	function ballPos(b: Ball, x: (v: number) => number, y: (r: number) => number) {
		const progress = Math.min(1, Math.max(0, (now - b.start) / duration(b)));
		const lvl = progress * b.n;
		const r = Math.min(b.n - 1, Math.floor(lvl));
		const frac = lvl - r;
		let j = 0;
		for (let i = 0; i < r; i++) if (b.bits[i]) j++;
		const j2 = j + (b.bits[r] ? 1 : 0);
		const x0 = x(j + (b.n - r) / 2);
		const x1 = x(j2 + (b.n - r - 1) / 2);
		return { cx: x0 + (x1 - x0) * frac, cy: y(r) + (y(r + 1) - y(r)) * frac };
	}
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<p class="scenario">{L.scenario}</p>

	<div class="controls">
		<Slider label={L.n} bind:value={n} min={1} max={20} step={1} />
		<Slider
			label={L.p}
			bind:value={p}
			min={0.05}
			max={0.95}
			step={0.05}
			format={(v) => fmt(lang, v, 2)}
		/>
		<div class="buttons">
			<Button variant="primary" onclick={() => drop(1)} disabled={remaining <= 0}>{L.drop1}</Button>
			<Button variant="primary" onclick={() => drop(100)} disabled={remaining <= 0}
				>{L.drop100}</Button
			>
			<Button variant="primary" onclick={() => drop(1000)} disabled={remaining <= 0}
				>{L.drop1000}</Button
			>
			<Button onclick={reset} disabled={!cur && !running}>{t(lang, 'controls.reset')}</Button>
			<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		</div>
	</div>

	<dl class="stats tabular">
		<div>
			<dt>{L.balls}</dt>
			<dd><span role="status">{total.toLocaleString(lang)}</span></dd>
		</div>
		<div>
			<dt>{L.meanLabel} · {L.theory} / {L.simulated}</dt>
			<dd>{fmt(lang, dist.mean, 2)} / {total >= 2 ? fmt(lang, simMean, 2) : '–'}</dd>
		</div>
		<div>
			<dt>{L.sdLabel} · {L.theory} / {L.simulated}</dt>
			<dd>{fmt(lang, dist.sd, 2)} / {total >= 2 ? fmt(lang, simSd, 2) : '–'}</dd>
		</div>
	</dl>

	<label class="check"><input type="checkbox" bind:checked={showNormal} /> {L.showNormal}</label>

	<ul class="legend">
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><rect
					x="1"
					y="1"
					width="16"
					height="10"
					rx="2"
					fill="var(--series-1)"
					fill-opacity="0.55"
				/></svg
			><span>{L.legendBars}</span>
		</li>
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><circle cx="9" cy="6" r="3.5" fill="var(--ink)" stroke="var(--surface)" /></svg
			><span>{L.legendPmf}</span>
		</li>
		{#if showNormal}
			<li>
				<svg width="18" height="12" aria-hidden="true"
					><line x1="0" x2="18" y1="6" y2="6" stroke="var(--series-2)" stroke-width="2.5" /></svg
				><span>{L.legendNormal}</span>
			</li>
		{/if}
	</ul>

	<Chart label={L.chart} height={560}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const boardH = Math.round(innerHeight * 0.5)}
			{@const histH = innerHeight - boardH - 16}
			{@const x = scaleLinear()
				.domain([-0.5, n + 0.5])
				.range([0, innerWidth])}
			{@const dx = x(1) - x(0)}
			{@const yl = (r: number) => 8 + (r * (boardH - 16)) / n}
			{@const y = scaleLinear().domain([0, yMax]).range([histH, 0])}
			{@const hk = hoverX === null ? null : Math.min(n, Math.max(0, Math.round(hoverX)))}

			<g role="img" aria-label={fill(L.board, { n })}>
				{#each Array.from({ length: n }, (_, r) => r) as r (r)}
					{#each Array.from({ length: r + 1 }, (_, i) => i) as i (i)}
						<circle
							cx={x(i + (n - r) / 2)}
							cy={yl(r)}
							r={Math.max(1.5, Math.min(3, dx * 0.12))}
							fill="var(--ink-2)"
						/>
					{/each}
				{/each}
				{#each flying as b, bi (b.start + ':' + bi)}
					{#if now >= b.start}
						{@const pos = ballPos(b, x, yl)}
						<circle
							cx={pos.cx}
							cy={pos.cy - 4}
							r={Math.max(2.5, Math.min(6, dx * 0.22))}
							fill="var(--series-1)"
							stroke="var(--surface)"
							stroke-width="1"
						/>
					{/if}
				{/each}
			</g>

			<g transform="translate(0,{boardH + 16})">
				<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v, 0)} />
				<AxisX
					scale={x}
					innerHeight={histH}
					label={L.xAxis}
					{tickValues}
					format={(v) => String(v)}
				/>
				<g opacity="0.7">
					<Histogram {bins} xScale={x} yScale={y} color="var(--series-1)" />
				</g>
				{#if total > 0}
					{#if showNormal}
						<Line points={curve} xScale={x} yScale={y} color="var(--series-2)" width={2.5} />
					{/if}
					{#each ks as i (i)}
						<circle
							cx={x(i)}
							cy={y(expected[i])}
							r={dx < 14 ? 2.5 : 3.5}
							fill="var(--ink)"
							stroke="var(--surface)"
							stroke-width="1"
						/>
					{/each}
				{:else}
					<text x={innerWidth / 2} y={histH / 2} text-anchor="middle" class="empty">{L.hint}</text>
				{/if}

				{#if hk !== null && total > 0}
					{@const hx = x(hk)}
					<line x1={hx} x2={hx} y1={0} y2={histH} class="crosshair" />
					<Tooltip
						x={hx}
						y={y(Math.max(counts[hk], expected[hk])) + 50}
						{innerWidth}
						lines={[
							fill(L.tipK, { k: hk }),
							fill(L.tipCount, { v: counts[hk].toLocaleString(lang) }),
							fill(L.tipExp, { v: fmt(lang, expected[hk], 1) })
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} innerHeight={histH} bind:x={hoverX} />
			</g>
		{/snippet}
	</Chart>
</div>

<PythonPanel code={pythonGalton({ n, p, balls: Math.max(total, 1000), seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.scenario {
		margin: 0;
		font-size: 0.95rem;
		color: var(--ink-2);
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		grid-column: 1 / -1;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.5rem;
		margin: 0;
	}
	.stats div {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.4rem 0.75rem;
	}
	dt {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 600;
	}
	.check {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.crosshair {
		stroke: var(--axis);
	}
	.empty {
		fill: var(--ink-2);
		font-size: 0.9rem;
	}
	@media (max-width: 640px) {
		.stats {
			grid-template-columns: 1fr;
		}
	}
</style>
