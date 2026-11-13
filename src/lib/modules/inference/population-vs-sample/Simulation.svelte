<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { mean, median, sd } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { makePopulation, MAX_MIN, POP_SIZE } from './population.ts';
	import { python } from './python';

	const BIN_W = 5; // minutes, population / sample histogram
	const MEAN_BIN_W = 0.5; // minutes, histogram of collected means
	const DOT_R = 3.5;
	const MAX_MEANS = 5000;

	const text = {
		en: {
			n: 'Sample size n',
			draw: 'Draw a sample',
			draw100: 'Draw 100 samples',
			population: 'population ({N} commuters)',
			sample: 'current sample (n = {n})',
			muLegend: 'population mean μ',
			xbarLegend: 'sample mean x̄',
			xAxis: 'One-way commute time (minutes)',
			yShare: 'Share of group',
			noSample: 'Press “Draw a sample” to pick {n} commuters at random.',
			tableTitle: 'Parameter vs. statistic',
			rowMean: 'Mean',
			rowSd: 'Standard deviation',
			rowMedian: 'Median',
			colPop: 'Population (parameter)',
			colSample: 'Sample (statistic)',
			colDiff: 'Difference',
			min: 'min',
			collected: 'Collected sample means',
			collectedNote: 'Changing n clears them: all collected means belong to one sample size.',
			count: 'Samples drawn',
			meanOfMeans: 'Mean of the sample means',
			sdMeans: 'Standard deviation of the sample means',
			se: 'Standard error σ / √n',
			band: 'μ ± σ / √n',
			means: 'sample mean',
			meansNone: 'No sample means yet.',
			xAxisMeans: 'Sample mean (minutes)',
			tipBin: '{a}–{b} min',
			tipPop: 'population: {v} %',
			tipSample: 'sample: {v} %',
			tipMeans: '{k} sample means',
			chart1:
				'Histogram of commute times in the population with the population mean, overlaid with the histogram of the current sample and its mean',
			chart2:
				'Dot plot of all collected sample means on the same scale as the population, with the population mean and the expected spread'
		},
		de: {
			n: 'Stichprobengröße n',
			draw: 'Stichprobe ziehen',
			draw100: '100 Stichproben ziehen',
			population: 'Grundgesamtheit ({N} Pendler)',
			sample: 'aktuelle Stichprobe (n = {n})',
			muLegend: 'Mittelwert der Grundgesamtheit μ',
			xbarLegend: 'Stichprobenmittelwert x̄',
			xAxis: 'Pendelzeit pro Fahrt (Minuten)',
			yShare: 'Anteil der Gruppe',
			noSample: 'Drücke „Stichprobe ziehen“, um zufällig {n} Pendler auszuwählen.',
			tableTitle: 'Parameter vs. Statistik',
			rowMean: 'Mittelwert',
			rowSd: 'Standardabweichung',
			rowMedian: 'Median',
			colPop: 'Grundgesamtheit (Parameter)',
			colSample: 'Stichprobe (Statistik)',
			colDiff: 'Differenz',
			min: 'Min.',
			collected: 'Gesammelte Stichprobenmittelwerte',
			collectedNote:
				'Wenn du n änderst, werden sie gelöscht: Alle gesammelten Mittelwerte gehören zu einer Stichprobengröße.',
			count: 'Gezogene Stichproben',
			meanOfMeans: 'Mittelwert der Stichprobenmittelwerte',
			sdMeans: 'Standardabweichung der Stichprobenmittelwerte',
			se: 'Standardfehler σ / √n',
			band: 'μ ± σ / √n',
			means: 'Stichprobenmittelwert',
			meansNone: 'Noch keine Stichprobenmittelwerte.',
			xAxisMeans: 'Stichprobenmittelwert (Minuten)',
			tipBin: '{a}–{b} Min.',
			tipPop: 'Grundgesamtheit: {v} %',
			tipSample: 'Stichprobe: {v} %',
			tipMeans: '{k} Stichprobenmittelwerte',
			chart1:
				'Histogramm der Pendelzeiten in der Grundgesamtheit mit deren Mittelwert, darüber das Histogramm der aktuellen Stichprobe mit ihrem Mittelwert',
			chart2:
				'Punktdiagramm aller gesammelten Stichprobenmittelwerte auf derselben Skala wie die Grundgesamtheit, mit Mittelwert der Grundgesamtheit und erwarteter Streuung'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	// The population is generated once from a fixed seed, so μ and σ never change.
	const population = makePopulation();
	const mu = mean(population);
	const sigma = sd(population, 0);
	const popMedian = median(population);
	const popBins = binValues(
		population,
		Array.from({ length: MAX_MIN / BIN_W - 1 }, (_, i) => (i + 1) * BIN_W),
		[0, MAX_MIN]
	).map((b) => ({ ...b, count: b.count / POP_SIZE }));

	let n = $state(30);
	let seed = $state(42);
	let sample = $state.raw<number[]>([]);
	let means = $state.raw<number[]>([]);
	let rng: Rng | undefined;
	let hover1 = $state<number | null>(null);
	let hover2 = $state<number | null>(null);

	function clearAll() {
		sample = [];
		means = [];
		rng = undefined;
	}
	// Collected means belong to one n, so a new n starts over.
	$effect(() => {
		void n;
		clearAll();
	});
	function oneSample(r: Rng): number[] {
		return Array.from({ length: n }, () => population[Math.floor(r.next() * POP_SIZE)]);
	}
	function draw(k: number) {
		rng ??= createRng(seed);
		const next = means.slice();
		let last: number[] = [];
		const room = Math.min(k, MAX_MEANS - next.length);
		for (let i = 0; i < room; i++) {
			last = oneSample(rng);
			next.push(mean(last));
		}
		if (room > 0) sample = last;
		means = next;
	}
	function newRun() {
		seed = randomSeed();
		clearAll();
	}

	const xbar = $derived(sample.length ? mean(sample) : NaN);
	const s = $derived(sample.length ? sd(sample, 1) : NaN);
	const sampMedian = $derived(sample.length ? median(sample) : NaN);
	const sampBins = $derived(
		binValues(
			sample,
			Array.from({ length: MAX_MIN / BIN_W - 1 }, (_, i) => (i + 1) * BIN_W),
			[0, MAX_MIN]
		).map((b) => ({ ...b, count: sample.length ? b.count / sample.length : 0 }))
	);
	const se = $derived(sigma / Math.sqrt(n));
	const sdMeans = $derived(means.length > 1 ? sd(means, 1) : NaN);

	const meanBins = $derived(
		binValues(
			means,
			Array.from({ length: MAX_MIN / MEAN_BIN_W - 1 }, (_, i) => (i + 1) * MEAN_BIN_W),
			[0, MAX_MIN]
		).map((b) => ({ ...b, count: b.count / Math.max(1, means.length) }))
	);

	const min = (v: number, d = 1) => `${fmt(lang, v, d)} ${L.min}`;
	const signed = (v: number) => `${v < 0 ? '−' : '+'}${fmt(lang, Math.abs(v), 1)} ${L.min}`;
	const pctOf = (v: number) => fmt(lang, v * 100, 1);

	const rows = $derived([
		{ name: L.rowMean, sym: 'μ', stat: 'x̄', pop: mu, smp: xbar },
		{ name: L.rowSd, sym: 'σ', stat: 's', pop: sigma, smp: s },
		{ name: L.rowMedian, sym: '', stat: '', pop: popMedian, smp: sampMedian }
	]);

	const hasSample = $derived(sample.length > 0);
	const xDomain: [number, number] = [0, MAX_MIN];
</script>

<div class="panel sim">
	<div class="controls">
		<Slider label={L.n} bind:value={n} min={5} max={500} step={5} format={(v) => String(v)} />
		<div class="buttons">
			<Button variant="primary" onclick={() => draw(1)} disabled={means.length >= MAX_MEANS}
				>{L.draw}</Button
			>
			<Button onclick={() => draw(100)} disabled={means.length >= MAX_MEANS}>{L.draw100}</Button>
			<Button onclick={clearAll} disabled={!means.length}>{t(lang, 'controls.reset')}</Button>
			<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		</div>
	</div>

	<Legend
		items={[
			{ label: fill(L.population, { N: POP_SIZE.toLocaleString(lang) }), color: 'var(--ink-2)' },
			{ label: fill(L.sample, { n }), color: 'var(--series-1)' },
			{ label: L.muLegend, color: 'var(--ink-2)', dashed: true },
			{ label: L.xbarLegend, color: 'var(--series-1)' }
		]}
	/>

	<Chart label={L.chart1} height={300}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain(xDomain).range([0, innerWidth])}
			{@const peak = Math.max(...popBins.map((b) => b.count), ...sampBins.map((b) => b.count))}
			{@const y = scaleLinear()
				.domain([0, peak * 1.2])
				.range([innerHeight, 0])}
			{@const muRight = hasSample && xbar >= mu}
			{@const bi =
				hover1 === null
					? -1
					: Math.min(popBins.length - 1, Math.max(0, Math.floor(hover1 / BIN_W)))}

			<AxisY scale={y} {innerWidth} label={L.yShare} format={(v) => `${fmt(lang, v * 100, 0)} %`} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => String(v)} />
			<g opacity={0.35}>
				<Histogram bins={popBins} xScale={x} yScale={y} color="var(--ink-2)" />
			</g>
			{#if hasSample}
				<g opacity={0.6}>
					<Histogram bins={sampBins} xScale={x} yScale={y} color="var(--series-1)" />
				</g>
			{/if}
			<RuleX value={mu} xScale={x} {innerHeight} color="var(--ink-2)" />
			<text
				class="rule-label"
				x={x(mu) + (muRight ? -6 : 6)}
				y={12}
				text-anchor={muRight ? 'end' : 'start'}>μ = {fmt(lang, mu, 1)}</text
			>
			{#if hasSample}
				<RuleX value={xbar} xScale={x} {innerHeight} dashed={false} color="var(--series-1)" />
				<text
					class="rule-label strong"
					x={x(xbar) + (muRight ? 6 : -6)}
					y={12}
					text-anchor={muRight ? 'start' : 'end'}>x̄ = {fmt(lang, xbar, 1)}</text
				>
			{/if}
			{#if bi >= 0}
				{@const b = popBins[bi]}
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
					y={y(Math.max(b.count, sampBins[bi].count)) + 40}
					{innerWidth}
					lines={[
						fill(L.tipBin, { a: b.x0, b: b.x1 }),
						fill(L.tipPop, { v: pctOf(b.count) }),
						...(hasSample ? [fill(L.tipSample, { v: pctOf(sampBins[bi].count) })] : [])
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hover1} />
		{/snippet}
	</Chart>
	{#if !hasSample}
		<p class="hint">{fill(L.noSample, { n })}</p>
	{/if}

	<section>
		<h3>{L.tableTitle}</h3>
		<div class="table-wrap">
			<table class="tabular">
				<thead>
					<tr>
						<th></th>
						<th>{L.colPop}</th>
						<th>{L.colSample}</th>
						<th>{L.colDiff}</th>
					</tr>
				</thead>
				<tbody>
					{#each rows as r (r.name)}
						<tr>
							<th scope="row">{r.name}</th>
							<td>{r.sym ? `${r.sym} = ` : ''}{min(r.pop)}</td>
							<td>{hasSample ? `${r.stat ? `${r.stat} = ` : ''}${min(r.smp)}` : '–'}</td>
							<td>{hasSample ? signed(r.smp - r.pop) : '–'}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section class="collected">
		<h3>{L.collected}</h3>
		<dl class="stats tabular">
			<div>
				<dt>{L.count}</dt>
				<dd>{means.length.toLocaleString(lang)}</dd>
			</div>
			<div>
				<dt>{L.meanOfMeans}</dt>
				<dd>{means.length ? min(mean(means)) : '–'}</dd>
			</div>
			<div>
				<dt>{L.sdMeans}</dt>
				<dd>{means.length > 1 ? min(sdMeans, 2) : '–'}</dd>
			</div>
			<div>
				<dt>{L.se}</dt>
				<dd>{min(se, 2)}</dd>
			</div>
		</dl>
		<Legend
			items={[
				{ label: L.means, color: 'var(--series-1)' },
				{ label: L.muLegend, color: 'var(--ink-2)', dashed: true }
			]}
		/>
		<Chart label={L.chart2} height={220}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain(xDomain).range([0, innerWidth])}
				{@const pxPerMin = innerWidth / MAX_MIN}
				{@const slot = Math.max(1, Math.round((DOT_R * 2 + 1) / pxPerMin))}
				{@const stacks = (() => {
					const m: Record<number, number> = {};
					const dots = means.map((v) => {
						const key = Math.round(v / (slot * 1));
						const k = m[key] ?? 0;
						m[key] = k + 1;
						return { v, key, k };
					});
					return { dots, tallest: Math.max(0, ...Object.values(m)) };
				})()}
				{@const capacity = Math.floor((innerHeight - 32) / (DOT_R * 2 + 1))}
				{@const asDots = stacks.tallest <= capacity}
				{@const peak = Math.max(0.05, ...meanBins.map((b) => b.count))}
				{@const y = scaleLinear()
					.domain([0, peak * 1.15])
					.range([innerHeight, 0])}
				{@const lo = Math.max(0, mu - se)}
				{@const hi = mu + se}
				{@const hv = hover2 === null ? null : Math.floor(hover2 / 1)}

				{#if !asDots}
					<AxisY
						scale={y}
						{innerWidth}
						label={L.yShare}
						format={(v) => `${fmt(lang, v * 100, 0)} %`}
					/>
				{/if}
				<AxisX scale={x} {innerHeight} label={L.xAxisMeans} format={(v) => String(v)} />
				<rect
					x={x(lo)}
					y={0}
					width={Math.max(1, x(hi) - x(lo))}
					height={innerHeight}
					fill="var(--series-2)"
					opacity={0.18}
				/>
				<text class="rule-label" x={Math.min(innerWidth, x(hi) + 6)} y={26}>{L.band}</text>
				{#if asDots}
					{#each stacks.dots as d, i (i)}
						<circle
							cx={x(d.key * slot)}
							cy={innerHeight - DOT_R - d.k * (DOT_R * 2 + 1) - 1}
							r={DOT_R}
							fill="var(--series-1)"
							fill-opacity={0.75}
						/>
					{/each}
				{:else}
					<Histogram bins={meanBins} xScale={x} yScale={y} color="var(--series-1)" />
				{/if}
				<RuleX value={mu} xScale={x} {innerHeight} color="var(--ink-2)" label="μ" />
				{#if hv !== null && means.length}
					{@const k = means.filter((v) => v >= hv && v < hv + 1).length}
					<rect
						x={x(hv)}
						y={0}
						width={x(hv + 1) - x(hv)}
						height={innerHeight}
						class="hl"
						pointer-events="none"
					/>
					<Tooltip
						x={x(hv + 1)}
						y={innerHeight * 0.55}
						{innerWidth}
						lines={[fill(L.tipBin, { a: hv, b: hv + 1 }), fill(L.tipMeans, { k })]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hover2} />
			{/snippet}
		</Chart>
		{#if !means.length}
			<p class="hint">{L.meansNone}</p>
		{/if}
		<p class="hint">{L.collectedNote}</p>
	</section>
</div>

<PythonPanel code={python({ n, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: minmax(200px, 1fr) auto;
		gap: 1rem 1.5rem;
		align-items: end;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0 0 0.5rem;
	}
	.collected {
		display: grid;
		gap: 0.75rem;
	}
	.collected h3 {
		margin: 0;
	}
	.rule-label {
		font-size: 12px;
		fill: var(--ink-2);
	}
	.rule-label.strong {
		fill: var(--series-1);
		font-weight: 600;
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
		padding: 0.4rem 0.6rem;
		border-bottom: 1px solid var(--border);
		white-space: nowrap;
	}
	thead th {
		font-size: 0.8rem;
		color: var(--ink-2);
		font-weight: 600;
	}
	tbody th {
		font-weight: 600;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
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
	@media (max-width: 640px) {
		.controls {
			grid-template-columns: 1fr;
		}
		.stats {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
