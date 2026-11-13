<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { studentT } from '#lib/stats/distributions.ts';
	import { criticalValues, summarize, twoSampleTTest, type TTestResult } from '#lib/stats/tests.ts';
	import { median, quantile } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import NumberInput from '#lib/ui/NumberInput.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const REPEATS = 1000;
	const ALPHA = 0.05;
	const N_OPTIONS = [
		50, 75, 100, 150, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000
	];
	const REV_BINS = 30;
	const T_SPAN = 5;
	const T_BIN = 0.4;

	const text = {
		en: {
			rate: 'Conversion rate (A and B)',
			sigma: 'Skewness / spread of order values σ',
			n: 'Users per group n',
			aov: 'Average order value A',
			uplift: 'Order value uplift of B',
			truth: 'True mean revenue per user',
			run: 'Run experiment',
			repeat: 'Repeat {k} experiments',
			reset: 'Clear repetitions',
			groupA: 'A · control',
			groupB: 'B · variant',
			users: 'Users',
			buyers: 'Buyers',
			mean: 'Mean per user',
			median: 'Median per user',
			sd: 'Standard deviation',
			result: 'Welch t-test: B − A',
			diff: 'Difference of means',
			rel: 'Relative',
			ci: '95 % CI',
			tStat: 't',
			df: 'df',
			pValue: 'p-value',
			significant: 'Significant at α = {a}',
			notSignificant: 'Not significant at α = {a}',
			noTest: 'Not enough buyers to run the test (a group has no spread in its revenue).',
			nothing: '{x} % of users bought nothing (not shown).',
			tail: 'Order values above {v} are collected in the last bin.',
			noBuyers: 'Nobody bought in either group – there is nothing to show.',
			meanBuyerA: 'A: mean per buyer {v}',
			meanBuyerB: 'B: mean per buyer {v}',
			xAxis: 'Order value of buyers (€)',
			yAxis: 'Share of buyers (%)',
			tipRange: '{a} – {b}',
			tipShare: '{g}: {v} % of buyers',
			chart:
				'Overlaid histograms of the order values of buyers in group A and group B, with the mean order value per buyer',
			repTitle: 'Check by repetition: {k} A/A experiments',
			repIntro:
				'Same settings, but no real difference between the groups. How often does the t-test cry “significant” anyway?',
			repNone: 'Press “Repeat {k} experiments” to compare.',
			fpr: 'False-positive rate',
			fprSub: '{x} of {n} A/A experiments were significant – should be ≈ 5 %',
			lowHigh: 'B significantly lower: {l} % · B significantly higher: {h} %',
			undefinedRuns: '{x} runs had no valid test and count as not significant.',
			medianDf: 'median df',
			tDensity: 't distribution (df ≈ {df})',
			simT: 'simulated t statistics',
			critical: 'critical values for α = 0.05',
			tAxis: 'Welch t statistic',
			tYAxis: 'Density',
			tipT: 't: {a} to {b}',
			tipSim: 'simulated {v}',
			tipTheory: 't distribution {v}',
			tChart:
				'Histogram of Welch t statistics from simulated A/A experiments compared with the t distribution and its critical values'
		},
		de: {
			rate: 'Conversion-Rate (A und B)',
			sigma: 'Schiefe / Streuung der Bestellwerte σ',
			n: 'Nutzer pro Gruppe n',
			aov: 'Durchschnittlicher Bestellwert A',
			uplift: 'Bestellwert-Steigerung von B',
			truth: 'Wahrer mittlerer Umsatz pro Nutzer',
			run: 'Experiment durchführen',
			repeat: '{k} Experimente wiederholen',
			reset: 'Wiederholungen löschen',
			groupA: 'A · Kontrolle',
			groupB: 'B · Variante',
			users: 'Nutzer',
			buyers: 'Käufer',
			mean: 'Mittelwert pro Nutzer',
			median: 'Median pro Nutzer',
			sd: 'Standardabweichung',
			result: 'Welch-t-Test: B − A',
			diff: 'Differenz der Mittelwerte',
			rel: 'Relativ',
			ci: '95-%-KI',
			tStat: 't',
			df: 'df',
			pValue: 'p-Wert',
			significant: 'Signifikant bei α = {a}',
			notSignificant: 'Nicht signifikant bei α = {a}',
			noTest: 'Zu wenige Käufer für den Test (in einer Gruppe streut der Umsatz nicht).',
			nothing: '{x} % der Nutzer haben nichts gekauft (nicht gezeigt).',
			tail: 'Bestellwerte über {v} sind im letzten Balken zusammengefasst.',
			noBuyers: 'In keiner Gruppe hat jemand gekauft – es gibt nichts zu zeigen.',
			meanBuyerA: 'A: Mittelwert pro Käufer {v}',
			meanBuyerB: 'B: Mittelwert pro Käufer {v}',
			xAxis: 'Bestellwert der Käufer (€)',
			yAxis: 'Anteil der Käufer (%)',
			tipRange: '{a} – {b}',
			tipShare: '{g}: {v} % der Käufer',
			chart:
				'Übereinandergelegte Histogramme der Bestellwerte der Käufer in Gruppe A und Gruppe B mit dem mittleren Bestellwert pro Käufer',
			repTitle: 'Gegenprobe durch Wiederholung: {k} A/A-Experimente',
			repIntro:
				'Gleiche Einstellungen, aber kein echter Unterschied zwischen den Gruppen. Wie oft meldet der t-Test trotzdem „signifikant“?',
			repNone: 'Drücke „{k} Experimente wiederholen“, um zu vergleichen.',
			fpr: 'Falsch-positiv-Rate',
			fprSub: '{x} von {n} A/A-Experimenten waren signifikant – sollte ≈ 5 % sein',
			lowHigh: 'B signifikant niedriger: {l} % · B signifikant höher: {h} %',
			undefinedRuns: '{x} Durchläufe hatten keinen gültigen Test und zählen als nicht signifikant.',
			medianDf: 'Median-df',
			tDensity: 't-Verteilung (df ≈ {df})',
			simT: 'simulierte t-Statistiken',
			critical: 'kritische Werte für α = 0,05',
			tAxis: 'Welch-t-Statistik',
			tYAxis: 'Dichte',
			tipT: 't: {a} bis {b}',
			tipSim: 'simuliert {v}',
			tipTheory: 't-Verteilung {v}',
			tChart:
				'Histogramm der Welch-t-Statistiken aus simulierten A/A-Experimenten im Vergleich zur t-Verteilung mit ihren kritischen Werten'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let ratePct = $state(5);
	let sigma = $state(0.8);
	let nIdx = $state(N_OPTIONS.indexOf(2000));
	let aov = $state(50);
	let upliftPct = $state(10);
	let seed = $state(42);
	let runIdx = $state(0);
	let hoverX = $state<number | null>(null);
	let hoverT = $state<number | null>(null);

	// Repetition results. Not reactive inside: replaced as a whole.
	let rep = $state.raw<{
		ts: number[];
		dfs: number[];
		sig: number;
		low: number;
		high: number;
		invalid: number;
	} | null>(null);

	const n = $derived(N_OPTIONS[nIdx]);
	const c = $derived(ratePct / 100);
	const aovA = $derived(Math.max(aov, 0.01));
	const aovB = $derived(aovA * (1 + upliftPct / 100));

	const eur = (v: number) => v.toLocaleString(lang, { style: 'currency', currency: 'EUR' });
	const sgn = (v: number) => (v < 0 ? '−' : '+');
	const eurSigned = (v: number) => `${sgn(v)}${eur(Math.abs(v))}`;
	const pct = (v: number, digits = 1) => `${fmt(lang, v, digits)} %`;
	const fmtP = (p: number) => (p < 0.001 ? `< ${fmt(lang, 0.001, 3)}` : fmt(lang, p, 3));

	/** Revenue per user in one group: 0 for non-buyers, lognormal order value (mean = meanOrder) for buyers. */
	function sampleGroup(rng: Rng, size: number, meanOrder: number): Float64Array {
		const mu = Math.log(meanOrder) - (sigma * sigma) / 2;
		const values = new Float64Array(size);
		const buyers = rng.binomial(size, c);
		for (let i = 0; i < buyers; i++) values[i] = Math.exp(mu + sigma * rng.normal());
		return values;
	}
	const validTest = (r: TTestResult) => [r.t, r.df, r.pValue].every(Number.isFinite);

	// One experiment. The seed and the run counter fix the data, so the page is reproducible.
	const sample = $derived.by(() => {
		const rng = createRng(seed + runIdx * 10007);
		const a = sampleGroup(rng, n, aovA);
		const b = sampleGroup(rng, n, aovB);
		const sa = summarize(a);
		const sb = summarize(b);
		const test = twoSampleTTest(sa, sb);
		return {
			a,
			b,
			sa,
			sb,
			test: validTest(test) ? test : null,
			buyersA: a.filter((v) => v > 0).length,
			buyersB: b.filter((v) => v > 0).length,
			medA: median(a),
			medB: median(b)
		};
	});
	const significant = $derived(sample.test !== null && sample.test.pValue < ALPHA);

	function repeatExperiments() {
		const rng = createRng(seed);
		const ts: number[] = [];
		const dfs: number[] = [];
		let sig = 0;
		let low = 0;
		let high = 0;
		let invalid = 0;
		for (let i = 0; i < REPEATS; i++) {
			const r = twoSampleTTest(
				summarize(sampleGroup(rng, n, aovA)),
				summarize(sampleGroup(rng, n, aovA))
			);
			if (!validTest(r)) {
				invalid++;
				continue;
			}
			ts.push(r.t);
			dfs.push(r.df);
			if (r.pValue < ALPHA) {
				sig++;
				if (r.t < 0) low++;
				else high++;
			}
		}
		rep = { ts, dfs, sig, low, high, invalid };
	}
	// The repetition is an A/A version of the current settings, so these parameters invalidate it.
	$effect(() => {
		void [n, c, sigma, aovA, seed];
		rep = null;
	});
	function newRun() {
		seed = randomSeed();
		runIdx = 0;
	}

	// --- Revenue chart (buyers only) ---
	const buyerValues = $derived({
		a: Array.from(sample.a.filter((v) => v > 0)),
		b: Array.from(sample.b.filter((v) => v > 0))
	});
	const hasBuyers = $derived(buyerValues.a.length + buyerValues.b.length > 0);
	const cap = $derived(hasBuyers ? quantile([...buyerValues.a, ...buyerValues.b], 0.99) : 1);
	const revBins = $derived.by(() => {
		const w = cap / REV_BINS;
		const inner = Array.from({ length: REV_BINS - 1 }, (_, i) => (i + 1) * w);
		const make = (vals: number[]) =>
			binValues(
				vals.map((v) => Math.min(v, cap - w / 2)),
				inner,
				[0, cap]
			).map((b) => ({ ...b, count: vals.length ? (b.count / vals.length) * 100 : 0 }));
		return { a: make(buyerValues.a), b: make(buyerValues.b) };
	});
	const aboveCap = $derived([...buyerValues.a, ...buyerValues.b].some((v) => v > cap));
	const meanBuyer = (vals: number[]) =>
		vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : NaN;
	const mbA = $derived(meanBuyer(buyerValues.a));
	const mbB = $derived(meanBuyer(buyerValues.b));
	const zeroShare = $derived(
		((2 * n - buyerValues.a.length - buyerValues.b.length) / (2 * n)) * 100
	);
	const revYMax = $derived(
		Math.max(1, ...revBins.a.map((b) => b.count), ...revBins.b.map((b) => b.count)) * 1.15
	);
	const hoverBin = $derived(
		hoverX === null
			? -1
			: Math.min(REV_BINS - 1, Math.max(0, Math.floor((hoverX / cap) * REV_BINS)))
	);

	// --- t chart ---
	const tBinCount = Math.round((2 * T_SPAN) / T_BIN);
	const tBins = $derived.by(() => {
		const ts = rep?.ts ?? [];
		const inner = Array.from({ length: tBinCount - 1 }, (_, i) => -T_SPAN + (i + 1) * T_BIN);
		const eps = 1e-9;
		return binValues(
			ts.map((v) => Math.min(T_SPAN - eps, Math.max(-T_SPAN + eps, v))),
			inner,
			[-T_SPAN, T_SPAN]
		).map((b) => ({ ...b, count: ts.length ? b.count / (ts.length * (b.x1 - b.x0)) : 0 }));
	});
	const repDf = $derived(rep && rep.dfs.length ? median(rep.dfs) : 2 * n - 2);
	const tDist = $derived(studentT(Math.max(repDf, 1)));
	const tCrit = $derived(criticalValues(tDist, ALPHA, 'two-sided'));
	const tYMax = $derived(Math.max(tDist.pdf(0), ...tBins.map((b) => b.count)) * 1.15);
	const hoverTBin = $derived(
		hoverT === null
			? null
			: tBins[Math.min(tBinCount - 1, Math.max(0, Math.floor((hoverT + T_SPAN) / T_BIN)))]
	);

	const legendItems = $derived([
		{ label: fill(L.meanBuyerA, { v: eur(mbA) }), color: 'var(--series-1)', dashed: true },
		{ label: fill(L.meanBuyerB, { v: eur(mbB) }), color: 'var(--series-2)', dashed: true }
	]);
</script>

{#snippet swatch(color: string, opacity: number)}
	<svg width="18" height="12" aria-hidden="true">
		<rect x="1" y="1" width="16" height="10" rx="2" fill={color} fill-opacity={opacity} />
	</svg>
{/snippet}

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.rate}
			bind:value={ratePct}
			min={1}
			max={20}
			step={0.5}
			format={(v) => pct(v)}
		/>
		<Slider
			label={L.sigma}
			bind:value={sigma}
			min={0.2}
			max={1.5}
			step={0.05}
			format={(v) => fmt(lang, v, 2)}
		/>
		<Slider
			label={L.n}
			bind:value={nIdx}
			min={0}
			max={N_OPTIONS.length - 1}
			step={1}
			format={() => n.toLocaleString(lang)}
		/>
		<NumberInput label={L.aov} bind:value={aov} min={1} max={1000} step={5} suffix="€" />
		<Slider
			label={L.uplift}
			bind:value={upliftPct}
			min={-20}
			max={30}
			step={1}
			format={(v) => `${v > 0 ? '+' : v < 0 ? '−' : '±'}${fmt(lang, Math.abs(v), 0)} %`}
		/>
	</div>
	<p class="truth tabular">
		{L.truth}: A {eur(c * aovA)} · B {eur(c * aovB)} ({c * aovB >= c * aovA ? '+' : '−'}{pct(
			Math.abs(upliftPct),
			0
		)})
	</p>

	<div class="buttons">
		<Button variant="primary" onclick={() => runIdx++}>{L.run}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<div class="board tabular">
		{#each [{ key: 'A', label: L.groupA, s: sample.sa, buyers: sample.buyersA, med: sample.medA, color: 'var(--series-1)' }, { key: 'B', label: L.groupB, s: sample.sb, buyers: sample.buyersB, med: sample.medB, color: 'var(--series-2)' }] as g (g.key)}
			<section class="card">
				<h3><span class="swatch" style:background={g.color}></span>{g.label}</h3>
				<dl>
					<dt>{L.users}</dt>
					<dd>{g.s.n.toLocaleString(lang)}</dd>
					<dt>{L.buyers}</dt>
					<dd>{g.buyers.toLocaleString(lang)} ({pct((g.buyers / g.s.n) * 100)})</dd>
					<dt>{L.mean}</dt>
					<dd class="big">{eur(g.s.mean)}</dd>
					<dt>{L.median}</dt>
					<dd>{eur(g.med)}</dd>
					<dt>{L.sd}</dt>
					<dd>{eur(g.s.sd)}</dd>
				</dl>
			</section>
		{/each}
		<section class="card result" class:sig={significant}>
			<h3>{L.result}</h3>
			{#if sample.test}
				{@const r = sample.test}
				<dl>
					<dt>{L.diff}</dt>
					<dd class="big">{eurSigned(r.diff)}</dd>
					<dt>{L.rel}</dt>
					<dd>
						{sample.sa.mean > 0
							? `${sgn(r.diff)}${pct((Math.abs(r.diff) / sample.sa.mean) * 100)}`
							: '–'}
					</dd>
					<dt>{L.ci}</dt>
					<dd class="nowrap">{eurSigned(r.ci[0])} … {eurSigned(r.ci[1])}</dd>
					<dt>{L.tStat} · {L.df}</dt>
					<dd>{fmt(lang, r.t, 2)} · {fmt(lang, r.df, 0)}</dd>
					<dt>{L.pValue}</dt>
					<dd>{fmtP(r.pValue)}</dd>
				</dl>
				<p class="verdict" role="status">
					<span aria-hidden="true">{significant ? '✓' : '–'}</span>
					{fill(significant ? L.significant : L.notSignificant, { a: fmt(lang, ALPHA, 2) })}
				</p>
			{:else}
				<p class="sub" role="status">{L.noTest}</p>
			{/if}
		</section>
	</div>

	<Legend items={legendItems} />
	{#if hasBuyers}
		<Chart label={L.chart} height={280}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([0, cap]).range([0, innerWidth])}
				{@const y = scaleLinear().domain([0, revYMax]).range([innerHeight, 0])}
				<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v, 0)} />
				<AxisX
					scale={x}
					{innerHeight}
					label={L.xAxis}
					format={(v) => eur(v).replace(/[.,]00/, '')}
				/>
				<g opacity={0.5}>
					<Histogram bins={revBins.a} xScale={x} yScale={y} color="var(--series-1)" />
				</g>
				<g opacity={0.5}>
					<Histogram bins={revBins.b} xScale={x} yScale={y} color="var(--series-2)" />
				</g>
				{#if Number.isFinite(mbA)}
					<RuleX value={Math.min(mbA, cap)} xScale={x} {innerHeight} color="var(--series-1)" />
				{/if}
				{#if Number.isFinite(mbB)}
					<RuleX value={Math.min(mbB, cap)} xScale={x} {innerHeight} color="var(--series-2)" />
				{/if}
				{#if hoverBin >= 0}
					{@const bin = revBins.a[hoverBin]}
					{@const hx = x((bin.x0 + bin.x1) / 2)}
					<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
					<Tooltip
						x={hx}
						y={30}
						{innerWidth}
						lines={[
							fill(L.tipRange, { a: eur(bin.x0), b: eur(bin.x1) }),
							fill(L.tipShare, { g: 'A', v: fmt(lang, bin.count, 1) }),
							fill(L.tipShare, { g: 'B', v: fmt(lang, revBins.b[hoverBin].count, 1) })
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
			{/snippet}
		</Chart>
	{:else}
		<p class="sub">{L.noBuyers}</p>
	{/if}
	<p class="sub caption">
		{fill(L.nothing, { x: fmt(lang, zeroShare, 1) })}
		{#if aboveCap}{fill(L.tail, { v: eur(cap) })}{/if}
	</p>

	<h3 class="rep-title">{fill(L.repTitle, { k: REPEATS.toLocaleString(lang) })}</h3>
	<p class="sub">{L.repIntro}</p>
	<div class="buttons">
		<Button variant="primary" onclick={repeatExperiments}>
			{fill(L.repeat, { k: REPEATS.toLocaleString(lang) })}
		</Button>
		<Button onclick={() => (rep = null)} disabled={!rep}>{L.reset}</Button>
	</div>

	{#if rep}
		<section class="card" class:sig={false}>
			<p class="big">{pct((rep.sig / REPEATS) * 100)}</p>
			<p class="sub">
				{fill(L.fprSub, { x: rep.sig.toLocaleString(lang), n: REPEATS.toLocaleString(lang) })}
			</p>
			<p class="sub">
				{fill(L.lowHigh, {
					l: fmt(lang, (rep.low / REPEATS) * 100, 1),
					h: fmt(lang, (rep.high / REPEATS) * 100, 1)
				})}
			</p>
			{#if rep.invalid > 0}
				<p class="sub">{fill(L.undefinedRuns, { x: rep.invalid.toLocaleString(lang) })}</p>
			{/if}
		</section>

		<ul class="swatches">
			<li>{@render swatch('var(--series-3)', 0.5)}<span>{L.simT}</span></li>
			<li>
				<svg width="18" height="10" aria-hidden="true">
					<line x1="0" x2="18" y1="5" y2="5" stroke="var(--series-1)" stroke-width="2.5" />
				</svg>
				<span>{fill(L.tDensity, { df: fmt(lang, repDf, 0) })}</span>
			</li>
			<li>
				<svg width="18" height="10" aria-hidden="true">
					<line
						x1="0"
						x2="18"
						y1="5"
						y2="5"
						stroke="var(--ink-2)"
						stroke-width="2"
						stroke-dasharray="4 3"
					/>
				</svg>
				<span>{L.critical}</span>
			</li>
		</ul>
		<Chart label={L.tChart} height={260}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([-T_SPAN, T_SPAN]).range([0, innerWidth])}
				{@const y = scaleLinear().domain([0, tYMax]).range([innerHeight, 0])}
				<AxisY scale={y} {innerWidth} label={L.tYAxis} format={(v) => fmt(lang, v, 1)} />
				<AxisX scale={x} {innerHeight} label={L.tAxis} format={(v) => fmt(lang, v, 0)} />
				<g opacity={0.5}>
					<Histogram bins={tBins} xScale={x} yScale={y} color="var(--series-3)" />
				</g>
				<DensityCurve
					fn={(v) => tDist.pdf(v)}
					xScale={x}
					yScale={y}
					shade={[
						{ from: -Infinity, to: tCrit.lower, color: 'var(--ink-2)' },
						{ from: tCrit.upper, to: Infinity, color: 'var(--ink-2)' }
					]}
				/>
				<RuleX value={tCrit.lower} xScale={x} {innerHeight} />
				<RuleX value={tCrit.upper} xScale={x} {innerHeight} />
				{#if hoverTBin && hoverT !== null}
					{@const hx = x((hoverTBin.x0 + hoverTBin.x1) / 2)}
					<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
					<Tooltip
						x={hx}
						y={30}
						{innerWidth}
						lines={[
							fill(L.tipT, { a: fmt(lang, hoverTBin.x0, 1), b: fmt(lang, hoverTBin.x1, 1) }),
							fill(L.tipSim, { v: fmt(lang, hoverTBin.count, 2) }),
							fill(L.tipTheory, {
								v: fmt(lang, tDist.pdf((hoverTBin.x0 + hoverTBin.x1) / 2), 2)
							})
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverT} />
			{/snippet}
		</Chart>
	{:else}
		<p class="sub">{fill(L.repNone, { k: REPEATS.toLocaleString(lang) })}</p>
	{/if}
</div>

<PythonPanel code={python({ ratePct, sigma, n, aov: aovA, upliftPct, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.truth {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
	}
	.board {
		display: grid;
		grid-template-columns: 1fr 1fr 1.3fr;
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
		border: 1px solid transparent;
	}
	.card h3 {
		font-size: 0.95rem;
		margin: 0 0 0.35rem;
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}
	.rep-title {
		font-size: 1.05rem;
		margin: 0.5rem 0 0;
	}
	.swatch {
		width: 12px;
		height: 12px;
		border-radius: 3px;
	}
	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.1rem 0.75rem;
		margin: 0;
		font-size: 0.9rem;
	}
	dt {
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		text-align: right;
		white-space: nowrap;
		font-weight: 600;
	}
	dd.big {
		font-size: 1.15rem;
	}
	.big {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 700;
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.caption {
		margin: 0;
	}
	.nowrap {
		white-space: nowrap;
	}
	.verdict {
		margin: 0.5rem 0 0;
		font-weight: 700;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.result.sig {
		border-color: var(--good);
	}
	.result.sig .verdict {
		color: var(--good);
	}
	.swatches {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.swatches li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.crosshair {
		stroke: var(--axis);
	}
	@media (max-width: 720px) {
		.board {
			grid-template-columns: 1fr 1fr;
		}
		.result {
			grid-column: 1 / -1;
		}
	}
</style>
