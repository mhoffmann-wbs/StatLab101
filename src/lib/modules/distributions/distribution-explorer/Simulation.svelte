<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { mean, median, quantile, sd } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import { MEAN, SD, SHAPES, models, sampleSkewness, type Shape } from './shapes.ts';

	const X_MAX = 1400; // x axis of the main chart
	const MINI_MAX = 1200; // x axis of the comparison row
	const BIN_W = 25;

	const text = {
		en: {
			shape: 'Shape',
			uniform: 'Uniform',
			normal: 'Normal',
			skewed: 'Right-skewed',
			bimodal: 'Two peaks',
			n: 'Number of days n',
			draw: 'Draw sample',
			variable: 'Daily visitors of a web shop',
			xAxis: 'Daily visitors',
			yAxis: 'Density (per 1,000 visitors)',
			histogram: 'sample',
			curve: 'theoretical density',
			mean: 'mean x̄',
			median: 'median',
			band: 'mean ± 1 sd',
			tableTitle: 'Summary statistics',
			colStat: 'Statistic',
			colSample: 'Sample',
			colTheory: 'Theory',
			rMean: 'Mean',
			rMedian: 'Median',
			rSd: 'Standard deviation',
			rIqr: 'IQR (q75 − q25)',
			rSkew: 'Skewness',
			rMin: 'Minimum',
			rMax: 'Maximum',
			gap: 'Mean − median',
			compareTitle: 'Same mean, same standard deviation',
			compareHint:
				'All four shapes have mean {m} and standard deviation {s}. Solid line: mean, dashed line: median. Click a shape to select it.',
			tipRange: '{a} to {b} visitors',
			tipDays: '{k} of {n} days ({p})',
			tipDensity: 'density {v}',
			chart:
				'Histogram of the simulated daily visitors with the theoretical density curve, the mean, the median and a band of one standard deviation around the mean',
			mini: 'Density of the {shape} shape with mean and median'
		},
		de: {
			shape: 'Form',
			uniform: 'Gleichverteilt',
			normal: 'Normalverteilt',
			skewed: 'Rechtsschief',
			bimodal: 'Zwei Gipfel',
			n: 'Anzahl Tage n',
			draw: 'Stichprobe ziehen',
			variable: 'Tägliche Besucher eines Onlineshops',
			xAxis: 'Tägliche Besucher',
			yAxis: 'Dichte (pro 1.000 Besucher)',
			histogram: 'Stichprobe',
			curve: 'theoretische Dichte',
			mean: 'Mittelwert x̄',
			median: 'Median',
			band: 'Mittelwert ± 1 Std.-abw.',
			tableTitle: 'Kennzahlen',
			colStat: 'Kennzahl',
			colSample: 'Stichprobe',
			colTheory: 'Theorie',
			rMean: 'Mittelwert',
			rMedian: 'Median',
			rSd: 'Standardabweichung',
			rIqr: 'IQR (q75 − q25)',
			rSkew: 'Schiefe',
			rMin: 'Minimum',
			rMax: 'Maximum',
			gap: 'Mittelwert − Median',
			compareTitle: 'Gleicher Mittelwert, gleiche Standardabweichung',
			compareHint:
				'Alle vier Formen haben den Mittelwert {m} und die Standardabweichung {s}. Durchgezogene Linie: Mittelwert, gestrichelte Linie: Median. Klicke auf eine Form, um sie auszuwählen.',
			tipRange: '{a} bis {b} Besucher',
			tipDays: '{k} von {n} Tagen ({p})',
			tipDensity: 'Dichte {v}',
			chart:
				'Histogramm der simulierten täglichen Besucher mit theoretischer Dichtekurve, Mittelwert, Median und einem Band von einer Standardabweichung um den Mittelwert',
			mini: 'Dichte der Form „{shape}“ mit Mittelwert und Median'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let shape = $state<Shape>('skewed');
	let n = $state(500);
	let seed = $state(42);
	let draw = $state(0); // "Draw sample" bumps this; each draw uses its own seed
	let hoverX = $state<number | null>(null);

	const model = $derived(models[shape]);
	const sampleSeed = $derived(seed + draw);

	const sample = $derived.by(() => {
		const rng = createRng(sampleSeed);
		return Array.from({ length: n }, () => model.draw(rng));
	});

	const stats = $derived.by(() => {
		const m = mean(sample);
		return {
			mean: m,
			median: median(sample),
			sd: sd(sample),
			iqr: quantile(sample, 0.75) - quantile(sample, 0.25),
			skew: sampleSkewness(sample, m),
			min: Math.min(...sample),
			max: Math.max(...sample)
		};
	});
	const theory = $derived({
		mean: MEAN,
		median: model.quantile(0.5),
		sd: SD,
		iqr: model.quantile(0.75) - model.quantile(0.25),
		skew: model.skew,
		min: model.min,
		max: model.max
	});

	function newRun() {
		seed = randomSeed();
		draw = 0;
	}

	const num = (v: number, d = 0) => fmt(lang, v, d);

	// Histogram: bins of fixed width, scaled to a density so the curve can be overlaid.
	const bins = $derived.by(() => {
		const edges = Array.from({ length: X_MAX / BIN_W + 1 }, (_, i) => i * BIN_W);
		return binValues(sample, edges.slice(1, -1), [0, X_MAX]).map((b) => ({
			...b,
			count: b.count / (n * (b.x1 - b.x0))
		}));
	});
	const rawBins = $derived(binValues(sample, X_MAX / BIN_W, [0, X_MAX]));
	const yMax = $derived(
		Math.max(...bins.map((b) => b.count), model.pdf(MEAN), model.pdf(MEAN + 120)) * 1.15
	);

	const hoverBin = $derived.by(() => {
		if (hoverX === null) return null;
		const i = Math.floor(hoverX / BIN_W);
		return i >= 0 && i < bins.length ? { i, bin: bins[i], raw: rawBins[i] } : null;
	});

	const shapeOptions = $derived(SHAPES.map((s) => ({ value: s, label: L[s] })));

	const rows = $derived([
		{ name: L.rMean, smp: num(stats.mean, 1), th: num(theory.mean, 1) },
		{ name: L.rMedian, smp: num(stats.median, 1), th: num(theory.median, 1) },
		{ name: L.rSd, smp: num(stats.sd, 1), th: num(theory.sd, 1) },
		{ name: L.rIqr, smp: num(stats.iqr, 1), th: num(theory.iqr, 1) },
		{ name: L.rSkew, smp: num(stats.skew, 2), th: num(theory.skew, 2) },
		{ name: L.rMin, smp: num(stats.min, 0), th: theory.min === null ? '–' : num(theory.min, 0) },
		{ name: L.rMax, smp: num(stats.max, 0), th: theory.max === null ? '–' : num(theory.max, 0) }
	]);
	const gapSample = $derived(stats.mean - stats.median);
	const gapTheory = $derived(theory.mean - theory.median);
	const signed = (v: number, d = 1) =>
		`${v < 0 ? '−' : v > 0 ? '+' : ''}${fmt(lang, Math.abs(v), d)}`;
</script>

{#snippet swatch(color: string, opacity: number)}
	<svg width="18" height="12" aria-hidden="true">
		<rect x="1" y="1" width="16" height="10" rx="2" fill={color} fill-opacity={opacity} />
	</svg>
{/snippet}

<div class="panel sim">
	<p class="scenario">{L.variable}</p>
	<div class="controls">
		<div class="seg">
			<span class="label">{L.shape}</span>
			<SegmentedControl label={L.shape} options={shapeOptions} bind:value={shape} />
		</div>
		<Slider
			label={L.n}
			bind:value={n}
			min={20}
			max={5000}
			step={10}
			format={(v) => v.toLocaleString(lang)}
		/>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={() => draw++}>{L.draw}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.curve, color: 'var(--ink-2)' },
				{ label: `${L.mean} = ${num(stats.mean, 1)}`, color: 'var(--series-2)' },
				{ label: `${L.median} = ${num(stats.median, 1)}`, color: 'var(--series-3)', dashed: true }
			]}
		/>
		<ul class="swatches">
			<li>{@render swatch('var(--series-1)', 0.7)}<span>{L.histogram}</span></li>
			<li>{@render swatch('var(--series-2)', 0.15)}<span>{L.band}</span></li>
		</ul>
	</div>

	<Chart label={L.chart} height={320}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, X_MAX]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v * 1000, 1)} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => String(v)} />
			<rect
				x={x(stats.mean - stats.sd)}
				width={Math.max(0, x(stats.mean + stats.sd) - x(stats.mean - stats.sd))}
				y={0}
				height={innerHeight}
				fill="var(--series-2)"
				fill-opacity={0.15}
			/>
			<Histogram
				{bins}
				xScale={x}
				yScale={y}
				color="var(--series-1)"
				highlight={(b) => hoverBin?.bin.x0 === b.x0}
				highlightColor="var(--series-1)"
			/>
			<DensityCurve fn={(v) => model.pdf(v)} xScale={x} yScale={y} color="var(--ink-2)" />
			<RuleX value={stats.mean} xScale={x} {innerHeight} dashed={false} color="var(--series-2)" />
			<RuleX value={stats.median} xScale={x} {innerHeight} color="var(--series-3)" />
			{#if hoverBin}
				{@const hx = x((hoverBin.bin.x0 + hoverBin.bin.x1) / 2)}
				<Tooltip
					x={hx}
					y={y(Math.max(hoverBin.bin.count, model.pdf(hoverX ?? 0))) - 4}
					{innerWidth}
					lines={[
						fill(L.tipRange, { a: num(hoverBin.bin.x0), b: num(hoverBin.bin.x1) }),
						fill(L.tipDays, {
							k: hoverBin.raw.count.toLocaleString(lang),
							n: n.toLocaleString(lang),
							p: `${fmt(lang, (hoverBin.raw.count / n) * 100, 1)} %`
						}),
						fill(L.tipDensity, { v: fmt(lang, model.pdf(hoverX ?? 0) * 1000, 2) })
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>

	<section>
		<h3>{L.tableTitle}</h3>
		<div class="table-wrap">
			<table class="tabular">
				<thead>
					<tr><th>{L.colStat}</th><th>{L.colSample}</th><th>{L.colTheory}</th></tr>
				</thead>
				<tbody>
					{#each rows as r (r.name)}
						<tr><th scope="row">{r.name}</th><td>{r.smp}</td><td>{r.th}</td></tr>
					{/each}
					<tr class="gap">
						<th scope="row">{L.gap}</th>
						<td>{signed(gapSample)}</td>
						<td>{signed(gapTheory)}</td>
					</tr>
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<h3>{L.compareTitle}</h3>
		<div class="minis">
			{#each SHAPES as s (s)}
				{@const m = models[s]}
				<button
					type="button"
					class="mini"
					class:active={s === shape}
					aria-pressed={s === shape}
					onclick={() => (shape = s)}
				>
					<span class="mini-name">{L[s]}</span>
					<Chart
						label={fill(L.mini, { shape: L[s] })}
						height={70}
						margin={{ top: 4, right: 4, bottom: 4, left: 4 }}
					>
						{#snippet children({ innerWidth, innerHeight })}
							{@const x = scaleLinear().domain([0, MINI_MAX]).range([0, innerWidth])}
							{@const y = scaleLinear().domain([0, 0.007]).range([innerHeight, 0])}
							<DensityCurve
								fn={(v) => m.pdf(v)}
								xScale={x}
								yScale={y}
								color={s === shape ? 'var(--series-1)' : 'var(--ink-2)'}
								fill
								fillOpacity={0.15}
							/>
							<RuleX value={MEAN} xScale={x} {innerHeight} dashed={false} color="var(--series-2)" />
							<RuleX value={m.quantile(0.5)} xScale={x} {innerHeight} color="var(--series-3)" />
						{/snippet}
					</Chart>
					<span class="mini-sub tabular">
						{L.median}
						{num(m.quantile(0.5))} · {L.rSkew}
						{num(m.skew, 1)}
					</span>
				</button>
			{/each}
		</div>
		<p class="hint">{fill(L.compareHint, { m: num(MEAN), s: num(SD) })}</p>
	</section>
</div>

<PythonPanel code={python({ shape, n, seed: sampleSeed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.scenario {
		margin: 0;
		font-weight: 600;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.seg {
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
	.legend,
	.swatches {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
	}
	.swatches {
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
	h3 {
		font-size: 0.95rem;
		margin: 0 0 0.4rem;
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		text-align: left;
		padding: 0.35rem 0.6rem;
		border-bottom: 1px solid var(--border);
		white-space: nowrap;
	}
	thead th {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	tbody th {
		font-weight: 600;
	}
	.gap td,
	.gap th {
		color: var(--ink-2);
	}
	.minis {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.5rem;
	}
	.mini {
		display: grid;
		gap: 0.2rem;
		text-align: left;
		font: inherit;
		color: inherit;
		background: var(--surface-2);
		border: 2px solid transparent;
		border-radius: 8px;
		padding: 0.4rem 0.5rem;
		cursor: pointer;
	}
	.mini.active {
		border-color: var(--series-1);
	}
	.mini-name {
		font-size: 0.85rem;
		font-weight: 600;
	}
	.mini-sub {
		font-size: 0.75rem;
		color: var(--ink-2);
	}
	.hint {
		margin: 0.5rem 0 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	@media (max-width: 640px) {
		.minis {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
