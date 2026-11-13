<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { chiSquare } from '#lib/stats/distributions.ts';
	import { chiSquareTest, twoProportionZTest } from '#lib/stats/tests.ts';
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
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const ALPHA = 0.05;
	const REPS = 1000;
	const BINS = 28;
	const NAMES = ['A', 'B', 'C', 'D', 'E'];
	const COLORS = [
		'var(--series-1)',
		'var(--series-2)',
		'var(--series-3)',
		'var(--series-4)',
		'var(--series-5)'
	];

	const text = {
		en: {
			variants: 'Number of variants',
			rate: 'True rate {v}',
			n: 'Users per variant n',
			alpha: 'Significance level α = {a}',
			run: 'Run experiment',
			repeat: 'Repeat {k} times with all rates equal',
			clear: 'Clear',
			variant: 'Variant',
			converted: 'Converted',
			notConverted: 'Not converted',
			rateCol: 'Rate',
			contribution: 'Contribution to χ²',
			observedExpected: 'observed (expected)',
			total: 'Total',
			tableNote:
				'Each cell shows the observed count, with the expected count below it if all variants were equal.',
			tableCaption: 'Contingency table with observed and expected counts per variant',
			noRun: 'Press “Run experiment” to draw conversions for every variant.',
			overall: 'Overall test: does the variant matter?',
			chi: 'χ² statistic',
			df: 'Degrees of freedom',
			pval: 'p-value',
			significant: 'Significant at α = {a}: the variants are not all the same',
			notSignificant: 'Not significant at α = {a}: no evidence that the variants differ',
			pairwise: 'Which variant differs? Pairwise tests against A',
			diffCol: 'Difference to A',
			pCol: 'Raw p-value',
			sigRaw: 'Significant at α = {a}',
			sigBonf: 'Significant at α/{m} = {a}',
			yes: '✓ yes',
			no: '– no',
			pairNote:
				'Bonferroni correction: with {m} comparisons each test only counts if p < α/{m}. Otherwise the chance of at least one false alarm grows beyond α.',
			pairNoteOne:
				'With only two variants there is a single comparison, so no correction is needed.',
			repResults: 'Check by repetition: {k} experiments where all variants have the same rate',
			repOverall: 'Overall χ² test significant',
			repRaw: 'At least one pairwise test significant (uncorrected)',
			repBonf: 'At least one pairwise test significant (Bonferroni)',
			repSub: 'in {x} of {n} runs. Expected: about {a}',
			repSubRaw: 'in {x} of {n} runs. More than {a}: false alarms add up',
			repNone: 'Press “Repeat” to see how often each approach gives a false alarm.',
			nullCurve: 'χ² distribution if all variants are equal',
			observed: 'your χ² = {v}',
			critical: 'critical value {v}',
			pArea: 'p-value area',
			simHist: 'χ² of the repeated experiments',
			xAxis: 'χ² statistic',
			yAxis: 'Density',
			tipChi: 'χ² = {v}',
			tipDensity: 'density {v}',
			chart:
				'Chi-square distribution with the critical value, the observed statistic, the p-value area and a histogram of repeated experiments'
		},
		de: {
			variants: 'Anzahl Varianten',
			rate: 'Wahre Rate {v}',
			n: 'Nutzer pro Variante n',
			alpha: 'Signifikanzniveau α = {a}',
			run: 'Experiment durchführen',
			repeat: '{k}-mal wiederholen mit gleichen Raten',
			clear: 'Zurücksetzen',
			variant: 'Variante',
			converted: 'Konvertiert',
			notConverted: 'Nicht konvertiert',
			rateCol: 'Rate',
			contribution: 'Beitrag zu χ²',
			observedExpected: 'beobachtet (erwartet)',
			total: 'Gesamt',
			tableNote:
				'Jede Zelle zeigt die beobachtete Anzahl, darunter die erwartete Anzahl, falls alle Varianten gleich wären.',
			tableCaption: 'Kontingenztabelle mit beobachteten und erwarteten Anzahlen je Variante',
			noRun: 'Drücke „Experiment durchführen“, um Conversions für jede Variante zu ziehen.',
			overall: 'Gesamttest: Spielt die Variante überhaupt eine Rolle?',
			chi: 'χ²-Statistik',
			df: 'Freiheitsgrade',
			pval: 'p-Wert',
			significant: 'Signifikant bei α = {a}: Die Varianten sind nicht alle gleich',
			notSignificant:
				'Nicht signifikant bei α = {a}: Kein Hinweis auf Unterschiede zwischen den Varianten',
			pairwise: 'Welche Variante weicht ab? Paarweise Tests gegen A',
			diffCol: 'Unterschied zu A',
			pCol: 'Roher p-Wert',
			sigRaw: 'Signifikant bei α = {a}',
			sigBonf: 'Signifikant bei α/{m} = {a}',
			yes: '✓ ja',
			no: '– nein',
			pairNote:
				'Bonferroni-Korrektur: Bei {m} Vergleichen zählt jeder Test nur, wenn p < α/{m}. Sonst wächst die Chance auf mindestens einen Fehlalarm über α hinaus.',
			pairNoteOne:
				'Bei nur zwei Varianten gibt es genau einen Vergleich, daher ist keine Korrektur nötig.',
			repResults:
				'Check per Wiederholung: {k} Experimente, in denen alle Varianten dieselbe Rate haben',
			repOverall: 'Gesamter χ²-Test signifikant',
			repRaw: 'Mindestens ein paarweiser Test signifikant (unkorrigiert)',
			repBonf: 'Mindestens ein paarweiser Test signifikant (Bonferroni)',
			repSub: 'in {x} von {n} Durchläufen. Erwartet: etwa {a}',
			repSubRaw: 'in {x} von {n} Durchläufen. Mehr als {a}: Fehlalarme summieren sich',
			repNone: 'Drücke „Wiederholen“, um zu sehen, wie oft jedes Vorgehen Fehlalarm gibt.',
			nullCurve: 'χ²-Verteilung, wenn alle Varianten gleich sind',
			observed: 'dein χ² = {v}',
			critical: 'kritischer Wert {v}',
			pArea: 'p-Wert-Fläche',
			simHist: 'χ² der wiederholten Experimente',
			xAxis: 'χ²-Statistik',
			yAxis: 'Dichte',
			tipChi: 'χ² = {v}',
			tipDensity: 'Dichte {v}',
			chart:
				'Chi-Quadrat-Verteilung mit kritischem Wert, beobachteter Statistik, p-Wert-Fläche und einem Histogramm wiederholter Experimente'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let k = $state(3);
	let rates = $state([10, 10, 11.5, 10, 10]); // percent, kept per variant when k changes
	let n = $state(3000);
	let seed = $state(42);
	let hoverX = $state<number | null>(null);

	// Experiment result (conversions per variant). Replaced as a whole.
	let counts = $state.raw<number[] | null>(null);
	let rng: Rng | undefined;

	interface Rep {
		stats: number[];
		overall: number;
		raw: number;
		bonf: number;
	}
	let rep = $state.raw<Rep | null>(null);

	const pct = (v: number, digits = 1) => `${fmt(lang, v, digits)} %`;
	const pp = (v: number) =>
		`${v > 1e-9 ? '+' : v < -1e-9 ? '−' : '±'}${fmt(lang, Math.abs(v), 2)} ${lang === 'de' ? 'Pp.' : 'pp'}`;
	const fmtP = (p: number) => (p < 0.0001 ? `< ${fmt(lang, 0.0001, 4)}` : fmt(lang, p, 4));

	const df = $derived(k - 1);
	const dist = $derived(chiSquare(df));
	const crit = $derived(dist.quantile(1 - ALPHA));
	const alphaBonf = $derived(ALPHA / (k - 1));
	const variantIdx = $derived(Array.from({ length: k }, (_, i) => i));

	// Parameter changes make old results meaningless, so they are cleared.
	$effect(() => {
		void [k, n, ...rates.slice(0, k)];
		counts = null;
	});
	$effect(() => {
		void [k, n, rates[0]];
		rep = null;
	});

	function run() {
		rng ??= createRng(seed);
		const r = rng;
		counts = variantIdx.map((i) => r.binomial(n, rates[i] / 100));
	}

	function pairwiseP(c: number[], j: number) {
		return twoProportionZTest({ successesA: c[0], nA: n, successesB: c[j], nB: n }).pValue;
	}

	function repeat() {
		const r = createRng(seed + 1);
		const pA = rates[0] / 100;
		const stats: number[] = [];
		let overall = 0;
		let raw = 0;
		let bonf = 0;
		for (let i = 0; i < REPS; i++) {
			const c = variantIdx.map(() => r.binomial(n, pA));
			const res = chiSquareTest(c.map((x) => [x, n - x]));
			stats.push(res.statistic);
			if (res.pValue < ALPHA) overall++;
			const ps = variantIdx.slice(1).map((j) => pairwiseP(c, j));
			if (ps.some((p) => p < ALPHA)) raw++;
			if (ps.some((p) => p < alphaBonf)) bonf++;
		}
		rep = { stats, overall, raw, bonf };
	}

	function newRun() {
		seed = randomSeed();
		rng = undefined;
		counts = null;
		rep = null;
	}

	const result = $derived(counts ? chiSquareTest(counts.map((x) => [x, n - x])) : null);
	const significant = $derived(result ? result.pValue < ALPHA : false);
	const rows = $derived(
		counts && result
			? counts.map((c, i) => {
					const e = result.expected[i];
					const contrib = (c - e[0]) ** 2 / e[0] + (n - c - e[1]) ** 2 / e[1];
					return { c, e, contrib, rate: c / n };
				})
			: []
	);
	const maxContrib = $derived(Math.max(1e-9, ...rows.map((r) => r.contrib)));
	const pairs = $derived(
		counts
			? variantIdx.slice(1).map((j) => {
					const res = twoProportionZTest({
						successesA: counts![0],
						nA: n,
						successesB: counts![j],
						nB: n
					});
					return { j, diff: res.diff * 100, p: res.pValue };
				})
			: []
	);

	// Chart
	const xMax = $derived(Math.max(crit * 1.9, result ? result.statistic * 1.1 + 0.5 : 0, 4));
	const bins = $derived.by(() => {
		if (!rep) return [];
		const w = xMax / BINS;
		const edges = Array.from({ length: BINS + 1 }, (_, i) => i * w);
		return binValues(rep.stats, edges.slice(1, -1), [0, xMax]).map((b) => ({
			...b,
			count: b.count / (REPS * (b.x1 - b.x0))
		}));
	});
	const yBase = $derived(df === 1 ? dist.pdf(0.15) : df === 2 ? 0.5 : dist.pdf(df - 2));
	const yMax = $derived(Math.min(Math.max(yBase, ...bins.map((b) => b.count)) * 1.15, 3));
	const xFrom = $derived(df === 1 ? xMax * 0.004 : 0);
</script>

{#snippet swatch(color: string, opacity: number)}
	<svg width="18" height="12" aria-hidden="true">
		<rect x="1" y="1" width="16" height="10" rx="2" fill={color} fill-opacity={opacity} />
	</svg>
{/snippet}

<div class="panel sim">
	<div class="controls">
		<div class="seg">
			<span class="label">{L.variants}</span>
			<SegmentedControl
				label={L.variants}
				options={[2, 3, 4, 5].map((v) => ({ value: v, label: String(v) }))}
				bind:value={k}
			/>
		</div>
		<Slider
			label={L.n}
			bind:value={n}
			min={200}
			max={10000}
			step={100}
			format={(v) => v.toLocaleString(lang)}
		/>
		<p class="alpha">{fill(L.alpha, { a: fmt(lang, ALPHA, 2) })}</p>
	</div>
	<div class="rates">
		{#each variantIdx as i (i)}
			<div class="rate">
				<span class="chip" style:background={COLORS[i]} aria-hidden="true"></span>
				<Slider
					label={fill(L.rate, { v: NAMES[i] })}
					bind:value={rates[i]}
					min={1}
					max={30}
					step={0.5}
					format={(v) => pct(v)}
				/>
			</div>
		{/each}
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={run}>{L.run}</Button>
		<Button onclick={repeat}>{fill(L.repeat, { k: REPS.toLocaleString(lang) })}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		<Button
			onclick={() => {
				counts = null;
				rep = null;
			}}
			disabled={!counts && !rep}>{L.clear}</Button
		>
	</div>

	{#if result}
		<div class="tablewrap">
			<table class="tabular" aria-label={L.tableCaption}>
				<thead>
					<tr>
						<th scope="col">{L.variant}</th>
						<th scope="col">{L.converted}<small>{L.observedExpected}</small></th>
						<th scope="col">{L.notConverted}<small>{L.observedExpected}</small></th>
						<th scope="col">{L.rateCol}</th>
						<th scope="col">{L.contribution}</th>
					</tr>
				</thead>
				<tbody>
					{#each rows as r, i (i)}
						<tr>
							<th scope="row"
								><span class="chip" style:background={COLORS[i]} aria-hidden="true"></span>{NAMES[
									i
								]}</th
							>
							<td>{r.c.toLocaleString(lang)}<small>({fmt(lang, r.e[0], 1)})</small></td>
							<td>{(n - r.c).toLocaleString(lang)}<small>({fmt(lang, r.e[1], 1)})</small></td>
							<td>{pct(r.rate * 100, 2)}</td>
							<td>
								<span class="contrib">
									<span class="bar"
										><span
											style:width="{(r.contrib / maxContrib) * 100}%"
											style:background={COLORS[i]}
										></span></span
									>{fmt(lang, r.contrib, 2)}
								</span>
							</td>
						</tr>
					{/each}
				</tbody>
				<tfoot>
					<tr>
						<th scope="row">{L.total}</th>
						<td>{rows.reduce((s, r) => s + r.c, 0).toLocaleString(lang)}</td>
						<td>{rows.reduce((s, r) => s + n - r.c, 0).toLocaleString(lang)}</td>
						<td>{pct((rows.reduce((s, r) => s + r.c, 0) / (n * k)) * 100, 2)}</td>
						<td>χ² = {fmt(lang, result.statistic, 2)}</td>
					</tr>
				</tfoot>
			</table>
		</div>
		<p class="note">{L.tableNote}</p>

		<section class="card" class:sig={significant}>
			<h3>{L.overall}</h3>
			<p class="stats tabular">
				<span>{L.chi} <strong>{fmt(lang, result.statistic, 2)}</strong></span>
				<span>{L.df} <strong>{result.df}</strong></span>
				<span>{L.pval} <strong>{fmtP(result.pValue)}</strong></span>
			</p>
			<p class="verdict" role="status">
				<span aria-hidden="true">{significant ? '✓' : '–'}</span>
				{fill(significant ? L.significant : L.notSignificant, { a: fmt(lang, ALPHA, 2) })}
			</p>
		</section>
	{:else}
		<p class="empty">{L.noRun}</p>
	{/if}

	<div class="legend">
		<Legend
			items={[
				{ label: L.nullCurve, color: 'var(--series-1)' },
				...(result
					? [
							{
								label: fill(L.observed, { v: fmt(lang, result.statistic, 2) }),
								color: 'var(--ink)'
							}
						]
					: []),
				{ label: fill(L.critical, { v: fmt(lang, crit, 2) }), color: 'var(--ink-2)', dashed: true }
			]}
		/>
		<ul class="swatches">
			{#if result}
				<li>{@render swatch('var(--series-2)', 0.5)}<span>{L.pArea}</span></li>
			{/if}
			{#if rep}
				<li>{@render swatch('var(--series-1)', 0.35)}<span>{L.simHist}</span></li>
			{/if}
		</ul>
	</div>

	<Chart label={L.chart} height={320}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, xMax]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v, 2)} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => fmt(lang, v, 0)} />
			{#if rep}
				<g opacity={0.35}>
					<Histogram {bins} xScale={x} yScale={y} color="var(--series-1)" />
				</g>
			{/if}
			<DensityCurve
				fn={(v) => Math.min(dist.pdf(v), yMax)}
				xScale={x}
				yScale={y}
				from={xFrom}
				shade={result ? [{ from: result.statistic, to: Infinity, color: 'var(--series-2)' }] : []}
			/>
			<RuleX
				value={crit}
				xScale={x}
				{innerHeight}
				label={fill(L.critical, { v: fmt(lang, crit, 2) })}
			/>
			{#if result}
				<RuleX
					value={result.statistic}
					xScale={x}
					{innerHeight}
					dashed={false}
					color="var(--ink)"
				/>
			{/if}
			{#if hoverX !== null}
				{@const hx = x(hoverX)}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<Tooltip
					x={hx}
					y={y(Math.min(dist.pdf(Math.max(hoverX, xFrom)), yMax)) + 30}
					{innerWidth}
					lines={[
						fill(L.tipChi, { v: fmt(lang, hoverX, 2) }),
						fill(L.tipDensity, { v: fmt(lang, dist.pdf(Math.max(hoverX, xFrom)), 3) })
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>

	{#if result}
		<h3 class="sub">{L.pairwise}</h3>
		<div class="tablewrap">
			<table class="tabular">
				<thead>
					<tr>
						<th scope="col">{L.variant}</th>
						<th scope="col">{L.diffCol}</th>
						<th scope="col">{L.pCol}</th>
						<th scope="col">{fill(L.sigRaw, { a: fmt(lang, ALPHA, 2) })}</th>
						<th scope="col"
							>{k > 2
								? fill(L.sigBonf, { m: k - 1, a: fmt(lang, alphaBonf, 4) })
								: fill(L.sigRaw, { a: fmt(lang, ALPHA, 2) })}</th
						>
					</tr>
				</thead>
				<tbody>
					{#each pairs as r (r.j)}
						<tr>
							<th scope="row"
								><span class="chip" style:background={COLORS[r.j]} aria-hidden="true"></span>{NAMES[
									r.j
								]}
								vs A</th
							>
							<td>{pp(r.diff)}</td>
							<td>{fmtP(r.p)}</td>
							<td>{r.p < ALPHA ? L.yes : L.no}</td>
							<td>{r.p < alphaBonf ? L.yes : L.no}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="note">
			{k > 2 ? fill(L.pairNote, { m: k - 1 }) : L.pairNoteOne}
		</p>
	{/if}

	<section class="rep">
		<h3>{fill(L.repResults, { k: REPS.toLocaleString(lang) })}</h3>
		{#if rep}
			<div class="board tabular">
				{#each [{ label: L.repOverall, x: rep.overall }, { label: L.repRaw, x: rep.raw, noTarget: true }, { label: L.repBonf, x: rep.bonf }] as c (c.label)}
					<div class="card">
						<h4>{c.label}</h4>
						<p class="big">{pct((c.x / REPS) * 100)}</p>
						<p class="subtext">
							{fill(c.noTarget ? L.repSubRaw : L.repSub, {
								x: c.x.toLocaleString(lang),
								n: REPS.toLocaleString(lang),
								a: pct(ALPHA * 100, 0)
							})}
						</p>
					</div>
				{/each}
			</div>
		{:else}
			<p class="empty">{L.repNone}</p>
		{/if}
	</section>
</div>

<PythonPanel code={python({ k, rates: rates.map((r) => r / 100), n, seed })} />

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
	.rates {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.75rem 1.5rem;
	}
	.rate {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.5rem;
		align-items: end;
	}
	.rate .chip {
		margin-bottom: 0.2rem;
	}
	.seg {
		display: grid;
		gap: 0.25rem;
	}
	.label,
	.alpha {
		font-size: 0.9rem;
		color: var(--ink-2);
		margin: 0;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.chip {
		display: inline-block;
		width: 0.8rem;
		height: 0.8rem;
		border-radius: 3px;
		margin-right: 0.45rem;
		vertical-align: -0.05rem;
		flex: none;
	}
	.rate .chip {
		margin-right: 0;
	}
	.tablewrap {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		padding: 0.4rem 0.6rem;
		text-align: right;
		border-bottom: 1px solid var(--axis);
		vertical-align: top;
		white-space: nowrap;
	}
	th:first-child,
	td:first-child {
		text-align: left;
	}
	thead th {
		color: var(--ink-2);
		font-weight: 600;
	}
	tbody th,
	tfoot th {
		font-weight: 700;
	}
	tfoot td,
	tfoot th {
		font-weight: 700;
		border-bottom: none;
	}
	small {
		display: block;
		font-size: 0.8rem;
		font-weight: 400;
		color: var(--ink-2);
	}
	.contrib {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
	}
	.bar {
		display: inline-block;
		width: 5rem;
		height: 0.55rem;
		background: var(--surface-2);
		border-radius: 3px;
		overflow: hidden;
	}
	.bar span {
		display: block;
		height: 100%;
		opacity: 0.8;
	}
	.note,
	.empty,
	.subtext {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	h3 {
		font-size: 0.95rem;
		margin: 0 0 0.25rem;
	}
	h3.sub {
		margin: 0.5rem 0 0;
	}
	h4 {
		font-size: 0.85rem;
		margin: 0 0 0.25rem;
		font-weight: 600;
	}
	.board {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.6rem;
		margin-top: 0.4rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
		border: 1px solid transparent;
	}
	.big {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 700;
	}
	.stats {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.5rem;
		margin: 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.stats strong {
		color: var(--ink);
		font-size: 1.2rem;
		margin-left: 0.3rem;
	}
	.verdict {
		margin: 0.5rem 0 0;
		font-weight: 700;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.card.sig {
		border-color: var(--good);
	}
	.card.sig .verdict {
		color: var(--good);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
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
	@media (max-width: 640px) {
		.board {
			grid-template-columns: 1fr;
		}
	}
</style>
