<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { binomial } from '#lib/stats/distributions.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { pythonGuess } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'freethrow' | 'galton' | 'guess' } = $props();

	const BATCH = 1000;
	const MAX_TAKERS = 20000;

	const text = {
		en: {
			n: 'Questions n',
			m: 'Answer options per question',
			k: 'Pass mark k (correct answers)',
			known: 'Answers you know for sure',
			scenario:
				'A multiple-choice test with n questions. You guess every answer you do not know, and each guess is right with probability p = 1/m. Your score is the known answers plus the correct guesses.',
			run: 'Simulate {k} test takers',
			maxReached: 'Maximum of {k} test takers reached',
			takers: 'Test takers',
			pass: 'P(pass)',
			passDef: 'P(score ≥ {k})',
			oneIn: 'about 1 in {n}',
			expected: 'Expected score',
			expectedOf: '{e} of {n}',
			p: 'Chance per guess p',
			simPass: 'Simulated pass rate',
			simNone: 'Run the simulation to compare.',
			legendSim: 'simulated share of test takers',
			legendPmf: 'theory P(score = s)',
			legendPass: 'pass (score ≥ k)',
			legendMean: 'expected score',
			xAxis: 'Score s (correct answers)',
			yAxis: 'Probability',
			meanTag: 'E = {m}',
			tipScore: 'score = {k}',
			tipSim: 'simulated: {v}',
			tipTheory: 'theory: {v}',
			chart:
				'Probability of each test score from the known answers up to n, theoretical binomial probabilities as dots and simulated shares of test takers as bars, with the passing region and the expected score marked'
		},
		de: {
			n: 'Fragen n',
			m: 'Antwortmöglichkeiten pro Frage',
			k: 'Bestehensgrenze k (richtige Antworten)',
			known: 'Sicher gewusste Antworten',
			scenario:
				'Ein Multiple-Choice-Test mit n Fragen. Du ratest jede Antwort, die du nicht weißt, und jeder Tipp stimmt mit Wahrscheinlichkeit p = 1/m. Dein Ergebnis ist die Zahl der gewussten Antworten plus die richtig geratenen.',
			run: '{k} Testteilnehmende simulieren',
			maxReached: 'Maximum von {k} Testteilnehmenden erreicht',
			takers: 'Testteilnehmende',
			pass: 'P(bestanden)',
			passDef: 'P(Ergebnis ≥ {k})',
			oneIn: 'etwa 1 von {n}',
			expected: 'Erwartetes Ergebnis',
			expectedOf: '{e} von {n}',
			p: 'Trefferchance pro Tipp p',
			simPass: 'Simulierte Bestehensquote',
			simNone: 'Starte die Simulation zum Vergleich.',
			legendSim: 'simulierter Anteil der Teilnehmenden',
			legendPmf: 'Theorie P(Ergebnis = s)',
			legendPass: 'bestanden (Ergebnis ≥ k)',
			legendMean: 'erwartetes Ergebnis',
			xAxis: 'Ergebnis s (richtige Antworten)',
			yAxis: 'Wahrscheinlichkeit',
			meanTag: 'E = {m}',
			tipScore: 'Ergebnis = {k}',
			tipSim: 'simuliert: {v}',
			tipTheory: 'Theorie: {v}',
			chart:
				'Wahrscheinlichkeit jedes Testergebnisses von den gewussten Antworten bis n: theoretische Binomialwahrscheinlichkeiten als Punkte, simulierte Anteile der Teilnehmenden als Balken, dazu der Bestehensbereich und das erwartete Ergebnis'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, key) => String(vars[key]));

	let n = $state(20);
	let m = $state(4);
	let k = $state(10);
	let known = $state(0);
	let seed = $state(42);
	let hoverX = $state<number | null>(null);

	const kk = $derived(Math.min(k, n));
	const jj = $derived(Math.min(known, n));
	const r = $derived(n - jj);
	const p = $derived(1 / m);

	// Simulation results belong to one (n, m, known). They are ignored once one of them changes.
	type Sim = { n: number; m: number; known: number; values: number[] };
	let sim = $state.raw<Sim | null>(null);
	let rng: Rng | undefined;
	const cur = $derived(sim && sim.n === n && sim.m === m && sim.known === jj ? sim : null);
	const values = $derived(cur?.values ?? []);
	const total = $derived(values.length);

	function runMany() {
		rng ??= createRng(seed);
		const next = values.slice();
		const add = Math.min(BATCH, MAX_TAKERS - next.length);
		for (let i = 0; i < add; i++) next.push(jj + rng.binomial(r, p));
		sim = { n, m, known: jj, values: next };
	}
	function reset() {
		sim = null;
		rng = undefined;
	}
	function newRun() {
		seed = randomSeed();
		reset();
	}

	const dist = $derived(binomial(r, p));
	const ks = $derived(Array.from({ length: n + 1 }, (_, i) => i));
	const pmf = $derived(ks.map((s) => dist.pmf(s - jj)));
	const counts = $derived.by(() => {
		const c = new Array<number>(n + 1).fill(0);
		for (const v of values) c[v]++;
		return c;
	});
	const freq = $derived(counts.map((c) => (total ? c / total : 0)));
	const bins = $derived(ks.map((i) => ({ x0: i - 0.5, x1: i + 0.5, count: freq[i] })));

	// P(X >= need) = sf(need − 1) for X ~ Binomial(r, p); sf keeps tiny tails precise.
	const need = $derived(kk - jj);
	const pPass = $derived(dist.sf(need - 1));
	const expected = $derived(jj + r * p);
	const passCount = $derived(values.filter((v) => v >= kk).length);

	const pct = (v: number) => `${fmt(lang, v * 100, v > 0 && v < 0.001 ? 3 : v < 0.01 ? 2 : 1)} %`;
	const oneIn = $derived(
		pPass > 0 && pPass < 0.05
			? fill(L.oneIn, { n: Math.round(1 / pPass).toLocaleString(lang) })
			: ''
	);

	const tickStep = $derived(n <= 10 ? 1 : n <= 20 ? 2 : 5);
	const tickValues = $derived(ks.filter((i) => i % tickStep === 0));
	const yMax = $derived(Math.max(...pmf, ...freq) * 1.2);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<p class="scenario">{L.scenario}</p>
	<div class="controls">
		<Slider label={L.n} bind:value={n} min={5} max={50} step={1} />
		<div class="field">
			<span class="label">{L.m}</span>
			<SegmentedControl
				label={L.m}
				options={[2, 3, 4, 5].map((v) => ({ value: v, label: String(v) }))}
				bind:value={m}
			/>
		</div>
		<Slider label={L.k} bind:value={k} min={0} max={n} step={1} />
		<Slider label={L.known} bind:value={known} min={0} max={n} step={1} />
		<div class="buttons">
			<Button
				variant="primary"
				onclick={runMany}
				disabled={total >= MAX_TAKERS}
				title={total >= MAX_TAKERS
					? fill(L.maxReached, { k: MAX_TAKERS.toLocaleString(lang) })
					: undefined}
			>
				{fill(L.run, { k: BATCH.toLocaleString(lang) })}
			</Button>
			<Button onclick={reset} disabled={!cur}>{t(lang, 'controls.reset')}</Button>
			<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		</div>
	</div>

	<dl class="stats tabular">
		<div class="main">
			<dt>{L.pass} = {fill(L.passDef, { k: kk })}</dt>
			<dd role="status">
				{pct(pPass)}{#if oneIn}<small> · {oneIn}</small>{/if}
			</dd>
		</div>
		<div>
			<dt>{L.expected}</dt>
			<dd>{fill(L.expectedOf, { e: fmt(lang, expected, 1), n })}</dd>
		</div>
		<div>
			<dt>{L.p}</dt>
			<dd>1/{m} = {fmt(lang, p, 2)}</dd>
		</div>
		<div>
			<dt>{L.simPass}</dt>
			<dd>{total ? pct(passCount / total) : '–'}</dd>
		</div>
	</dl>
	<p class="count">
		{L.takers}: <strong class="tabular">{total.toLocaleString(lang)}</strong>{#if !total}
			· {L.simNone}{/if}
	</p>

	<ul class="legend">
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><rect
					x="1"
					y="1"
					width="16"
					height="10"
					rx="2"
					fill="var(--series-1)"
					fill-opacity="0.55"
				/></svg
			><span>{L.legendSim}</span>
		</li>
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><circle cx="9" cy="6" r="3.5" fill="var(--ink)" stroke="var(--surface)" /></svg
			><span>{L.legendPmf}</span>
		</li>
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><line x1="9" x2="9" y1="0" y2="12" stroke="var(--ink-2)" stroke-dasharray="3 2" /></svg
			><span>{L.legendMean}</span>
		</li>
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><rect
					x="1"
					y="1"
					width="16"
					height="10"
					rx="2"
					fill="var(--series-2)"
					fill-opacity="0.4"
				/></svg
			><span>{L.legendPass}</span>
		</li>
	</ul>

	<Chart label={L.chart} height={340}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear()
				.domain([-0.5, n + 0.5])
				.range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			{@const hk = hoverX === null ? null : Math.min(n, Math.max(0, Math.round(hoverX)))}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v, 2)} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} {tickValues} format={(v) => String(v)} />

			<rect
				x={x(kk - 0.5)}
				width={x(n + 0.5) - x(kk - 0.5)}
				y={0}
				height={innerHeight}
				fill="var(--series-2)"
				fill-opacity="0.2"
			/>
			<g opacity="0.7">
				<Histogram {bins} xScale={x} yScale={y} color="var(--series-1)" />
			</g>
			{#each ks as i (i)}
				<circle
					cx={x(i)}
					cy={y(pmf[i])}
					r={n > 30 ? 2.5 : 3.5}
					fill="var(--ink)"
					stroke="var(--surface)"
					stroke-width="1"
				/>
			{/each}
			<RuleX
				value={expected}
				xScale={x}
				{innerHeight}
				label={fill(L.meanTag, { m: fmt(lang, expected, 1) })}
			/>

			{#if hk !== null}
				{@const hx = x(hk)}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<Tooltip
					x={hx}
					y={y(Math.max(pmf[hk], freq[hk])) + 70}
					{innerWidth}
					lines={[
						fill(L.tipScore, { k: hk }),
						total ? fill(L.tipSim, { v: pct(freq[hk]) }) : '',
						fill(L.tipTheory, { v: pct(pmf[hk]) })
					].filter(Boolean)}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>
</div>

<PythonPanel code={pythonGuess({ n, m, k: kk, known: jj, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.scenario {
		margin: 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.field {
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
		gap: 0.4rem;
		grid-column: 1 / -1;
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
	dd small {
		font-size: 0.8rem;
		font-weight: 400;
		color: var(--ink-2);
	}
	.count {
		margin: -0.5rem 0 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.crosshair {
		stroke: var(--axis);
	}
	@media (max-width: 640px) {
		.stats {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
