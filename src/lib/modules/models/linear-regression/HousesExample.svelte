<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { linearRegression } from '#lib/stats/regression.ts';
	import { median, sd } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { pythonHouses } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';
	import { HOUSES, HOUSE_X_DOMAIN } from './data.ts';

	let { example = $bindable() }: { example: 'ads' | 'houses' } = $props();

	const text = {
		en: {
			scale: 'Scale of the price',
			raw: 'price',
			log: 'log(price)',
			xAxis: 'Living area (m²)',
			yRaw: 'Price (k€)',
			yLog: 'log(price), price in k€',
			resAxisRaw: 'Residual (k€)',
			resAxisLog: 'Residual (log)',
			scatter:
				'Scatter plot of living area against house price with the least-squares fit on the chosen scale.',
			resChart:
				'Residuals of the fit plotted against living area. A fan shape means the spread grows with size.',
			legFit: 'least-squares line',
			legCurve: 'back-transformed log fit',
			resTitle: 'Residuals vs. living area',
			equation: 'Least-squares fit',
			eqRaw: 'price ≈ {a} {s} {b} · m²',
			eqLog: 'log(price) ≈ {a} {s} {b} · m²',
			readRaw:
				'Each extra m² goes with about {b} k€ more on the price, for small and large houses alike.',
			readLog:
				'Each extra m² goes with about {p} % more on the price: (e^{b} − 1) · 100 %. The effect is a percentage, not a fixed amount.',
			r2: 'R²',
			spread: 'Residual spread (standard deviation)',
			small: 'smaller houses',
			large: 'larger houses',
			ratio: 'Large vs. small: {r}×',
			fanNote: 'The spread fans out: large houses miss much more than small ones.',
			evenNote: 'The spread is roughly even across sizes.',
			curveNote:
				'The dashed curve is the log fit transformed back with e^(…). It follows the cloud where the straight line does not, and it shows the typical (median) price, slightly below the average.'
		},
		de: {
			scale: 'Skala des Preises',
			raw: 'Preis',
			log: 'log(Preis)',
			xAxis: 'Wohnfläche (m²)',
			yRaw: 'Preis (Tsd. €)',
			yLog: 'log(Preis), Preis in Tsd. €',
			resAxisRaw: 'Residuum (Tsd. €)',
			resAxisLog: 'Residuum (log)',
			scatter:
				'Streudiagramm von Wohnfläche gegen Hauspreis mit der Kleinste-Quadrate-Anpassung auf der gewählten Skala.',
			resChart:
				'Residuen der Anpassung gegen die Wohnfläche. Eine Fächerform bedeutet, dass die Streuung mit der Größe wächst.',
			legFit: 'Kleinste-Quadrate-Gerade',
			legCurve: 'zurücktransformierte Log-Anpassung',
			resTitle: 'Residuen gegen Wohnfläche',
			equation: 'Kleinste-Quadrate-Anpassung',
			eqRaw: 'Preis ≈ {a} {s} {b} · m²',
			eqLog: 'log(Preis) ≈ {a} {s} {b} · m²',
			readRaw:
				'Jeder zusätzliche m² gehört zu etwa {b} Tsd. € mehr Preis – bei kleinen wie bei großen Häusern gleich.',
			readLog:
				'Jeder zusätzliche m² gehört zu etwa {p} % mehr Preis: (e^{b} − 1) · 100 %. Der Effekt ist ein Prozentsatz, kein fester Betrag.',
			r2: 'R²',
			spread: 'Streuung der Residuen (Standardabweichung)',
			small: 'kleinere Häuser',
			large: 'größere Häuser',
			ratio: 'Groß zu klein: {r}×',
			fanNote: 'Die Streuung fächert auf: große Häuser weichen viel stärker ab als kleine.',
			evenNote: 'Die Streuung ist über alle Größen etwa gleich.',
			curveNote:
				'Die gestrichelte Kurve ist die Log-Anpassung, mit e^(…) zurücktransformiert. Sie folgt der Wolke dort, wo die Gerade es nicht tut, und zeigt den typischen Preis (Median), der etwas unter dem Durchschnitt liegt.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let scale = $state<'raw' | 'log'>('raw');
	const logY = $derived(scale === 'log');

	const xs = HOUSES.map((p) => p.x);
	const xMed = median(xs);
	function fitOn(ys: number[]) {
		const r = linearRegression([xs], ys);
		const [b0, b1] = r.coefficients;
		const res = r.residuals;
		const sdSmall = sd(res.filter((_, i) => xs[i] < xMed));
		const sdLarge = sd(res.filter((_, i) => xs[i] >= xMed));
		return { b0, b1, r2: r.rSquared, res, sdSmall, sdLarge };
	}
	const fitRaw = fitOn(HOUSES.map((p) => p.y));
	const fitLog = fitOn(HOUSES.map((p) => Math.log(p.y)));
	const fit = $derived(logY ? fitLog : fitRaw);
	const ys = $derived(HOUSES.map((p) => (logY ? Math.log(p.y) : p.y)));

	const yDomain = $derived.by(() => {
		const lo = Math.min(...ys);
		const hi = Math.max(...ys);
		return logY
			? ([Math.floor(lo * 2 - 0.5) / 2, Math.ceil(hi * 2) / 2] as [number, number])
			: ([0, Math.ceil(hi / 200) * 200] as [number, number]);
	});
	const resMax = $derived.by(() => {
		const m = Math.max(...fit.res.map(Math.abs));
		const step = logY ? 0.25 : 100;
		return Math.ceil(m / step) * step;
	});

	const [X0, X1] = HOUSE_X_DOMAIN;
	const linePts = $derived([
		{ x: X0, y: fit.b0 + fit.b1 * X0 },
		{ x: X1, y: fit.b0 + fit.b1 * X1 }
	]);
	const curvePts = $derived(
		Array.from({ length: 41 }, (_, i) => {
			const x = X0 + ((X1 - X0) * i) / 40;
			return { x, y: Math.exp(fitLog.b0 + fitLog.b1 * x) };
		}).filter((p) => p.y <= yDomain[1])
	);

	let boxWidth = $state(0);
	const chartHeight = $derived(Math.round(Math.min(Math.max(boxWidth * 0.7, 280), 400)));

	const scaleOptions = $derived([
		{ value: 'raw' as const, label: L.raw },
		{ value: 'log' as const, label: L.log }
	]);
	const legendItems = $derived([
		{ label: L.legFit, color: 'var(--series-2)' },
		...(logY ? [] : [{ label: L.legCurve, color: 'var(--series-3)', dashed: true }])
	]);
	const fmtNum = (v: number) => v.toLocaleString(lang);
	const fmtRes = (v: number) => (logY ? fmt(lang, v, 2) : v.toLocaleString(lang));
	const ratio = $derived(fit.sdLarge / fit.sdSmall);
	const fans = $derived(ratio > 1.6 || ratio < 1 / 1.6);
	const neg = $derived(Number(fit.b1.toFixed(logY ? 4 : 2)) < 0);
	const digits = $derived(logY ? 4 : 2);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<div class="field">
		<span class="label">{L.scale}</span>
		<SegmentedControl label={L.scale} options={scaleOptions} bind:value={scale} />
	</div>

	<div class="main">
		<div class="plot" bind:clientWidth={boxWidth}>
			<Chart label={L.scatter} height={chartHeight}>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear().domain(HOUSE_X_DOMAIN).range([0, innerWidth])}
					{@const y = scaleLinear().domain(yDomain).range([innerHeight, 0])}
					<AxisY scale={y} {innerWidth} label={logY ? L.yLog : L.yRaw} grid format={fmtNum} />
					<AxisX scale={x} {innerHeight} label={L.xAxis} ticks={7} format={fmtNum} />
					{#if !logY}
						<Line points={curvePts} xScale={x} yScale={y} color="var(--series-3)" dashed />
					{/if}
					<Line points={linePts} xScale={x} yScale={y} color="var(--series-2)" />
					{#each HOUSES as p, i (i)}
						<circle cx={x(p.x)} cy={y(ys[i])} r="4.5" class="dot" />
					{/each}
				{/snippet}
			</Chart>
			<Legend items={legendItems} />
			<h3>{L.resTitle}</h3>
			<Chart label={L.resChart} height={170} margin={{ top: 8, right: 16, bottom: 44, left: 52 }}>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear().domain(HOUSE_X_DOMAIN).range([0, innerWidth])}
					{@const y = scaleLinear().domain([-resMax, resMax]).range([innerHeight, 0])}
					<AxisY
						scale={y}
						{innerWidth}
						label={logY ? L.resAxisLog : L.resAxisRaw}
						grid
						ticks={5}
						format={fmtRes}
					/>
					<AxisX scale={x} {innerHeight} label={L.xAxis} ticks={7} format={fmtNum} />
					<RuleY value={0} yScale={y} {innerWidth} />
					{#each HOUSES as p, i (i)}
						<circle cx={x(p.x)} cy={y(fit.res[i])} r="3.5" class="dot res" />
					{/each}
				{/snippet}
			</Chart>
		</div>

		<div class="readout tabular" role="status">
			<div class="eq-label">{L.equation}</div>
			<div class="eq">
				{fill(logY ? L.eqLog : L.eqRaw, {
					a: fmt(lang, fit.b0, logY ? 2 : 1),
					s: neg ? '−' : '+',
					b: fmt(lang, Math.abs(fit.b1), digits)
				})}
			</div>
			<p class="note">
				{#if logY}
					{fill(L.readLog, {
						b: fmt(lang, fit.b1, 4),
						p: fmt(lang, (Math.exp(fit.b1) - 1) * 100, 2)
					})}
				{:else}
					{fill(L.readRaw, { b: fmt(lang, fit.b1, 2) })}
				{/if}
			</p>
			{#if !logY}<p class="note">{L.curveNote}</p>{/if}

			<div class="eq-label">{L.r2}</div>
			<div class="r2">
				<span class="r2-num">{fmt(lang, fit.r2, 2)}</span>
				<div class="bar" aria-hidden="true">
					<div class="bar-fill" style:width="{Math.max(0, fit.r2) * 100}%"></div>
				</div>
			</div>

			<div class="eq-label">{L.spread}</div>
			<div class="sse">
				<div class="sse-row">
					<span>{L.small}</span><strong>{fmt(lang, fit.sdSmall, logY ? 3 : 0)}</strong>
				</div>
				<div class="sse-row">
					<span>{L.large}</span><strong>{fmt(lang, fit.sdLarge, logY ? 3 : 0)}</strong>
				</div>
			</div>
			<p class="note warn">{fill(L.ratio, { r: fmt(lang, ratio, 1) })}</p>
			<p class="note">{fans ? L.fanNote : L.evenNote}</p>
		</div>
	</div>
</div>

<PythonPanel code={pythonHouses({ points: HOUSES, logY })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.field {
		display: grid;
		gap: 0.25rem;
		justify-items: start;
		overflow-x: auto;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	h3 {
		font-size: 0.95rem;
		margin: 0.5rem 0 0.25rem;
	}
	.main {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(220px, 1fr);
		gap: 1rem 1.5rem;
		align-items: start;
	}
	.plot {
		min-width: 0;
	}
	.dot {
		fill: var(--series-1);
		fill-opacity: 0.75;
		stroke: var(--surface);
		stroke-width: 1;
	}
	.readout {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.8rem 1rem;
	}
	.eq-label {
		font-size: 0.85rem;
		color: var(--ink-2);
		margin-top: 0.6rem;
	}
	.eq-label:first-child {
		margin-top: 0;
	}
	.eq {
		font-size: 1.05rem;
		font-weight: 700;
	}
	.note {
		font-size: 0.85rem;
		color: var(--ink-2);
		margin: 0.25rem 0 0;
	}
	.note.warn {
		color: var(--ink);
		font-weight: 600;
	}
	.r2 {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.r2-num {
		font-size: 1.8rem;
		font-weight: 700;
		line-height: 1.1;
	}
	.bar {
		flex: 1;
		height: 10px;
		border-radius: 5px;
		background: var(--grid);
		overflow: hidden;
	}
	.bar-fill {
		height: 100%;
		background: var(--series-2);
	}
	.sse {
		display: grid;
		gap: 0.2rem;
		margin-top: 0.2rem;
	}
	.sse-row {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.75rem;
		font-size: 0.9rem;
	}
	@media (max-width: 720px) {
		.main {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
