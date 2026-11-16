<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { mean, sd } from '#lib/stats/descriptive.ts';
	import { normal } from '#lib/stats/distributions.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { populations, type PopId } from './populations.ts';
	import { python } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'populations' | 'calls' } = $props();

	const BATCH = 1000;
	const MAX_MEANS = 10000;
	const TICK_MS = 45;
	const SIZES = [1, 2, 5, 10, 30, 100];

	const text = {
		en: {
			population: 'Population',
			uniform: 'Uniform',
			skewed: 'Skewed',
			bimodal: 'Bimodal',
			die: 'One die',
			n: 'Sample size n',
			draw1: 'Draw 1 sample',
			draw1000: 'Draw 1,000 samples',
			showCurve: 'Show normal curve',
			popTitle: 'The population',
			meansTitle: 'The sample means',
			muLegend: 'population mean μ',
			popLegend: 'population',
			drawnLegend: 'values of the current sample',
			lastLegend: 'latest sample mean',
			meansLegend: 'sample means',
			curveLegend: 'normal curve N(μ, σ / √n)',
			xAxis: 'Value',
			xAxisMeans: 'Sample mean',
			yDensity: 'Density',
			mu: 'Population mean μ',
			sigma: 'Population sd σ',
			count: 'Samples drawn',
			meanOfMeans: 'Mean of the means',
			sdMeans: 'sd of the means',
			se: 'σ / √n',
			skew: 'Skewness of the means',
			none: 'Draw samples to collect their means.',
			tipRange: '{a} to {b}',
			tipCount: '{k} sample means',
			tipDensity: 'density {v}',
			tipPmf: 'probability {v}',
			tipValue: 'value {v}',
			chart1:
				'Distribution of the chosen population with its mean and, after drawing a sample, the drawn values as dots',
			chart2:
				'Histogram of the collected sample means on the same scale as the population, with the normal curve for the sample means'
		},
		de: {
			population: 'Grundgesamtheit',
			uniform: 'Gleichverteilt',
			skewed: 'Schief',
			bimodal: 'Zweigipfelig',
			die: 'Ein Würfel',
			n: 'Stichprobengröße n',
			draw1: '1 Stichprobe ziehen',
			draw1000: '1.000 Stichproben ziehen',
			showCurve: 'Normalkurve zeigen',
			popTitle: 'Die Grundgesamtheit',
			meansTitle: 'Die Stichprobenmittelwerte',
			muLegend: 'Mittelwert μ der Grundgesamtheit',
			popLegend: 'Grundgesamtheit',
			drawnLegend: 'Werte der aktuellen Stichprobe',
			lastLegend: 'letzter Stichprobenmittelwert',
			meansLegend: 'Stichprobenmittelwerte',
			curveLegend: 'Normalkurve N(μ, σ / √n)',
			xAxis: 'Wert',
			xAxisMeans: 'Stichprobenmittelwert',
			yDensity: 'Dichte',
			mu: 'Mittelwert μ der Grundgesamtheit',
			sigma: 'Standardabweichung σ',
			count: 'Gezogene Stichproben',
			meanOfMeans: 'Mittelwert der Mittelwerte',
			sdMeans: 'Std.-abw. der Mittelwerte',
			se: 'σ / √n',
			skew: 'Schiefe der Mittelwerte',
			none: 'Ziehe Stichproben, um ihre Mittelwerte zu sammeln.',
			tipRange: '{a} bis {b}',
			tipCount: '{k} Stichprobenmittelwerte',
			tipDensity: 'Dichte {v}',
			tipPmf: 'Wahrscheinlichkeit {v}',
			tipValue: 'Wert {v}',
			chart1:
				'Verteilung der gewählten Grundgesamtheit mit ihrem Mittelwert und, nach dem Ziehen einer Stichprobe, den gezogenen Werten als Punkten',
			chart2:
				'Histogramm der gesammelten Stichprobenmittelwerte auf derselben Skala wie die Grundgesamtheit, mit der Normalkurve für die Stichprobenmittelwerte'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let popId = $state<PopId>('skewed');
	let n = $state(2);
	let seed = $state(42);
	let showCurve = $state(true);
	let means = $state.raw<number[]>([]);
	// Values of the most recent single sample, kept visible after the animation.
	let dots = $state.raw<number[]>([]);
	let lastMean = $state<number | null>(null);
	let anim = $state.raw<{ values: number[]; shown: number } | null>(null);
	let hover1 = $state<number | null>(null);
	let hover2 = $state<number | null>(null);
	let rng: Rng | undefined;
	let timer: ReturnType<typeof setInterval> | undefined;

	const pop = $derived(populations[popId]);
	const mu = $derived(pop.mu);
	const sigma = $derived(pop.sigma);
	const se = $derived(sigma / Math.sqrt(n));
	const domain = $derived(pop.domain);
	const animating = $derived(anim !== null);

	function stopAnim() {
		if (timer !== undefined) clearInterval(timer);
		timer = undefined;
		anim = null;
	}
	function clearAll() {
		stopAnim();
		means = [];
		lastMean = null;
		dots = [];
		rng = undefined;
	}
	// Collected means belong to one population and one n, so any change starts over.
	$effect(() => {
		void [popId, n];
		clearAll();
	});
	$effect(() => () => stopAnim());

	const oneSample = (r: Rng) => Array.from({ length: n }, () => pop.draw(r));

	function drawOne() {
		if (animating || means.length >= MAX_MEANS) return;
		rng ??= createRng(seed);
		const values = oneSample(rng);
		const step = Math.max(1, Math.ceil(values.length / 12));
		lastMean = null;
		anim = { values, shown: 0 };
		timer = setInterval(() => {
			if (!anim) return;
			const shown = Math.min(values.length, anim.shown + step);
			if (shown < values.length) {
				anim = { values, shown };
				return;
			}
			const m = mean(values);
			stopAnim();
			lastMean = m;
			means = [...means, m];
			anim = null;
			// keep the dots visible after the animation ends
			dots = values;
		}, TICK_MS);
	}

	function drawMany() {
		if (animating) return;
		rng ??= createRng(seed);
		const room = Math.min(BATCH, MAX_MEANS - means.length);
		const next = means.slice();
		for (let i = 0; i < room; i++) next.push(mean(oneSample(rng)));
		means = next;
		lastMean = null;
		dots = [];
	}
	function newRun() {
		seed = randomSeed();
		clearAll();
	}

	// Bins: lattice-aligned for the die (means are multiples of 1/n), width ~σ/√n/3 otherwise.
	const binSpec = $derived.by(() => {
		const [d0, d1] = domain;
		if (pop.discrete) {
			const k = Math.max(1, Math.round((se / 3) * n));
			const jlo = Math.floor((0.5 * n - 0.5) / k);
			const jhi = Math.ceil((6.5 * n - 0.5) / k);
			const edges = Array.from({ length: jhi - jlo + 1 }, (_, i) => ((jlo + i) * k + 0.5) / n);
			return { edges, w: k / n };
		}
		const w = Math.min((d1 - d0) / 40, se / 3);
		const m = Math.ceil((d1 - d0) / w);
		return { edges: Array.from({ length: m + 1 }, (_, i) => d0 + i * w), w };
	});
	const meanBins = $derived(
		binValues(means, binSpec.edges.slice(1, -1), [binSpec.edges[0], binSpec.edges.at(-1)!]).map(
			(b) => ({
				...b,
				k: b.count,
				count: means.length ? b.count / (means.length * (b.x1 - b.x0)) : 0
			})
		)
	);

	// Population as bars (die) or curve; bars for the die are 0.8 wide, centred on the faces.
	const popBars = [1, 2, 3, 4, 5, 6].map((v) => ({ x0: v - 0.4, x1: v + 0.4, count: 1 / 6 }));

	const sdMeans = $derived(means.length > 1 ? sd(means, 1) : NaN);
	const skewness = $derived.by(() => {
		if (means.length < 3) return NaN;
		const m = mean(means);
		const s = sd(means, 0);
		return mean(means.map((v) => ((v - m) / s) ** 3));
	});
	const normalFn = $derived.by(() => {
		const d = normal(mu, se);
		return (x: number) => d.pdf(x);
	});

	const popOptions = $derived(
		(['uniform', 'skewed', 'bimodal', 'die'] as const).map((v) => ({ value: v, label: L[v] }))
	);
	const sizeOptions = SIZES.map((v) => ({ value: v, label: String(v) }));
	const f2 = (v: number) => (Number.isFinite(v) ? fmt(lang, v, 2) : '–');
	const f3 = (v: number) => (Number.isFinite(v) ? fmt(lang, v, 3) : '–');

	const shownDots = $derived(anim ? anim.values.slice(0, anim.shown) : dots);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />

	<div class="controls">
		<div class="field">
			<span class="label">{L.population}</span>
			<SegmentedControl label={L.population} options={popOptions} bind:value={popId} />
		</div>
		<div class="field">
			<span class="label">{L.n}</span>
			<SegmentedControl label={L.n} options={sizeOptions} bind:value={n} />
		</div>
	</div>
	<div class="buttons">
		<Button variant="primary" onclick={drawOne} disabled={animating || means.length >= MAX_MEANS}
			>{L.draw1}</Button
		>
		<Button onclick={drawMany} disabled={animating || means.length >= MAX_MEANS}
			>{L.draw1000}</Button
		>
		<Button onclick={clearAll} disabled={!means.length && !animating}
			>{t(lang, 'controls.reset')}</Button
		>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<section class="block">
		<h3>{L.popTitle}</h3>
		<dl class="stats tabular">
			<div>
				<dt>{L.mu}</dt>
				<dd>{f2(mu)}</dd>
			</div>
			<div>
				<dt>{L.sigma}</dt>
				<dd>{f2(sigma)}</dd>
			</div>
		</dl>
		<Legend
			items={[
				{ label: L.popLegend, color: 'var(--ink-2)' },
				{ label: L.muLegend, color: 'var(--ink-2)', dashed: true },
				{ label: L.drawnLegend, color: 'var(--series-1)' }
			]}
		/>
		<Chart label={L.chart1} height={200}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain(domain).range([0, innerWidth])}
				{@const peak = pop.discrete
					? 1 / 6
					: Math.max(
							...Array.from({ length: 200 }, (_, i) =>
								pop.pdf(domain[0] + ((domain[1] - domain[0]) * i) / 199)
							)
						)}
				{@const y = scaleLinear()
					.domain([0, peak * 1.25])
					.range([innerHeight, 0])}
				{@const hx = hover1}
				{@const faceHover = pop.discrete && hx !== null ? Math.round(hx) : null}

				<AxisY scale={y} {innerWidth} label={L.yDensity} format={(v) => fmt(lang, v, 2)} />
				<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => fmt(lang, v, 0)} />
				{#if pop.discrete}
					<g opacity={0.5}>
						<Histogram bins={popBars} xScale={x} yScale={y} color="var(--ink-2)" />
					</g>
				{:else}
					<DensityCurve fn={pop.pdf} xScale={x} yScale={y} color="var(--ink-2)" fill />
				{/if}
				<RuleX
					value={mu}
					xScale={x}
					{innerHeight}
					color="var(--ink-2)"
					label="μ = {fmt(lang, mu, 2)}"
				/>
				{#each shownDots as v, i (i)}
					<circle
						cx={x(v)}
						cy={innerHeight - 8 - ((i * 0.618034) % 1) * 22}
						r={4}
						fill="var(--series-1)"
						fill-opacity={0.8}
						stroke="var(--surface)"
						stroke-width={1}
					/>
				{/each}
				{#if hx !== null}
					{#if faceHover !== null && faceHover >= 1 && faceHover <= 6}
						<Tooltip
							x={x(faceHover)}
							y={y(1 / 6) + 20}
							{innerWidth}
							lines={[
								fill(L.tipValue, { v: faceHover }),
								fill(L.tipPmf, { v: fmt(lang, 1 / 6, 3) })
							]}
						/>
					{:else if !pop.discrete}
						<Tooltip
							x={x(hx)}
							y={Math.max(30, y(pop.pdf(hx)) + 24)}
							{innerWidth}
							lines={[
								fill(L.tipValue, { v: fmt(lang, hx, 1) }),
								fill(L.tipDensity, { v: fmt(lang, pop.pdf(hx), 3) })
							]}
						/>
					{/if}
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hover1} />
			{/snippet}
		</Chart>
	</section>

	<section class="block">
		<h3>{L.meansTitle}</h3>
		<dl class="stats tabular">
			<div>
				<dt>{L.count}</dt>
				<dd>{means.length.toLocaleString(lang)}</dd>
			</div>
			<div>
				<dt>{L.meanOfMeans}</dt>
				<dd>{means.length ? f3(mean(means)) : '–'}</dd>
			</div>
			<div class="pair">
				<dt>{L.sdMeans} vs. {L.se}</dt>
				<dd>{f3(sdMeans)} <span class="vs">vs.</span> {f3(se)}</dd>
			</div>
			<div>
				<dt>{L.skew}</dt>
				<dd>{f2(skewness)}</dd>
			</div>
		</dl>
		<div class="legendrow">
			<Legend
				items={[
					{ label: L.meansLegend, color: 'var(--series-1)' },
					...(showCurve ? [{ label: L.curveLegend, color: 'var(--series-2)' }] : []),
					{ label: L.muLegend, color: 'var(--ink-2)', dashed: true },
					...(lastMean !== null ? [{ label: L.lastLegend, color: 'var(--ink)' }] : [])
				]}
			/>
			<label class="check">
				<input type="checkbox" bind:checked={showCurve} />
				<span>{L.showCurve}</span>
			</label>
		</div>
		<Chart label={L.chart2} height={260}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain(domain).range([0, innerWidth])}
				{@const peak = Math.max(
					normalFn(mu),
					...meanBins.map((b) => b.count),
					pop.discrete ? 0 : 0.05
				)}
				{@const y = scaleLinear()
					.domain([0, peak * 1.15])
					.range([innerHeight, 0])}
				{@const bi =
					hover2 === null ? -1 : meanBins.findIndex((b) => hover2! >= b.x0 && hover2! < b.x1)}

				<AxisY scale={y} {innerWidth} label={L.yDensity} format={(v) => fmt(lang, v, 2)} />
				<AxisX scale={x} {innerHeight} label={L.xAxisMeans} format={(v) => fmt(lang, v, 0)} />
				<g opacity={0.8}>
					<Histogram bins={meanBins} xScale={x} yScale={y} color="var(--series-1)" />
				</g>
				{#if showCurve}
					<DensityCurve fn={normalFn} xScale={x} yScale={y} color="var(--series-2)" />
				{/if}
				<RuleX value={mu} xScale={x} {innerHeight} color="var(--ink-2)" />
				{#if lastMean !== null}
					<RuleX value={lastMean} xScale={x} {innerHeight} dashed={false} color="var(--ink)" />
				{/if}
				{#if bi >= 0}
					{@const b = meanBins[bi]}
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
						y={Math.max(30, y(b.count) - 10)}
						{innerWidth}
						lines={[
							fill(L.tipRange, { a: fmt(lang, b.x0, 2), b: fmt(lang, b.x1, 2) }),
							fill(L.tipCount, { k: b.k }),
							fill(L.tipDensity, { v: fmt(lang, b.count, 3) })
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hover2} />
			{/snippet}
		</Chart>
		{#if !means.length}
			<p class="hint">{L.none}</p>
		{/if}
	</section>
</div>

<PythonPanel code={python({ pop: popId, n, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
	}
	.field {
		display: grid;
		gap: 0.25rem;
		max-width: 100%;
	}
	.label {
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.field :global(.seg) {
		max-width: 100%;
		overflow-x: auto;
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
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
		gap: 0.5rem;
		margin: 0;
	}
	.stats div {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.4rem 0.75rem;
	}
	.stats .pair {
		grid-column: span 2;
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
	.vs {
		font-size: 0.85rem;
		font-weight: 400;
		color: var(--ink-2);
	}
	.legendrow {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.5rem 1rem;
		align-items: center;
	}
	.check {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.85rem;
		cursor: pointer;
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
	@media (max-width: 640px) {
		.stats .pair {
			grid-column: span 1;
		}
	}
</style>
