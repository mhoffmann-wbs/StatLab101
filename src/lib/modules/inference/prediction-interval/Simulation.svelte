<script lang="ts">
	import { untrack } from 'svelte';
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { regressionBand } from '#lib/stats/intervals.ts';
	import { studentT } from '#lib/stats/distributions.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Area from '#lib/viz/Area.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const A = 2;
	const B = 0.09;
	const SIGMA = 2.5;
	const KM_MIN = 40;
	const KM_MAX = 220;
	const MAX_N = 200;
	const NEW_DAYS = 1000;
	const X_DOMAIN: [number, number] = [0, 260];
	const Y_DOMAIN: [number, number] = [0, 32];
	const GRID = Array.from({ length: 53 }, (_, i) => i * 5);
	const clampY = (v: number) => Math.min(Y_DOMAIN[1], Math.max(Y_DOMAIN[0], v));

	const text = {
		en: {
			n: 'Observed days n',
			x0: 'Distance x₀ to look at',
			km: 'km',
			l: 'l',
			newCheck: 'Check with 1,000 new days',
			clearCheck: 'Remove the new days',
			ciAt: 'Confidence interval at x₀',
			ciAtHint: 'average fuel use',
			piAt: 'Prediction interval at x₀',
			piAtHint: 'one single day',
			widths: 'Width CI / PI',
			xAxis: 'Distance per day (km)',
			yAxis: 'Fuel used (litres)',
			scatter:
				'Scatter plot of fuel use against daily distance with the fitted line, a narrow confidence band and a wide prediction band',
			legendPts: 'observed days',
			legendNew: 'new days',
			legendLine: 'fitted line',
			legendCi: '95 % confidence band (mean)',
			legendPi: '95 % prediction band (single day)',
			checkTitle: 'Share of {k} new days inside the band',
			checkEmpty: 'Press “Check with 1,000 new days” to draw fresh days from the same model.',
			inPi: 'inside the prediction band',
			inCi: 'inside the confidence band',
			widthTitle: 'Band width at the mean distance, as n grows',
			wAxisX: 'Observed days n',
			wAxisY: 'Width (litres)',
			wChart: 'Width of the confidence and prediction interval against the number of observed days',
			wCi: 'confidence interval',
			wPi: 'prediction interval',
			wLimit: '2 · 1.96 · σ = {v} l',
			wNow: 'your n'
		},
		de: {
			n: 'Beobachtete Tage n',
			x0: 'Strecke x₀, die du dir ansiehst',
			km: 'km',
			l: 'l',
			newCheck: 'Mit 1.000 neuen Tagen prüfen',
			clearCheck: 'Neue Tage entfernen',
			ciAt: 'Konfidenzintervall bei x₀',
			ciAtHint: 'durchschnittlicher Verbrauch',
			piAt: 'Prognoseintervall bei x₀',
			piAtHint: 'ein einzelner Tag',
			widths: 'Breite KI / PI',
			xAxis: 'Strecke pro Tag (km)',
			yAxis: 'Verbrauch (Liter)',
			scatter:
				'Streudiagramm von Spritverbrauch und Tagesstrecke mit Regressionsgerade, schmalem Konfidenzband und breitem Prognoseband',
			legendPts: 'beobachtete Tage',
			legendNew: 'neue Tage',
			legendLine: 'Regressionsgerade',
			legendCi: '95-%-Konfidenzband (Mittelwert)',
			legendPi: '95-%-Prognoseband (einzelner Tag)',
			checkTitle: 'Anteil von {k} neuen Tagen innerhalb des Bands',
			checkEmpty:
				'Klicke auf „Mit 1.000 neuen Tagen prüfen“, um frische Tage aus demselben Modell zu ziehen.',
			inPi: 'im Prognoseband',
			inCi: 'im Konfidenzband',
			widthTitle: 'Bandbreite bei der mittleren Strecke, wenn n wächst',
			wAxisX: 'Beobachtete Tage n',
			wAxisY: 'Breite (Liter)',
			wChart:
				'Breite von Konfidenz- und Prognoseintervall in Abhängigkeit von der Zahl beobachteter Tage',
			wCi: 'Konfidenzintervall',
			wPi: 'Prognoseintervall',
			wLimit: '2 · 1,96 · σ = {v} l',
			wNow: 'dein n'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);

	let n = $state(20);
	let x0 = $state(150);
	let seed = $state(42);
	// New days for the check; empty until the button is pressed.
	let fresh = $state.raw<{ x: number; y: number }[]>([]);

	// All MAX_N days are generated from the seed; the slider just reveals the first n of them.
	const all = $derived.by(() => {
		const rng = createRng(seed);
		return Array.from({ length: MAX_N }, () => {
			const x = KM_MIN + (KM_MAX - KM_MIN) * rng.next();
			return { x, y: A + B * x + rng.normal(0, SIGMA) };
		});
	});
	const xs = $derived(all.slice(0, n).map((p) => p.x));
	const ys = $derived(all.slice(0, n).map((p) => p.y));

	const band = $derived(GRID.map((g) => ({ g, ...regressionBand(xs, ys, g) })));
	const at = $derived(regressionBand(xs, ys, x0));

	function check() {
		const rng = createRng(seed + 7919);
		fresh = Array.from({ length: NEW_DAYS }, () => {
			const x = KM_MIN + (KM_MAX - KM_MIN) * rng.next();
			return { x, y: A + B * x + rng.normal(0, SIGMA) };
		});
	}
	function newSample() {
		seed = randomSeed();
	}
	// A new seed or a different n makes the earlier check meaningless.
	$effect(() => {
		void seed;
		void n;
		untrack(() => (fresh = []));
	});

	const coverage = $derived.by(() => {
		if (!fresh.length) return null;
		let pi = 0;
		let ci = 0;
		for (const p of fresh) {
			const b = regressionBand(xs, ys, p.x);
			if (p.y >= b.pi[0] && p.y <= b.pi[1]) pi++;
			if (p.y >= b.ci[0] && p.y <= b.ci[1]) ci++;
		}
		return { pi: pi / fresh.length, ci: ci / fresh.length };
	});

	// Expected widths at the mean distance with s = σ: CI 2·t·σ/√n, PI 2·t·σ·√(1 + 1/n).
	const widthCurve = Array.from({ length: MAX_N - 3 }, (_, i) => {
		const k = i + 4;
		const tq = studentT(k - 2).quantile(0.975);
		return { n: k, ci: (2 * tq * SIGMA) / Math.sqrt(k), pi: 2 * tq * SIGMA * Math.sqrt(1 + 1 / k) };
	});
	const limit = 2 * 1.959964 * SIGMA;
	const now = $derived(widthCurve[n - 4]);

	const num = (v: number) => fmt(lang, v, 1);
	const range = (r: [number, number]) => `${num(r[0])} – ${num(r[1])} ${L.l}`;
	const pct = (v: number) => `${fmt(lang, v * 100, 1)} %`;
	const checkTitle = $derived(L.checkTitle.replace('{k}', NEW_DAYS.toLocaleString(lang)));

	const legendItems = $derived([
		{ label: L.legendPts, color: 'var(--ink-2)', kind: 'dot' as const },
		...(fresh.length ? [{ label: L.legendNew, color: 'var(--ink-2)', kind: 'dot' as const }] : []),
		{ label: L.legendLine, color: 'var(--series-1)' },
		{ label: L.legendCi, color: 'var(--series-1)', kind: 'swatch' as const, opacity: 0.4 },
		{ label: L.legendPi, color: 'var(--series-2)', kind: 'swatch' as const, opacity: 0.2 }
	]);
	const widthLegend = $derived([
		{ label: L.wCi, color: 'var(--series-1)' },
		{ label: L.wPi, color: 'var(--series-2)' }
	]);
</script>

<div class="panel sim">
	<div class="controls">
		<Slider label={L.n} bind:value={n} min={5} max={MAX_N} step={1} format={(v) => String(v)} />
		<Slider
			label={L.x0}
			bind:value={x0}
			min={0}
			max={260}
			step={5}
			format={(v) => `${v} ${L.km}`}
		/>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={check}>{L.newCheck}</Button>
		{#if fresh.length}
			<Button onclick={() => (fresh = [])}>{L.clearCheck}</Button>
		{/if}
		<Button onclick={newSample}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<dl class="stats tabular">
		<div>
			<dt>{L.ciAt} ({L.ciAtHint})</dt>
			<dd class="ci">{range(at.ci)}</dd>
		</div>
		<div>
			<dt>{L.piAt} ({L.piAtHint})</dt>
			<dd class="pi">{range(at.pi)}</dd>
		</div>
		<div>
			<dt>{L.widths}</dt>
			<dd>{num(at.ci[1] - at.ci[0])} / {num(at.pi[1] - at.pi[0])} {L.l}</dd>
		</div>
	</dl>

	<Chart label={L.scatter} height={380} margin={{ top: 12, right: 16, bottom: 44, left: 52 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain(X_DOMAIN).range([0, innerWidth])}
			{@const y = scaleLinear().domain(Y_DOMAIN).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v, 0)} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} ticks={7} format={(v) => fmt(lang, v, 0)} />
			<Area
				data={band.map((b) => ({ x: b.g, y0: clampY(b.pi[0]), y1: clampY(b.pi[1]) }))}
				xScale={x}
				yScale={y}
				color="var(--series-2)"
				opacity={0.2}
			/>
			<Area
				data={band.map((b) => ({ x: b.g, y0: clampY(b.ci[0]), y1: clampY(b.ci[1]) }))}
				xScale={x}
				yScale={y}
				color="var(--series-1)"
				opacity={0.4}
			/>
			<Line
				points={band.map((b) => ({ x: b.g, y: b.fit }))}
				xScale={x}
				yScale={y}
				color="var(--series-1)"
			/>
			<RuleX value={x0} xScale={x} {innerHeight} label={`x₀ = ${x0} ${L.km}`} side="right" />
			{#each fresh.slice(0, 300) as p, i (i)}
				<circle cx={x(p.x)} cy={y(p.y)} r="2.5" class="new" />
			{/each}
			{#each xs as px, i (i)}
				<circle cx={x(px)} cy={y(ys[i])} r="4" class="dot" />
			{/each}
		{/snippet}
	</Chart>
	<Legend items={legendItems} />

	<h3>{checkTitle}</h3>
	{#if coverage}
		<div class="bars tabular">
			<div class="bar">
				<span class="name">{L.inPi}</span>
				<span class="track"><span class="fill pi" style="width: {coverage.pi * 100}%"></span></span>
				<span class="val">{pct(coverage.pi)}</span>
			</div>
			<div class="bar">
				<span class="name">{L.inCi}</span>
				<span class="track"><span class="fill ci" style="width: {coverage.ci * 100}%"></span></span>
				<span class="val">{pct(coverage.ci)}</span>
			</div>
		</div>
	{:else}
		<p class="note">{L.checkEmpty}</p>
	{/if}

	<h3>{L.widthTitle}</h3>
	<Chart label={L.wChart} height={240} margin={{ top: 12, right: 16, bottom: 44, left: 52 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([5, MAX_N]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, 20]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.wAxisY} format={(v) => fmt(lang, v, 0)} />
			<AxisX scale={x} {innerHeight} label={L.wAxisX} ticks={6} format={(v) => String(v)} />
			<RuleY
				value={limit}
				yScale={y}
				{innerWidth}
				label={L.wLimit.replace('{v}', fmt(lang, limit, 1))}
				labelAnchor="end"
			/>
			<Line
				points={widthCurve.filter((d) => d.n >= 5).map((d) => ({ x: d.n, y: d.pi }))}
				xScale={x}
				yScale={y}
				color="var(--series-2)"
			/>
			<Line
				points={widthCurve.filter((d) => d.n >= 5).map((d) => ({ x: d.n, y: d.ci }))}
				xScale={x}
				yScale={y}
				color="var(--series-1)"
			/>
			<RuleX value={n} xScale={x} {innerHeight} label={L.wNow} />
			<circle cx={x(n)} cy={y(now.pi)} r="5" class="mark pi" />
			<circle cx={x(n)} cy={y(now.ci)} r="5" class="mark ci" />
		{/snippet}
	</Chart>
	<Legend items={widthLegend} />
</div>

<PythonPanel code={python({ n, seed, x0 })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem 1.5rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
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
		font-size: 1.1rem;
		font-weight: 600;
	}
	dd.ci {
		color: var(--series-1-ink);
	}
	dd.pi {
		color: var(--series-2-ink);
	}
	h3 {
		margin: 0.5rem 0 0;
		font-size: 1rem;
	}
	.dot {
		fill: var(--ink-2);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.new {
		fill: var(--ink-2);
		opacity: 0.3;
	}
	.mark {
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.mark.ci,
	.fill.ci {
		fill: var(--series-1);
		background: var(--series-1);
	}
	.mark.pi,
	.fill.pi {
		fill: var(--series-2);
		background: var(--series-2);
	}
	.bars {
		display: grid;
		gap: 0.5rem;
	}
	.bar {
		display: grid;
		grid-template-columns: 11rem 1fr 4.5rem;
		gap: 0.75rem;
		align-items: center;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.track {
		height: 18px;
		background: var(--surface-2);
		border-radius: 4px;
		overflow: hidden;
	}
	.fill {
		display: block;
		height: 100%;
	}
	.val {
		color: var(--ink);
		font-weight: 600;
		text-align: right;
	}
	.note {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	@media (max-width: 640px) {
		.controls {
			grid-template-columns: 1fr;
		}
		.stats {
			grid-template-columns: 1fr;
		}
		.bar {
			grid-template-columns: 1fr 4.5rem;
		}
		.bar .track {
			grid-column: 1 / -1;
			order: 3;
		}
	}
</style>
