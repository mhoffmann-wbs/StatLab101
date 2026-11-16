<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { sd } from '#lib/stats/descriptive.ts';
	import { normal } from '#lib/stats/distributions.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { CALL_MEAN, CALL_SIGMA, callPdf, drawCall } from './populations.ts';
	import { pythonCalls } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'populations' | 'calls' } = $props();

	const BATCH = 1000;
	const MAX_SHIFTS = 10000;
	const TICK_MS = 45;
	const POP_DOMAIN: [number, number] = [0, 30];

	const text = {
		en: {
			n: 'Calls per shift n',
			threshold: 'Threshold T for the shift total (hours)',
			draw1: 'Simulate 1 shift',
			draw1000: 'Simulate 1,000 shifts',
			showCurve: 'Show normal curve',
			popTitle: 'One call',
			totalsTitle: 'The shift totals',
			popLegend: 'duration of one call',
			muLegend: 'mean call duration μ',
			drawnLegend: 'calls of the current shift',
			totalsLegend: 'shift totals S',
			curveLegend: 'normal curve N(nμ, nσ²)',
			expLegend: 'expected total nμ',
			thrLegend: 'threshold T (shaded: S above T)',
			xAxis: 'Call duration (min)',
			xAxisTotals: 'Total duration of a shift (hours)',
			yDensity: 'Density',
			mu: 'Mean call μ',
			sigma: 'Call sd σ',
			count: 'Shifts simulated',
			expTotal: 'Expected total nμ',
			sdTotal: 'sd of the total: σ√n vs. simulated',
			pTail: 'P(S > T): normal vs. simulated',
			vs: 'vs.',
			min: 'min',
			none: 'Simulate shifts to collect their totals.',
			contrast:
				'With n = {n} calls, the spread of the total is σ√n = {sdSum} min, and it grows with √n. The spread of the average call S/n is σ/√n = {sdAvg} min, and it shrinks with 1/√n.',
			tipRange: '{a} to {b} h',
			tipCount: '{k} shifts',
			tipDensity: 'density {v}',
			tipValue: '{v} min',
			chart1:
				'Distribution of the duration of one call with its mean and, after simulating a shift, the calls of that shift as dots',
			chart2:
				'Histogram of the simulated shift totals in hours, with the normal curve for the total and the region above the threshold shaded'
		},
		de: {
			n: 'Anrufe pro Schicht n',
			threshold: 'Schwelle T für die Schichtsumme (Stunden)',
			draw1: '1 Schicht simulieren',
			draw1000: '1.000 Schichten simulieren',
			showCurve: 'Normalkurve zeigen',
			popTitle: 'Ein Anruf',
			totalsTitle: 'Die Schichtsummen',
			popLegend: 'Dauer eines Anrufs',
			muLegend: 'mittlere Gesprächsdauer μ',
			drawnLegend: 'Anrufe der aktuellen Schicht',
			totalsLegend: 'Schichtsummen S',
			curveLegend: 'Normalkurve N(nμ, nσ²)',
			expLegend: 'erwartete Summe nμ',
			thrLegend: 'Schwelle T (schattiert: S über T)',
			xAxis: 'Gesprächsdauer (Min.)',
			xAxisTotals: 'Gesamtdauer einer Schicht (Stunden)',
			yDensity: 'Dichte',
			mu: 'Mittlerer Anruf μ',
			sigma: 'Std.-abw. σ eines Anrufs',
			count: 'Simulierte Schichten',
			expTotal: 'Erwartete Summe nμ',
			sdTotal: 'Std.-abw. der Summe: σ√n vs. simuliert',
			pTail: 'P(S > T): Normal vs. simuliert',
			vs: 'vs.',
			min: 'Min.',
			none: 'Simuliere Schichten, um ihre Summen zu sammeln.',
			contrast:
				'Bei n = {n} Anrufen beträgt die Streuung der Summe σ√n = {sdSum} Min. und wächst mit √n. Die Streuung des Durchschnittsanrufs S/n beträgt σ/√n = {sdAvg} Min. und schrumpft mit 1/√n.',
			tipRange: '{a} bis {b} Std.',
			tipCount: '{k} Schichten',
			tipDensity: 'Dichte {v}',
			tipValue: '{v} Min.',
			chart1:
				'Verteilung der Dauer eines Anrufs mit ihrem Mittelwert und, nach dem Simulieren einer Schicht, den Anrufen dieser Schicht als Punkten',
			chart2:
				'Histogramm der simulierten Schichtsummen in Stunden, mit der Normalkurve für die Summe und dem schattierten Bereich oberhalb der Schwelle'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let n = $state(40);
	let thresholdH = $state(4.5);
	let seed = $state(42);
	let showCurve = $state(true);
	let totals = $state.raw<number[]>([]); // minutes
	let dots = $state.raw<number[]>([]);
	let lastTotal = $state<number | null>(null);
	let anim = $state.raw<{ values: number[]; shown: number } | null>(null);
	let hover1 = $state<number | null>(null);
	let hover2 = $state<number | null>(null);
	let rng: Rng | undefined;
	let timer: ReturnType<typeof setInterval> | undefined;

	const mu = CALL_MEAN;
	const sigma = CALL_SIGMA;
	const expTotal = $derived(n * mu);
	const sdSum = $derived(sigma * Math.sqrt(n));
	const sdAvg = $derived(sigma / Math.sqrt(n));
	const thresholdMin = $derived(thresholdH * 60);
	const animating = $derived(anim !== null);

	function stopAnim() {
		if (timer !== undefined) clearInterval(timer);
		timer = undefined;
		anim = null;
	}
	function clearAll() {
		stopAnim();
		totals = [];
		lastTotal = null;
		dots = [];
		rng = undefined;
	}
	// Collected totals belong to one n, so changing n starts over (the threshold does not).
	$effect(() => {
		void n;
		clearAll();
	});
	$effect(() => () => stopAnim());

	const oneShift = (r: Rng) => Array.from({ length: n }, () => drawCall(r));
	const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

	function drawOne() {
		if (animating || totals.length >= MAX_SHIFTS) return;
		rng ??= createRng(seed);
		const values = oneShift(rng);
		const step = Math.max(1, Math.ceil(values.length / 12));
		lastTotal = null;
		anim = { values, shown: 0 };
		timer = setInterval(() => {
			if (!anim) return;
			const shown = Math.min(values.length, anim.shown + step);
			if (shown < values.length) {
				anim = { values, shown };
				return;
			}
			const s = total(values);
			stopAnim();
			lastTotal = s;
			totals = [...totals, s];
			dots = values;
		}, TICK_MS);
	}

	function drawMany() {
		if (animating) return;
		rng ??= createRng(seed);
		const room = Math.min(BATCH, MAX_SHIFTS - totals.length);
		const next = totals.slice();
		for (let i = 0; i < room; i++) next.push(total(oneShift(rng)));
		totals = next;
		lastTotal = null;
		dots = [];
	}
	function newRun() {
		seed = randomSeed();
		clearAll();
	}

	// Main chart works in hours.
	const domain = $derived.by((): [number, number] => {
		const m = expTotal / 60;
		const s = sdSum / 60;
		return [Math.max(0, m - 4.5 * s), m + 6 * s];
	});
	const binEdges = $derived.by(() => {
		const [d0, d1] = domain;
		return Array.from({ length: 41 }, (_, i) => d0 + ((d1 - d0) * i) / 40);
	});
	const totalBins = $derived(
		binValues(
			totals.map((v) => v / 60),
			binEdges.slice(1, -1),
			[binEdges[0], binEdges.at(-1)!]
		).map((b) => ({
			...b,
			k: b.count,
			count: totals.length ? b.count / (totals.length * (b.x1 - b.x0)) : 0
		}))
	);

	const dist = $derived(normal(expTotal / 60, sdSum / 60));
	const normalFn = $derived((x: number) => dist.pdf(x));
	const pNormal = $derived(dist.sf(thresholdH));
	const pSim = $derived(
		totals.length ? totals.filter((v) => v > thresholdMin).length / totals.length : NaN
	);
	const sdSim = $derived(totals.length > 1 ? sd(totals, 1) : NaN);
	const popPeak = Math.max(
		...Array.from({ length: 200 }, (_, i) => callPdf(0.05 + (POP_DOMAIN[1] * i) / 199))
	);

	const f1 = (v: number) => (Number.isFinite(v) ? fmt(lang, v, 1) : '–');
	const pct = (v: number) => (Number.isFinite(v) ? `${fmt(lang, 100 * v, 1)} %` : '–');
	const hDigits = $derived(domain[1] - domain[0] < 1.5 ? 2 : 1);
	const shownDots = $derived(anim ? anim.values.slice(0, anim.shown) : dots);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />

	<div class="controls">
		<Slider label={L.n} bind:value={n} min={1} max={100} step={1} />
		<Slider
			label={L.threshold}
			bind:value={thresholdH}
			min={0.25}
			max={10}
			step={0.25}
			format={(v) => fmt(lang, v, 2)}
		/>
	</div>
	<div class="buttons">
		<Button variant="primary" onclick={drawOne} disabled={animating || totals.length >= MAX_SHIFTS}
			>{L.draw1}</Button
		>
		<Button onclick={drawMany} disabled={animating || totals.length >= MAX_SHIFTS}
			>{L.draw1000}</Button
		>
		<Button onclick={clearAll} disabled={!totals.length && !animating}
			>{t(lang, 'controls.reset')}</Button
		>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<section class="block">
		<h3>{L.popTitle}</h3>
		<dl class="stats tabular">
			<div>
				<dt>{L.mu}</dt>
				<dd>{f1(mu)} {L.min}</dd>
			</div>
			<div>
				<dt>{L.sigma}</dt>
				<dd>{fmt(lang, sigma, 2)} {L.min}</dd>
			</div>
		</dl>
		<Legend
			items={[
				{ label: L.popLegend, color: 'var(--ink-2)' },
				{ label: L.muLegend, color: 'var(--ink-2)', dashed: true },
				{ label: L.drawnLegend, color: 'var(--series-1)' }
			]}
		/>
		<Chart label={L.chart1} height={200}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain(POP_DOMAIN).range([0, innerWidth])}
				{@const y = scaleLinear()
					.domain([0, popPeak * 1.25])
					.range([innerHeight, 0])}
				{@const hx = hover1}

				<AxisY scale={y} {innerWidth} label={L.yDensity} format={(v) => fmt(lang, v, 2)} />
				<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => fmt(lang, v, 0)} />
				<DensityCurve fn={callPdf} xScale={x} yScale={y} color="var(--ink-2)" fill />
				<RuleX
					value={mu}
					xScale={x}
					{innerHeight}
					color="var(--ink-2)"
					label="μ = {fmt(lang, mu, 1)}"
				/>
				{#each shownDots as v, i (i)}
					<circle
						cx={x(Math.min(v, POP_DOMAIN[1]))}
						cy={innerHeight - 8 - ((i * 0.618034) % 1) * 22}
						r={4}
						fill="var(--series-1)"
						fill-opacity={0.8}
						stroke="var(--surface)"
						stroke-width={1}
					/>
				{/each}
				{#if hx !== null}
					<Tooltip
						x={x(hx)}
						y={Math.max(30, y(callPdf(hx)) + 24)}
						{innerWidth}
						lines={[
							fill(L.tipValue, { v: fmt(lang, hx, 1) }),
							fill(L.tipDensity, { v: fmt(lang, callPdf(hx), 3) })
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hover1} />
			{/snippet}
		</Chart>
	</section>

	<section class="block">
		<h3>{L.totalsTitle}</h3>
		<dl class="stats tabular">
			<div>
				<dt>{L.count}</dt>
				<dd>{totals.length.toLocaleString(lang)}</dd>
			</div>
			<div>
				<dt>{L.expTotal}</dt>
				<dd>{f1(expTotal)} {L.min}</dd>
			</div>
			<div class="pair">
				<dt>{L.sdTotal}</dt>
				<dd>
					{f1(sdSum)} <span class="vs">{L.vs}</span>
					{f1(sdSim)}
					{L.min}
				</dd>
			</div>
			<div class="pair">
				<dt>{L.pTail}</dt>
				<dd>{pct(pNormal)} <span class="vs">{L.vs}</span> {pct(pSim)}</dd>
			</div>
		</dl>
		<p class="hint">
			{fill(L.contrast, {
				n,
				sdSum: fmt(lang, sdSum, 1),
				sdAvg: fmt(lang, sdAvg, 2)
			})}
		</p>
		<div class="legendrow">
			<Legend
				items={[
					{ label: L.totalsLegend, color: 'var(--series-1)' },
					...(showCurve ? [{ label: L.curveLegend, color: 'var(--series-2)' }] : []),
					{ label: L.expLegend, color: 'var(--ink-2)', dashed: true },
					{ label: L.thrLegend, color: 'var(--series-2)', kind: 'swatch' as const }
				]}
			/>
			<label class="check">
				<input type="checkbox" bind:checked={showCurve} />
				<span>{L.showCurve}</span>
			</label>
		</div>
		<Chart label={L.chart2} height={260}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain(domain).range([0, innerWidth])}
				{@const peak = Math.max(normalFn(expTotal / 60), ...totalBins.map((b) => b.count))}
				{@const y = scaleLinear()
					.domain([0, peak * 1.15])
					.range([innerHeight, 0])}
				{@const bi =
					hover2 === null ? -1 : totalBins.findIndex((b) => hover2! >= b.x0 && hover2! < b.x1)}
				{@const tx = x(Math.min(Math.max(thresholdH, domain[0]), domain[1]))}

				<AxisY scale={y} {innerWidth} label={L.yDensity} format={(v) => fmt(lang, v, 1)} />
				<AxisX
					scale={x}
					{innerHeight}
					label={L.xAxisTotals}
					format={(v) => fmt(lang, v, hDigits)}
				/>
				{#if thresholdH < domain[1]}
					<rect
						x={tx}
						y={0}
						width={Math.max(0, innerWidth - tx)}
						height={innerHeight}
						fill="var(--series-2)"
						fill-opacity={0.12}
						pointer-events="none"
					/>
				{/if}
				<g opacity={0.8}>
					<Histogram bins={totalBins} xScale={x} yScale={y} color="var(--series-1)" />
				</g>
				{#if showCurve}
					<DensityCurve
						fn={normalFn}
						xScale={x}
						yScale={y}
						color="var(--series-2)"
						shade={[{ from: thresholdH, to: Infinity }]}
					/>
				{/if}
				<RuleX value={expTotal / 60} xScale={x} {innerHeight} color="var(--ink-2)" />
				{#if thresholdH >= domain[0] && thresholdH <= domain[1]}
					<RuleX
						value={thresholdH}
						xScale={x}
						{innerHeight}
						dashed={false}
						color="var(--series-2-ink)"
						side="right"
						label="T = {fmt(lang, thresholdH, 2)}"
					/>
				{/if}
				{#if lastTotal !== null}
					<RuleX
						value={lastTotal / 60}
						xScale={x}
						{innerHeight}
						dashed={false}
						color="var(--ink)"
					/>
				{/if}
				{#if bi >= 0}
					{@const b = totalBins[bi]}
					<rect
						x={x(b.x0)}
						y={0}
						width={x(b.x1) - x(b.x0)}
						height={innerHeight}
						class="hl"
						pointer-events="none"
					/>
					<Tooltip
						x={x(b.x1)}
						y={Math.max(30, y(b.count) - 10)}
						{innerWidth}
						lines={[
							fill(L.tipRange, { a: fmt(lang, b.x0, 2), b: fmt(lang, b.x1, 2) }),
							fill(L.tipCount, { k: b.k }),
							fill(L.tipDensity, { v: fmt(lang, b.count, 2) })
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hover2} />
			{/snippet}
		</Chart>
		{#if !totals.length}
			<p class="hint">{L.none}</p>
		{/if}
	</section>
</div>

<PythonPanel code={pythonCalls({ n, thresholdHours: thresholdH, shifts: BATCH, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 0.75rem 1.5rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.block {
		display: grid;
		gap: 0.75rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
		gap: 0.5rem;
		margin: 0;
	}
	.stats div {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.4rem 0.75rem;
	}
	.stats .pair {
		grid-column: span 2;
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
	.vs {
		font-size: 0.85rem;
		font-weight: 400;
		color: var(--ink-2);
	}
	.legendrow {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.5rem 1rem;
		align-items: center;
	}
	.check {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.85rem;
		cursor: pointer;
	}
	.hl {
		fill: var(--ink);
		opacity: 0.06;
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	@media (max-width: 640px) {
		.stats .pair {
			grid-column: span 1;
		}
	}
</style>
