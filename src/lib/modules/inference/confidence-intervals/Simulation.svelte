<script lang="ts">
	import { untrack } from 'svelte';
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { summarize } from '#lib/stats/tests.ts';
	import { meanCI, proportionWald, proportionWilson } from '#lib/stats/intervals.ts';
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
	const MEAN_DOMAIN: [number, number] = [180, 220];
	const RATE_NS = [20, 50, 100, 500, 2000];

	const text = {
		en: {
			example: 'Example',
			exMean: 'Coffee machine (mean)',
			exRate: 'Conversion rate',
			p: 'True conversion rate p',
			nRate: 'Visitors n per sample',
			method: 'Method',
			wald: 'Wald (p̂ ± z·SE)',
			wilson: 'Wilson',
			covWald: 'Coverage Wald',
			covWilson: 'Coverage Wilson',
			zero: 'Samples with 0 conversions: {k} of {t}.',
			truthRate: 'p = {p}',
			axisRate: 'Conversion rate (%)',
			captionRate: 'The {k} most recent intervals, newest on top. Dot = observed rate p̂.',
			rate: 'Observed rate',
			conv: 'Conversions',
			chartRate:
				'Confidence intervals for a conversion rate from repeated samples compared with the true rate',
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
			legendHitP: 'contains p',
			legendMissP: 'misses p',
			caption: 'The {k} most recent intervals, newest on top. Dot = sample mean x̄.',
			clipped: 'Some intervals extend beyond the axis and are cut off.',
			empty: 'Draw a sample to get started.',
			range: 'Interval',
			mean: 'Sample mean',
			chart: 'Confidence intervals from repeated samples compared with the true mean'
		},
		de: {
			example: 'Beispiel',
			exMean: 'Kaffeemaschine (Mittelwert)',
			exRate: 'Conversion-Rate',
			p: 'Wahre Conversion-Rate p',
			nRate: 'Besucher n pro Stichprobe',
			method: 'Methode',
			wald: 'Wald (p̂ ± z·SE)',
			wilson: 'Wilson',
			covWald: 'Überdeckung Wald',
			covWilson: 'Überdeckung Wilson',
			zero: 'Stichproben mit 0 Conversions: {k} von {t}.',
			truthRate: 'p = {p}',
			axisRate: 'Conversion-Rate (%)',
			captionRate: 'Die {k} neuesten Intervalle, das neueste oben. Punkt = beobachtete Rate p̂.',
			rate: 'Beobachtete Rate',
			conv: 'Conversions',
			chartRate:
				'Konfidenzintervalle für eine Conversion-Rate aus wiederholten Stichproben im Vergleich zur wahren Rate',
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
			legendHitP: 'enthält p',
			legendMissP: 'verfehlt p',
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

	type Example = 'mean' | 'rate';
	type Method = 'wald' | 'wilson';
	let example = $state<Example>('mean');
	let n = $state(10);
	let pPct = $state(5);
	let nRate = $state(50);
	let method = $state<Method>('wald');
	let level = $state(0.95);
	let seed = $state(42);
	// Raw samples are stored; the intervals are recomputed whenever the level changes.
	let samples = $state.raw<Float64Array[]>([]);
	// Rate example: raw conversion counts (one per simulated sample of nRate visitors).
	let counts = $state.raw<number[]>([]);
	let rng: Rng = createRng(42);
	let hover = $state<number | null>(null);

	const levelOptions = [0.8, 0.9, 0.95, 0.99].map((v) => ({
		value: v,
		label: `${Math.round(v * 100)} %`
	}));

	const exampleOptions = $derived([
		{ value: 'mean' as Example, label: L.exMean },
		{ value: 'rate' as Example, label: L.exRate }
	]);
	const methodOptions = $derived([
		{ value: 'wald' as Method, label: L.wald },
		{ value: 'wilson' as Method, label: L.wilson }
	]);
	const nOptions = RATE_NS.map((v) => ({ value: v, label: v.toLocaleString(currentLang()) }));

	function draw(k: number) {
		if (example === 'rate') {
			const add = Math.min(k, MAX_SAMPLES - counts.length);
			const fresh = Array.from({ length: add }, () => rng.binomial(nRate, pPct / 100));
			counts = [...counts, ...fresh];
			return;
		}
		const add = Math.min(k, MAX_SAMPLES - samples.length);
		const fresh = Array.from({ length: add }, () =>
			Float64Array.from({ length: n }, () => rng.normal(MU, SIGMA))
		);
		samples = [...samples, ...fresh];
	}
	function reset() {
		samples = [];
		counts = [];
		hover = null;
		rng = createRng(seed);
	}
	function newRun() {
		seed = randomSeed();
		reset();
	}
	// A different example, n or p needs different samples, so start over.
	$effect(() => {
		void example;
		void n;
		void nRate;
		void pPct;
		untrack(reset);
	});

	const intervalFor = (c: number, m: Method): [number, number] =>
		(m === 'wald' ? proportionWald : proportionWilson)(c, nRate, level);
	const rateAll = $derived(
		counts.map((c) => {
			const p = pPct / 100;
			const w = intervalFor(c, 'wald');
			const wi = intervalFor(c, 'wilson');
			const hitW = w[0] <= p && p <= w[1];
			const hitWi = wi[0] <= p && p <= wi[1];
			const [lo, hi] = method === 'wald' ? w : wi;
			return {
				lo: lo * 100,
				hi: hi * 100,
				est: (c / nRate) * 100,
				hit: method === 'wald' ? hitW : hitWi,
				hitW,
				hitWi,
				c
			};
		})
	);
	const meanAll = $derived(
		samples.map((s) => {
			const sum = summarize(s);
			const [lo, hi] = meanCI(sum, level);
			return { lo, hi, est: sum.mean, hit: lo <= MU && MU <= hi };
		})
	);
	const isRate = $derived(example === 'rate');
	const all = $derived(isRate ? rateAll : meanAll);
	const total = $derived(all.length);
	const hits = $derived(all.filter((d) => d.hit).length);
	const hitsW = $derived(rateAll.filter((d) => d.hitW).length);
	const hitsWi = $derived(rateAll.filter((d) => d.hitWi).length);
	const zeros = $derived(counts.filter((c) => c === 0).length);
	const avgWidth = $derived(total ? all.reduce((a, d) => a + (d.hi - d.lo), 0) / total : NaN);
	const shown = $derived(all.slice(-SHOWN).reverse());
	// Rate example: x-axis in %, a little room below 0 so negative Wald limits are visible.
	const domain = $derived<[number, number]>(
		isRate ? [-5, Math.min(100, Math.max(20, 5 * Math.ceil((pPct * 2.5) / 5)))] : MEAN_DOMAIN
	);
	const truth = $derived(isRate ? pPct : MU);
	const clipped = $derived(shown.some((d) => d.lo < domain[0] || d.hi > domain[1]));
	const clampX = (v: number) => Math.min(domain[1], Math.max(domain[0], v));
	const pct = (v: number) => `${fmt(lang, v * 100, 1)} %`;
	const covText = (h: number) => (total ? `${pct(h / total)} (${h} / ${total})` : '–');
</script>

<div class="panel sim">
	<div class="example">
		<span class="lbl">{L.example}</span>
		<SegmentedControl label={L.example} options={exampleOptions} bind:value={example} />
	</div>
	<div class="controls">
		{#if isRate}
			<Slider
				label={L.p}
				bind:value={pPct}
				min={1}
				max={50}
				step={1}
				format={(v) => `${fmt(lang, v, 0)} %`}
			/>
			<div class="level">
				<span class="lbl">{L.nRate}</span>
				<SegmentedControl label={L.nRate} options={nOptions} bind:value={nRate} />
			</div>
			<div class="level">
				<span class="lbl">{L.method}</span>
				<SegmentedControl label={L.method} options={methodOptions} bind:value={method} />
			</div>
		{:else}
			<Slider label={L.n} bind:value={n} min={3} max={200} step={1} format={(v) => String(v)} />
		{/if}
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
		{#if isRate}
			<div>
				<dt>{L.covWald} ({Math.round(level * 100)} %)</dt>
				<dd>{covText(hitsW)}</dd>
			</div>
			<div>
				<dt>{L.covWilson} ({Math.round(level * 100)} %)</dt>
				<dd>{covText(hitsWi)}</dd>
			</div>
			<div>
				<dt>{L.width}</dt>
				<dd>{total ? `${fmt(lang, avgWidth, 1)} ${lang === 'de' ? '%-Pkt.' : 'pp'}` : '–'}</dd>
			</div>
		{:else}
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
		{/if}
	</dl>

	<Chart
		label={isRate ? L.chartRate : L.chart}
		height={420}
		margin={{ top: 28, right: 16, bottom: 44, left: 16 }}
	>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain(domain).range([0, innerWidth])}
			{@const step = innerHeight / Math.max(shown.length, 1)}
			{@const drawn = shown.map((d) => ({
				...d,
				lo: clampX(d.lo),
				hi: clampX(d.hi),
				est: clampX(d.est)
			}))}
			<AxisX
				scale={x}
				{innerHeight}
				label={isRate ? L.axisRate : L.axis}
				format={(v) => fmt(lang, v, 0)}
			/>
			<IntervalStack intervals={drawn} xScale={x} {innerHeight} {truth} />
			<text class="truth" x={x(truth)} y={-10} text-anchor="middle"
				>{isRate ? L.truthRate.replace('{p}', `${fmt(lang, pPct, 0)} %`) : L.truth}</text
			>
			{#if hover !== null && shown[hover]}
				{@const d = shown[hover]}
				{@const hy = (hover + 0.5) * step}
				<rect x={0} y={hover * step} width={innerWidth} height={step} class="row" />
				<Tooltip
					x={x(clampX(d.est))}
					y={hy}
					{innerWidth}
					lines={isRate
						? [
								`${L.range}: ${fmt(lang, d.lo, 1)} – ${fmt(lang, d.hi, 1)} %`,
								`${L.conv}: ${'c' in d ? d.c : ''} / ${nRate.toLocaleString(lang)}`,
								`${L.rate}: ${fmt(lang, d.est, 1)} %`,
								d.hit ? L.legendHitP : L.legendMissP
							]
						: [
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
		<li><span class="sw hit"></span>{isRate ? L.legendHitP : L.legendHit}</li>
		<li><span class="sw miss"></span>{isRate ? L.legendMissP : L.legendMiss}</li>
	</ul>
	<p class="note">
		{total
			? (isRate ? L.captionRate : L.caption).replace('{k}', String(Math.min(total, SHOWN)))
			: L.empty}
		{#if clipped}{L.clipped}{/if}
		{#if isRate && zeros > 0}
			{L.zero.replace('{k}', String(zeros)).replace('{t}', String(total))}
		{/if}
	</p>
</div>

<PythonPanel
	code={python({
		example,
		n: isRate ? nRate : n,
		level,
		count: Math.max(total, 100),
		seed,
		p: pPct / 100,
		method
	})}
/>

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.example {
		display: grid;
		gap: 0.3rem;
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
