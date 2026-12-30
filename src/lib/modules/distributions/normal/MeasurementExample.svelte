<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { normal } from '#lib/stats/distributions.ts';
	import { mean, sd } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { pythonMeasurement } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'height' | 'scores' | 'measurement' } = $props();

	const TRUE = 500;
	const TOL = 5;
	const X_MIN = 470;
	const X_MAX = 530;
	const MAX_READINGS = 5000;

	const text = {
		en: {
			intro:
				'You weigh a 500 g reference weight again and again on a kitchen scale. Each reading is the true value plus a bias (a systematic error of the scale) plus a random error. The random error is the sum of many small disturbances such as vibration, temperature and the rounding of the sensor, which is why it is roughly normal.',
			bias: 'Bias (systematic error)',
			sigma: 'Precision σ (random error)',
			n: 'Readings per batch n',
			band: 'Show ±2σ around the centre',
			off: 'off',
			on: 'on',
			one: 'Take 1 reading',
			hundred: 'Take 100 readings',
			reset: 'Reset',
			density: 'Density',
			xAxis: 'Reading (g)',
			xAxisAvg: 'Average of a batch (g)',
			curve: 'Normal curve N(500 + bias, σ)',
			curveAvg: 'Normal curve N(500 + bias, σ/√n)',
			trueValue: 'true value 500 g',
			meanLine: 'mean of the readings',
			tolZone: 'within ±5 g of 500 g',
			readings: 'readings',
			batches: 'batch averages',
			band2: '±2σ',
			avgTitle: 'Averages of n readings',
			avgNote:
				'Each batch of {n} readings gives one average. The averages are narrower, but still centred on 500 g + bias: averaging never fixes a miscalibrated scale.',
			noData: 'Take some readings to compare.',
			meanCard: 'Mean of the readings',
			meanSub: 'true value {t} g, expected {e} g',
			biasCard: 'Estimated bias',
			biasSub: 'mean − 500 g; true bias {b} g',
			sdCard: 'SD of the readings',
			sdSub: 'σ = {s} g',
			avgCard: 'SD of batch averages',
			avgSub: 'simulated {a} g vs σ/√n = {b} g ({k} batches)',
			tolCard: 'Within ±5 g of 500 g',
			tolSub: 'simulated {a}, theory {b}',
			count: '{k} readings so far',
			chart:
				'Histogram of the scale readings with the normal curve, a line at the true value of 500 grams, a line at the mean of the readings and an optional band of two standard deviations',
			avgChart:
				'Histogram of batch averages with a narrower normal curve, still centred on the biased value rather than on 500 grams'
		},
		de: {
			intro:
				'Du wiegst immer wieder ein 500-g-Referenzgewicht auf einer Küchenwaage. Jeder Messwert ist der wahre Wert plus eine Verzerrung (ein systematischer Fehler der Waage) plus ein zufälliger Fehler. Der zufällige Fehler ist die Summe vieler kleiner Störungen wie Erschütterung, Temperatur und Rundung des Sensors, deshalb ist er ungefähr normalverteilt.',
			bias: 'Verzerrung (systematischer Fehler)',
			sigma: 'Präzision σ (zufälliger Fehler)',
			n: 'Messwerte pro Gruppe n',
			band: '±2σ um die Mitte anzeigen',
			off: 'aus',
			on: 'an',
			one: '1 Messung machen',
			hundred: '100 Messungen machen',
			reset: 'Zurücksetzen',
			density: 'Dichte',
			xAxis: 'Messwert (g)',
			xAxisAvg: 'Mittelwert einer Gruppe (g)',
			curve: 'Normalverteilung N(500 + Verzerrung, σ)',
			curveAvg: 'Normalverteilung N(500 + Verzerrung, σ/√n)',
			trueValue: 'wahrer Wert 500 g',
			meanLine: 'Mittelwert der Messwerte',
			tolZone: 'innerhalb von ±5 g um 500 g',
			readings: 'Messwerte',
			batches: 'Gruppenmittelwerte',
			band2: '±2σ',
			avgTitle: 'Mittelwerte aus je n Messwerten',
			avgNote:
				'Jede Gruppe von {n} Messwerten ergibt einen Mittelwert. Die Mittelwerte streuen weniger, liegen aber weiter um 500 g + Verzerrung: Mitteln behebt nie eine falsch justierte Waage.',
			noData: 'Mach ein paar Messungen, um zu vergleichen.',
			meanCard: 'Mittelwert der Messwerte',
			meanSub: 'wahrer Wert {t} g, erwartet {e} g',
			biasCard: 'Geschätzte Verzerrung',
			biasSub: 'Mittelwert − 500 g; wahre Verzerrung {b} g',
			sdCard: 'Std.-Abw. der Messwerte',
			sdSub: 'σ = {s} g',
			avgCard: 'Std.-Abw. der Gruppenmittelwerte',
			avgSub: 'simuliert {a} g vs. σ/√n = {b} g ({k} Gruppen)',
			tolCard: 'Innerhalb von ±5 g um 500 g',
			tolSub: 'simuliert {a}, Theorie {b}',
			count: '{k} Messwerte bisher',
			chart:
				'Histogramm der Messwerte der Waage mit Normalverteilungskurve, einer Linie beim wahren Wert von 500 Gramm, einer Linie beim Mittelwert der Messwerte und einem optionalen Band von zwei Standardabweichungen',
			avgChart:
				'Histogramm der Gruppenmittelwerte mit einer schmaleren Normalverteilungskurve, die weiter um den verzerrten Wert statt um 500 Gramm liegt'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const signed = (v: number, digits = 1) =>
		`${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(lang, Math.abs(v), digits)}`;

	let bias = $state(3);
	let sigma = $state(4);
	let n = $state(5);
	let band = $state<0 | 1>(0);
	let seed = $state(42);
	// Standard-normal draws; a reading is 500 + bias + sigma * z, so the sliders reshape existing readings.
	let zs = $state.raw<number[]>([]);

	const centre = $derived(TRUE + bias);
	const dist = $derived(normal(centre, sigma));
	const readings = $derived(zs.map((z) => centre + sigma * z));
	const sigmaAvg = $derived(sigma / Math.sqrt(n));
	const distAvg = $derived(normal(centre, sigmaAvg));

	const nBatches = $derived(Math.floor(readings.length / n));
	const batchMeans = $derived(
		Array.from({ length: nBatches }, (_, i) => mean(readings.slice(i * n, (i + 1) * n)))
	);

	const readMean = $derived(readings.length ? mean(readings) : NaN);
	const readSd = $derived(readings.length > 1 ? sd(readings) : NaN);
	const avgSd = $derived(nBatches > 1 ? sd(batchMeans) : NaN);
	const tolTheory = $derived(dist.cdf(TRUE + TOL) - dist.cdf(TRUE - TOL));
	const tolSim = $derived(
		readings.length
			? readings.filter((v) => Math.abs(v - TRUE) <= TOL).length / readings.length
			: NaN
	);

	function makeBins(values: number[], width: number) {
		const edges = Array.from(
			{ length: Math.round((X_MAX - X_MIN) / width) - 1 },
			(_, i) => X_MIN + width * (i + 1)
		);
		return binValues(values, edges, [X_MIN, X_MAX]).map((d) => ({
			...d,
			count: d.count / (Math.max(values.length, 1) * width)
		}));
	}
	const widthFor = (s: number) => (s <= 1.5 ? 0.25 : s <= 4 ? 0.5 : 1);
	const binW = $derived(widthFor(sigma));
	const binWAvg = $derived(sigmaAvg <= 0.4 ? 0.1 : sigmaAvg <= 1 ? 0.25 : widthFor(sigmaAvg));
	const bins = $derived(makeBins(readings, binW));
	const binsAvg = $derived(makeBins(batchMeans, binWAvg));

	const yMax = $derived(dist.pdf(centre) * 1.2);
	const yMaxAvg = $derived(distAvg.pdf(centre) * 1.2);

	let rng: Rng | undefined;
	function take(k: number) {
		rng ??= createRng(seed);
		const r = rng;
		const add = Math.min(k, MAX_READINGS - zs.length);
		zs = [...zs, ...Array.from({ length: add }, () => r.normal())];
	}
	function reset() {
		seed = randomSeed();
		rng = undefined;
		zs = [];
		bias = 3;
		sigma = 4;
		n = 5;
		band = 0;
	}

	const nOptions = [1, 5, 20].map((v) => ({ value: v, label: String(v) }));
	const bandOptions = $derived([
		{ value: 0 as const, label: L.off },
		{ value: 1 as const, label: L.on }
	]);
	const g = (v: number, d = 1) => (Number.isFinite(v) ? fmt(lang, v, d) : '—');
	const full = $derived(zs.length >= MAX_READINGS);
</script>

{#snippet frame(
	b: typeof bins,
	pdf: (v: number) => number,
	ymax: number,
	xlabel: string,
	showTol: boolean,
	showBand: boolean,
	label: string,
	h: number,
	sdLine: number
)}
	<Chart {label} height={h}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([X_MIN, X_MAX]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, ymax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.density} format={(v) => fmt(lang, v, 2)} />
			<AxisX scale={x} {innerHeight} label={xlabel} ticks={12} format={(v) => fmt(lang, v, 0)} />
			{#if zs.length}
				<g opacity={0.3}>
					<Histogram bins={b} xScale={x} yScale={y} color="var(--ink-2)" />
				</g>
			{/if}
			<DensityCurve
				fn={pdf}
				xScale={x}
				yScale={y}
				color="var(--series-1)"
				shade={showTol ? [{ from: TRUE - TOL, to: TRUE + TOL, color: 'var(--series-1)' }] : []}
			/>
			{#if showBand}
				<RuleX value={centre - 2 * sdLine} xScale={x} {innerHeight} color="var(--ink-2)" />
				<RuleX value={centre + 2 * sdLine} xScale={x} {innerHeight} color="var(--ink-2)" />
			{/if}
			<RuleX value={TRUE} xScale={x} {innerHeight} dashed={false} color="var(--series-1)" />
			{#if zs.length}
				<RuleX
					value={showTol ? readMean : mean(batchMeans.length ? batchMeans : [centre])}
					xScale={x}
					{innerHeight}
					color="var(--series-2)"
				/>
			{/if}
		{/snippet}
	</Chart>
{/snippet}

<div class="panel sim">
	<ExampleSwitch bind:example />
	<p class="intro">{L.intro}</p>

	<div class="controls">
		<Slider
			label={L.bias}
			bind:value={bias}
			min={-10}
			max={10}
			step={0.5}
			format={(v) => `${signed(v)} g`}
		/>
		<Slider
			label={L.sigma}
			bind:value={sigma}
			min={0.5}
			max={10}
			step={0.5}
			format={(v) => `${fmt(lang, v, 1)} g`}
		/>
		<div class="seg">
			<span class="label">{L.n}</span>
			<SegmentedControl label={L.n} options={nOptions} bind:value={n} />
		</div>
		<div class="seg">
			<span class="label">{L.band}</span>
			<SegmentedControl label={L.band} options={bandOptions} bind:value={band} />
		</div>
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.curve, color: 'var(--series-1)' },
				{ label: L.trueValue, color: 'var(--series-1)' },
				...(zs.length ? [{ label: L.meanLine, color: 'var(--series-2)', dashed: true }] : []),
				{ label: L.tolZone, color: 'var(--series-1)', kind: 'swatch' as const, opacity: 0.45 },
				...(zs.length
					? [{ label: L.readings, color: 'var(--ink-2)', kind: 'swatch' as const, opacity: 0.3 }]
					: [])
			]}
		/>
	</div>

	{@render frame(bins, (v) => dist.pdf(v), yMax, L.xAxis, true, band === 1, L.chart, 320, sigma)}

	<div class="buttons">
		<Button variant="primary" onclick={() => take(1)} disabled={full}>{L.one}</Button>
		<Button variant="primary" onclick={() => take(100)} disabled={full}>{L.hundred}</Button>
		<Button onclick={reset}>{L.reset}</Button>
		<span class="count tabular">{fill(L.count, { k: fmt(lang, zs.length, 0) })}</span>
	</div>

	{#if n > 1}
		<h3 class="chart-title">{L.avgTitle}</h3>
		<p class="sub">{fill(L.avgNote, { n })}</p>
		{@render frame(
			binsAvg,
			(v) => distAvg.pdf(v),
			yMaxAvg,
			L.xAxisAvg,
			false,
			band === 1,
			L.avgChart,
			220,
			sigmaAvg
		)}
	{/if}

	<div class="board tabular">
		<section class="card">
			<h3>{L.meanCard}</h3>
			<p class="big m">{g(readMean, 2)} g</p>
			<p class="sub">{fill(L.meanSub, { t: TRUE, e: fmt(lang, centre, 1) })}</p>
		</section>
		<section class="card">
			<h3>{L.biasCard}</h3>
			<p class="big m">{Number.isFinite(readMean) ? `${signed(readMean - TRUE, 2)} g` : '—'}</p>
			<p class="sub">{fill(L.biasSub, { b: signed(bias) })}</p>
		</section>
		<section class="card">
			<h3>{L.sdCard}</h3>
			<p class="big">{g(readSd, 2)} g</p>
			<p class="sub">{fill(L.sdSub, { s: fmt(lang, sigma, 1) })}</p>
		</section>
		{#if n > 1}
			<section class="card">
				<h3>{L.avgCard}</h3>
				<p class="big">{g(avgSd, 2)} g</p>
				<p class="sub">
					{fill(L.avgSub, {
						a: g(avgSd, 2),
						b: fmt(lang, sigmaAvg, 2),
						k: nBatches
					})}
				</p>
			</section>
		{/if}
		<section class="card">
			<h3>{L.tolCard}</h3>
			<p class="big m">{Number.isFinite(tolSim) ? pct(tolSim) : '—'}</p>
			<p class="sub">
				{fill(L.tolSub, { a: Number.isFinite(tolSim) ? pct(tolSim) : '—', b: pct(tolTheory) })}
			</p>
		</section>
	</div>
	{#if !zs.length}<p class="sub">{L.noData}</p>{/if}
</div>

<PythonPanel code={pythonMeasurement({ bias, sigma, n, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.intro {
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
		align-items: center;
		gap: 0.4rem;
	}
	.count {
		font-size: 0.85rem;
		color: var(--ink-2);
		margin-left: 0.4rem;
	}
	.board {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
	}
	.card h3 {
		font-size: 0.85rem;
		margin: 0 0 0.25rem;
		color: var(--ink-2);
	}
	.big {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 700;
		padding-left: 0.4rem;
		border-left: 4px solid var(--series-1);
	}
	.big.m {
		border-left-color: var(--series-2);
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	p.sub {
		margin-top: 0;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
	}
	.chart-title {
		font-size: 1rem;
		margin: 0.5rem 0 0;
	}
</style>
