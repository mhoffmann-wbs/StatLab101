<script lang="ts">
	import { untrack } from 'svelte';
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { summarize } from '#lib/stats/tests.ts';
	import { meanCI } from '#lib/stats/intervals.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import IntervalStack from '#lib/viz/IntervalStack.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const MU = 200;
	const SIGMA = 8;
	const SHOWN = 100;
	const MAX_SAMPLES = 2000;
	const DOMAIN: [number, number] = [180, 220];

	const text = {
		en: {
			n: 'Sample size n (cups per sample)',
			level: 'Confidence level',
			draw: 'Draw {k} samples',
			drawOne: 'Draw 1 sample',
			samples: 'Samples drawn',
			contain: 'Contain μ',
			coverage: 'Coverage',
			target: 'Level',
			width: 'Average width',
			ml: 'ml',
			truth: 'μ = 200 ml',
			axis: 'Fill amount (ml)',
			legendHit: 'contains μ',
			legendMiss: 'misses μ',
			caption: 'The {k} most recent intervals, newest on top. Dot = sample mean x̄.',
			clipped: 'Some intervals extend beyond the axis and are cut off.',
			empty: 'Draw a sample to get started.',
			range: 'Interval',
			mean: 'Sample mean',
			chart: 'Confidence intervals from repeated samples compared with the true mean'
		},
		de: {
			n: 'Stichprobengröße n (Tassen pro Stichprobe)',
			level: 'Konfidenzniveau',
			draw: '{k} Stichproben ziehen',
			drawOne: '1 Stichprobe ziehen',
			samples: 'Gezogene Stichproben',
			contain: 'Enthalten μ',
			coverage: 'Überdeckung',
			target: 'Niveau',
			width: 'Mittlere Breite',
			ml: 'ml',
			truth: 'μ = 200 ml',
			axis: 'Füllmenge (ml)',
			legendHit: 'enthält μ',
			legendMiss: 'verfehlt μ',
			caption: 'Die {k} neuesten Intervalle, das neueste oben. Punkt = Stichprobenmittel x̄.',
			clipped: 'Einige Intervalle ragen über die Achse hinaus und sind abgeschnitten.',
			empty: 'Ziehe eine Stichprobe, um zu beginnen.',
			range: 'Intervall',
			mean: 'Stichprobenmittel',
			chart: 'Konfidenzintervalle aus wiederholten Stichproben im Vergleich zum wahren Mittelwert'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);

	let n = $state(10);
	let level = $state(0.95);
	let seed = $state(42);
	// Raw samples are stored; the intervals are recomputed whenever the level changes.
	let samples = $state.raw<Float64Array[]>([]);
	let rng: Rng = createRng(42);
	let hover = $state<number | null>(null);

	const levelOptions = [0.8, 0.9, 0.95, 0.99].map((v) => ({
		value: v,
		label: `${Math.round(v * 100)} %`
	}));

	function draw(k: number) {
		const add = Math.min(k, MAX_SAMPLES - samples.length);
		const fresh = Array.from({ length: add }, () =>
			Float64Array.from({ length: n }, () => rng.normal(MU, SIGMA))
		);
		samples = [...samples, ...fresh];
	}
	function reset() {
		samples = [];
		hover = null;
		rng = createRng(seed);
	}
	function newRun() {
		seed = randomSeed();
		reset();
	}
	// A different n needs different samples, so start over.
	$effect(() => {
		void n;
		untrack(reset);
	});

	const all = $derived(
		samples.map((s) => {
			const sum = summarize(s);
			const [lo, hi] = meanCI(sum, level);
			return { lo, hi, est: sum.mean, hit: lo <= MU && MU <= hi };
		})
	);
	const total = $derived(all.length);
	const hits = $derived(all.filter((d) => d.hit).length);
	const avgWidth = $derived(total ? all.reduce((a, d) => a + (d.hi - d.lo), 0) / total : NaN);
	const shown = $derived(all.slice(-SHOWN).reverse());
	const clipped = $derived(shown.some((d) => d.lo < DOMAIN[0] || d.hi > DOMAIN[1]));
	const clampX = (v: number) => Math.min(DOMAIN[1], Math.max(DOMAIN[0], v));
	const pct = (v: number) => `${fmt(lang, v * 100, 1)} %`;
</script>

<div class="panel sim">
	<div class="controls">
		<Slider label={L.n} bind:value={n} min={3} max={200} step={1} format={(v) => String(v)} />
		<div class="level">
			<span class="lbl">{L.level}</span>
			<SegmentedControl label={L.level} options={levelOptions} bind:value={level} />
		</div>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={() => draw(1)}>{L.drawOne}</Button>
		<Button onclick={() => draw(20)}>{L.draw.replace('{k}', '20')}</Button>
		<Button onclick={() => draw(100)}>{L.draw.replace('{k}', '100')}</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<dl class="stats tabular">
		<div>
			<dt>{L.samples}</dt>
			<dd>{total}</dd>
		</div>
		<div>
			<dt>{L.contain}</dt>
			<dd>{total ? `${hits} / ${total}` : '–'}</dd>
		</div>
		<div>
			<dt>{L.coverage} ({L.target} {Math.round(level * 100)} %)</dt>
			<dd>{total ? pct(hits / total) : '–'}</dd>
		</div>
		<div>
			<dt>{L.width}</dt>
			<dd>{total ? `${fmt(lang, avgWidth, 1)} ${L.ml}` : '–'}</dd>
		</div>
	</dl>

	<Chart label={L.chart} height={420} margin={{ top: 28, right: 16, bottom: 44, left: 16 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain(DOMAIN).range([0, innerWidth])}
			{@const step = innerHeight / Math.max(shown.length, 1)}
			{@const drawn = shown.map((d) => ({
				...d,
				lo: clampX(d.lo),
				hi: clampX(d.hi),
				est: clampX(d.est)
			}))}
			<AxisX scale={x} {innerHeight} label={L.axis} format={(v) => fmt(lang, v, 0)} />
			<IntervalStack intervals={drawn} xScale={x} {innerHeight} truth={MU} />
			<text class="truth" x={x(MU)} y={-10} text-anchor="middle">{L.truth}</text>
			{#if hover !== null && shown[hover]}
				{@const d = shown[hover]}
				{@const hy = (hover + 0.5) * step}
				<rect x={0} y={hover * step} width={innerWidth} height={step} class="row" />
				<Tooltip
					x={x(clampX(d.est))}
					y={hy}
					{innerWidth}
					lines={[
						`${L.range}: ${fmt(lang, d.lo, 1)} – ${fmt(lang, d.hi, 1)} ${L.ml}`,
						`${L.mean}: ${fmt(lang, d.est, 1)} ${L.ml}`,
						d.hit ? L.legendHit : L.legendMiss
					]}
				/>
			{/if}
			<rect
				width={innerWidth}
				height={innerHeight}
				fill="transparent"
				role="presentation"
				style="touch-action: pan-y"
				onpointermove={(e) => {
					const box = e.currentTarget.getBoundingClientRect();
					const i = Math.floor(((e.clientY - box.top) / box.height) * shown.length);
					hover = i >= 0 && i < shown.length ? i : null;
				}}
				onpointerleave={() => (hover = null)}
			/>
		{/snippet}
	</Chart>

	<ul class="legend">
		<li><span class="sw hit"></span>{L.legendHit}</li>
		<li><span class="sw miss"></span>{L.legendMiss}</li>
	</ul>
	<p class="note">
		{total ? L.caption.replace('{k}', String(Math.min(total, SHOWN))) : L.empty}
		{#if clipped}{L.clipped}{/if}
	</p>
</div>

<PythonPanel code={python({ n, level, count: Math.max(total, 100), seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: minmax(200px, 1fr) auto;
		gap: 1rem 1.5rem;
		align-items: end;
	}
	.level {
		display: grid;
		gap: 0.3rem;
	}
	.lbl {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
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
		font-size: 1.25rem;
		font-weight: 600;
	}
	.truth {
		font-size: 12px;
		fill: var(--ink-2);
	}
	.row {
		fill: var(--ink);
		opacity: 0.07;
		pointer-events: none;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.sw {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		display: inline-block;
	}
	.sw.hit {
		background: var(--series-1);
	}
	.sw.miss {
		background: var(--surface);
		border: 2px solid var(--critical);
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
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
