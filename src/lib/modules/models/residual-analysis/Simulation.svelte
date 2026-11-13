<script lang="ts">
	import { scaleLinear, extent } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { linearRegression } from '#lib/stats/regression.ts';
	import { randomSeed } from '#lib/stats/rng.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python.ts';
	import { generateData, movingAverage, X_DOMAIN, type Pattern } from './data.ts';

	const text = {
		en: {
			pattern: 'Data pattern',
			linear: 'Linear (good fit)',
			curved: 'Curved',
			spread: 'Spreading out',
			outlier: 'One outlier',
			noise: 'Noise level (kWh)',
			n: 'Number of machines n',
			model: 'Fitted model',
			line: 'Straight line',
			quad: 'Quadratic curve',
			xAxis: 'Runtime (hours)',
			yAxis: 'Energy use (kWh)',
			resAxis: 'Residual (kWh)',
			scatter:
				'Scatter plot of machine runtime against energy use with the fitted straight line and, if selected, a quadratic curve.',
			resChart: 'Residual plot: residuals against runtime.',
			histChart: 'Histogram of the residuals.',
			legLine: 'straight line',
			legQuad: 'quadratic curve',
			legPoint: 'machine',
			resTitle: 'Residuals of the {m}',
			histTitle: 'Distribution of the residuals',
			mLine: 'straight line',
			mQuad: 'quadratic curve',
			zero: 'residual = 0',
			trend: 'moving average',
			outlierLabel: 'outlier',
			r2: 'R²',
			rse: 'Residual standard error',
			point: '{x} h, {y} kWh · residual {e} kWh',
			okTitle: 'No pattern left',
			badTitle: 'Pattern in the residuals',
			dLinear:
				'The residuals scatter randomly around 0 with roughly the same spread everywhere. The straight line is an adequate model here.',
			dCurved:
				'The residuals form a U shape: positive at both ends, negative in the middle. The straight line misses the curvature, so the relationship is curved – even though R² looks respectable.',
			dQuad:
				'With the squared term the U shape is gone: the residuals look like random noise around 0. The curve describes the data much better than the straight line.',
			dSpread:
				'The residuals fan out: small for short runtimes, large for long ones. The line is right on average, but predictions for large x are far less precise than for small x (non-constant variance, “heteroscedasticity”).',
			dOutlier:
				'One machine lies far above the line. It pulls the fitted line toward itself and inflates the residual standard error; the remaining residuals look unremarkable.'
		},
		de: {
			pattern: 'Datenmuster',
			linear: 'Linear (passt gut)',
			curved: 'Gekrümmt',
			spread: 'Fächert auf',
			outlier: 'Ein Ausreißer',
			noise: 'Rauschen (kWh)',
			n: 'Anzahl Maschinen n',
			model: 'Angepasstes Modell',
			line: 'Gerade',
			quad: 'Quadratische Kurve',
			xAxis: 'Laufzeit (Stunden)',
			yAxis: 'Energieverbrauch (kWh)',
			resAxis: 'Residuum (kWh)',
			scatter:
				'Streudiagramm von Laufzeit und Energieverbrauch mit angepasster Geraden und, falls gewählt, einer quadratischen Kurve.',
			resChart: 'Residuenplot: Residuen gegen die Laufzeit.',
			histChart: 'Histogramm der Residuen.',
			legLine: 'Gerade',
			legQuad: 'quadratische Kurve',
			legPoint: 'Maschine',
			resTitle: 'Residuen der {m}',
			histTitle: 'Verteilung der Residuen',
			mLine: 'Geraden',
			mQuad: 'quadratischen Kurve',
			zero: 'Residuum = 0',
			trend: 'gleitender Mittelwert',
			outlierLabel: 'Ausreißer',
			r2: 'R²',
			rse: 'Residualer Standardfehler',
			point: '{x} h, {y} kWh · Residuum {e} kWh',
			okTitle: 'Kein Muster mehr',
			badTitle: 'Muster in den Residuen',
			dLinear:
				'Die Residuen streuen zufällig um 0, überall mit ungefähr gleicher Streuung. Die Gerade ist hier ein passendes Modell.',
			dCurved:
				'Die Residuen bilden ein U: an beiden Enden positiv, in der Mitte negativ. Die Gerade verfehlt die Krümmung, der Zusammenhang ist also gekrümmt – obwohl R² ordentlich aussieht.',
			dQuad:
				'Mit dem quadratischen Term ist das U verschwunden: Die Residuen sehen aus wie zufälliges Rauschen um 0. Die Kurve beschreibt die Daten deutlich besser als die Gerade.',
			dSpread:
				'Die Residuen fächern auf: klein bei kurzen Laufzeiten, groß bei langen. Die Gerade stimmt im Schnitt, aber Vorhersagen für große x sind weit ungenauer als für kleine x (nicht konstante Varianz, „Heteroskedastizität“).',
			dOutlier:
				'Eine Maschine liegt weit über der Geraden. Sie zieht die Gerade zu sich hin und bläht den residualen Standardfehler auf; die übrigen Residuen wirken unauffällig.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let pattern = $state<Pattern>('curved');
	let noise = $state(5);
	let n = $state(100);
	let model = $state<'line' | 'quad'>('line');
	let seed = $state(11);

	const patternOptions = $derived(
		(['linear', 'curved', 'spread', 'outlier'] as const).map((v) => ({ value: v, label: L[v] }))
	);
	const nOptions = [30, 100].map((v) => ({ value: v, label: String(v) }));
	const modelOptions = $derived([
		{ value: 'line' as const, label: L.line },
		{ value: 'quad' as const, label: L.quad }
	]);

	// The quadratic fit is only offered (and used) for the curved pattern.
	const quadratic = $derived(pattern === 'curved' && model === 'quad');

	const points = $derived(generateData(seed, pattern, noise, n));
	const xs = $derived(points.map((p) => p.x));
	const ys = $derived(points.map((p) => p.y));
	const lineFit = $derived(linearRegression([xs], ys));
	const quadFit = $derived(linearRegression([xs, xs.map((v) => v * v)], ys));
	const fit = $derived(quadratic ? quadFit : lineFit);
	const res = $derived(fit.residuals);
	const trend = $derived(movingAverage(xs, res, n === 30 ? 3 : 8));
	const outlierIdx = $derived(
		pattern === 'outlier'
			? res.reduce((best, e, i) => (Math.abs(e) > Math.abs(res[best]) ? i : best), 0)
			: -1
	);

	const curve = $derived.by(() => {
		const [c0, c1, c2] = quadFit.coefficients;
		return Array.from({ length: 61 }, (_, i) => {
			const x = (i / 60) * 10;
			return { x, y: c0 + c1 * x + c2 * x * x };
		});
	});
	const straight = $derived(
		X_DOMAIN.map((x) => ({ x, y: lineFit.coefficients[0] + lineFit.coefficients[1] * x }))
	);

	const diagnosis = $derived(
		pattern === 'curved' ? (quadratic ? L.dQuad : L.dCurved) : L[`d${cap(pattern)}` as 'dLinear']
	);
	const ok = $derived(pattern === 'linear' || quadratic);
	function cap(s: string) {
		return s[0].toUpperCase() + s.slice(1);
	}

	const resLim = $derived(Math.max(1, ...res.map((e) => Math.abs(e))));
	const bins = $derived(binValues(res, 12, [-resLim * 1.02, resLim * 1.02]));

	function newRun() {
		seed = randomSeed();
	}

	let boxWidth = $state(0);
	const mainHeight = $derived(Math.round(Math.min(Math.max(boxWidth * 0.6, 260), 380)));
	const fmtNum = (v: number) => v.toLocaleString(lang);

	const legendMain = $derived([
		{ label: L.legPoint, color: 'var(--series-1)', kind: 'dot' as const },
		{ label: L.legLine, color: 'var(--series-2)' },
		...(quadratic ? [{ label: L.legQuad, color: 'var(--series-3)' }] : [])
	]);
	const legendRes = $derived([
		{ label: L.zero, color: 'var(--ink-2)', dashed: true },
		{ label: L.trend, color: 'var(--series-7)' }
	]);
</script>

<div class="panel sim">
	<div class="controls">
		<div class="field wide">
			<span class="label">{L.pattern}</span>
			<SegmentedControl label={L.pattern} options={patternOptions} bind:value={pattern} />
		</div>
		<Slider
			label={L.noise}
			bind:value={noise}
			min={2}
			max={10}
			step={0.5}
			format={(v) => fmt(lang, v, 1)}
		/>
		<div class="field">
			<span class="label">{L.n}</span>
			<SegmentedControl label={L.n} options={nOptions} bind:value={n} />
		</div>
		{#if pattern === 'curved'}
			<div class="field">
				<span class="label">{L.model}</span>
				<SegmentedControl label={L.model} options={modelOptions} bind:value={model} />
			</div>
		{/if}
	</div>
	<div class="buttons">
		<Button variant="primary" onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<div class="plot" bind:clientWidth={boxWidth}>
		<Chart label={L.scatter} height={mainHeight}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const [lo, hi] = extent(ys) as [number, number]}
				{@const x = scaleLinear().domain(X_DOMAIN).range([0, innerWidth])}
				{@const y = scaleLinear()
					.domain([Math.min(lo, 0), hi + 0.05 * (hi - lo)])
					.nice()
					.range([innerHeight, 0])}
				<AxisY scale={y} {innerWidth} label={L.yAxis} grid format={fmtNum} />
				<AxisX scale={x} {innerHeight} label={L.xAxis} ticks={5} format={fmtNum} />
				{#each points as p, i (i)}
					<circle cx={x(p.x)} cy={y(p.y)} r="4.5" class="pt">
						<title
							>{fill(L.point, {
								x: fmt(lang, p.x, 1),
								y: fmt(lang, p.y, 1),
								e: fmt(lang, res[i], 1)
							})}</title
						>
					</circle>
				{/each}
				{#if outlierIdx >= 0}
					{@const o = points[outlierIdx]}
					<circle cx={x(o.x)} cy={y(o.y)} r="10" class="ring" />
					<text x={x(o.x) - 14} y={y(o.y) + 4} text-anchor="end" class="note">{L.outlierLabel}</text
					>
				{/if}
				<Line points={straight} xScale={x} yScale={y} color="var(--series-2)" />
				{#if quadratic}
					<Line points={curve} xScale={x} yScale={y} color="var(--series-3)" />
				{/if}
			{/snippet}
		</Chart>
		<Legend items={legendMain} />
	</div>

	<div class="readout tabular" role="status">
		<div class="stat">
			<span class="k">{L.r2}</span>
			<span class="v">{fmt(lang, fit.rSquared, 3)}</span>
		</div>
		<div class="stat">
			<span class="k">{L.rse}</span>
			<span class="v">{fmt(lang, fit.sigma, 1)} kWh</span>
		</div>
		<p class="diag" class:ok>
			<strong class="badge">{ok ? '✓' : '⚠'} {ok ? L.okTitle : L.badTitle}.</strong>
			{diagnosis}
		</p>
	</div>

	<div class="lower">
		<div class="plot">
			<h3>{fill(L.resTitle, { m: quadratic ? L.mQuad : L.mLine })}</h3>
			<Chart label={L.resChart} height={240}>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear().domain(X_DOMAIN).range([0, innerWidth])}
					{@const y = scaleLinear()
						.domain([-resLim * 1.1, resLim * 1.1])
						.nice()
						.range([innerHeight, 0])}
					<AxisY scale={y} {innerWidth} label={L.resAxis} grid format={fmtNum} ticks={5} />
					<AxisX scale={x} {innerHeight} label={L.xAxis} ticks={5} format={fmtNum} />
					<RuleY value={0} yScale={y} {innerWidth} />
					{#each points as p, i (i)}
						<circle cx={x(p.x)} cy={y(res[i])} r="4" class="pt">
							<title
								>{fill(L.point, {
									x: fmt(lang, p.x, 1),
									y: fmt(lang, p.y, 1),
									e: fmt(lang, res[i], 1)
								})}</title
							>
						</circle>
					{/each}
					<Line
						points={trend.map((p) => ({ x: p.x, y: p.y }))}
						xScale={x}
						yScale={y}
						color="var(--series-7)"
						width={2.5}
					/>
				{/snippet}
			</Chart>
			<Legend items={legendRes} />
		</div>
		<div class="plot">
			<h3>{L.histTitle}</h3>
			<Chart label={L.histChart} height={240} margin={{ top: 16, right: 12, bottom: 44, left: 36 }}>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear()
						.domain([-resLim * 1.02, resLim * 1.02])
						.range([0, innerWidth])}
					{@const top = Math.max(1, ...bins.map((b) => b.count))}
					{@const y = scaleLinear().domain([0, top]).nice().range([innerHeight, 0])}
					<AxisY scale={y} {innerWidth} grid ticks={4} format={fmtNum} />
					<AxisX scale={x} {innerHeight} label={L.resAxis} ticks={4} format={fmtNum} />
					<Histogram {bins} xScale={x} yScale={y} />
				{/snippet}
			</Chart>
		</div>
	</div>
</div>

<PythonPanel code={python({ points, pattern, quadratic })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.field {
		display: grid;
		gap: 0.25rem;
		min-width: 0;
	}
	.field :global(.seg) {
		flex-wrap: wrap;
		border-radius: 18px;
	}
	.wide {
		grid-column: 1 / -1;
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
	.plot {
		min-width: 0;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0 0 0.25rem;
	}
	.lower {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
		gap: 1rem 1.5rem;
	}
	.pt {
		fill: var(--series-1);
		fill-opacity: 0.75;
	}
	.ring {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	.note {
		font-size: 12px;
		fill: var(--ink);
	}
	.readout {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.8rem 1rem;
		display: grid;
		gap: 0.3rem;
	}
	.stat {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		font-size: 0.95rem;
	}
	.k {
		color: var(--ink-2);
	}
	.v {
		font-weight: 700;
	}
	.diag {
		margin: 0.5rem 0 0;
		font-size: 0.95rem;
	}
	.badge {
		color: var(--critical);
	}
	.diag.ok .badge {
		color: var(--good);
	}
	@media (max-width: 720px) {
		.lower {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
