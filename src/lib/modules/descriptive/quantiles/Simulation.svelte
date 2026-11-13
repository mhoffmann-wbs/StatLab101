<script lang="ts">
	import { scaleLinear, line, curveStepAfter, range } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { quantile, boxStats, mean } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import BoxPlot from '#lib/viz/BoxPlot.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const MAX_N = 2000;
	const TABLE_P = [25, 50, 75, 90, 95, 99];
	const M = { top: 16, right: 16, bottom: 44, left: 64 };

	const text = {
		en: {
			percentile: 'Percentile p',
			size: 'Number of visits',
			headline: 'p{p} = {q} ms',
			detail: '{k} of {n} visits ({s} %) were faster, {r} were slower or equal.',
			faster: 'Faster than p{p}',
			slower: 'Slower',
			threshold: 'p{p} threshold',
			mean: 'Mean',
			loadAxis: 'Load time (ms)',
			visitsAxis: 'Visits',
			shareAxis: 'Cumulative share',
			ms: 'ms',
			colStat: 'Measure',
			colValue: 'Value',
			tableTitle: 'Summary of this sample',
			pName: '{p}th percentile',
			q1: ' (Q1)',
			med: ' (median)',
			q3: ' (Q3)',
			iqr: 'IQR (Q3 − Q1)',
			meanRow: 'Mean',
			meanAbove: 'The mean is {d} ms above the median: a few very slow visits pull it up.',
			meanBelow: 'The mean is {d} ms below the median.',
			meanEqual: 'Mean and median are practically equal.',
			medianLbl: 'median = {v}',
			bin: '{a}–{b} ms: {c} visits',
			dotTip: '{v} ms',
			chartMain: 'Load times of all visits with the p-th percentile marked',
			chartBox: 'Box plot of the load times with quartiles and interquartile range',
			chartEcdf: 'Cumulative share of visits by load time with the chosen percentile',
			ecdfTitle: 'Cumulative view',
			boxTitle: 'Box plot'
		},
		de: {
			percentile: 'Perzentil p',
			size: 'Anzahl Besuche',
			headline: 'p{p} = {q} ms',
			detail:
				'{k} von {n} Besuchen ({s} %) waren schneller, {r} waren langsamer oder gleich schnell.',
			faster: 'Schneller als p{p}',
			slower: 'Langsamer',
			threshold: 'Schwelle p{p}',
			mean: 'Mittelwert',
			loadAxis: 'Ladezeit (ms)',
			visitsAxis: 'Besuche',
			shareAxis: 'Kumulierter Anteil',
			ms: 'ms',
			colStat: 'Kennzahl',
			colValue: 'Wert',
			tableTitle: 'Kennzahlen dieser Stichprobe',
			pName: '{p}. Perzentil',
			q1: ' (Q1)',
			med: ' (Median)',
			q3: ' (Q3)',
			iqr: 'IQR (Q3 − Q1)',
			meanRow: 'Mittelwert',
			meanAbove:
				'Der Mittelwert liegt {d} ms über dem Median: Wenige sehr langsame Besuche ziehen ihn nach oben.',
			meanBelow: 'Der Mittelwert liegt {d} ms unter dem Median.',
			meanEqual: 'Mittelwert und Median sind praktisch gleich.',
			medianLbl: 'Median = {v}',
			bin: '{a}–{b} ms: {c} Besuche',
			dotTip: '{v} ms',
			chartMain: 'Ladezeiten aller Besuche mit markiertem p-ten Perzentil',
			chartBox: 'Boxplot der Ladezeiten mit Quartilen und Quartilsabstand',
			chartEcdf: 'Kumulierter Anteil der Besuche nach Ladezeit mit dem gewählten Perzentil',
			ecdfTitle: 'Kumulierte Sicht',
			boxTitle: 'Boxplot'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const num = (v: number) => Math.round(v).toLocaleString(lang);

	let p = $state(90);
	let n = $state(200);
	let seed = $state(7);
	let hoverX = $state<number | null>(null);
	const cid = $props.id();

	// Load time = 300 ms base + right-skewed lognormal part; smaller samples are prefixes of the big one.
	const pool = $derived.by(() => {
		const rng = createRng(seed);
		return Array.from({ length: MAX_N }, () => Math.round(300 + Math.exp(rng.normal(5.5, 0.7))));
	});
	const data = $derived(pool.slice(0, n));
	const sortedData = $derived([...data].sort((a, b) => a - b));

	const q = $derived(quantile(data, p / 100));
	const below = $derived(data.filter((v) => v < q).length);
	const meanV = $derived(mean(data));
	const box = $derived.by(() => {
		const b = boxStats(data);
		// Whiskers over the full range; the 1.5·IQR rule is the topic of another module.
		return { ...b, whiskerLow: sortedData[0], whiskerHigh: sortedData.at(-1)!, outliers: [] };
	});
	const xMax = $derived(Math.ceil((sortedData.at(-1)! * 1.02) / 250) * 250);
	const binWidth = $derived(n >= 2000 ? 50 : 100);

	const bins = $derived.by(() => {
		const edges = range(0, xMax + binWidth, binWidth);
		const counts = new Array(edges.length - 1).fill(0);
		for (const v of data) counts[Math.min(counts.length - 1, Math.floor(v / binWidth))]++;
		return counts.map((count, i) => ({ x0: edges[i], x1: edges[i + 1], count }));
	});
	const maxCount = $derived(Math.max(...bins.map((b) => b.count)));

	const tableRows = $derived([
		...TABLE_P.map((pp) => ({
			key: `p${pp}`,
			pp,
			name:
				fill(L.pName, { p: pp }) + (pp === 25 ? L.q1 : pp === 50 ? L.med : pp === 75 ? L.q3 : ''),
			value: quantile(data, pp / 100)
		})),
		{ key: 'iqr', pp: -1, name: L.iqr, value: box.iqr },
		{ key: 'mean', pp: -1, name: L.meanRow, value: meanV }
	]);
	const meanGap = $derived(meanV - box.median);

	const sizeOptions = [20, 200, 2000].map((v) => ({ value: v, label: v.toLocaleString(lang) }));
	const legendItems = $derived([
		{ label: fill(L.faster, { p }), color: 'var(--series-1)', kind: 'swatch' as const },
		{ label: L.slower, color: 'var(--series-2)', kind: 'swatch' as const },
		{ label: fill(L.threshold, { p }), color: 'var(--ink-2)', dashed: true }
	]);

	/** Stack dots into rows so they do not overlap (dot plot for tiny samples). */
	function dotRows(xs: number[], xScale: (v: number) => number, r: number) {
		const lastInRow: number[] = [];
		return xs.map((v) => {
			const px = xScale(v);
			let row = 0;
			while (lastInRow[row] !== undefined && px - lastInRow[row] < r * 2 + 1) row++;
			lastInRow[row] = px;
			return row;
		});
	}

	const ecdfLine = line<{ x: number; y: number }>()
		.x((d) => d.x)
		.y((d) => d.y)
		.curve(curveStepAfter);

	function newRun() {
		seed = randomSeed();
	}
</script>

<div class="panel sim">
	<div class="controls">
		<Slider label={L.percentile} bind:value={p} min={1} max={99} step={1} format={(v) => `p${v}`} />
		<div class="size">
			<span class="label">{L.size}</span>
			<SegmentedControl label={L.size} options={sizeOptions} bind:value={n} />
		</div>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<div class="readout tabular" role="status">
		<p class="big">{fill(L.headline, { p, q: num(q) })}</p>
		<p class="sub">
			{fill(L.detail, {
				k: below.toLocaleString(lang),
				n: n.toLocaleString(lang),
				s: fmt(lang, (below / n) * 100, 1),
				r: (n - below).toLocaleString(lang)
			})}
		</p>
	</div>

	<Legend items={legendItems} />

	<Chart label={L.chartMain} height={260} margin={M}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, xMax]).range([0, innerWidth])}
			{#if n <= 20}
				{@const r = 6}
				{@const rows = dotRows(sortedData, x, r)}
				<AxisX scale={x} {innerHeight} label={L.loadAxis} format={(v) => num(v)} />
				{#each sortedData as v, i (i)}
					<circle
						cx={x(v)}
						cy={innerHeight - r - 2 - rows[i] * (r * 2 + 1)}
						{r}
						fill={v < q ? 'var(--series-1)' : 'var(--series-2)'}
						stroke="var(--surface)"
						stroke-width="1"
					/>
				{/each}
				<RuleX value={q} xScale={x} {innerHeight} label={fill(L.headline, { p, q: num(q) })} />
				{#if hoverX !== null}
					{@const near = sortedData.reduce((a, b) =>
						Math.abs(b - hoverX!) < Math.abs(a - hoverX!) ? b : a
					)}
					<Tooltip
						x={x(near)}
						y={innerHeight - 30}
						{innerWidth}
						lines={[fill(L.dotTip, { v: num(near) })]}
					/>
				{/if}
			{:else}
				{@const y = scaleLinear()
					.domain([0, maxCount * 1.25])
					.range([innerHeight, 0])}
				<AxisY scale={y} {innerWidth} label={L.visitsAxis} format={(v) => v.toLocaleString(lang)} />
				<AxisX scale={x} {innerHeight} label={L.loadAxis} format={(v) => num(v)} />
				<Histogram {bins} xScale={x} yScale={y} color="var(--series-2)" />
				<clipPath id="{cid}-clip"><rect x={0} y={0} width={x(q)} height={innerHeight} /></clipPath>
				<g clip-path="url(#{cid}-clip)">
					<Histogram {bins} xScale={x} yScale={y} color="var(--series-1)" />
				</g>
				<RuleX value={q} xScale={x} {innerHeight} label={fill(L.headline, { p, q: num(q) })} />
				{#if hoverX !== null}
					{@const b = bins.find((bb) => hoverX! >= bb.x0 && hoverX! < bb.x1)}
					{#if b}
						<Tooltip
							x={x((b.x0 + b.x1) / 2)}
							y={y(b.count)}
							{innerWidth}
							lines={[
								fill(L.bin, {
									a: num(b.x0),
									b: num(b.x1),
									c: b.count.toLocaleString(lang)
								})
							]}
						/>
					{/if}
				{/if}
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>

	<h3>{L.boxTitle}</h3>
	<Chart label={L.chartBox} height={112} margin={{ ...M, top: 4, bottom: 4 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, xMax]).range([0, innerWidth])}
			{@const cy = 52}
			<RuleX value={q} xScale={x} {innerHeight} />
			<BoxPlot stats={box} xScale={x} y={cy} height={24} />
			<polygon
				points="{x(meanV)},{cy - 6} {x(meanV) + 6},{cy} {x(meanV)},{cy + 6} {x(meanV) - 6},{cy}"
				class="mean"
			>
				<title>{L.mean}: {num(meanV)} ms</title>
			</polygon>
			<text x={x(box.median)} y={10} text-anchor="middle" class="lbl">
				{fill(L.medianLbl, { v: num(box.median) })}
			</text>
			<line x1={x(box.median)} x2={x(box.median)} y1={14} y2={cy - 12} class="leader" />
			<text x={x(box.q1)} y={cy - 18} text-anchor="end" class="lbl">Q1 = {num(box.q1)}</text>
			<text x={x(box.q3)} y={cy - 18} text-anchor="start" class="lbl">Q3 = {num(box.q3)}</text>
			<path
				d="M{x(box.q1)},{cy + 20}v6H{x(box.q3)}v-6"
				fill="none"
				stroke="var(--ink-2)"
				stroke-width="1.5"
			/>
			<text x={(x(box.q1) + x(box.q3)) / 2} y={cy + 42} text-anchor="middle" class="lbl">
				IQR = {num(box.iqr)} ms
			</text>
		{/snippet}
	</Chart>
	<Legend items={[{ label: `${L.mean} (${num(meanV)} ms)`, color: 'var(--ink)', kind: 'dot' }]} />

	<h3>{L.ecdfTitle}</h3>
	<Chart label={L.chartEcdf} height={240} margin={M}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, xMax]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, 100]).range([innerHeight, 0])}
			{@const pts = [
				{ x: x(0), y: y(0) },
				...sortedData.map((v, i) => ({ x: x(v), y: y(((i + 1) / n) * 100) }))
			]}
			<AxisY
				scale={y}
				{innerWidth}
				label={L.shareAxis}
				tickValues={[0, 25, 50, 75, 100]}
				format={(v) => `${v} %`}
			/>
			<AxisX scale={x} {innerHeight} label={L.loadAxis} format={(v) => num(v)} />
			<path d={ecdfLine(pts) ?? ''} fill="none" stroke="var(--series-1)" stroke-width="2" />
			<path
				d="M0,{y(p)}H{x(q)}V{innerHeight}"
				fill="none"
				stroke="var(--ink-2)"
				stroke-dasharray="5 4"
			/>
			<circle
				cx={x(q)}
				cy={y(p)}
				r="5"
				fill="var(--series-2)"
				stroke="var(--surface)"
				stroke-width="2"
			/>
			<text x={4} y={y(p) - 6} class="lbl">{p} %</text>
			<text
				x={x(q) > innerWidth / 2 ? x(q) - 6 : x(q) + 6}
				y={innerHeight - 8}
				text-anchor={x(q) > innerWidth / 2 ? 'end' : 'start'}
				class="lbl"
			>
				{num(q)} ms
			</text>
		{/snippet}
	</Chart>

	<h3>{L.tableTitle}</h3>
	<div class="table-wrap">
		<table class="tabular">
			<thead>
				<tr><th>{L.colStat}</th><th class="num">{L.colValue}</th></tr>
			</thead>
			<tbody>
				{#each tableRows as r (r.key)}
					<tr class:active={r.pp === p}>
						<th scope="row">{r.name}</th>
						<td class="num">{num(r.value)} {L.ms}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<p class="sub">
		{Math.abs(meanGap) < 1
			? L.meanEqual
			: fill(meanGap > 0 ? L.meanAbove : L.meanBelow, { d: num(Math.abs(meanGap)) })}
	</p>
</div>

<PythonPanel code={python({ p, n, seed, data })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 0.9rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.size {
		display: grid;
		gap: 0.25rem;
	}
	.label,
	.sub {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.readout p {
		margin: 0;
	}
	.big {
		font-size: 1.4rem;
		font-weight: 700;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0.3rem 0 0;
	}
	.sub {
		margin: 0;
	}
	:global(.sim text.lbl),
	.lbl {
		font-size: 12px;
		fill: var(--ink-2);
	}
	.leader {
		stroke: var(--ink-2);
		stroke-width: 1;
	}
	.mean {
		fill: var(--ink);
		stroke: var(--surface);
		stroke-width: 1.5;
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
	th.num,
	td.num {
		text-align: right;
	}
	thead th {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	tbody th {
		font-weight: 600;
	}
	tr.active {
		background: color-mix(in srgb, var(--series-1) 14%, transparent);
	}
</style>
