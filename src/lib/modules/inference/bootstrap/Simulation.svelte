<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { bootstrap, percentileInterval, resample } from '#lib/stats/resampling.ts';
	import { sd } from '#lib/stats/descriptive.ts';
	import { meanCI } from '#lib/stats/intervals.ts';
	import { summarize } from '#lib/stats/tests.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python.ts';
	import { STATS, draw, statFn, truth, type Stat } from './population.ts';

	const MIN_FOR_INTERVAL = 100; // the percentile interval needs enough resamples to be stable
	const COMPARE_SAMPLES = 2000;
	const COMPARE_SEED = 4242; // fixed: the population does not change when you draw a new sample

	const text = {
		en: {
			scenario: 'Delivery times of n orders, in minutes (right-skewed)',
			stat: 'Statistic',
			mean: 'Mean',
			median: 'Median',
			p90: '90th percentile',
			n: 'Sample size n',
			level: 'Confidence level',
			newSample: 'New sample',
			draw1: 'Draw 1 resample',
			draw100: 'Draw 100',
			draw1000: 'Draw 1,000',
			reset: 'Reset',
			compare: 'Compare with new samples from the population',
			xAxis: 'Delivery time (min)',
			xAxisStat: 'The statistic in a resample (min)',
			yAxis: 'Share of resamples',
			original: 'original sample',
			picked: 'picked in this resample',
			notPicked: 'not picked',
			twice: 'Rings: picked more than once, one ring per extra pick.',
			sampleStat: 'sample statistic',
			resampleStat: 'this resample',
			replicates: 'bootstrap replicates',
			interval: '{p} percentile interval',
			trueDist: 'statistic in {k} new samples from the population',
			trueValue: 'true value',
			topChart:
				'Dot strip of the original sample of delivery times; after drawing one resample, the values it picked are highlighted',
			bottomChart: 'Histogram of the bootstrap replicates of the statistic',
			oneInfo:
				'This resample used {d} of the {n} original values (on average about 63\u00a0%); one value was picked {m} times. Its statistic: {s} min.',
			tableTitle: 'Results',
			colWhat: 'Quantity',
			colValue: 'Value',
			rSample: 'Statistic of your sample',
			rSe: 'Bootstrap standard error',
			rInterval: 'Percentile interval ({p})',
			rT: 't-interval for the mean ({p})',
			rCount: 'Resamples drawn',
			rTrue: 'True value in the population',
			rTrueSe: 'True standard error (new samples)',
			needMore: 'needs {k} resamples',
			min: 'min'
		},
		de: {
			scenario: 'Lieferzeiten von n Bestellungen in Minuten (rechtsschief)',
			stat: 'Kennzahl',
			mean: 'Mittelwert',
			median: 'Median',
			p90: '90. Perzentil',
			n: 'Stichprobengröße n',
			level: 'Konfidenzniveau',
			newSample: 'Neue Stichprobe',
			draw1: '1 Neuziehung',
			draw100: '100 ziehen',
			draw1000: '1.000 ziehen',
			reset: 'Zurücksetzen',
			compare: 'Mit neuen Stichproben aus der Population vergleichen',
			xAxis: 'Lieferzeit (min)',
			xAxisStat: 'Die Kennzahl in einer Neuziehung (min)',
			yAxis: 'Anteil der Neuziehungen',
			original: 'ursprüngliche Stichprobe',
			picked: 'in dieser Neuziehung gezogen',
			notPicked: 'nicht gezogen',
			twice: 'Ringe: mehrfach gezogen, ein Ring pro zusätzlichem Ziehen.',
			sampleStat: 'Kennzahl der Stichprobe',
			resampleStat: 'diese Neuziehung',
			replicates: 'Bootstrap-Werte',
			interval: '{p}-Perzentilintervall',
			trueDist: 'Kennzahl in {k} neuen Stichproben aus der Population',
			trueValue: 'wahrer Wert',
			topChart:
				'Punktestreifen der ursprünglichen Stichprobe von Lieferzeiten; nach einer Neuziehung sind die gezogenen Werte hervorgehoben',
			bottomChart: 'Histogramm der Bootstrap-Werte der Kennzahl',
			oneInfo:
				'Diese Neuziehung hat {d} der {n} ursprünglichen Werte verwendet (im Mittel etwa 63\u00a0%); ein Wert wurde {m}-mal gezogen. Ihre Kennzahl: {s} min.',
			tableTitle: 'Ergebnisse',
			colWhat: 'Größe',
			colValue: 'Wert',
			rSample: 'Kennzahl deiner Stichprobe',
			rSe: 'Bootstrap-Standardfehler',
			rInterval: 'Perzentilintervall ({p})',
			rT: 't-Intervall für den Mittelwert ({p})',
			rCount: 'Gezogene Neuziehungen',
			rTrue: 'Wahrer Wert in der Population',
			rTrueSe: 'Wahrer Standardfehler (neue Stichproben)',
			needMore: 'braucht {k} Neuziehungen',
			min: 'min'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const num = (v: number, d = 1) => fmt(lang, v, d);
	const pctText = (c: number) => `${fmt(lang, c * 100, 0)} %`;

	let stat = $state<Stat>('median');
	let n = $state(30);
	let levelPct = $state(95);
	let seed = $state(15); // a typical sample: median and bootstrap spread close to the truth
	let showTruth = $state(false);

	const level = $derived(levelPct / 100);
	const fn = $derived(statFn[stat]);
	const sample = $derived(draw(n, createRng(seed)));
	const sampleStat = $derived(fn(sample));
	const trueValue = $derived(truth[stat]);

	// Replicates accumulate in a store tagged with the setting they belong to; a different key means "start over".
	const key = $derived(`${seed}|${n}|${stat}`);
	let store = $state<{
		key: string;
		values: number[];
		last: { counts: number[]; stat: number } | null;
	}>({
		key: '',
		values: [],
		last: null
	});
	const reps = $derived(store.key === key ? store.values : []);
	const last = $derived(store.key === key ? store.last : null);

	function drawMore(k: number) {
		const base = store.key === key ? store.values : [];
		// The seed continues across clicks: base seed plus the number of replicates so far.
		const rng = createRng((seed * 7919 + base.length * 104729) >>> 0);
		let values: number[];
		let lastDraw: { counts: number[]; stat: number } | null = null;
		if (k === 1) {
			const idx = resample(
				Array.from({ length: n }, (_, i) => i),
				rng
			);
			const counts = new Array<number>(n).fill(0);
			for (const i of idx) counts[i]++;
			const s = fn(idx.map((i) => sample[i]));
			values = [s];
			lastDraw = { counts, stat: s };
		} else {
			values = bootstrap(sample, fn, k, rng);
		}
		store = { key, values: [...base, ...values], last: lastDraw };
	}
	function reset() {
		store = { key, values: [], last: null };
	}
	function newSample() {
		seed = randomSeed();
	}

	// True sampling distribution of the statistic (fresh samples from the population).
	const sampling = $derived.by(() => {
		if (!showTruth) return [];
		const rng = createRng(COMPARE_SEED);
		return Array.from({ length: COMPARE_SAMPLES }, () => fn(draw(n, rng)));
	});

	const interval = $derived(
		reps.length >= MIN_FOR_INTERVAL ? percentileInterval(reps, level) : null
	);
	const se = $derived(reps.length >= 2 ? sd(reps) : null);
	const tInterval = $derived(stat === 'mean' ? meanCI(summarize(sample), level) : null);

	// Top chart: x axis up to the largest value of the sample.
	const topMax = $derived(Math.max(10, Math.ceil(Math.max(...sample) / 10) * 10));

	// Bottom chart: shared x range and bin edges.
	const domain = $derived.by(() => {
		const all = [sampleStat, trueValue, ...reps, ...sampling, sampleStat * 0.65, sampleStat * 1.5];
		return { lo: Math.min(...all), hi: Math.max(...all) };
	});
	const step = $derived(Math.max(0.5, Math.round((domain.hi - domain.lo) / 24 / 0.5) * 0.5));
	const range = $derived<[number, number]>([
		Math.floor(domain.lo / step) * step,
		Math.ceil(domain.hi / step) * step
	]);
	const edges = $derived.by(() => {
		const e: number[] = [];
		for (let v = range[0] + step; v < range[1] - 1e-9; v += step) e.push(v);
		return e;
	});
	const bins = $derived(
		binValues(reps, edges, range).map((b) => ({
			...b,
			count: reps.length ? b.count / reps.length : 0
		}))
	);
	const compareBins = $derived(
		sampling.length
			? binValues(sampling, edges, range).map((b) => ({ ...b, count: b.count / sampling.length }))
			: []
	);
	const yMax = $derived(
		Math.max(0.06, ...bins.map((b) => b.count), ...compareBins.map((b) => b.count)) * 1.15
	);

	// Dots of the original sample, stacked deterministically so that they never overlap.
	function layout(xs: number[], scale: (v: number) => number, r: number) {
		const order = xs.map((v, i) => i).sort((a, b) => xs[a] - xs[b]);
		const lastX: number[] = [];
		return order.map((i) => {
			const px = scale(xs[i]);
			let level = 0;
			while (lastX[level] !== undefined && px - lastX[level] < 2 * r + 0.5) level++;
			lastX[level] = px;
			return { i, px, level };
		});
	}

	const oneInfo = $derived.by(() => {
		if (!last) return '';
		const distinct = last.counts.filter((c) => c > 0).length;
		return fill(L.oneInfo, {
			d: distinct,
			n,
			m: Math.max(...last.counts),
			s: num(last.stat)
		});
	});

	const rows = $derived.by(() => {
		const p = pctText(level);
		const unit = (v: number) => `${num(v)} ${L.min}`;
		const out: { name: string; value: string }[] = [
			{ name: L.rSample, value: unit(sampleStat) },
			{ name: L.rCount, value: reps.length.toLocaleString(lang) },
			{ name: L.rSe, value: se === null ? '–' : unit(se) },
			{
				name: fill(L.rInterval, { p }),
				value: interval
					? `${num(interval[0])} – ${num(interval[1])} ${L.min}`
					: fill(L.needMore, { k: MIN_FOR_INTERVAL })
			}
		];
		if (tInterval)
			out.push({
				name: fill(L.rT, { p }),
				value: `${num(tInterval[0])} – ${num(tInterval[1])} ${L.min}`
			});
		out.push({ name: L.rTrue, value: unit(trueValue) });
		if (showTruth) out.push({ name: L.rTrueSe, value: unit(sd(sampling)) });
		return out;
	});

	function stepPath(
		b: { x0: number; x1: number; count: number }[],
		x: (v: number) => number,
		y: (v: number) => number
	) {
		if (!b.length) return '';
		let d = `M${x(b[0].x0)},${y(0)}`;
		for (const bin of b) d += `V${y(bin.count)}H${x(bin.x1)}`;
		return d + `V${y(0)}`;
	}

	const statOptions = $derived(STATS.map((s) => ({ value: s, label: L[s] })));
	const M1 = { top: 12, right: 16, bottom: 44, left: 16 };
	const M2 = { top: 16, right: 16, bottom: 44, left: 56 };
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>
	<div class="controls">
		<div class="seg">
			<span class="label">{L.stat}</span>
			<SegmentedControl label={L.stat} options={statOptions} bind:value={stat} />
		</div>
		<Slider label={L.n} bind:value={n} min={10} max={200} step={5} />
		<Slider
			label={L.level}
			bind:value={levelPct}
			min={80}
			max={99}
			step={1}
			format={(v) => `${v} %`}
		/>
	</div>

	<div class="buttons">
		<Button onclick={newSample}>{L.newSample}</Button>
		<Button variant="primary" onclick={() => drawMore(1)}>{L.draw1}</Button>
		<Button variant="primary" onclick={() => drawMore(100)}>{L.draw100}</Button>
		<Button variant="primary" onclick={() => drawMore(1000)}>{L.draw1000}</Button>
		<Button onclick={reset}>{L.reset}</Button>
	</div>

	<div class="legend">
		<Legend
			items={[
				{
					label: last ? L.picked : L.original,
					color: last ? 'var(--series-2)' : 'var(--series-1)',
					kind: 'dot'
				},
				...(last ? [{ label: L.notPicked, color: 'var(--muted)', kind: 'dot' as const }] : []),
				{ label: L.sampleStat, color: 'var(--series-1-ink)', dashed: true },
				...(last ? [{ label: L.resampleStat, color: 'var(--series-2-ink)' }] : [])
			]}
		/>
	</div>

	<Chart label={L.topChart} height={140} margin={M1}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, topMax]).range([0, innerWidth])}
			{@const r = n > 100 ? 3 : 4}
			{@const dots = layout(sample, x, r)}
			{@const maxLevel = Math.max(...dots.map((d) => d.level))}
			{@const dy = Math.min(2 * r, (innerHeight - 8) / (maxLevel + 1))}
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => String(v)} />
			{#each dots as d (d.i)}
				{@const k = last ? last.counts[d.i] : 1}
				{@const cy = innerHeight - r - 2 - d.level * dy}
				{#if last && k > 1}
					{#each Array.from({ length: Math.min(k - 1, 3) }, (_, j) => j + 1) as j (j)}
						<circle cx={d.px} {cy} r={r + 2 * j} class="ring" />
					{/each}
				{/if}
				<circle
					cx={d.px}
					{cy}
					{r}
					fill={!last ? 'var(--series-1)' : k > 0 ? 'var(--series-2)' : 'var(--muted)'}
					fill-opacity={!last || k > 0 ? 0.9 : 0.35}
				/>
			{/each}
			<RuleX
				value={sampleStat}
				xScale={x}
				{innerHeight}
				color="var(--series-1-ink)"
				label={`${num(sampleStat)} ${L.min}`}
			/>
			{#if last && last.stat <= topMax}
				<RuleX
					value={last.stat}
					xScale={x}
					{innerHeight}
					dashed={false}
					color="var(--series-2-ink)"
				/>
			{/if}
		{/snippet}
	</Chart>
	{#if last}
		<p class="hint">{oneInfo} {L.twice}</p>
	{/if}

	<div class="checks">
		<label class="check">
			<input type="checkbox" bind:checked={showTruth} />
			<span>{L.compare}</span>
		</label>
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.replicates, color: 'var(--series-1)', kind: 'swatch' },
				...(interval
					? [
							{
								label: fill(L.interval, { p: pctText(level) }),
								color: 'var(--series-1)',
								kind: 'swatch' as const,
								opacity: 0.25
							}
						]
					: []),
				{ label: L.sampleStat, color: 'var(--series-1-ink)', dashed: true },
				...(showTruth
					? [
							{
								label: fill(L.trueDist, { k: COMPARE_SAMPLES.toLocaleString(lang) }),
								color: 'var(--series-2)'
							},
							{ label: L.trueValue, color: 'var(--series-2-ink)', dashed: true }
						]
					: [])
			]}
		/>
	</div>

	<Chart label={L.bottomChart} height={280} margin={M2}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain(range).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => `${fmt(lang, v * 100, 0)} %`} />
			<AxisX scale={x} {innerHeight} label={L.xAxisStat} format={(v) => String(v)} />
			{#if interval}
				<rect
					x={x(interval[0])}
					y={0}
					width={Math.max(0, x(interval[1]) - x(interval[0]))}
					height={innerHeight}
					fill="var(--series-1)"
					fill-opacity="0.15"
				/>
			{/if}
			<Histogram {bins} xScale={x} yScale={y} color="var(--series-1)" />
			{#if showTruth}
				<path
					d={stepPath(compareBins, x, y)}
					fill="none"
					stroke="var(--series-2)"
					stroke-width="2"
				/>
				<RuleX value={trueValue} xScale={x} {innerHeight} color="var(--series-2-ink)" />
			{/if}
			<RuleX
				value={sampleStat}
				xScale={x}
				{innerHeight}
				color="var(--series-1-ink)"
				dashed={false}
			/>
		{/snippet}
	</Chart>

	<section>
		<h3>{L.tableTitle}</h3>
		<div class="table-wrap">
			<table class="tabular">
				<thead>
					<tr><th>{L.colWhat}</th><th>{L.colValue}</th></tr>
				</thead>
				<tbody>
					{#each rows as r (r.name)}
						<tr><th scope="row">{r.name}</th><td>{r.value}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
</div>

<PythonPanel code={python({ stat, n, level, seed, reps: reps.length })} />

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
		justify-items: start;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.buttons,
	.checks {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.25rem;
	}
	.buttons {
		gap: 0.5rem;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.9rem;
	}
	.ring {
		fill: none;
		stroke: var(--series-2);
		stroke-width: 1;
	}
	section {
		display: grid;
		gap: 0.6rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0;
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
		padding: 0.35rem 0.6rem;
		border-bottom: 1px solid var(--border);
	}
	thead th {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	tbody th {
		font-weight: 600;
	}
</style>
