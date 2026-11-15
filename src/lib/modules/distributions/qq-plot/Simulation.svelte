<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { mean, normalQQ, quantile, sd } from '#lib/stats/descriptive.ts';
	import { normal } from '#lib/stats/distributions.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Area from '#lib/viz/Area.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import { MEAN, SD, SHAPES, blendedQuantile, draw, type Shape } from './shapes.ts';

	const Z_MAX = 3.5; // x axis of the Q-Q plot
	const ENVELOPE_RUNS = 200;

	const text = {
		en: {
			variable: 'A sample of measurements',
			shape: 'Shape',
			normal: 'Normal',
			skewed: 'Right-skewed',
			heavy: 'Heavy tails',
			light: 'Light tails',
			bimodal: 'Two peaks',
			strength: 'Distance from normal',
			n: 'Sample size n',
			draw: 'Draw sample',
			envelope: 'Show where normal data of this size would fall',
			histTitle: 'Histogram',
			qqTitle: 'Normal Q-Q plot',
			value: 'Value',
			density: 'Density (% per unit)',
			zAxis: 'Normal quantile z',
			sorted: 'Sorted values',
			sample: 'sample',
			fitted: 'fitted normal curve',
			points: 'data',
			refLine: 'reference line (through Q1 and Q3)',
			band: '95 % of normal samples',
			tipRank: 'value no. {i} of {n} (sorted): {v}',
			tipPos: 'position (i − 0.5) / n = {p}',
			tipZ: 'normal quantile z = {z}',
			tipLine: 'reference line there: {y}',
			chartHist:
				'Histogram of the sample with a normal curve that has the sample mean and standard deviation',
			chartQQ:
				'Normal Q-Q plot: the sorted sample values against the quantiles of the standard normal distribution, with a reference line',
			patterns: 'What the patterns look like',
			patternsHint:
				'Each picture shows the Q-Q curve of a very large sample of that shape. Click one to select it at full strength.',
			mini: 'Q-Q curve of the {shape} shape'
		},
		de: {
			variable: 'Eine Stichprobe von Messwerten',
			shape: 'Form',
			normal: 'Normal',
			skewed: 'Rechtsschief',
			heavy: 'Schwere Ränder',
			light: 'Leichte Ränder',
			bimodal: 'Zwei Gipfel',
			strength: 'Abstand von normal',
			n: 'Stichprobengröße n',
			draw: 'Stichprobe ziehen',
			envelope: 'Zeigen, wo normalverteilte Daten dieser Größe liegen würden',
			histTitle: 'Histogramm',
			qqTitle: 'Normal-Q-Q-Plot',
			value: 'Wert',
			density: 'Dichte (% pro Einheit)',
			zAxis: 'Quantil der Normalverteilung z',
			sorted: 'Sortierte Werte',
			sample: 'Stichprobe',
			fitted: 'angepasste Normalverteilung',
			points: 'Daten',
			refLine: 'Referenzgerade (durch Q1 und Q3)',
			band: '95 % normalverteilter Stichproben',
			tipRank: 'Wert Nr. {i} von {n} (sortiert): {v}',
			tipPos: 'Position (i − 0,5) / n = {p}',
			tipZ: 'Quantil der Normalverteilung z = {z}',
			tipLine: 'Referenzgerade dort: {y}',
			chartHist:
				'Histogramm der Stichprobe mit einer Normalverteilungskurve mit dem Mittelwert und der Standardabweichung der Stichprobe',
			chartQQ:
				'Normal-Q-Q-Plot: die sortierten Werte der Stichprobe gegen die Quantile der Standardnormalverteilung, mit einer Referenzgeraden',
			patterns: 'So sehen die Muster aus',
			patternsHint:
				'Jedes Bild zeigt die Q-Q-Kurve einer sehr großen Stichprobe dieser Form. Klicke eines an, um es mit voller Stärke auszuwählen.',
			mini: 'Q-Q-Kurve der Form „{shape}“'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const num = (v: number, d = 1) => fmt(lang, v, d);

	let shape = $state<Shape>('skewed');
	let strengthPct = $state(60);
	let n = $state(100);
	let showEnvelope = $state(false);
	let seed = $state(42);
	let draws = $state(0);
	let hoverZ = $state<number | null>(null);

	const strength = $derived(shape === 'normal' ? 0 : strengthPct / 100);
	const sampleSeed = $derived(seed + draws);
	const values = $derived.by(() => {
		const rng = createRng(sampleSeed);
		return Array.from({ length: n }, () => draw(shape, strength, rng));
	});
	const qq = $derived(normalQQ(values));
	const lineAt = (z: number) => qq.intercept + qq.slope * z;

	// Band of normal samples, rank by rank: simulate standard normal samples of size n, sort each,
	// take the 2.5 % and 97.5 % quantile per rank and map them onto the reference line.
	const envelope = $derived.by(() => {
		if (!showEnvelope) return null;
		const rng = createRng(1);
		const sims = Array.from({ length: ENVELOPE_RUNS }, () =>
			Array.from({ length: n }, () => rng.normal()).sort((a, b) => a - b)
		);
		return qq.points.map((p, i) => {
			const col = sims.map((s) => s[i]);
			return {
				x: p.theoretical,
				y0: lineAt(quantile(col, 0.025)),
				y1: lineAt(quantile(col, 0.975))
			};
		});
	});

	const stats = $derived({ mean: mean(values), sd: sd(values) });
	const fitted = $derived(normal(stats.mean, stats.sd));

	// Axes grow with the data (heavy tails can reach far out) but never shrink below ±4 sd.
	const yDomain = $derived.by((): [number, number] => {
		const lo = Math.min(qq.points[0].sample, MEAN - 4 * SD, ...(envelope ?? []).map((e) => e.y0));
		const hi = Math.max(
			qq.points[n - 1].sample,
			MEAN + 4 * SD,
			...(envelope ?? []).map((e) => e.y1)
		);
		const pad = (hi - lo) * 0.04;
		return [lo - pad, hi + pad];
	});
	const bins = $derived(
		binValues(values, 30, yDomain).map((b) => ({
			...b,
			count: b.count / (n * (b.x1 - b.x0))
		}))
	);
	const histMax = $derived(Math.max(fitted.pdf(stats.mean), ...bins.map((b) => b.count)) * 1.12);

	const hover = $derived.by(() => {
		if (hoverZ === null) return null;
		let best = 0;
		for (let i = 1; i < n; i++)
			if (
				Math.abs(qq.points[i].theoretical - hoverZ) < Math.abs(qq.points[best].theoretical - hoverZ)
			)
				best = i;
		return { i: best, ...qq.points[best] };
	});

	function newRun() {
		seed = randomSeed();
		draws = 0;
	}

	const shapeOptions = $derived(SHAPES.map((s) => ({ value: s, label: L[s] })));

	// Mini Q-Q curves of the population (no sampling noise), standardised.
	const miniCurve = (s: Shape) =>
		Array.from({ length: 99 }, (_, k) => {
			const p = (k + 1) / 100;
			return { x: normal().quantile(p), y: (blendedQuantile(s, 1, p) - MEAN) / SD };
		});
	// Reference line of a mini curve through its quartiles, as in the main plot.
	const miniLine = (s: Shape) => {
		const zq = normal().quantile(0.75);
		const q1 = (blendedQuantile(s, 1, 0.25) - MEAN) / SD;
		const q3 = (blendedQuantile(s, 1, 0.75) - MEAN) / SD;
		const slope = (q3 - q1) / (2 * zq);
		const at = (x: number) => q1 + slope * (x + zq);
		return [
			{ x: -2.6, y: at(-2.6) },
			{ x: 2.6, y: at(2.6) }
		];
	};
	function pick(s: Shape) {
		shape = s;
		if (s !== 'normal') strengthPct = 100;
	}

	const M = { top: 12, right: 16, bottom: 44, left: 52 };
</script>

<div class="panel sim">
	<p class="scenario">{L.variable}</p>
	<div class="controls">
		<div class="seg">
			<span class="label">{L.shape}</span>
			<SegmentedControl label={L.shape} options={shapeOptions} bind:value={shape} />
		</div>
		<div class="sliders">
			{#if shape !== 'normal'}
				<Slider
					label={L.strength}
					bind:value={strengthPct}
					min={0}
					max={100}
					step={5}
					format={(v) => `${v} %`}
				/>
			{/if}
			<Slider
				label={L.n}
				bind:value={n}
				min={10}
				max={1000}
				step={10}
				format={(v) => v.toLocaleString(lang)}
			/>
		</div>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={() => draws++}>{L.draw}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		<label class="check">
			<input type="checkbox" bind:checked={showEnvelope} />
			<span>{L.envelope}</span>
		</label>
	</div>

	<div class="charts">
		<section>
			<h3>{L.histTitle}</h3>
			<Legend
				items={[
					{ label: L.sample, color: 'var(--series-1)', kind: 'swatch' },
					{ label: L.fitted, color: 'var(--series-2)' }
				]}
			/>
			<Chart label={L.chartHist} height={300} margin={M}>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear().domain(yDomain).range([0, innerWidth])}
					{@const y = scaleLinear().domain([0, histMax]).range([innerHeight, 0])}
					<AxisY scale={y} {innerWidth} label={L.density} format={(v) => fmt(lang, v * 100, 1)} />
					<AxisX scale={x} {innerHeight} label={L.value} format={(v) => String(v)} />
					<Histogram {bins} xScale={x} yScale={y} color="var(--series-1)" />
					<DensityCurve fn={fitted.pdf} xScale={x} yScale={y} color="var(--series-2)" />
					{#if hover}
						<RuleX value={hover.sample} xScale={x} {innerHeight} color="var(--ink)" />
					{/if}
				{/snippet}
			</Chart>
		</section>

		<section>
			<h3>{L.qqTitle}</h3>
			<Legend
				items={[
					{ label: L.points, color: 'var(--series-1)', kind: 'dot' },
					{ label: L.refLine, color: 'var(--series-2)' },
					...(showEnvelope
						? [{ label: L.band, color: 'var(--ink-2)', kind: 'swatch' as const, opacity: 0.2 }]
						: [])
				]}
			/>
			<Chart label={L.chartQQ} height={300} margin={M}>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear().domain([-Z_MAX, Z_MAX]).range([0, innerWidth])}
					{@const y = scaleLinear().domain(yDomain).range([innerHeight, 0])}
					<AxisY scale={y} {innerWidth} label={L.sorted} format={(v) => String(v)} />
					<AxisX scale={x} {innerHeight} label={L.zAxis} format={(v) => fmt(lang, v, 0)} />
					{#if envelope}
						<Area data={envelope} xScale={x} yScale={y} color="var(--ink-2)" opacity={0.2} />
					{/if}
					<Line
						points={[
							{ x: -Z_MAX, y: lineAt(-Z_MAX) },
							{ x: Z_MAX, y: lineAt(Z_MAX) }
						]}
						xScale={x}
						yScale={y}
						color="var(--series-2)"
					/>
					{#each qq.points as p, i (i)}
						<circle
							cx={x(p.theoretical)}
							cy={y(p.sample)}
							r={hover?.i === i ? 5 : n > 300 ? 2.2 : 3}
							fill={hover?.i === i ? 'var(--ink)' : 'var(--series-1)'}
							fill-opacity={hover?.i === i ? 1 : 0.75}
						/>
					{/each}
					{#if hover}
						<Tooltip
							x={x(hover.theoretical)}
							y={y(hover.sample) - 8}
							{innerWidth}
							lines={[
								fill(L.tipRank, { i: hover.i + 1, n, v: num(hover.sample) }),
								fill(L.tipPos, { p: fmt(lang, (hover.i + 0.5) / n, 3) }),
								fill(L.tipZ, { z: fmt(lang, hover.theoretical, 2) }),
								fill(L.tipLine, { y: num(lineAt(hover.theoretical)) })
							]}
						/>
					{/if}
					<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverZ} />
				{/snippet}
			</Chart>
		</section>
	</div>

	<section>
		<h3>{L.patterns}</h3>
		<div class="minis">
			{#each SHAPES as s (s)}
				<button
					type="button"
					class="mini"
					class:active={s === shape}
					aria-pressed={s === shape}
					onclick={() => pick(s)}
				>
					<span class="mini-name">{L[s]}</span>
					<Chart
						label={fill(L.mini, { shape: L[s] })}
						height={80}
						margin={{ top: 4, right: 4, bottom: 4, left: 4 }}
					>
						{#snippet children({ innerWidth, innerHeight })}
							{@const x = scaleLinear().domain([-2.6, 2.6]).range([0, innerWidth])}
							{@const y = scaleLinear().domain([-3, 3.8]).range([innerHeight, 0])}
							<Line
								points={miniLine(s)}
								xScale={x}
								yScale={y}
								color="var(--series-2)"
								dashed
								width={1}
							/>
							<Line
								points={miniCurve(s)}
								xScale={x}
								yScale={y}
								color={s === shape ? 'var(--series-1)' : 'var(--ink)'}
							/>
						{/snippet}
					</Chart>
				</button>
			{/each}
		</div>
		<p class="hint">{L.patternsHint}</p>
	</section>
</div>

<PythonPanel code={python({ shape, strength, n, envelope: showEnvelope, seed: sampleSeed })} />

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
		gap: 0.75rem;
	}
	.sliders {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 0.75rem 1.5rem;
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
	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 1.25rem;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.9rem;
	}
	.charts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 1rem 1.5rem;
	}
	section {
		display: grid;
		gap: 0.4rem;
		min-width: 0;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0;
	}
	.minis {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 0.5rem;
	}
	.mini {
		display: grid;
		gap: 0.2rem;
		text-align: left;
		font: inherit;
		color: inherit;
		background: var(--surface-2);
		border: 2px solid transparent;
		border-radius: 8px;
		padding: 0.4rem 0.5rem;
		cursor: pointer;
	}
	.mini.active {
		border-color: var(--series-1);
	}
	.mini-name {
		font-size: 0.85rem;
		font-weight: 600;
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	@media (max-width: 640px) {
		.minis {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
