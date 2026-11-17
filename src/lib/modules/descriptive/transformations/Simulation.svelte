<script lang="ts">
	import { max, min, scaleLinear, ticks } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { randomSeed } from '#lib/stats/rng.ts';
	import { boxStats, mean, median, sd } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import BoxPlot from '#lib/viz/BoxPlot.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import { N, apply, inverse, makeData, skewness, type Transform } from './data.ts';

	const text = {
		en: {
			scenario: 'Order values in an online shop ({n} orders)',
			transform: 'Transformation',
			none: 'None',
			sqrt: 'Square root',
			log10: 'log10',
			scaleHint: {
				none: 'Raw order values in euros.',
				sqrt: 'Each value is replaced by its square root.',
				log10:
					'Each value is replaced by its base-10 logarithm: 10 becomes 1, 100 becomes 2, 1,000 becomes 3. (log10 rather than ln, because you can read it at a glance.)'
			},
			axis: {
				none: 'Order value (€)',
				sqrt: 'Square root of order value',
				log10: 'log10 of order value'
			},
			yAxis: 'Orders',
			mean: 'mean',
			median: 'median',
			outliers: 'box-plot outliers',
			chart:
				'Histogram of the order values on the chosen scale, with mean and median as vertical lines and a box plot underneath',
			readTitle: 'On the current scale',
			rMean: 'Mean',
			rMedian: 'Median',
			rSd: 'Standard deviation',
			rSkew: 'Skewness',
			rOut: 'Box-plot outliers',
			backTitle: 'Back in euros',
			bArith: 'Arithmetic mean of the order values',
			bMedian: 'Median',
			bGeo: 'Back-transformed mean of the logs (geometric mean)',
			bBack: 'Back-transformed mean of the current scale',
			mapTitle: 'What the transformation does to the number line',
			mapLinear: 'Order value',
			mapLog: 'log10',
			mapHint:
				'Every value from 1 to 1,000 is moved along its line to its new place. On the straight line, everything below 100 is squeezed into the left tenth. On the log line, every ×10 is the same step.',
			mapChart:
				'Number line from 1 to 1,000 with ticks connected to their log10 positions from 0 to 3'
		},
		de: {
			scenario: 'Bestellwerte in einem Onlineshop ({n} Bestellungen)',
			transform: 'Transformation',
			none: 'Keine',
			sqrt: 'Quadratwurzel',
			log10: 'log10',
			scaleHint: {
				none: 'Rohe Bestellwerte in Euro.',
				sqrt: 'Jeder Wert wird durch seine Quadratwurzel ersetzt.',
				log10:
					'Jeder Wert wird durch seinen Zehnerlogarithmus ersetzt: aus 10 wird 1, aus 100 wird 2, aus 1.000 wird 3. (log10 statt ln, weil du es auf einen Blick lesen kannst.)'
			},
			axis: {
				none: 'Bestellwert (€)',
				sqrt: 'Wurzel des Bestellwerts',
				log10: 'log10 des Bestellwerts'
			},
			yAxis: 'Bestellungen',
			mean: 'Mittelwert',
			median: 'Median',
			outliers: 'Boxplot-Ausreißer',
			chart:
				'Histogramm der Bestellwerte auf der gewählten Skala mit Mittelwert und Median als senkrechte Linien und einem Boxplot darunter',
			readTitle: 'Auf der aktuellen Skala',
			rMean: 'Mittelwert',
			rMedian: 'Median',
			rSd: 'Standardabweichung',
			rSkew: 'Schiefe',
			rOut: 'Boxplot-Ausreißer',
			backTitle: 'Zurück in Euro',
			bArith: 'Arithmetischer Mittelwert der Bestellwerte',
			bMedian: 'Median',
			bGeo: 'Rücktransformierter Mittelwert der Logarithmen (geometrisches Mittel)',
			bBack: 'Rücktransformierter Mittelwert der aktuellen Skala',
			mapTitle: 'Was die Transformation mit dem Zahlenstrahl macht',
			mapLinear: 'Bestellwert',
			mapLog: 'log10',
			mapHint:
				'Jeder Wert von 1 bis 1.000 wandert entlang seiner Linie an seinen neuen Platz. Auf dem geraden Strahl wird alles unter 100 in das linke Zehntel gedrückt. Auf dem Log-Strahl ist jedes ×10 derselbe Schritt.',
			mapChart:
				'Zahlenstrahl von 1 bis 1.000, dessen Marken mit ihren log10-Positionen von 0 bis 3 verbunden sind'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const num = (v: number, d = 2) => fmt(lang, v, d);

	let transform = $state<Transform>('none');
	let seed = $state(11);

	const raw = $derived(makeData(seed));
	const values = $derived(raw.map(apply[transform]));
	const avg = $derived(mean(values));
	const med = $derived(median(values));
	const box = $derived(boxStats(values));
	const skew = $derived(skewness(values, avg, sd(values, 0)));
	const geo = $derived(10 ** mean(raw.map(Math.log10)));

	const domain = $derived.by((): [number, number] => {
		const lo = transform === 'log10' ? (min(values) ?? 0) : 0;
		const [a, b] = scaleLinear()
			.domain([lo, max(values) ?? 1])
			.nice()
			.domain();
		return [a, b];
	});
	const bins = $derived(binValues(values, ticks(domain[0], domain[1], 28), domain));

	const transformOptions = $derived(
		(['none', 'sqrt', 'log10'] as Transform[]).map((v) => ({ value: v, label: L[v] }))
	);
	const yDigits = (v: number) => (transform === 'none' ? 0 : Math.abs(v) < 10 ? 1 : 0);
	// ticks of the transformed scale are labelled with the transformed number; the euro equivalent is in the table below.

	const rows = $derived([
		{ name: L.rMean, value: num(avg) },
		{ name: L.rMedian, value: num(med) },
		{ name: L.rSd, value: num(sd(values)) },
		{ name: L.rSkew, value: num(skew) },
		{ name: L.rOut, value: String(box.outliers.length) }
	]);
	const back = $derived([
		{ name: L.bArith, value: `${num(mean(raw), 1)} €` },
		{ name: L.bMedian, value: `${num(median(raw), 1)} €` },
		{ name: L.bGeo, value: `${num(geo, 1)} €` },
		...(transform === 'sqrt' ? [{ name: L.bBack, value: `${num(inverse.sqrt(avg), 1)} €` }] : [])
	]);

	// Number line from 1 to 1,000 and its log10 image.
	const MARKS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
	const LABELLED_LINEAR = [1, 100, 1000];
	const LABELLED_LOG = [1, 10, 100, 1000];

	const M = { top: 14, right: 24, bottom: 14, left: 24 };
	const histMargin = { top: 12, right: 16, bottom: 44, left: 52 };
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario.replace('{n}', String(N))}</p>
	<div class="controls">
		<div class="seg">
			<span class="label">{L.transform}</span>
			<SegmentedControl label={L.transform} options={transformOptions} bind:value={transform} />
		</div>
		<div class="buttons">
			<Button onclick={() => (seed = randomSeed())}>{t(lang, 'controls.newSeed')}</Button>
		</div>
	</div>
	<p class="hint">{L.scaleHint[transform]}</p>

	<div class="legend">
		<Legend
			items={[
				{ label: `${L.mean} = ${num(avg)}`, color: 'var(--series-2)', dashed: true },
				{ label: `${L.median} = ${num(med)}`, color: 'var(--ink)' },
				{ label: `${L.outliers}: ${box.outliers.length}`, color: 'var(--critical)', kind: 'dot' }
			]}
		/>
	</div>

	<Chart label={L.chart} height={340} margin={histMargin}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain(domain).range([0, innerWidth])}
			{@const top = Math.max(1, ...bins.map((b) => b.count))}
			{@const histH = innerHeight - 56}
			{@const y = scaleLinear().domain([0, top]).nice().range([histH, 0])}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => String(v)} />
			<line x1="0" x2={innerWidth} y1={histH} y2={histH} class="base" />
			<AxisX
				scale={x}
				{innerHeight}
				label={L.axis[transform]}
				format={(v) => fmt(lang, v, yDigits(v))}
			/>
			<Histogram {bins} xScale={x} yScale={y} color="var(--series-1)" />
			<RuleX value={avg} xScale={x} innerHeight={histH} color="var(--series-2)" dashed />
			<RuleX value={med} xScale={x} innerHeight={histH} color="var(--ink)" dashed={false} />
			<BoxPlot stats={box} xScale={x} y={innerHeight - 24} height={26} color="var(--series-1)" />
		{/snippet}
	</Chart>

	<div class="tables">
		<section>
			<h3>{L.readTitle}</h3>
			<table class="tabular">
				<tbody>
					{#each rows as r (r.name)}
						<tr><th scope="row">{r.name}</th><td>{r.value}</td></tr>
					{/each}
				</tbody>
			</table>
		</section>
		<section>
			<h3>{L.backTitle}</h3>
			<table class="tabular">
				<tbody>
					{#each back as r (r.name)}
						<tr><th scope="row">{r.name}</th><td>{r.value}</td></tr>
					{/each}
				</tbody>
			</table>
		</section>
	</div>

	<section>
		<h3>{L.mapTitle}</h3>
		<Chart label={L.mapChart} height={170} margin={M}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const xl = scaleLinear().domain([1, 1000]).range([0, innerWidth])}
				{@const xg = scaleLinear().domain([0, 3]).range([0, innerWidth])}
				{@const yTop = 30}
				{@const yBot = innerHeight - 30}
				<text x="0" y="0" class="row">{L.mapLinear}</text>
				<text x="0" y={innerHeight + 4} class="row">{L.mapLog}</text>
				<line x1="0" x2={innerWidth} y1={yTop} y2={yTop} class="base" />
				<line x1="0" x2={innerWidth} y1={yBot} y2={yBot} class="base" />
				{#each MARKS as m (m)}
					<line
						x1={xl(m)}
						y1={yTop}
						x2={xg(Math.log10(m))}
						y2={yBot}
						stroke="var(--series-2)"
						stroke-width="1.5"
						stroke-opacity="0.7"
					/>
					<circle cx={xl(m)} cy={yTop} r="3.5" fill="var(--series-1)" />
					<circle cx={xg(Math.log10(m))} cy={yBot} r="3.5" fill="var(--series-1)" />
				{/each}
				{#each LABELLED_LINEAR as m (m)}
					<text
						x={xl(m)}
						y={yTop - 8}
						class="tick"
						text-anchor={m === 1 ? 'start' : m === 1000 ? 'end' : 'middle'}
					>
						{fmt(lang, m, 0)}
					</text>
				{/each}
				{#each LABELLED_LOG as m (m)}
					<text
						x={xg(Math.log10(m))}
						y={yBot + 16}
						class="tick"
						text-anchor={m === 1 ? 'start' : m === 1000 ? 'end' : 'middle'}
					>
						{Math.log10(m)}
					</text>
				{/each}
			{/snippet}
		</Chart>
		<p class="hint">{L.mapHint}</p>
	</section>
</div>

<PythonPanel code={python({ transform, seed })} />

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
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.seg {
		display: grid;
		gap: 0.25rem;
		justify-items: start;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.base {
		stroke: var(--border);
		stroke-width: 1;
	}
	.tables {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: 1rem 1.5rem;
	}
	section {
		display: grid;
		gap: 0.6rem;
		align-content: start;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0;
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
	}
	tbody th {
		font-weight: 600;
	}
	td {
		white-space: nowrap;
		text-align: right;
	}
	.row {
		font-size: 0.8rem;
		font-weight: 600;
		fill: var(--ink-2);
	}
	.tick {
		font-size: 0.8rem;
		fill: var(--ink-2);
	}
</style>
