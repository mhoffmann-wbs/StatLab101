<script lang="ts">
	import { scaleLinear, scaleLog } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { mean, sd } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import Line from '#lib/viz/Line.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { makePopulation, POP_SIZE, SAMPLE_SIZES } from './population.ts';
	import { python } from './python';

	const MAX_MEANS = 5000;
	const MAX_DOTS = 300;
	const MEAN_BINS = 28;

	const text = {
		en: {
			n: 'Sample size n',
			draw: 'Draw 1 sample',
			draw500: 'Draw 500 samples',
			sampleTitle: 'The current sample',
			sd: '± 1 SD (s)',
			se: '± 1 SE (s / √n)',
			sdBar: 'mean ± 1 SD = {a} to {b} min',
			seBar: 'mean ± 1 SE = {a} to {b} min',
			deliveries: 'single deliveries',
			muLegend: 'population mean μ',
			xAxis: 'Delivery time (minutes)',
			noSample: 'Press “Draw 1 sample” to take {n} orders at random.',
			shown: 'Only the first {k} of {n} values are drawn as dots; the bars use all of them.',
			collected: 'Sample means of all samples so far',
			collectedNote:
				'The horizontal axis zooms with n, so the shape stays visible. Changing n clears the collection.',
			count: 'Samples drawn',
			sdMeans: 'SD of the sample means',
			seTheory: 'Standard error σ / √n',
			avgS: 'Average s of the samples',
			sigma: 'Population SD σ',
			band: 'μ ± σ / √n',
			means: 'sample mean',
			meansNone: 'No samples yet.',
			xAxisMeans: 'Sample mean (minutes)',
			yShare: 'Share of samples',
			vsN: 'SD and SE as the sample size grows',
			sdLine: 'standard deviation σ (stays)',
			seLine: 'standard error σ / √n (shrinks)',
			curN: 'current n',
			xAxisN: 'Sample size n (log scale)',
			yAxisMin: 'Minutes',
			min: 'min',
			chart1:
				'Dot plot of the current sample of delivery times with two error bars around the sample mean: a wide one for plus and minus one standard deviation and a narrow one for plus and minus one standard error',
			chart2:
				'Histogram of the sample means of all samples drawn so far, with the population mean and the band of one standard error around it',
			chart3:
				'Line chart on a logarithmic sample-size axis: the population standard deviation is a flat line, the standard error falls with the square root of n; the current n is marked'
		},
		de: {
			n: 'Stichprobengröße n',
			draw: '1 Stichprobe ziehen',
			draw500: '500 Stichproben ziehen',
			sampleTitle: 'Die aktuelle Stichprobe',
			sd: '± 1 SD (s)',
			se: '± 1 SE (s / √n)',
			sdBar: 'Mittelwert ± 1 SD = {a} bis {b} Min.',
			seBar: 'Mittelwert ± 1 SE = {a} bis {b} Min.',
			deliveries: 'einzelne Lieferungen',
			muLegend: 'Mittelwert der Grundgesamtheit μ',
			xAxis: 'Lieferzeit (Minuten)',
			noSample: 'Drücke „1 Stichprobe ziehen“, um zufällig {n} Bestellungen auszuwählen.',
			shown:
				'Nur die ersten {k} von {n} Werten sind als Punkte gezeichnet; die Balken nutzen alle.',
			collected: 'Stichprobenmittelwerte aller bisherigen Stichproben',
			collectedNote:
				'Die waagerechte Achse zoomt mit n mit, damit die Form sichtbar bleibt. Wenn du n änderst, wird die Sammlung gelöscht.',
			count: 'Gezogene Stichproben',
			sdMeans: 'SD der Stichprobenmittelwerte',
			seTheory: 'Standardfehler σ / √n',
			avgS: 'Mittleres s der Stichproben',
			sigma: 'SD der Grundgesamtheit σ',
			band: 'μ ± σ / √n',
			means: 'Stichprobenmittelwert',
			meansNone: 'Noch keine Stichproben.',
			xAxisMeans: 'Stichprobenmittelwert (Minuten)',
			yShare: 'Anteil der Stichproben',
			vsN: 'SD und SE bei wachsender Stichprobengröße',
			sdLine: 'Standardabweichung σ (bleibt)',
			seLine: 'Standardfehler σ / √n (schrumpft)',
			curN: 'aktuelles n',
			xAxisN: 'Stichprobengröße n (logarithmische Skala)',
			yAxisMin: 'Minuten',
			min: 'Min.',
			chart1:
				'Punktdiagramm der aktuellen Stichprobe von Lieferzeiten mit zwei Fehlerbalken um den Stichprobenmittelwert: ein breiter für plus/minus eine Standardabweichung und ein schmaler für plus/minus einen Standardfehler',
			chart2:
				'Histogramm der Stichprobenmittelwerte aller bisher gezogenen Stichproben, mit dem Mittelwert der Grundgesamtheit und dem Band von einem Standardfehler darum',
			chart3:
				'Liniendiagramm mit logarithmischer Achse für die Stichprobengröße: Die Standardabweichung der Grundgesamtheit ist eine waagerechte Linie, der Standardfehler fällt mit der Wurzel aus n; das aktuelle n ist markiert'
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
	const xDomain: [number, number] = [
		Math.floor(Math.min(...population) / 10) * 10,
		Math.ceil(Math.max(...population) / 10) * 10
	];

	let sizeIdx = $state(4); // SAMPLE_SIZES[4] = 10
	let seed = $state(42);
	let sample = $state.raw<number[]>([]);
	let means = $state.raw<number[]>([]);
	let sSum = $state(0);
	let rng: Rng | undefined;

	const n = $derived(SAMPLE_SIZES[sizeIdx]);

	function clearAll() {
		sample = [];
		means = [];
		sSum = 0;
		rng = undefined;
	}
	// Collected means belong to one n, so a new n starts over.
	$effect(() => {
		void n;
		clearAll();
	});
	function draw(k: number) {
		rng ??= createRng(seed);
		const next = means.slice();
		let last: number[] = [];
		let add = 0;
		const room = Math.min(k, MAX_MEANS - next.length);
		for (let i = 0; i < room; i++) {
			last = Array.from({ length: n }, () => population[Math.floor(rng!.next() * POP_SIZE)]);
			next.push(mean(last));
			add += sd(last, 1);
		}
		if (room > 0) sample = last;
		means = next;
		sSum += add;
	}
	function newRun() {
		seed = randomSeed();
		clearAll();
	}

	const xbar = $derived(sample.length ? mean(sample) : NaN);
	const s = $derived(sample.length ? sd(sample, 1) : NaN);
	const seSample = $derived(s / Math.sqrt(n));
	const se = $derived(sigma / Math.sqrt(n));
	const sdMeans = $derived(means.length > 1 ? sd(means, 1) : NaN);
	const avgS = $derived(means.length ? sSum / means.length : NaN);

	const hasSample = $derived(sample.length > 0);
	const shownDots = $derived(sample.slice(0, MAX_DOTS));

	const min = (v: number, d = 1) => `${fmt(lang, v, d)} ${L.min}`;
	const num = (v: number) => fmt(lang, v, 1);

	// The histogram of means zooms with the standard error.
	const meanDomain = $derived<[number, number]>([mu - 4 * se, mu + 5 * se]);
	const meanBins = $derived.by(() => {
		const [a, b] = meanDomain;
		const w = (b - a) / MEAN_BINS;
		return binValues(
			means,
			Array.from({ length: MEAN_BINS - 1 }, (_, i) => a + (i + 1) * w),
			[a, b]
		).map((bin) => ({ ...bin, count: bin.count / Math.max(1, means.length) }));
	});

	const curve = Array.from({ length: 80 }, (_, i) => 2 * (1000 / 2) ** (i / 79)).map((v) => ({
		x: v,
		sd: sigma,
		se: sigma / Math.sqrt(v)
	}));
	const nTicks = [2, 5, 10, 20, 50, 100, 200, 500, 1000];
</script>

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.n}
			bind:value={sizeIdx}
			min={0}
			max={SAMPLE_SIZES.length - 1}
			step={1}
			format={(i) => String(SAMPLE_SIZES[i])}
		/>
		<div class="buttons">
			<Button variant="primary" onclick={() => draw(1)} disabled={means.length >= MAX_MEANS}
				>{L.draw}</Button
			>
			<Button onclick={() => draw(500)} disabled={means.length >= MAX_MEANS}>{L.draw500}</Button>
			<Button onclick={clearAll} disabled={!means.length}>{t(lang, 'controls.reset')}</Button>
			<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		</div>
	</div>

	<section class="block">
		<h3>{L.sampleTitle}</h3>
		<Legend
			items={[
				{ label: L.deliveries, color: 'var(--series-1)', kind: 'dot' },
				{ label: L.sd, color: 'var(--series-2)' },
				{ label: L.se, color: 'var(--series-1)' },
				{ label: L.muLegend, color: 'var(--ink-2)', dashed: true }
			]}
		/>
		<Chart label={L.chart1} height={250}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain(xDomain).range([0, innerWidth])}
				{@const sdRow = innerHeight * 0.66}
				{@const seRow = innerHeight * 0.9}
				{@const labelX = (c: number) => Math.min(innerWidth - 120, Math.max(120, c))}
				<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => String(v)} />
				<RuleX value={mu} xScale={x} {innerHeight} color="var(--ink-2)" label="μ" />
				{#if hasSample}
					{#each shownDots as v, i (i)}
						<circle
							cx={x(v)}
							cy={8 + (((i * 37) % 100) / 100) * (innerHeight * 0.42)}
							r={shownDots.length > 100 ? 2.5 : 3.5}
							fill="var(--series-1)"
							fill-opacity={0.6}
						/>
					{/each}
					<!-- wide bar: ± 1 SD -->
					<g stroke="var(--series-2)" stroke-width={3} stroke-linecap="round">
						<line x1={x(xbar - s)} x2={x(xbar + s)} y1={sdRow} y2={sdRow} />
						<line x1={x(xbar - s)} x2={x(xbar - s)} y1={sdRow - 7} y2={sdRow + 7} />
						<line x1={x(xbar + s)} x2={x(xbar + s)} y1={sdRow - 7} y2={sdRow + 7} />
					</g>
					<circle cx={x(xbar)} cy={sdRow} r={5} fill="var(--series-2)" stroke="var(--surface)" />
					<text class="bar-label sd" x={labelX(x(xbar))} y={sdRow - 12} text-anchor="middle"
						>{fill(L.sdBar, { a: num(xbar - s), b: num(xbar + s) })}</text
					>
					<!-- narrow bar: ± 1 SE -->
					<g stroke="var(--series-1)" stroke-width={3} stroke-linecap="round">
						<line
							x1={x(xbar - seSample)}
							x2={x(xbar + seSample)}
							y1={seRow}
							y2={seRow}
							stroke-width={8}
						/>
					</g>
					<circle cx={x(xbar)} cy={seRow} r={5} fill="var(--series-1)" stroke="var(--surface)" />
					<text class="bar-label se" x={labelX(x(xbar))} y={seRow - 14} text-anchor="middle"
						>{fill(L.seBar, { a: num(xbar - seSample), b: num(xbar + seSample) })}</text
					>
				{/if}
			{/snippet}
		</Chart>
		{#if !hasSample}
			<p class="hint">{fill(L.noSample, { n })}</p>
		{:else if sample.length > MAX_DOTS}
			<p class="hint">{fill(L.shown, { k: MAX_DOTS, n })}</p>
		{/if}
	</section>

	<section class="block">
		<h3>{L.collected}</h3>
		<dl class="stats tabular">
			<div>
				<dt>{L.count}</dt>
				<dd>{means.length.toLocaleString(lang)}</dd>
			</div>
			<div class="se">
				<dt>{L.sdMeans}</dt>
				<dd>{means.length > 1 ? min(sdMeans, 2) : '–'}</dd>
			</div>
			<div class="se">
				<dt>{L.seTheory}</dt>
				<dd>{min(se, 2)}</dd>
			</div>
			<div class="sd">
				<dt>{L.avgS}</dt>
				<dd>{means.length ? min(avgS, 2) : '–'}</dd>
			</div>
			<div class="sd">
				<dt>{L.sigma}</dt>
				<dd>{min(sigma, 2)}</dd>
			</div>
		</dl>
		<Legend
			items={[
				{ label: L.means, color: 'var(--series-1)' },
				{ label: L.band, color: 'var(--series-2)' },
				{ label: L.muLegend, color: 'var(--ink-2)', dashed: true }
			]}
		/>
		<Chart label={L.chart2} height={240}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain(meanDomain).range([0, innerWidth])}
				{@const peak = Math.max(0.05, ...meanBins.map((b) => b.count))}
				{@const y = scaleLinear()
					.domain([0, peak * 1.15])
					.range([innerHeight, 0])}
				<AxisY
					scale={y}
					{innerWidth}
					label={L.yShare}
					format={(v) => `${fmt(lang, v * 100, 0)} %`}
				/>
				<AxisX
					scale={x}
					{innerHeight}
					ticks={7}
					label={L.xAxisMeans}
					format={(v) => fmt(lang, v, se < 0.5 ? 1 : se < 2 ? 1 : 0)}
				/>
				<rect
					x={x(mu - se)}
					y={0}
					width={Math.max(1, x(mu + se) - x(mu - se))}
					height={innerHeight}
					fill="var(--series-2)"
					opacity={0.18}
				/>
				<Histogram bins={meanBins} xScale={x} yScale={y} color="var(--series-1)" />
				<RuleX value={mu} xScale={x} {innerHeight} color="var(--ink-2)" label="μ" />
			{/snippet}
		</Chart>
		{#if !means.length}
			<p class="hint">{L.meansNone}</p>
		{/if}
		<p class="hint">{L.collectedNote}</p>
	</section>

	<section class="block">
		<h3>{L.vsN}</h3>
		<Legend
			items={[
				{ label: L.sdLine, color: 'var(--series-2)' },
				{ label: L.seLine, color: 'var(--series-1)' },
				{ label: L.curN, color: 'var(--ink-2)', dashed: true }
			]}
		/>
		<Chart label={L.chart3} height={240}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLog().domain([2, 1000]).range([0, innerWidth])}
				{@const y = scaleLinear()
					.domain([0, sigma * 1.1])
					.range([innerHeight, 0])}
				<AxisY scale={y} {innerWidth} label={L.yAxisMin} format={(v) => String(Math.round(v))} />
				<AxisX
					scale={x}
					{innerHeight}
					tickValues={nTicks}
					label={L.xAxisN}
					format={(v) => String(v)}
				/>
				<Line
					points={curve.map((c) => ({ x: c.x, y: c.sd }))}
					xScale={x}
					yScale={y}
					color="var(--series-2)"
				/>
				<Line
					points={curve.map((c) => ({ x: c.x, y: c.se }))}
					xScale={x}
					yScale={y}
					color="var(--series-1)"
				/>
				<RuleX value={n} xScale={x} {innerHeight} color="var(--ink-2)" label="n = {n}" />
				<circle cx={x(n)} cy={y(sigma)} r={5} fill="var(--series-2)" stroke="var(--surface)" />
				<circle cx={x(n)} cy={y(se)} r={5} fill="var(--series-1)" stroke="var(--surface)" />
			{/snippet}
		</Chart>
	</section>
</div>

<PythonPanel code={python({ n, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1.25rem;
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
	.block {
		display: grid;
		gap: 0.75rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0;
	}
	.bar-label {
		font-size: 12px;
		font-weight: 600;
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 4px;
	}
	.bar-label.sd {
		fill: var(--series-2-ink);
	}
	.bar-label.se {
		fill: var(--series-1-ink);
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 0.5rem;
		margin: 0;
	}
	.stats div {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.4rem 0.75rem;
		border-left: 4px solid transparent;
	}
	.stats div.se {
		border-left-color: var(--series-1);
	}
	.stats div.sd {
		border-left-color: var(--series-2);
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
	}
</style>
