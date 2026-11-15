<script lang="ts">
	import { curveStepAfter, line, scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import {
		boxStats,
		freedmanDiaconisWidth,
		kde,
		mean,
		scottBandwidth,
		sd
	} from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import BoxPlot from '#lib/viz/BoxPlot.svelte';
	import Violin from '#lib/viz/Violin.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python, type View } from './python';
	import { CENTRE, HIT, SERVERS, pdf, simulate, type Server } from './data.ts';

	const X_MAX = 900; // x axis in ms
	const KERNEL_MAX_N = 100; // single kernels are drawn only for small samples

	const text = {
		en: {
			variable: 'Response times of two web servers',
			server: 'Histogram of',
			a: 'Server A (with cache)',
			b: 'Server B',
			aShort: 'Server A',
			bShort: 'Server B',
			n: 'Requests per server n',
			width: 'Bin width',
			start: 'Bin start',
			h: 'Bandwidth h',
			rules: 'Use rules of thumb',
			rulesHint:
				'Rules of thumb for these data: bin width {w} ms (Freedman–Diaconis), bandwidth {h} ms (Scott).',
			kernels: 'Show the single bumps',
			kernelsOff: 'Show the single bumps (only for n ≤ {max})',
			truth: 'Show the true density',
			xAxis: 'Response time (ms)',
			yAxis: 'Density (per 1,000 ms)',
			histogram: 'histogram',
			kde: 'density estimate (KDE)',
			trueCurve: 'true density',
			bump: 'one bump per request',
			tipRange: '{a} to {b} ms',
			tipCount: '{k} of {n} requests ({p})',
			chart:
				'Histogram of the response times of the selected server with a kernel density estimate on top',
			viewsTitle: 'Same data, four views',
			view: 'View',
			strip: 'Strip plot',
			box: 'Box plot',
			violin: 'Violin',
			ecdf: 'ECDF',
			viewHint: {
				strip:
					'Every request is one dot, moved up or down a little at random so the dots do not hide each other.',
				box: 'The box runs from Q1 to Q3 with the median inside; the whiskers reach the most extreme values within 1.5 IQR.',
				violin:
					'Each violin is the density estimate mirrored around its centre line, with the bandwidth h from above. Bar: Q1 to Q3, dot: median.',
				ecdf: 'For every response time, the curve shows the share of requests that took at most that long. Steep parts are where the data pile up.'
			},
			share: 'Share of requests',
			chartViews: 'Response times of server A and server B, shown as a {view}',
			tableTitle: 'Summary statistics',
			colStat: 'Statistic',
			rQ1: 'Q1',
			rMedian: 'Median',
			rQ3: 'Q3',
			rIqr: 'IQR',
			rMean: 'Mean',
			rSd: 'Standard deviation'
		},
		de: {
			variable: 'Antwortzeiten zweier Webserver',
			server: 'Histogramm von',
			a: 'Server A (mit Cache)',
			b: 'Server B',
			aShort: 'Server A',
			bShort: 'Server B',
			n: 'Anfragen pro Server n',
			width: 'Klassenbreite',
			start: 'Start der Klassen',
			h: 'Bandbreite h',
			rules: 'Faustregeln verwenden',
			rulesHint:
				'Faustregeln für diese Daten: Klassenbreite {w} ms (Freedman–Diaconis), Bandbreite {h} ms (Scott).',
			kernels: 'Einzelne Hügel zeigen',
			kernelsOff: 'Einzelne Hügel zeigen (nur für n ≤ {max})',
			truth: 'Wahre Dichte zeigen',
			xAxis: 'Antwortzeit (ms)',
			yAxis: 'Dichte (pro 1.000 ms)',
			histogram: 'Histogramm',
			kde: 'Dichteschätzung (KDE)',
			trueCurve: 'wahre Dichte',
			bump: 'ein Hügel pro Anfrage',
			tipRange: '{a} bis {b} ms',
			tipCount: '{k} von {n} Anfragen ({p})',
			chart:
				'Histogramm der Antwortzeiten des gewählten Servers mit einer Kerndichteschätzung darüber',
			viewsTitle: 'Gleiche Daten, vier Ansichten',
			view: 'Ansicht',
			strip: 'Streifendiagramm',
			box: 'Boxplot',
			violin: 'Violinplot',
			ecdf: 'ECDF',
			viewHint: {
				strip:
					'Jede Anfrage ist ein Punkt, zufällig ein wenig nach oben oder unten verschoben, damit sich die Punkte nicht verdecken.',
				box: 'Die Box reicht von Q1 bis Q3, der Strich darin ist der Median; die Whisker reichen bis zu den extremsten Werten innerhalb von 1,5 IQR.',
				violin:
					'Jede Violine ist die Dichteschätzung, gespiegelt an ihrer Mittellinie, mit der Bandbreite h von oben. Balken: Q1 bis Q3, Punkt: Median.',
				ecdf: 'Für jede Antwortzeit zeigt die Kurve den Anteil der Anfragen, die höchstens so lange gedauert haben. Wo sich die Daten häufen, ist sie steil.'
			},
			share: 'Anteil der Anfragen',
			chartViews: 'Antwortzeiten von Server A und Server B als {view}',
			tableTitle: 'Kennzahlen',
			colStat: 'Kennzahl',
			rQ1: 'Q1',
			rMedian: 'Median',
			rQ3: 'Q3',
			rIqr: 'IQR',
			rMean: 'Mittelwert',
			rSd: 'Standardabweichung'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const num = (v: number, d = 0) => fmt(lang, v, d);

	const COLOR: Record<Server, string> = { a: 'var(--series-1)', b: 'var(--series-2)' };
	const INK: Record<Server, string> = { a: 'var(--series-1-ink)', b: 'var(--series-2-ink)' };

	let server = $state<Server>('a');
	let n = $state(500);
	let width = $state(30);
	let startPct = $state(0); // bin start as a share of the bin width, so it stays valid when the width changes
	let h = $state(25);
	let showKernels = $state(false);
	let showTruth = $state(false);
	let view = $state<View>('box');
	let seed = $state(270); // a run whose box plots match closely (the medians vary by about ±11 ms between runs)
	let hoverX = $state<number | null>(null);

	const data = $derived(simulate(n, createRng(seed)));
	const values = $derived(data[server]);
	const start = $derived(Math.round((startPct / 100) * width));

	// Histogram on a density scale, so the density estimate can be overlaid.
	const bins = $derived.by(() => {
		const edges: number[] = [];
		for (let e = start; e < X_MAX; e += width) if (e > 0) edges.push(e);
		return binValues(values, edges, [0, X_MAX]).map((b) => ({
			...b,
			raw: b.count,
			count: b.count / (n * (b.x1 - b.x0))
		}));
	});
	const density = $derived(kde(values, h));
	const kdePeak = $derived.by(() => {
		let m = 0;
		for (let x = 0; x <= X_MAX; x += 5) m = Math.max(m, density(x));
		return m;
	});
	// The true density peaks at HIT (server A) or CENTRE (server B); included so the dashed curve always fits.
	const yMax = $derived(
		Math.max(kdePeak, pdf[server](server === 'a' ? HIT : CENTRE), ...bins.map((b) => b.count)) *
			1.12
	);

	const rules = $derived({
		width: Math.max(5, Math.round(freedmanDiaconisWidth(values) / 5) * 5),
		h: Math.max(2, Math.round(scottBandwidth(values)))
	});
	function applyRules() {
		width = rules.width;
		h = rules.h;
	}
	function newRun() {
		seed = randomSeed();
	}

	const kernelsAllowed = $derived(n <= KERNEL_MAX_N);
	const kernelFn = (v: number) => (x: number) =>
		Math.exp(-0.5 * ((x - v) / h) ** 2) / (n * h * Math.sqrt(2 * Math.PI));

	const hoverBin = $derived.by(() => {
		if (hoverX === null) return null;
		return bins.find((b) => hoverX! >= b.x0 && hoverX! < b.x1) ?? null;
	});

	const serverOptions = $derived(SERVERS.map((s) => ({ value: s, label: L[s] })));
	const viewOptions = $derived(
		(['strip', 'box', 'violin', 'ecdf'] as View[]).map((v) => ({ value: v, label: L[v] }))
	);

	// Comparison of both servers.
	const boxes = $derived({ a: boxStats(data.a), b: boxStats(data.b) });
	const densities = $derived({ a: kde(data.a, h), b: kde(data.b, h) });
	const violinMax = $derived.by(() => {
		let m = 0;
		for (let x = 0; x <= X_MAX; x += 5) m = Math.max(m, densities.a(x), densities.b(x));
		return m;
	});
	const jitter = $derived.by(() => {
		const rng = createRng(seed + 7);
		return Array.from({ length: n }, () => rng.next() * 2 - 1);
	});
	const ecdfPts = $derived(
		Object.fromEntries(
			SERVERS.map((s) => {
				const sorted = [...data[s]].sort((p, q) => p - q);
				return [s, sorted.map((x, i) => ({ x, y: (i + 1) / n }))];
			})
		) as Record<Server, { x: number; y: number }[]>
	);

	const rows = $derived(
		[
			{ name: L.rQ1, f: (s: Server) => boxes[s].q1 },
			{ name: L.rMedian, f: (s: Server) => boxes[s].median },
			{ name: L.rQ3, f: (s: Server) => boxes[s].q3 },
			{ name: L.rIqr, f: (s: Server) => boxes[s].iqr },
			{ name: L.rMean, f: (s: Server) => mean(data[s]) },
			{ name: L.rSd, f: (s: Server) => sd(data[s]) }
		].map((r) => ({ name: r.name, a: num(r.f('a')), b: num(r.f('b')) }))
	);

	const M = { top: 12, right: 16, bottom: 44, left: 76 };
</script>

<div class="panel sim">
	<p class="scenario">{L.variable}</p>
	<div class="controls">
		<div class="seg">
			<span class="label">{L.server}</span>
			<SegmentedControl label={L.server} options={serverOptions} bind:value={server} />
		</div>
		<Slider
			label={L.n}
			bind:value={n}
			min={20}
			max={2000}
			step={10}
			format={(v) => v.toLocaleString(lang)}
		/>
		<Slider
			label={L.width}
			bind:value={width}
			min={5}
			max={200}
			step={5}
			format={(v) => `${v} ms`}
		/>
		<Slider
			label={L.start}
			bind:value={startPct}
			min={0}
			max={95}
			step={5}
			format={() => `${start} ms`}
		/>
		<Slider label={L.h} bind:value={h} min={2} max={150} step={1} format={(v) => `${v} ms`} />
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={applyRules}>{L.rules}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>
	<p class="hint">{fill(L.rulesHint, { w: rules.width, h: rules.h })}</p>

	<div class="checks">
		<label class="check" class:disabled={!kernelsAllowed}>
			<input type="checkbox" bind:checked={showKernels} disabled={!kernelsAllowed} />
			<span>{kernelsAllowed ? L.kernels : fill(L.kernelsOff, { max: KERNEL_MAX_N })}</span>
		</label>
		<label class="check">
			<input type="checkbox" bind:checked={showTruth} />
			<span>{L.truth}</span>
		</label>
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.histogram, color: COLOR[server], kind: 'swatch' },
				{ label: `${L.kde}, h = ${h} ms`, color: 'var(--ink)' },
				...(showTruth ? [{ label: L.trueCurve, color: 'var(--ink-2)', dashed: true }] : []),
				...(showKernels && kernelsAllowed ? [{ label: L.bump, color: 'var(--muted)' }] : [])
			]}
		/>
	</div>

	<Chart label={L.chart} height={320}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, X_MAX]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v * 1000, 1)} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => String(v)} />
			<Histogram
				{bins}
				xScale={x}
				yScale={y}
				color={COLOR[server]}
				highlight={(b) => hoverBin?.x0 === b.x0}
				highlightColor={INK[server]}
			/>
			{#if showKernels && kernelsAllowed}
				{#each values as v, i (i)}
					<DensityCurve
						fn={kernelFn(v)}
						xScale={x}
						yScale={y}
						from={v - 4 * h}
						to={v + 4 * h}
						samples={40}
						color="var(--muted)"
					/>
					<line x1={x(v)} x2={x(v)} y1={innerHeight} y2={innerHeight - 8} class="rug" />
				{/each}
			{/if}
			{#if showTruth}
				<path
					d={line<number>()
						.x((v) => x(v))
						.y((v) => y(pdf[server](v)))(Array.from({ length: 181 }, (_, i) => i * 5)) ?? ''}
					fill="none"
					stroke="var(--ink-2)"
					stroke-width="2"
					stroke-dasharray="5 4"
				/>
			{/if}
			<DensityCurve fn={density} xScale={x} yScale={y} color="var(--ink)" />
			{#if hoverBin}
				<Tooltip
					x={x((hoverBin.x0 + hoverBin.x1) / 2)}
					y={y(hoverBin.count) - 4}
					{innerWidth}
					lines={[
						fill(L.tipRange, { a: num(hoverBin.x0), b: num(hoverBin.x1) }),
						fill(L.tipCount, {
							k: hoverBin.raw.toLocaleString(lang),
							n: n.toLocaleString(lang),
							p: `${fmt(lang, (hoverBin.raw / n) * 100, 1)} %`
						})
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>

	<section>
		<h3>{L.viewsTitle}</h3>
		<div class="seg">
			<span class="label">{L.view}</span>
			<SegmentedControl label={L.view} options={viewOptions} bind:value={view} />
		</div>
		{#if view === 'ecdf'}
			<div class="legend">
				<Legend
					items={[
						{ label: L.aShort, color: COLOR.a },
						{ label: L.bShort, color: COLOR.b }
					]}
				/>
			</div>
		{/if}
		<Chart label={fill(L.chartViews, { view: L[view] })} height={230} margin={M}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([0, X_MAX]).range([0, innerWidth])}
				{@const rowY = { a: innerHeight * 0.27, b: innerHeight * 0.73 }}
				{@const rowH = innerHeight * 0.4}
				<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => String(v)} />
				{#if view === 'ecdf'}
					{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
					<AxisY
						scale={y}
						{innerWidth}
						label={L.share}
						format={(v) => `${fmt(lang, v * 100, 0)} %`}
					/>
					{#each SERVERS as s (s)}
						<path
							d={line<{ x: number; y: number }>()
								.x((p) => x(p.x))
								.y((p) => y(p.y))
								.curve(curveStepAfter)([{ x: 0, y: 0 }, ...ecdfPts[s], { x: X_MAX, y: 1 }]) ?? ''}
							fill="none"
							stroke={COLOR[s]}
							stroke-width="2"
						/>
					{/each}
				{:else}
					{#each SERVERS as s (s)}
						<text x={-10} y={rowY[s]} class="row-label" fill={INK[s]}>{L[`${s}Short`]}</text>
						{#if view === 'strip'}
							{#each data[s] as v, i (i)}
								<circle
									cx={x(v)}
									cy={rowY[s] + jitter[i] * rowH * 0.42}
									r="2.5"
									fill={COLOR[s]}
									fill-opacity="0.45"
								/>
							{/each}
						{:else if view === 'box'}
							<BoxPlot
								stats={boxes[s]}
								xScale={x}
								y={rowY[s]}
								height={rowH * 0.55}
								color={COLOR[s]}
							/>
						{:else}
							<Violin
								fn={densities[s]}
								xScale={x}
								y={rowY[s]}
								from={Math.min(...data[s])}
								to={Math.max(...data[s])}
								max={violinMax}
								height={rowH}
								color={COLOR[s]}
								stats={boxes[s]}
							/>
						{/if}
					{/each}
				{/if}
			{/snippet}
		</Chart>
		<p class="hint">{L.viewHint[view]}</p>
	</section>

	<section>
		<h3>{L.tableTitle}</h3>
		<div class="table-wrap">
			<table class="tabular">
				<thead>
					<tr><th>{L.colStat}</th><th>{L.aShort}</th><th>{L.bShort}</th></tr>
				</thead>
				<tbody>
					{#each rows as r (r.name)}
						<tr><th scope="row">{r.name}</th><td>{r.a} ms</td><td>{r.b} ms</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
</div>

<PythonPanel code={python({ server, n, width, start, h, view, seed })} />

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
	.check {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.9rem;
	}
	.check.disabled {
		color: var(--ink-2);
	}
	.rug {
		stroke: var(--ink-2);
		stroke-width: 1;
	}
	.row-label {
		font-size: 0.8rem;
		font-weight: 600;
		text-anchor: end;
		dominant-baseline: middle;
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
		white-space: nowrap;
	}
	thead th {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	tbody th {
		font-weight: 600;
	}
</style>
