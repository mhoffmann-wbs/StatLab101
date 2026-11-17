<script lang="ts">
	import { scaleLinear, scaleLog } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { mean, median, sd } from '#lib/stats/descriptive.ts';
	import { logNormal, normal } from '#lib/stats/distributions.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const N = 2000;
	const SHOWN = 20;
	const START = 100;
	const BINS = 40;

	const text = {
		en: {
			g: 'Volatility g (growth per period between −g and +g)',
			k: 'Number of periods k',
			simulate: 'Simulate 2,000 paths',
			logAxis: 'Logarithmic y-axis',
			pathsTitle: 'Twenty of the paths',
			finalTitle: 'Final values after k periods',
			logTitle: 'The same values on a log scale',
			mean: 'Mean',
			median: 'Median',
			below: 'Share below the start value',
			mu: 'μ (mean of the logs)',
			sigma: 'σ (sd of the logs)',
			none: 'Simulate paths to see where they end up.',
			startLegend: 'start value (100)',
			pathsLegend: 'single paths',
			histLegend: 'final values of 2,000 paths',
			fitLegend: 'log-normal density',
			meanLegend: 'mean',
			medianLegend: 'median',
			logHistLegend: 'log of the final values',
			normalLegend: 'normal density N(μ, σ²)',
			xPeriod: 'Period',
			yValue: 'Value',
			xFinal: 'Final value',
			xLog: 'log(final value)',
			yDensity: 'Density × 100',
			yDensityLog: 'Density',
			clipped: 'Values above {v} (the top 1 %) are not shown in the histogram.',
			tipRange: '{a} to {b}',
			tipCount: '{k} paths',
			tipDensity: 'density {v}',
			tipPeriod: 'period {p}',
			chart1:
				'Twenty simulated capital paths over the periods, with the start value as a horizontal line',
			chart2:
				'Histogram of the final values with the fitted log-normal density and lines for mean and median',
			chart3: 'Histogram of the logarithm of the final values with the fitted normal density'
		},
		de: {
			g: 'Schwankung g (Wachstum pro Periode zwischen −g und +g)',
			k: 'Anzahl der Perioden k',
			simulate: '2.000 Pfade simulieren',
			logAxis: 'Logarithmische y-Achse',
			pathsTitle: 'Zwanzig der Pfade',
			finalTitle: 'Endwerte nach k Perioden',
			logTitle: 'Dieselben Werte auf der Log-Skala',
			mean: 'Mittelwert',
			median: 'Median',
			below: 'Anteil unter dem Startwert',
			mu: 'μ (Mittelwert der Logarithmen)',
			sigma: 'σ (Std.-abw. der Logarithmen)',
			none: 'Simuliere Pfade, um zu sehen, wo sie enden.',
			startLegend: 'Startwert (100)',
			pathsLegend: 'einzelne Pfade',
			histLegend: 'Endwerte von 2.000 Pfaden',
			fitLegend: 'Log-Normal-Dichte',
			meanLegend: 'Mittelwert',
			medianLegend: 'Median',
			logHistLegend: 'Logarithmus der Endwerte',
			normalLegend: 'Normaldichte N(μ, σ²)',
			xPeriod: 'Periode',
			yValue: 'Wert',
			xFinal: 'Endwert',
			xLog: 'log(Endwert)',
			yDensity: 'Dichte × 100',
			yDensityLog: 'Dichte',
			clipped: 'Werte über {v} (die obersten 1 %) sind im Histogramm nicht abgebildet.',
			tipRange: '{a} bis {b}',
			tipCount: '{k} Pfade',
			tipDensity: 'Dichte {v}',
			tipPeriod: 'Periode {p}',
			chart1:
				'Zwanzig simulierte Kapitalverläufe über die Perioden, mit dem Startwert als waagerechter Linie',
			chart2:
				'Histogramm der Endwerte mit der angepassten Log-Normal-Dichte und Linien für Mittelwert und Median',
			chart3: 'Histogramm des Logarithmus der Endwerte mit der angepassten Normaldichte'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, key) => String(vars[key]));

	let g = $state(20);
	let k = $state(20);
	let seed = $state(42);
	let logY = $state(false);
	let ran = $state(false);
	let paths = $state.raw<number[][]>([]);
	let finals = $state.raw<number[]>([]);
	let hover1 = $state<number | null>(null);
	let hover2 = $state<number | null>(null);
	let hover3 = $state<number | null>(null);

	function simulate() {
		const rng = createRng(seed);
		const gg = g / 100;
		const kk = k;
		const shown: number[][] = [];
		const fin: number[] = [];
		for (let i = 0; i < N; i++) {
			let v = START;
			const path = [v];
			for (let j = 0; j < kk; j++) {
				v *= 1 + gg * (2 * rng.next() - 1);
				path.push(v);
			}
			if (i < SHOWN) shown.push(path);
			fin.push(v);
		}
		paths = shown;
		finals = fin;
		ran = true;
	}
	function reset() {
		ran = false;
		paths = [];
		finals = [];
	}
	function newRun() {
		seed = randomSeed();
	}
	// Once something is simulated, the picture follows the controls and the seed.
	$effect(() => {
		void [g, k, seed];
		if (ran) simulate();
	});

	const logs = $derived(finals.map(Math.log));
	const mu = $derived(logs.length ? mean(logs) : NaN);
	const sigma = $derived(logs.length ? sd(logs, 1) : NaN);
	const fit = $derived(ran && sigma > 0 ? logNormal(mu, sigma) : null);
	const fitNormal = $derived(ran && sigma > 0 ? normal(mu, sigma) : null);
	const m = $derived(finals.length ? mean(finals) : NaN);
	const med = $derived(finals.length ? median(finals) : NaN);
	const shareBelow = $derived(
		finals.length ? finals.filter((v) => v < START).length / finals.length : NaN
	);

	// Linear histogram up to the 99th percentile; log histogram over the whole range.
	const hi = $derived(finals.length ? [...finals].sort((a, b) => a - b)[Math.floor(0.99 * N)] : 1);
	const finalBins = $derived.by(() => {
		if (!finals.length) return [];
		const w = hi / BINS;
		const inner = Array.from({ length: BINS - 1 }, (_, i) => (i + 1) * w);
		return binValues(
			finals.filter((v) => v <= hi),
			inner,
			[0, hi]
		).map((b) => ({ ...b, k: b.count, count: (100 * b.count) / (finals.length * (b.x1 - b.x0)) }));
	});
	const logBins = $derived.by(() => {
		if (!logs.length) return [];
		const lo = Math.min(...logs);
		const up = Math.max(...logs);
		const w = (up - lo) / BINS || 1;
		const inner = Array.from({ length: BINS - 1 }, (_, i) => lo + (i + 1) * w);
		return binValues(logs, inner, [lo, up + 1e-9]).map((b) => ({
			...b,
			k: b.count,
			count: b.count / (logs.length * (b.x1 - b.x0))
		}));
	});

	const f1 = (v: number) => (Number.isFinite(v) ? fmt(lang, v, 1) : '–');
	const f2 = (v: number) => (Number.isFinite(v) ? fmt(lang, v, 2) : '–');
	const pct = (v: number) => (Number.isFinite(v) ? fmt(lang, v * 100, 1) + ' %' : '–');
</script>

<div class="panel sim">
	<div class="controls">
		<Slider label={L.g} bind:value={g} min={5} max={50} step={1} format={(v) => v + ' %'} />
		<Slider label={L.k} bind:value={k} min={1} max={50} step={1} />
	</div>
	<div class="buttons">
		<Button variant="primary" onclick={simulate}>{L.simulate}</Button>
		<Button onclick={reset} disabled={!ran}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<section class="block">
		<h3>{L.pathsTitle}</h3>
		<div class="legendrow">
			<Legend
				items={[
					{ label: L.pathsLegend, color: 'var(--series-1)' },
					{ label: L.startLegend, color: 'var(--ink-2)', dashed: true }
				]}
			/>
			<label class="check">
				<input type="checkbox" bind:checked={logY} />
				<span>{L.logAxis}</span>
			</label>
		</div>
		<Chart label={L.chart1} height={240}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const flat = paths.flat()}
				{@const top = flat.length ? Math.max(...flat, START * 1.1) : START * 2}
				{@const bottom = flat.length ? Math.min(...flat, START * 0.9) : START / 2}
				{@const x = scaleLinear().domain([0, k]).range([0, innerWidth])}
				{@const y = logY
					? scaleLog()
							.domain([bottom * 0.95, top * 1.05])
							.range([innerHeight, 0])
					: scaleLinear()
							.domain([0, top * 1.05])
							.range([innerHeight, 0])}
				{@const hp = hover1 === null ? null : Math.max(0, Math.min(k, Math.round(hover1)))}

				<AxisY
					scale={y}
					{innerWidth}
					label={L.yValue}
					tickValues={logY
						? [10, 20, 50, 100, 200, 500, 1000, 2000, 5000].filter(
								(v) => v >= y.domain()[0] && v <= y.domain()[1]
							)
						: undefined}
					format={(v) => fmt(lang, v, 0)}
				/>
				<AxisX scale={x} {innerHeight} label={L.xPeriod} format={(v) => fmt(lang, v, 0)} />
				<RuleY value={START} yScale={y} {innerWidth} />
				<g opacity={0.45}>
					{#each paths as p, i (i)}
						<Line points={p.map((v, j) => ({ x: j, y: v }))} xScale={x} yScale={y} width={1.5} />
					{/each}
				</g>
				{#if ran && hp !== null}
					{@const vals = paths.map((p) => p[hp])}
					<Tooltip
						x={x(hp)}
						y={30}
						{innerWidth}
						lines={[
							fill(L.tipPeriod, { p: hp }),
							`${fmt(lang, Math.min(...vals), 0)} – ${fmt(lang, Math.max(...vals), 0)}`
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hover1} />
			{/snippet}
		</Chart>
		{#if !ran}
			<p class="hint">{L.none}</p>
		{/if}
	</section>

	<section class="block">
		<h3>{L.finalTitle}</h3>
		<dl class="stats tabular">
			<div>
				<dt>{L.mean}</dt>
				<dd>{f1(m)}</dd>
			</div>
			<div>
				<dt>{L.median}</dt>
				<dd>{f1(med)}</dd>
			</div>
			<div>
				<dt>{L.below}</dt>
				<dd>{pct(shareBelow)}</dd>
			</div>
		</dl>
		<Legend
			items={[
				{ label: L.histLegend, color: 'var(--series-1)' },
				{ label: L.fitLegend, color: 'var(--series-2)' },
				{ label: L.meanLegend, color: 'var(--ink-2)', dashed: true },
				{ label: L.medianLegend, color: 'var(--ink)' }
			]}
		/>
		<Chart label={L.chart2} height={260}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([0, hi]).range([0, innerWidth])}
				{@const peak = Math.max(...finalBins.map((b) => b.count), ...(fit ? [0.1] : [0]), 0.1)}
				{@const y = scaleLinear()
					.domain([0, peak * 1.2])
					.range([innerHeight, 0])}
				{@const bi =
					hover2 === null ? -1 : finalBins.findIndex((b) => hover2! >= b.x0 && hover2! < b.x1)}

				<AxisY scale={y} {innerWidth} label={L.yDensity} format={(v) => fmt(lang, v, 1)} />
				<AxisX scale={x} {innerHeight} label={L.xFinal} format={(v) => fmt(lang, v, 0)} />
				<g opacity={0.8}>
					<Histogram bins={finalBins} xScale={x} yScale={y} color="var(--series-1)" />
				</g>
				{#if fit}
					<DensityCurve
						fn={(v) => 100 * fit.pdf(v)}
						xScale={x}
						yScale={y}
						color="var(--series-2)"
					/>
					<RuleX value={m} xScale={x} {innerHeight} color="var(--ink-2)" />
					<RuleX value={med} xScale={x} {innerHeight} dashed={false} color="var(--ink)" />
				{/if}
				{#if bi >= 0}
					{@const b = finalBins[bi]}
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
							fill(L.tipRange, { a: fmt(lang, b.x0, 0), b: fmt(lang, b.x1, 0) }),
							fill(L.tipCount, { k: b.k }),
							fill(L.tipDensity, { v: fmt(lang, b.count / 100, 4) })
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hover2} />
			{/snippet}
		</Chart>
		{#if ran}
			<p class="hint">{fill(L.clipped, { v: fmt(lang, hi, 0) })}</p>
		{:else}
			<p class="hint">{L.none}</p>
		{/if}
	</section>

	<section class="block">
		<h3>{L.logTitle}</h3>
		<dl class="stats tabular">
			<div>
				<dt>{L.mu}</dt>
				<dd>{f2(mu)}</dd>
			</div>
			<div>
				<dt>{L.sigma}</dt>
				<dd>{f2(sigma)}</dd>
			</div>
		</dl>
		<Legend
			items={[
				{ label: L.logHistLegend, color: 'var(--series-1)' },
				{ label: L.normalLegend, color: 'var(--series-2)' }
			]}
		/>
		<Chart label={L.chart3} height={260}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const lo = logs.length ? Math.min(...logs) : 0}
				{@const up = logs.length ? Math.max(...logs) : 1}
				{@const pad = (up - lo) * 0.05 || 0.5}
				{@const x = scaleLinear()
					.domain([lo - pad, up + pad])
					.range([0, innerWidth])}
				{@const peak = Math.max(
					...logBins.map((b) => b.count),
					fitNormal ? fitNormal.pdf(mu) : 0,
					0.001
				)}
				{@const y = scaleLinear()
					.domain([0, peak * 1.2])
					.range([innerHeight, 0])}
				{@const bi =
					hover3 === null ? -1 : logBins.findIndex((b) => hover3! >= b.x0 && hover3! < b.x1)}

				<AxisY scale={y} {innerWidth} label={L.yDensityLog} format={(v) => fmt(lang, v, 1)} />
				<AxisX scale={x} {innerHeight} label={L.xLog} format={(v) => fmt(lang, v, 1)} />
				<g opacity={0.8}>
					<Histogram bins={logBins} xScale={x} yScale={y} color="var(--series-1)" />
				</g>
				{#if fitNormal}
					<DensityCurve fn={fitNormal.pdf} xScale={x} yScale={y} color="var(--series-2)" />
				{/if}
				{#if bi >= 0}
					{@const b = logBins[bi]}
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
							fill(L.tipDensity, { v: fmt(lang, b.count, 3) })
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hover3} />
			{/snippet}
		</Chart>
		{#if !ran}
			<p class="hint">{L.none}</p>
		{/if}
	</section>
</div>

<PythonPanel code={python({ g, k, seed })} />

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
	dt {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 600;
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
</style>
