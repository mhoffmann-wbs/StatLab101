<script lang="ts">
	import { untrack } from 'svelte';
	import { scaleLinear, scaleLog } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { twoProportionZTest } from '#lib/stats/tests.ts';
	import { significanceFilter } from '#lib/stats/experiments.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const ALPHA = 0.05;
	const MAX_EXPERIMENTS = 2000;
	const BINS = 41;
	const Y_MAX = 20;
	const VISITOR_STEPS = [
		500, 750, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 30000, 50000, 75000, 100000,
		150000, 200000
	];

	/** One finished experiment: estimated relative lift and sign of the significant result (0 = not significant). */
	interface Result {
		lift: number;
		sig: -1 | 0 | 1;
	}

	const text = {
		en: {
			baseline: 'Baseline conversion rate (A)',
			lift: 'True relative lift of B',
			visitors: 'Visitors per group',
			run100: 'Run 100 experiments',
			run1000: 'Run 1,000',
			note: 'α = {a} · B converts at {pb} · the true lift is {l}',
			empty:
				'Run some experiments to see what the estimated lifts look like – and which of them reach significance.',
			chartHist:
				'Histogram of the estimated lifts of the simulated experiments, significant ones highlighted',
			chartCurve: 'Exaggeration factor against power',
			histTitle: 'Estimated lift in {n} experiments',
			curveTitle: 'Exaggeration of significant results vs. power',
			liftAxis: 'Estimated relative lift',
			countAxis: 'Experiments',
			powerAxis: 'Power',
			exAxis: 'Exaggeration (log scale)',
			legendNot: 'not significant',
			legendPos: 'significant, B better',
			legendNeg: 'significant, B worse (wrong sign)',
			legendNeg0: 'significant, B worse',
			legendTrue: 'true lift',
			legendMean: 'average significant lift',
			ruleTrue: 'true {l}',
			ruleMean: 'Ø significant {l}',
			legendCurve: 'expected exaggeration',
			legendNow: 'your setting',
			rule80: '80 % power',
			now: 'your setting',
			over: '> {y}×',
			powerLabel: 'Power',
			powerSub: '{k} of {n} experiments significant',
			meanLabel: 'Average lift of significant results',
			meanSub: 'average of |lift|, true lift is {l}',
			exLabel: 'Exaggeration factor',
			exSub: 'average significant lift ÷ true lift',
			wrongLabel: 'Significant with wrong sign',
			wrongSub: '{k} of {s} significant results',
			sim: 'simulated',
			theory: 'about {v} expected',
			dash: '–',
			infinite: '∞ (every winner is a false positive)',
			noEffect:
				'With a true lift of 0 % the exaggeration is infinite – every significant result is a false positive – so there is no curve to draw. Raise the lift above 0 to see it.',
			tipPower: 'Power {p}',
			tipEx: 'Exaggeration {e}×',
			unitTimes: '{v}×'
		},
		de: {
			baseline: 'Basis-Conversion-Rate (A)',
			lift: 'Wahrer relativer Lift von B',
			visitors: 'Besucher pro Gruppe',
			run100: '100 Experimente durchführen',
			run1000: '1.000 durchführen',
			note: 'α = {a} · B konvertiert mit {pb} · der wahre Lift beträgt {l}',
			empty:
				'Führe ein paar Experimente durch und sieh, wie die geschätzten Lifts aussehen – und welche davon signifikant werden.',
			chartHist:
				'Histogramm der geschätzten Lifts der simulierten Experimente, signifikante hervorgehoben',
			chartCurve: 'Übertreibungsfaktor in Abhängigkeit von der Power',
			histTitle: 'Geschätzter Lift in {n} Experimenten',
			curveTitle: 'Übertreibung signifikanter Ergebnisse und Power',
			liftAxis: 'Geschätzter relativer Lift',
			countAxis: 'Experimente',
			powerAxis: 'Power',
			exAxis: 'Übertreibung (log. Skala)',
			legendNot: 'nicht signifikant',
			legendPos: 'signifikant, B besser',
			legendNeg: 'signifikant, B schlechter (falsches Vorzeichen)',
			legendNeg0: 'signifikant, B schlechter',
			legendTrue: 'wahrer Lift',
			legendMean: 'mittlerer signifikanter Lift',
			ruleTrue: 'wahr {l}',
			ruleMean: 'Ø signifikant {l}',
			legendCurve: 'erwartete Übertreibung',
			legendNow: 'deine Einstellung',
			rule80: '80 % Power',
			now: 'deine Einstellung',
			over: '> {y}×',
			powerLabel: 'Power',
			powerSub: '{k} von {n} Experimenten signifikant',
			meanLabel: 'Mittlerer Lift signifikanter Ergebnisse',
			meanSub: 'Mittelwert von |Lift|, wahrer Lift: {l}',
			exLabel: 'Übertreibungsfaktor',
			exSub: 'mittlerer signifikanter Lift ÷ wahrer Lift',
			wrongLabel: 'Signifikant mit falschem Vorzeichen',
			wrongSub: '{k} von {s} signifikanten Ergebnissen',
			sim: 'simuliert',
			theory: 'erwartet etwa {v}',
			dash: '–',
			infinite: '∞ (jeder Gewinner ist ein falsch positives Ergebnis)',
			noEffect:
				'Bei einem wahren Lift von 0 % ist die Übertreibung unendlich – jedes signifikante Ergebnis ist falsch positiv – und es gibt keine Kurve zu zeichnen. Erhöhe den Lift über 0, um sie zu sehen.',
			tipPower: 'Power {p}',
			tipEx: 'Übertreibung {e}×',
			unitTimes: '{v}×'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const signedPct = (v: number, digits = 1) =>
		`${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(lang, Math.abs(v) * 100, digits)} %`;
	const times = (v: number) => fill(L.unitTimes, { v: fmt(lang, v, 1) });

	let baseline = $state(0.1);
	let lift = $state(0.03);
	let visitorIdx = $state(6);
	let seed = $state(42);

	const visitors = $derived(VISITOR_STEPS[visitorIdx]);

	let results = $state.raw<Result[]>([]);
	let busy = $state(false);
	let rng: Rng = createRng(42);
	let version = 0;

	function clear() {
		version++;
		busy = false;
		results = [];
		rng = createRng(seed);
	}

	// Changing the setup invalidates all results.
	$effect(() => {
		void [baseline, lift, visitors];
		untrack(clear);
	});

	function simulateOne(): Result {
		const nA = visitors;
		const r = twoProportionZTest({
			successesA: rng.binomial(nA, baseline),
			nA,
			successesB: rng.binomial(nA, baseline * (1 + lift)),
			nB: nA
		});
		const sig = r.pValue < ALPHA ? (r.diff > 0 ? 1 : -1) : 0;
		return { lift: r.relativeLift, sig };
	}

	async function run(count: number) {
		if (busy) return;
		const v = version;
		busy = true;
		const target = Math.min(MAX_EXPERIMENTS, results.length + count);
		while (results.length < target && v === version) {
			const chunk: Result[] = [];
			const upto = Math.min(target, results.length + 50);
			for (let i = results.length; i < upto; i++) chunk.push(simulateOne());
			results = [...results, ...chunk];
			await new Promise((r) => setTimeout(r));
		}
		if (v === version) busy = false;
	}
	function newRun() {
		seed = randomSeed();
		clear();
	}

	// --- Theory -------------------------------------------------------------------------------
	const filterAt = (n: number) => {
		const pA = baseline;
		const pB = baseline * (1 + lift);
		const se = Math.sqrt((pA * (1 - pA)) / n + (pB * (1 - pB)) / n);
		return { f: significanceFilter(pB - pA, se, ALPHA), se };
	};
	const theory = $derived(filterAt(visitors));
	/** Relative scale: absolute differences divided by the baseline rate. */
	const seRel = $derived(theory.se / baseline);
	const theoryMeanLift = $derived(theory.f.meanSignificant / baseline);

	// --- Simulated readouts ---------------------------------------------------------------------
	const valid = $derived(results.filter((r) => Number.isFinite(r.lift)));
	const n = $derived(results.length);
	const sigAll = $derived(valid.filter((r) => r.sig !== 0));
	const power = $derived(n ? results.filter((r) => r.sig !== 0).length / n : 0);
	const meanSig = $derived(
		sigAll.length ? sigAll.reduce((s, r) => s + Math.abs(r.lift), 0) / sigAll.length : NaN
	);
	const exaggeration = $derived(lift > 0 ? meanSig / lift : Infinity);
	const wrongShare = $derived(
		sigAll.length ? sigAll.filter((r) => r.sig < 0).length / sigAll.length : NaN
	);

	// --- Histogram --------------------------------------------------------------------------------
	const domain = $derived<[number, number]>([lift - 4.5 * seRel, lift + 4.5 * seRel]);
	const bins = $derived.by(() => {
		const [lo, hi] = domain;
		const w = (hi - lo) / BINS;
		const out = Array.from({ length: BINS }, (_, i) => ({
			x0: lo + i * w,
			x1: lo + (i + 1) * w,
			none: 0,
			pos: 0,
			neg: 0
		}));
		for (const r of valid) {
			const i = Math.min(BINS - 1, Math.max(0, Math.floor((r.lift - lo) / w)));
			if (r.sig > 0) out[i].pos++;
			else if (r.sig < 0) out[i].neg++;
			else out[i].none++;
		}
		return out;
	});
	const countMax = $derived(Math.max(5, ...bins.map((b) => b.none + b.pos + b.neg)) * 1.12);

	// --- Exaggeration vs. power ---------------------------------------------------------------------
	const curve = $derived.by(() => {
		if (lift <= 0) return [];
		const pts: { x: number; y: number }[] = [];
		for (let i = 0; i <= 160; i++) {
			const nn = 20 * Math.pow(10, (i / 160) * 5.5);
			const f = filterAt(nn).f;
			if (f.exaggeration <= Y_MAX) pts.push({ x: f.power, y: f.exaggeration });
		}
		return pts;
	});
	const nowEx = $derived(theory.f.exaggeration);

	const histLegend = $derived([
		{ label: L.legendNot, color: 'var(--ink-2)', kind: 'swatch' as const, opacity: 0.3 },
		{ label: L.legendPos, color: 'var(--series-1)', kind: 'swatch' as const },
		{
			label: lift > 0 ? L.legendNeg : L.legendNeg0,
			color: 'var(--series-2)',
			kind: 'swatch' as const
		},
		{ label: L.legendTrue, color: 'var(--ink)', dashed: true },
		{ label: L.legendMean, color: 'var(--series-1)' }
	]);
	const curveLegend = $derived([
		{ label: L.legendCurve, color: 'var(--series-1)' },
		{ label: L.legendNow, color: 'var(--series-2)', kind: 'dot' as const }
	]);
</script>

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.baseline}
			bind:value={baseline}
			min={0.02}
			max={0.3}
			step={0.005}
			format={(v) => pct(v)}
		/>
		<Slider
			label={L.lift}
			bind:value={lift}
			min={0}
			max={0.2}
			step={0.005}
			format={(v) => signedPct(v)}
		/>
		<Slider
			label={L.visitors}
			bind:value={visitorIdx}
			min={0}
			max={VISITOR_STEPS.length - 1}
			step={1}
			format={(v) => VISITOR_STEPS[v].toLocaleString(lang)}
		/>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={() => run(100)} disabled={busy || n >= MAX_EXPERIMENTS}>
			{L.run100}
		</Button>
		<Button onclick={() => run(1000)} disabled={busy || n >= MAX_EXPERIMENTS}>{L.run1000}</Button>
		<Button onclick={clear}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		<span class="note tabular"
			>{fill(L.note, {
				a: fmt(lang, ALPHA, 2),
				pb: pct(baseline * (1 + lift), 2),
				l: signedPct(lift)
			})}</span
		>
	</div>

	<div class="cards tabular">
		<div class="card">
			<span class="k">{L.powerLabel}</span>
			<strong>{n ? pct(power) : L.dash}</strong>
			<span class="th">{fill(L.theory, { v: pct(theory.f.power) })}</span>
			<span class="sub"
				>{n
					? fill(L.powerSub, {
							k: results.filter((r) => r.sig !== 0).length.toLocaleString(lang),
							n: n.toLocaleString(lang)
						})
					: L.sim}</span
			>
		</div>
		<div class="card">
			<span class="k">{L.meanLabel}</span>
			<strong>{Number.isFinite(meanSig) ? pct(meanSig) : L.dash}</strong>
			<span class="th">{fill(L.theory, { v: pct(theoryMeanLift) })}</span>
			<span class="sub">{fill(L.meanSub, { l: signedPct(lift) })}</span>
		</div>
		<div class="card">
			<span class="k">{L.exLabel}</span>
			<strong
				>{lift === 0
					? Number.isFinite(meanSig)
						? '∞'
						: L.dash
					: Number.isFinite(exaggeration)
						? times(exaggeration)
						: L.dash}</strong
			>
			<span class="th"
				>{lift === 0 ? L.infinite : fill(L.theory, { v: times(theory.f.exaggeration) })}</span
			>
			<span class="sub">{L.exSub}</span>
		</div>
		<div class="card">
			<span class="k">{L.wrongLabel}</span>
			<strong>{Number.isFinite(wrongShare) ? pct(wrongShare) : L.dash}</strong>
			<span class="th">{fill(L.theory, { v: pct(theory.f.typeS) })}</span>
			<span class="sub"
				>{fill(L.wrongSub, {
					k: sigAll.filter((r) => r.sig < 0).length.toLocaleString(lang),
					s: sigAll.length.toLocaleString(lang)
				})}</span
			>
		</div>
	</div>

	<h3 class="title">{fill(L.histTitle, { n: n.toLocaleString(lang) })}</h3>
	<Legend items={histLegend} />
	{#if n === 0}
		<p class="empty" role="status">{L.empty}</p>
	{/if}
	<Chart label={L.chartHist} height={280}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain(domain).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, countMax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.countAxis} format={(v) => String(v)} />
			<AxisX scale={x} {innerHeight} label={L.liftAxis} format={(v) => signedPct(v, 0)} />
			{#each bins as b (b.x0)}
				{@const bx = x(b.x0)}
				{@const bw = Math.max(1, x(b.x1) - x(b.x0) - 1)}
				{@const hNone = y(0) - y(b.none)}
				{@const hPos = y(0) - y(b.pos)}
				{@const hNeg = y(0) - y(b.neg)}
				<rect x={bx} y={y(0) - hNone} width={bw} height={hNone} class="b-none" />
				<rect x={bx} y={y(0) - hNone - hPos} width={bw} height={hPos} class="b-pos" />
				<rect x={bx} y={y(0) - hNone - hPos - hNeg} width={bw} height={hNeg} class="b-neg" />
			{/each}
			<RuleX
				value={lift}
				xScale={x}
				{innerHeight}
				color="var(--ink)"
				label={fill(L.ruleTrue, { l: signedPct(lift) })}
			/>
			{#if Number.isFinite(meanSig)}
				{@const mx = x(Math.min(domain[1], meanSig))}
				<line x1={mx} x2={mx} y1={0} y2={innerHeight} class="mean" />
				<text x={mx + 6} y={28} class="rule-label"
					>{fill(L.ruleMean, { l: signedPct(meanSig) })}</text
				>
			{/if}
		{/snippet}
	</Chart>

	<h3 class="title">{L.curveTitle}</h3>
	<Legend items={curveLegend} />
	{#if lift === 0}
		<p class="empty" role="status">{L.noEffect}</p>
	{/if}
	<Chart label={L.chartCurve} height={260}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, 1]).range([0, innerWidth])}
			{@const y = scaleLog().domain([1, Y_MAX]).range([innerHeight, 0])}
			<AxisY
				scale={y}
				{innerWidth}
				label={L.exAxis}
				tickValues={[1, 2, 3, 5, 10, 20]}
				format={(v) => `${v}×`}
				grid
			/>
			<AxisX
				scale={x}
				{innerHeight}
				label={L.powerAxis}
				tickValues={[0, 0.2, 0.4, 0.6, 0.8, 1]}
				format={(v) => pct(v, 0)}
			/>
			<RuleX value={0.8} xScale={x} {innerHeight} label={L.rule80} side="right" />
			{#if curve.length > 1}
				<Line points={curve} xScale={x} yScale={y} color="var(--series-1)" />
			{/if}
			{#if lift > 0}
				{@const cy = y(Math.min(Y_MAX, nowEx))}
				<circle cx={x(theory.f.power)} {cy} r={6.5} class="now" />
				<text
					x={x(theory.f.power) + (theory.f.power > 0.6 ? -11 : 11)}
					y={cy - 9}
					text-anchor={theory.f.power > 0.6 ? 'end' : 'start'}
					class="rule-label"
					>{L.now}: {nowEx > Y_MAX ? fill(L.over, { y: Y_MAX }) : times(nowEx)} · {pct(
						theory.f.power,
						0
					)}</text
				>
			{/if}
		{/snippet}
	</Chart>
</div>

<PythonPanel
	code={python({
		baseline,
		lift,
		visitors,
		experiments: Math.max(n, 1000),
		seed
	})}
/>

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
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
	}
	.note {
		margin-left: auto;
		color: var(--ink-2);
		font-size: 0.85rem;
	}
	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
		gap: 0.6rem;
	}
	.card {
		display: grid;
		gap: 0.1rem;
		align-content: start;
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.8rem;
	}
	.card .k {
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.card strong {
		font-size: 1.4rem;
		color: var(--ink);
	}
	.card .th {
		font-size: 0.85rem;
		color: var(--series-1-ink);
		font-weight: 600;
	}
	.card .sub {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.title {
		font-size: 1rem;
		margin: 0.5rem 0 0;
	}
	.empty {
		margin: 0;
		padding: 0.8rem 1rem;
		text-align: center;
		color: var(--ink-2);
		background: var(--surface-2);
		border-radius: 8px;
		font-size: 0.9rem;
	}
	.b-none {
		fill: var(--ink-2);
		opacity: 0.3;
	}
	.b-pos {
		fill: var(--series-1);
	}
	.b-neg {
		fill: var(--series-2);
	}
	.mean {
		stroke: var(--series-1);
		stroke-width: 2;
	}
	.rule-label {
		font-size: 12px;
		font-weight: 600;
		fill: var(--ink-2);
	}
	.now {
		fill: var(--series-2);
		stroke: var(--surface);
		stroke-width: 2;
	}
</style>
