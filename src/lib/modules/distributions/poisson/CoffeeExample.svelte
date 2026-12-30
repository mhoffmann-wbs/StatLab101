<script lang="ts">
	import { scaleLinear } from 'd3';
	import { untrack } from 'svelte';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { poisson } from '#lib/stats/distributions.ts';
	import { mean, variance } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'coffee' | 'football' | 'requests' } = $props();

	const WINDOW = 10; // minutes shown on the timeline
	const BULK = 1000;
	const MAX_MINUTES = 50000;
	const SECONDS_PER_MINUTE = 1.5; // real seconds per simulated minute at speed 1

	const text = {
		en: {
			lambda: 'Average arrivals per minute λ',
			simulate: 'Simulate 1,000 minutes',
			speed: 'Speed',
			timeline: 'Customers arriving at the counter',
			timelineHint:
				'Press Play to watch customers arrive. The number under each minute is its count.',
			minute: 'Minute',
			soFar: 'so far',
			minutesSim: 'Minutes simulated',
			simMean: 'Simulated mean',
			simVar: 'Simulated variance',
			theory: 'Theory (λ)',
			board: 'Simulated counts vs. theory',
			meanEqVar: 'For a Poisson distribution, mean and variance are both λ.',
			calc: 'Busy-minute calculator',
			probEq: 'P(X = k)',
			probGe: 'P(X ≥ k)',
			kLabel: 'k – customers in one minute',
			resultEq: 'Chance of exactly {k} customers in a minute',
			resultGe: 'Chance of {k} or more customers in a minute',
			theoryShort: 'Theory',
			simShort: 'Simulated',
			oneIn: 'about 1 in {n} minutes',
			noSim: 'no minutes simulated yet',
			ofMinutes: '{c} of {n} minutes',
			barSim: 'Simulated relative frequency',
			dotTheory: 'Poisson pmf',
			markedBars: 'Marked: {range}',
			xAxis: 'Customers per minute (k)',
			yAxis: 'Share of minutes',
			chartLabel:
				'Bar chart of simulated customers per minute compared with the theoretical Poisson probabilities',
			timelineLabel:
				'Timeline of the last ten minutes with customer arrivals and the count per minute',
			tipTheory: 'Theory: {v}',
			tipSim: 'Simulated: {v}'
		},
		de: {
			lambda: 'Durchschnittliche Ankünfte pro Minute λ',
			simulate: '1.000 Minuten simulieren',
			speed: 'Tempo',
			timeline: 'Kunden an der Theke',
			timelineHint:
				'Drücke Abspielen, um Kunden eintreffen zu sehen. Die Zahl unter jeder Minute ist ihre Anzahl.',
			minute: 'Minute',
			soFar: 'bisher',
			minutesSim: 'Simulierte Minuten',
			simMean: 'Simulierter Mittelwert',
			simVar: 'Simulierte Varianz',
			theory: 'Theorie (λ)',
			board: 'Simulierte Anzahlen vs. Theorie',
			meanEqVar: 'Bei einer Poisson-Verteilung sind Mittelwert und Varianz beide gleich λ.',
			calc: 'Rechner für stressige Minuten',
			probEq: 'P(X = k)',
			probGe: 'P(X ≥ k)',
			kLabel: 'k – Kunden in einer Minute',
			resultEq: 'Wahrscheinlichkeit für genau {k} Kunden in einer Minute',
			resultGe: 'Wahrscheinlichkeit für {k} oder mehr Kunden in einer Minute',
			theoryShort: 'Theorie',
			simShort: 'Simuliert',
			oneIn: 'etwa jede {n}. Minute',
			noSim: 'noch keine Minuten simuliert',
			ofMinutes: '{c} von {n} Minuten',
			barSim: 'Simulierte relative Häufigkeit',
			dotTheory: 'Poisson-Wahrscheinlichkeit',
			markedBars: 'Markiert: {range}',
			xAxis: 'Kunden pro Minute (k)',
			yAxis: 'Anteil der Minuten',
			chartLabel:
				'Balkendiagramm der simulierten Kunden pro Minute im Vergleich zu den theoretischen Poisson-Wahrscheinlichkeiten',
			timelineLabel:
				'Zeitleiste der letzten zehn Minuten mit Kundenankünften und der Anzahl pro Minute',
			tipTheory: 'Theorie: {v}',
			tipSim: 'Simuliert: {v}'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let lambda = $state(3);
	let seed = $state(42);
	let k = $state(6);
	let mode = $state<'eq' | 'ge'>('ge');
	let speed = $state(1);
	let playing = $state(false);
	let hoverX = $state<number | null>(null);

	// Everything the histogram is built from: one count per simulated minute.
	let counts = $state.raw<number[]>([]);
	// Timeline: clock in minutes, arrival times (absolute) of the recent minutes.
	let clock = $state(0);
	let arrivals = $state.raw<number[]>([]);

	// Non-reactive internals of the arrival process (see tick()).
	let rng: Rng = createRng(0);
	let nextArrival = 0;
	let currentMinute = 0;
	let currentCount = 0;
	let raf = 0;
	let lastTime = 0;

	function stop() {
		playing = false;
		cancelAnimationFrame(raf);
	}
	function restart() {
		stop();
		rng = createRng(seed);
		nextArrival = rng.exponential(lambda);
		currentMinute = 0;
		currentCount = 0;
		clock = 0;
		arrivals = [];
		counts = [];
	}
	// Changing λ discards everything simulated with the old value.
	$effect(() => {
		void lambda;
		untrack(restart);
	});
	$effect(() => () => cancelAnimationFrame(raf));

	function tick(now: number) {
		const dt = Math.min(0.1, (now - lastTime) / 1000);
		lastTime = now;
		clock += (dt * speed) / SECONDS_PER_MINUTE;
		const newArrivals: number[] = [];
		const newCounts: number[] = [];
		// Process events in time order: minute boundaries and arrivals up to the clock.
		for (;;) {
			const boundary = currentMinute + 1;
			if (boundary <= clock && boundary <= nextArrival) {
				newCounts.push(currentCount);
				currentCount = 0;
				currentMinute++;
			} else if (nextArrival <= clock) {
				newArrivals.push(nextArrival);
				currentCount++;
				nextArrival += rng.exponential(lambda);
			} else break;
		}
		if (newArrivals.length) {
			const keepFrom = Math.floor(clock) - WINDOW;
			arrivals = [...arrivals.filter((a) => a >= keepFrom), ...newArrivals];
		}
		if (newCounts.length && counts.length < MAX_MINUTES) counts = [...counts, ...newCounts];
		if (playing) raf = requestAnimationFrame(tick);
	}
	function togglePlay() {
		if (playing) return stop();
		playing = true;
		lastTime = performance.now();
		raf = requestAnimationFrame(tick);
	}
	function simulateBulk() {
		const add = Math.min(BULK, MAX_MINUTES - counts.length);
		counts = [...counts, ...Array.from({ length: add }, () => rng.poisson(lambda))];
	}
	function newRun() {
		seed = randomSeed();
		restart();
	}

	const n = $derived(counts.length);
	const ticksIdx = Array.from({ length: WINDOW + 1 }, (_, i) => i);
	const dist = $derived(poisson(lambda));
	const kmax = $derived(Math.ceil(lambda + 4 * Math.sqrt(lambda) + 3));
	$effect(() => {
		if (k > kmax) k = kmax;
	});

	const freq = $derived.by(() => {
		const f = new Array<number>(kmax + 1).fill(0);
		for (const c of counts) if (c <= kmax) f[c]++;
		return f;
	});
	const simMean = $derived(n >= 1 ? mean(counts) : undefined);
	const simVar = $derived(n >= 2 ? variance(counts) : undefined);

	// Calculator
	const probTheory = $derived(mode === 'eq' ? dist.pmf(k) : dist.sf(k - 1));
	const simHits = $derived(counts.filter((c) => (mode === 'eq' ? c === k : c >= k)).length);

	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const pctSmall = (v: number) =>
		v > 0.9995 && v < 1
			? `> ${fmt(lang, 99.9, 1)} %`
			: v < 0.0001
				? `< ${fmt(lang, 0.01, 2)} %`
				: pct(v, v < 0.01 ? 2 : 1);
	const modeOptions = $derived([
		{ value: 'ge' as const, label: L.probGe },
		{ value: 'eq' as const, label: L.probEq }
	]);
	const speedOptions = [1, 4].map((v) => ({ value: v, label: `${v}×` }));
	const rangeText = $derived(mode === 'eq' ? `k = ${k}` : `k ≥ ${k}`);

	// Timeline window
	const start = $derived(Math.max(0, Math.floor(clock) - (WINDOW - 1)));
	const visible = $derived(arrivals.filter((a) => a >= start));
	const minuteCounts = $derived.by(() => {
		const c = new Array<number>(WINDOW).fill(0);
		for (const a of visible) {
			const i = Math.floor(a) - start;
			if (i >= 0 && i < WINDOW) c[i]++;
		}
		return c;
	});

	// Histogram axis
	const ks = $derived(Array.from({ length: kmax + 1 }, (_, j) => j));
	const yMax = $derived.by(() => {
		let m = 0;
		for (let j = 0; j <= kmax; j++) m = Math.max(m, dist.pmf(j));
		let s = 0;
		if (n) for (const c of freq) s = Math.max(s, c / n);
		return Math.min(1, Math.max(m * 1.2, s * 1.08));
	});
	const tickStep = $derived(kmax > 30 ? 5 : kmax > 16 ? 2 : 1);
	const xTicks = $derived(
		Array.from({ length: Math.floor(kmax / tickStep) + 1 }, (_, i) => i * tickStep)
	);
	const hoverK = $derived(
		hoverX === null ? undefined : Math.min(kmax, Math.max(0, Math.round(hoverX)))
	);

	const legendItems = $derived([
		{ label: `λ = ${fmt(lang, lambda, 1)}`, color: 'var(--ink-2)', dashed: true }
	]);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />

	<div class="controls">
		<Slider
			label={L.lambda}
			bind:value={lambda}
			min={0.2}
			max={20}
			step={0.1}
			format={(v) => fmt(lang, v, 1)}
		/>
		<div class="speed">
			<span class="label">{L.speed}</span>
			<SegmentedControl label={L.speed} options={speedOptions} bind:value={speed} />
		</div>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={togglePlay}>
			{playing ? t(lang, 'controls.pause') : t(lang, 'controls.play')}
		</Button>
		<Button onclick={simulateBulk} disabled={n >= MAX_MINUTES}>{L.simulate}</Button>
		<Button onclick={restart}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<section>
		<h3 class="head">{L.timeline}</h3>
		<Chart label={L.timelineLabel} height={118} margin={{ top: 6, right: 12, bottom: 6, left: 12 }}>
			{#snippet children({ innerWidth })}
				{@const x = scaleLinear()
					.domain([start, start + WINDOW])
					.range([0, innerWidth])}
				{#each minuteCounts as c, i (start + i)}
					{@const m = start + i}
					<rect
						x={x(m)}
						y={0}
						width={x(m + 1) - x(m)}
						height={104}
						class="band"
						class:alt={m % 2 === 1}
					/>
					{#if m < clock}
						<text x={(x(m) + x(m + 1)) / 2} y={96} class="count" class:partial={m + 1 > clock}>
							{c}
						</text>
					{/if}
				{/each}
				<line x1={0} x2={innerWidth} y1={52} y2={52} class="axis-line" />
				{#each ticksIdx as i (i)}
					<line x1={x(start + i)} x2={x(start + i)} y1={46} y2={58} class="tick" />
					{#if i < WINDOW}
						<text x={x(start + i) + 4} y={72} class="minute-label">{start + i + 1}</text>
					{/if}
				{/each}
				{#each visible as a (a)}
					<g transform="translate({x(a)} 0)">
						<circle cx={0} cy={44} r={lambda > 10 ? 3.5 : 5} class="arrival" />
					</g>
				{/each}
				{#if clock > 0}
					<line x1={x(clock)} x2={x(clock)} y1={8} y2={64} class="now" />
				{/if}
				{#if !clock}
					<text x={innerWidth / 2} y={40} class="hint" text-anchor="middle">{L.timelineHint}</text>
				{/if}
			{/snippet}
		</Chart>
	</section>

	<div class="board tabular">
		<section class="card">
			<h3>{L.board}</h3>
			<dl>
				<dt>{L.minutesSim}</dt>
				<dd>{n.toLocaleString(lang)}</dd>
				<dt>{L.simMean}</dt>
				<dd class="big">{simMean === undefined ? '–' : fmt(lang, simMean, 2)}</dd>
				<dt>{L.simVar}</dt>
				<dd class="big">{simVar === undefined ? '–' : fmt(lang, simVar, 2)}</dd>
				<dt>{L.theory}</dt>
				<dd class="big">{fmt(lang, lambda, 2)}</dd>
			</dl>
			<p class="sub">{L.meanEqVar}</p>
		</section>
		<section class="card">
			<h3>{L.calc}</h3>
			<SegmentedControl label={L.calc} options={modeOptions} bind:value={mode} />
			<Slider label={L.kLabel} bind:value={k} min={0} max={kmax} step={1} />
			<p class="q">{fill(mode === 'eq' ? L.resultEq : L.resultGe, { k })}</p>
			<dl>
				<dt>{L.theoryShort}</dt>
				<dd class="big">
					{pctSmall(probTheory)}
					{#if probTheory > 0 && probTheory < 0.5}
						<span class="sub-inline"
							>({fill(L.oneIn, { n: Math.round(1 / probTheory).toLocaleString(lang) })})</span
						>{/if}
				</dd>
				<dt>{L.simShort}</dt>
				<dd>
					{#if n}
						{pctSmall(simHits / n)}
						<span class="sub-inline"
							>({fill(L.ofMinutes, {
								c: simHits.toLocaleString(lang),
								n: n.toLocaleString(lang)
							})})</span
						>
					{:else}
						<span class="sub-inline">{L.noSim}</span>
					{/if}
				</dd>
			</dl>
		</section>
	</div>

	<div class="chart-head">
		<Legend items={legendItems} />
		<ul class="swatches">
			<li>
				<svg width="18" height="12" aria-hidden="true"
					><rect
						x="1"
						y="1"
						width="16"
						height="10"
						rx="2"
						fill="var(--series-1)"
						fill-opacity="0.6"
					/></svg
				><span>{L.barSim}</span>
			</li>
			<li>
				<svg width="18" height="12" aria-hidden="true"
					><circle
						cx="9"
						cy="6"
						r="4.5"
						fill="var(--series-2)"
						stroke="var(--surface)"
						stroke-width="1.5"
					/></svg
				><span>{L.dotTheory}</span>
			</li>
			<li>
				<svg width="18" height="12" aria-hidden="true"
					><rect
						x="1"
						y="1"
						width="16"
						height="10"
						rx="2"
						fill="var(--ink)"
						fill-opacity="0.12"
					/></svg
				><span>{fill(L.markedBars, { range: rangeText })}</span>
			</li>
		</ul>
	</div>

	<Chart label={L.chartLabel} height={300}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear()
				.domain([-0.5, kmax + 0.5])
				.range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			{@const bw = x(1) - x(0)}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v * 100, 0) + ' %'} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} tickValues={xTicks} />
			<rect
				x={x(k - 0.5)}
				y={0}
				width={mode === 'eq' ? bw : x(kmax + 0.5) - x(k - 0.5)}
				height={innerHeight}
				class="marked"
			/>
			{#each freq as c, j (j)}
				{#if n && c > 0}
					<rect
						x={x(j - 0.5) + bw * 0.12}
						y={y(c / n)}
						width={bw * 0.76}
						height={innerHeight - y(c / n)}
						class="bar"
					/>
				{/if}
			{/each}
			<RuleX value={lambda} xScale={x} {innerHeight} />
			{#each ks as j (j)}
				<circle cx={x(j)} cy={y(dist.pmf(j))} r={bw > 14 ? 4.5 : 3.5} class="dot" />
			{/each}
			{#if hoverK !== undefined}
				{@const top = Math.max(dist.pmf(hoverK), n ? freq[hoverK] / n : 0)}
				<rect x={x(hoverK - 0.5)} y={0} width={bw} height={innerHeight} class="hover-band" />
				<Tooltip
					x={x(hoverK)}
					y={y(top)}
					{innerWidth}
					lines={[
						`k = ${hoverK}`,
						fill(L.tipTheory, { v: pctSmall(dist.pmf(hoverK)) }),
						...(n ? [fill(L.tipSim, { v: pctSmall(freq[hoverK] / n) })] : [])
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>
</div>

<PythonPanel code={python({ lambda, minutes: n || BULK, k, mode, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: minmax(220px, 2fr) minmax(120px, 1fr);
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.speed {
		display: grid;
		gap: 0.25rem;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.head {
		font-size: 0.95rem;
		margin: 0 0 0.25rem;
	}
	.band {
		fill: var(--surface-2);
		opacity: 0.5;
	}
	.band.alt {
		opacity: 1;
	}
	.axis-line,
	.tick {
		stroke: var(--axis);
		stroke-width: 1.5;
	}
	.now {
		stroke: var(--ink-2);
		stroke-width: 1.5;
		stroke-dasharray: 4 3;
	}
	.arrival {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 1.5;
		fill-opacity: 0.9;
		animation: drop 0.45s ease-out;
	}
	@keyframes drop {
		from {
			transform: translateY(-26px);
			opacity: 0;
		}
		to {
			transform: translateY(0);
			opacity: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.arrival {
			animation: none;
		}
	}
	.count {
		font-size: 18px;
		font-weight: 700;
		fill: var(--ink);
		text-anchor: middle;
	}
	.count.partial {
		fill: var(--ink-2);
		font-weight: 500;
	}
	.minute-label {
		font-size: 11px;
		fill: var(--ink-2);
	}
	.hint {
		font-size: 13px;
		fill: var(--ink-2);
	}
	.board {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
		display: grid;
		gap: 0.5rem;
		align-content: start;
	}
	.card h3 {
		font-size: 0.95rem;
		margin: 0;
	}
	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.15rem 0.75rem;
		margin: 0;
		font-size: 0.9rem;
	}
	dt {
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		text-align: right;
		font-weight: 600;
	}
	dd.big {
		font-size: 1.1rem;
	}
	.sub {
		margin: 0;
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.sub-inline {
		font-size: 0.8rem;
		font-weight: 400;
		color: var(--ink-2);
	}
	.q {
		margin: 0;
		font-size: 0.9rem;
	}
	.chart-head {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
	}
	.swatches {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.swatches li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.bar {
		fill: var(--series-1);
		fill-opacity: 0.6;
	}
	.dot {
		fill: var(--series-2);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.marked {
		fill: var(--ink);
		fill-opacity: 0.12;
	}
	.hover-band {
		fill: var(--ink);
		fill-opacity: 0.06;
		pointer-events: none;
	}
	@media (max-width: 640px) {
		.board,
		.controls {
			grid-template-columns: 1fr;
		}
	}
</style>
