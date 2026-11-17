<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t as tr } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { geometric } from '#lib/stats/distributions.ts';
	import { mean, median } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const BATCH = 1000;
	const MAX_REPS = 20000;
	const MAX_TRIES = 5000; // safety cap for one experiment
	const SHOWN_BOXES = 40;
	const ONE_SIXTH = 1 / 6;

	const text = {
		en: {
			p: 'Probability of a success p per roll',
			pDie: 'Die: 1/6',
			rollOne: 'Roll until a six',
			repeat: 'Repeat 1,000 times',
			reset: 'Reset',
			rollsTitle: 'One experiment: roll until the first success',
			rollsEmpty: 'Press "Roll until a six" to start one experiment.',
			rollsLabel: 'Sequence of rolls: failures followed by the first success',
			boxFail: 'Roll {i}: no six',
			boxWin: 'Roll {i}: success',
			took: 'It took {n} rolls.',
			tookOne: 'It took 1 roll.',
			skipped: '… ({n} more failures) …',
			histTitle: 'Number of rolls until the first success – {n} experiments',
			histEmpty: 'Press "Repeat 1,000 times" to run many experiments.',
			histLabel:
				'Bar chart of the geometric probabilities for each number of rolls, with the simulated relative frequencies as dots',
			theory: 'Geometric P(X = k)',
			simulated: 'Simulated share',
			meanRule: 'Mean 1/p',
			xAxis: 'Number of rolls k until the first success',
			yAxis: 'Probability',
			board: 'Simulated vs. theory',
			sim: 'Simulated',
			th: 'Theory',
			kLabel: 'Success within k rolls',
			rWithin: 'P(success within {k} rolls)',
			rMean: 'Mean number of rolls',
			rMedian: 'Median number of rolls',
			within: 'The chance stays below 100 % for every k: no number of tries guarantees a success.',
			memTitle: 'Memorylessness: "I have already failed m times"',
			memText:
				'Keep only the experiments that needed more than m rolls, and count the rolls after the m-th failure. The shape is the same as at the start.',
			mLabel: 'You have already failed m times',
			memLegendSim: 'Simulated: further rolls j, given more than m failures',
			memLegendTheory: 'Original P(X = k)',
			memXAxis: 'Number of further rolls j',
			memLabel:
				'Bar chart of the geometric probabilities compared with the simulated distribution of further rolls after m failures',
			memShare: 'Experiments with more than m rolls',
			memTheory: 'Theory (1 − p)^m',
			memAvg: 'Average further rolls',
			memFresh: 'A fresh start (1/p)',
			memNone: 'Too few experiments got this far – lower m or run more experiments.'
		},
		de: {
			p: 'Erfolgswahrscheinlichkeit p pro Wurf',
			pDie: 'Würfel: 1/6',
			rollOne: 'Würfeln bis zur Sechs',
			repeat: '1.000-mal wiederholen',
			reset: 'Zurücksetzen',
			rollsTitle: 'Ein Experiment: würfeln bis zum ersten Erfolg',
			rollsEmpty: 'Drücke „Würfeln bis zur Sechs“, um ein Experiment zu starten.',
			rollsLabel: 'Folge der Würfe: Misserfolge, gefolgt vom ersten Erfolg',
			boxFail: 'Wurf {i}: keine Sechs',
			boxWin: 'Wurf {i}: Erfolg',
			took: 'Es waren {n} Würfe.',
			tookOne: 'Es war 1 Wurf.',
			skipped: '… ({n} weitere Misserfolge) …',
			histTitle: 'Anzahl der Würfe bis zum ersten Erfolg – {n} Experimente',
			histEmpty: 'Drücke „1.000-mal wiederholen“, um viele Experimente durchzuführen.',
			histLabel:
				'Balkendiagramm der geometrischen Wahrscheinlichkeiten je Anzahl Würfe, dazu die simulierten relativen Häufigkeiten als Punkte',
			theory: 'Geometrisch P(X = k)',
			simulated: 'Simulierter Anteil',
			meanRule: 'Mittelwert 1/p',
			xAxis: 'Anzahl der Würfe k bis zum ersten Erfolg',
			yAxis: 'Wahrscheinlichkeit',
			board: 'Simuliert vs. Theorie',
			sim: 'Simuliert',
			th: 'Theorie',
			kLabel: 'Erfolg innerhalb von k Würfen',
			rWithin: 'P(Erfolg innerhalb von {k} Würfen)',
			rMean: 'Mittlere Anzahl Würfe',
			rMedian: 'Median der Anzahl Würfe',
			within:
				'Die Wahrscheinlichkeit bleibt für jedes k unter 100 %: Keine Zahl von Versuchen garantiert einen Erfolg.',
			memTitle: 'Gedächtnislosigkeit: „Ich habe schon m-mal verloren“',
			memText:
				'Behalte nur die Experimente, die mehr als m Würfe brauchten, und zähle die Würfe nach dem m-ten Misserfolg. Die Form ist dieselbe wie am Anfang.',
			mLabel: 'Du hast schon m-mal verloren',
			memLegendSim: 'Simuliert: weitere Würfe j, gegeben mehr als m Misserfolge',
			memLegendTheory: 'Ursprüngliches P(X = k)',
			memXAxis: 'Anzahl weiterer Würfe j',
			memLabel:
				'Balkendiagramm der geometrischen Wahrscheinlichkeiten im Vergleich mit der simulierten Verteilung der weiteren Würfe nach m Misserfolgen',
			memShare: 'Experimente mit mehr als m Würfen',
			memTheory: 'Theorie (1 − p)^m',
			memAvg: 'Durchschnittlich weitere Würfe',
			memFresh: 'Ein frischer Start (1/p)',
			memNone:
				'Zu wenige Experimente kommen so weit – verkleinere m oder führe mehr Experimente durch.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let p = $state(ONE_SIXTH);
	let seed = $state(42);
	let reps = $state(BATCH);
	let k = $state(6);
	let m = $state(6);

	// One animated experiment.
	let expCount = $state(0);
	let total = $state(0); // rolls needed in the current experiment (0 = none yet)
	let revealed = $state(0);
	let timer: ReturnType<typeof setInterval> | undefined;

	$effect(() => () => clearInterval(timer));

	function waitFor(rng: ReturnType<typeof createRng>) {
		let n = 1;
		while (n < MAX_TRIES && !rng.bernoulli(p)) n++;
		return n;
	}

	function rollOne() {
		clearInterval(timer);
		total = waitFor(createRng(seed * 7919 + expCount + 1));
		expCount++;
		revealed = 0;
		const shown = Math.min(total, SHOWN_BOXES);
		timer = setInterval(
			() => {
				revealed = Math.min(revealed + 1, shown);
				if (revealed >= shown) clearInterval(timer);
			},
			Math.max(60, Math.min(300, 3000 / shown))
		);
	}

	function resetAll() {
		clearInterval(timer);
		total = 0;
		revealed = 0;
		reps = 0;
	}

	// Re-running with a new p or seed invalidates the animated experiment.
	$effect(() => {
		void p;
		void seed;
		clearInterval(timer);
		total = 0;
		revealed = 0;
	});

	const dist = $derived(geometric(p));
	const results = $derived.by(() => {
		const rng = createRng(seed);
		return Array.from({ length: reps }, () => waitFor(rng));
	});
	const n = $derived(results.length);

	// x range: until the cdf passes 0.99 (cap 60)
	const K = $derived(Math.min(60, Math.max(8, Math.ceil(Math.log(0.01) / Math.log1p(-p)))));
	function freqs(values: number[]) {
		const c = new Array<number>(K + 1).fill(0);
		for (const v of values) if (v <= K) c[v]++;
		return values.length ? c.map((x) => x / values.length) : c;
	}
	const freqAll = $derived(freqs(results));
	const remaining = $derived(results.filter((v) => v > m).map((v) => v - m));
	const freqRem = $derived(freqs(remaining));
	const yMax = $derived(
		Math.max(p, ...freqAll.slice(1), ...(remaining.length >= 5 ? freqRem.slice(1) : [0])) * 1.1
	);
	const ks = $derived(Array.from({ length: K }, (_, i) => i + 1));
	const tickStep = $derived(K > 40 ? 10 : K > 20 ? 5 : K > 12 ? 2 : 1);
	const tickVals = $derived(ks.filter((v) => v === 1 || v % tickStep === 0));
	const median0 = (q: number) => Math.max(1, Math.ceil(Math.log1p(-q) / Math.log1p(-p)));

	const simWithin = $derived(n ? results.filter((v) => v <= k).length / n : undefined);
	const simMean = $derived(n ? mean(results) : undefined);
	const simMedian = $derived(n ? median(results) : undefined);
	const remMean = $derived(remaining.length >= 2 ? mean(remaining) : undefined);

	const pct = (v: number | undefined) => (v === undefined ? '–' : `${fmt(lang, v * 100, 1)} %`);
	const num = (v: number | undefined, d = 2) => (v === undefined ? '–' : fmt(lang, v, d));

	const boxes = $derived.by(() => {
		const shown = Math.min(total, SHOWN_BOXES);
		const out: { i: number; win: boolean }[] = [];
		for (let j = 1; j <= Math.min(revealed, shown); j++) {
			// When the run is cut, the last shown box is the real success.
			const win = j === shown;
			out.push({ i: win ? total : j, win });
		}
		return out;
	});
	const finished = $derived(total > 0 && revealed >= Math.min(total, SHOWN_BOXES));
	const cut = $derived(total > SHOWN_BOXES);

	const legend = $derived([
		{ label: L.theory, color: 'var(--series-1)', kind: 'swatch' as const, opacity: 0.45 },
		{ label: L.simulated, color: 'var(--series-2)', kind: 'dot' as const },
		{ label: L.meanRule, color: 'var(--ink-2)', dashed: true }
	]);
	const legendMem = $derived([
		{ label: L.memLegendTheory, color: 'var(--series-1)', kind: 'swatch' as const, opacity: 0.45 },
		{ label: L.memLegendSim, color: 'var(--series-2)', kind: 'dot' as const }
	]);
</script>

{#snippet pmfChart(values: number[], label: string, xLabel: string, showMean: boolean)}
	<Chart {label} height={260}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear()
				.domain([0.5, K + 0.5])
				.range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			{@const bw = Math.max(2, (x(1) - x(0)) * 0.72)}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v * 100, 0) + ' %'} />
			<AxisX scale={x} {innerHeight} tickValues={tickVals} label={xLabel} />
			{#each ks as kk (kk)}
				<rect
					x={x(kk) - bw / 2}
					y={y(dist.pmf(kk))}
					width={bw}
					height={innerHeight - y(dist.pmf(kk))}
					fill="var(--series-1)"
					fill-opacity="0.45"
				/>
			{/each}
			{#if showMean && 1 / p <= K + 0.5}
				<RuleX value={1 / p} xScale={x} {innerHeight} />
			{/if}
			{#each ks as kk (kk)}
				{#if values[kk] > 0}
					<circle
						cx={x(kk)}
						cy={y(values[kk])}
						r="4"
						fill="var(--series-2)"
						stroke="var(--surface)"
						stroke-width="1.5"
					/>
				{/if}
			{/each}
		{/snippet}
	</Chart>
{/snippet}

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.p}
			bind:value={p}
			min={0.01}
			max={0.9}
			step={0.0001}
			format={(v) => `${fmt(lang, v * 100, 1)} %`}
		/>
	</div>
	<div class="buttons">
		<Button variant="primary" onclick={rollOne}>{L.rollOne}</Button>
		<Button onclick={() => (reps = Math.min(MAX_REPS, reps + BATCH))}>{L.repeat}</Button>
		<Button onclick={() => (p = ONE_SIXTH)}>{L.pDie}</Button>
		<Button onclick={resetAll}>{L.reset}</Button>
		<Button onclick={() => (seed = randomSeed())}>{tr(lang, 'controls.newSeed')}</Button>
	</div>

	<section>
		<h3 class="head">{L.rollsTitle}</h3>
		{#if total === 0}
			<p class="sub">{L.rollsEmpty}</p>
		{:else}
			<ol class="boxes" aria-label={L.rollsLabel}>
				{#each boxes as b, idx (idx)}
					{#if cut && b.win}
						<li class="skip">{fill(L.skipped, { n: total - SHOWN_BOXES })}</li>
					{/if}
					<li class="box" class:win={b.win} title={fill(b.win ? L.boxWin : L.boxFail, { i: b.i })}>
						<span>{b.i}</span>
						{#if b.win}<span aria-hidden="true">✓</span>{/if}
					</li>
				{/each}
			</ol>
			<p class="sub" aria-live="polite">
				{#if finished}<strong>{total === 1 ? L.tookOne : fill(L.took, { n: total })}</strong>{/if}
			</p>
		{/if}
	</section>

	<section>
		<h3 class="head">{fill(L.histTitle, { n: n.toLocaleString(lang) })}</h3>
		<Legend items={legend} />
		{@render pmfChart(freqAll, L.histLabel, L.xAxis, true)}
		{#if n === 0}<p class="sub">{L.histEmpty}</p>{/if}
	</section>

	<section class="card tabular">
		<h3>{L.board}</h3>
		<Slider label={L.kLabel} bind:value={k} min={1} max={30} step={1} />
		<table>
			<thead>
				<tr><td></td><th>{L.sim}</th><th>{L.th}</th></tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row">{fill(L.rWithin, { k })}</th>
					<td>{pct(simWithin)}</td>
					<td>{pct(dist.cdf(k))}</td>
				</tr>
				<tr>
					<th scope="row">{L.rMean}</th>
					<td>{num(simMean)}</td>
					<td>{num(dist.mean)}</td>
				</tr>
				<tr>
					<th scope="row">{L.rMedian}</th>
					<td>{num(simMedian, 1)}</td>
					<td>{num(median0(0.5), 0)}</td>
				</tr>
			</tbody>
		</table>
		<p class="sub">{L.within}</p>
	</section>

	<section class="card">
		<h3>{L.memTitle}</h3>
		<p class="sub">{L.memText}</p>
		<Slider label={L.mLabel} bind:value={m} min={0} max={20} step={1} />
		<Legend items={legendMem} />
		{@render pmfChart(freqRem, L.memLabel, L.memXAxis, false)}
		<dl class="tabular">
			<dt>{L.memShare}</dt>
			<dd>
				{remaining.length.toLocaleString(lang)} / {n.toLocaleString(lang)}
				({pct(n ? remaining.length / n : undefined)})
			</dd>
			<dt>{L.memTheory}</dt>
			<dd>{pct(dist.sf(m))}</dd>
			<dt>{L.memAvg}</dt>
			<dd class="big">{num(remMean)}</dd>
			<dt>{L.memFresh}</dt>
			<dd class="big">{num(dist.mean)}</dd>
		</dl>
		{#if remMean === undefined}<p class="sub">{L.memNone}</p>{/if}
	</section>
</div>

<PythonPanel code={python({ p: +p.toFixed(4), n, k, m, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.head {
		font-size: 0.95rem;
		margin: 0 0 0.25rem;
	}
	.boxes {
		list-style: none;
		margin: 0.25rem 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
		align-items: center;
	}
	.box {
		min-width: 2rem;
		height: 2rem;
		padding: 0 0.3rem;
		border-radius: 6px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.2rem;
		font-size: 0.8rem;
		font-weight: 600;
		background: var(--surface-2);
		color: var(--ink-2);
		border: 1px solid var(--border);
	}
	.box.win {
		border: 2px solid var(--series-2);
		color: var(--series-2-ink);
	}
	.skip {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.75rem 0.85rem;
		display: grid;
		gap: 0.6rem;
		align-content: start;
	}
	.card h3 {
		font-size: 0.95rem;
		margin: 0;
	}
	table {
		border-collapse: collapse;
		font-size: 0.9rem;
		width: 100%;
	}
	th,
	td {
		padding: 0.25rem 0.5rem;
		text-align: right;
		font-weight: 600;
	}
	th:first-child {
		text-align: left;
		font-weight: 400;
		color: var(--ink-2);
	}
	thead th {
		font-weight: 400;
		color: var(--ink-2);
		font-size: 0.8rem;
	}
	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.15rem 0.75rem;
		margin: 0;
		font-size: 0.9rem;
	}
	dt {
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		text-align: right;
		font-weight: 600;
	}
	dd.big {
		font-size: 1.1rem;
	}
	.sub {
		margin: 0;
		font-size: 0.8rem;
		color: var(--ink-2);
	}
</style>
