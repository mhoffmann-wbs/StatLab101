<script lang="ts">
	import { untrack } from 'svelte';
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { sd } from '#lib/stats/descriptive.ts';
	import { normal } from '#lib/stats/distributions.ts';
	import { pValue, twoProportionZTest } from '#lib/stats/tests.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import { ratioMetric } from '#lib/stats/experiments.ts';

	const ALPHA = 0.05;
	const CTR = 0.1;
	const MAX_EXPERIMENTS = 2000;
	const CHUNK = 20;
	const SHOWN_USERS = 250;
	const KAPPA_MAX = 1000;
	const KAPPA_MIN = 2;
	const STD = normal();

	const text = {
		en: {
			sessions: 'Sessions per user (average)',
			spread: 'How different users are (alike → very different)',
			users: 'Users per group',
			rho: 'ρ = {r}',
			run100: 'Run 100 A/A experiments',
			run1000: 'Run 1,000',
			note: 'Both groups share the same true click-through rate of 10 %, so every winner is a false alarm.',
			oneTitle: 'One experiment',
			oneIntro: 'Group A: each dot is a user – how many sessions, and which share of them clicked.',
			userAxis: 'Sessions of the user (jittered)',
			ctrAxis: 'Click-through rate of the user',
			chartUsers:
				'Scatter plot of the click-through rate of individual users against their number of sessions',
			ctrA: 'CTR in A',
			ctrB: 'CTR in B',
			diff: 'Difference B − A',
			colMeasure: 'Measure',
			colNaive: 'Naive (sessions as independent)',
			colDelta: 'Delta method (users)',
			se: 'Standard error of the difference',
			p: 'p-value',
			verdict: 'Verdict',
			signif: 'significant (false alarm)',
			notSignif: 'not significant',
			tableCaption: 'Result of the first simulated experiment with both analyses',
			ppUnit: 'pp',
			fpTitle: 'False-positive rate over many A/A experiments',
			empty:
				'Run some experiments to see how often each analysis calls a winner when there is none.',
			barNaive: 'Naive: sessions as independent',
			barDelta: 'Delta method: users as the unit',
			count: '{k} of {n} experiments',
			nominal: 'α = 5 %',
			factor: 'The naive test raises a false alarm about {f}× as often as promised.',
			fine: 'Both analyses are close to the promised 5 %.',
			chartBars: 'False-positive rates of the naive and the delta-method analysis',
			seTitle: 'Standard error: what is the truth, what do the tests believe?',
			seTrue: 'True spread of B − A (SD across experiments)',
			seNaive: 'Average naive standard error',
			seDelta: 'Average delta-method standard error',
			seNote: 'The naive standard error is only {f} % of the true spread.',
			seNoteOk: 'Both standard errors match the true spread.',
			chartSe:
				'Comparison of the true spread of the difference with the average naive and delta-method standard errors'
		},
		de: {
			sessions: 'Sitzungen pro Nutzer (Durchschnitt)',
			spread: 'Wie unterschiedlich die Nutzer sind (gleich → sehr verschieden)',
			users: 'Nutzer pro Gruppe',
			rho: 'ρ = {r}',
			run100: '100 A/A-Experimente durchführen',
			run1000: '1.000 durchführen',
			note: 'Beide Gruppen haben dieselbe wahre Klickrate von 10 %, jeder Gewinner ist also ein Fehlalarm.',
			oneTitle: 'Ein Experiment',
			oneIntro:
				'Gruppe A: Jeder Punkt ist ein Nutzer – wie viele Sitzungen er hatte und bei welchem Anteil davon geklickt wurde.',
			userAxis: 'Sitzungen des Nutzers (gestreut)',
			ctrAxis: 'Klickrate des Nutzers',
			chartUsers: 'Streudiagramm der Klickrate einzelner Nutzer gegen ihre Anzahl an Sitzungen',
			ctrA: 'CTR in A',
			ctrB: 'CTR in B',
			diff: 'Differenz B − A',
			colMeasure: 'Kennzahl',
			colNaive: 'Naiv (Sitzungen als unabhängig)',
			colDelta: 'Delta-Methode (Nutzer)',
			se: 'Standardfehler der Differenz',
			p: 'p-Wert',
			verdict: 'Urteil',
			signif: 'signifikant (Fehlalarm)',
			notSignif: 'nicht signifikant',
			tableCaption: 'Ergebnis des ersten simulierten Experiments mit beiden Auswertungen',
			ppUnit: 'Pp.',
			fpTitle: 'Rate falscher Alarme über viele A/A-Experimente',
			empty:
				'Führe ein paar Experimente durch und sieh, wie oft jede Auswertung einen Gewinner ausruft, obwohl es keinen gibt.',
			barNaive: 'Naiv: Sitzungen als unabhängig',
			barDelta: 'Delta-Methode: Nutzer als Einheit',
			count: '{k} von {n} Experimenten',
			nominal: 'α = 5 %',
			factor: 'Der naive Test schlägt etwa {f}-mal so oft Fehlalarm wie versprochen.',
			fine: 'Beide Auswertungen liegen nahe an den versprochenen 5 %.',
			chartBars: 'Raten falscher Alarme der naiven und der Delta-Methoden-Auswertung',
			seTitle: 'Standardfehler: Was ist die Wahrheit, was glauben die Tests?',
			seTrue: 'Wahre Streuung von B − A (SD über Experimente)',
			seNaive: 'Mittlerer naiver Standardfehler',
			seDelta: 'Mittlerer Standardfehler der Delta-Methode',
			seNote: 'Der naive Standardfehler beträgt nur {f} % der wahren Streuung.',
			seNoteOk: 'Beide Standardfehler passen zur wahren Streuung.',
			chartSe:
				'Vergleich der wahren Streuung der Differenz mit dem mittleren naiven und dem Delta-Methoden-Standardfehler'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;

	let meanSessions = $state(4);
	let spread = $state(0.85); // 0 = all alike (κ = 1000), 1 = very different (κ = 2)
	let users = $state(1000);
	let seed = $state(42);

	// κ = α + β of the Beta distribution of personal click-through rates, log-scaled with the slider.
	const kappa = $derived(
		Math.round(
			Math.exp(Math.log(KAPPA_MAX) + spread * (Math.log(KAPPA_MIN) - Math.log(KAPPA_MAX))) * 100
		) / 100
	);
	const rho = $derived(1 / (kappa + 1));

	interface Group {
		clicks: Int32Array;
		sessions: Int32Array;
	}
	interface Outcome {
		rA: number;
		rB: number;
		diff: number;
		seNaive: number;
		seDelta: number;
		pNaive: number;
		pDelta: number;
	}

	function simulateGroup(rng: Rng, n: number, m: number, k: number): Group {
		const clicks = new Int32Array(n);
		const sessions = new Int32Array(n);
		const a = CTR * k;
		const b = (1 - CTR) * k;
		for (let i = 0; i < n; i++) {
			const s = 1 + rng.poisson(m - 1);
			const p = rng.beta(a, b);
			sessions[i] = s;
			clicks[i] = rng.binomial(s, p);
		}
		return { clicks, sessions };
	}

	const sum = (xs: Int32Array) => {
		let s = 0;
		for (const x of xs) s += x;
		return s;
	};

	function analyse(A: Group, B: Group): Outcome {
		const rA = ratioMetric(A.clicks, A.sessions);
		const rB = ratioMetric(B.clicks, B.sessions);
		const diff = rB.ratio - rA.ratio;
		const seDelta = Math.hypot(rA.se, rB.se);
		const naive = twoProportionZTest({
			successesA: sum(A.clicks),
			nA: sum(A.sessions),
			successesB: sum(B.clicks),
			nB: sum(B.sessions)
		});
		return {
			rA: rA.ratio,
			rB: rB.ratio,
			diff,
			seNaive: naive.sePooled,
			seDelta,
			pNaive: naive.pValue,
			pDelta: seDelta > 0 ? pValue(diff / seDelta, STD, 'two-sided') : 1
		};
	}

	function simulateOne(rng: Rng) {
		const A = simulateGroup(rng, users, meanSessions, kappa);
		const B = simulateGroup(rng, users, meanSessions, kappa);
		return { A, B, out: analyse(A, B) };
	}

	// Experiment 1 of every batch: shown in detail. The batch continues with the same random stream.
	const first = $derived.by(() => {
		void [users, meanSessions, kappa];
		return simulateOne(createRng(seed));
	});

	let results = $state.raw<Outcome[]>([]);
	let busy = $state(false);
	let rng: Rng = createRng(42);
	let version = 0;

	function clear() {
		version++;
		busy = false;
		results = [];
		rng = createRng(seed);
	}
	$effect(() => {
		void [users, meanSessions, spread];
		untrack(clear);
	});

	async function run(count: number) {
		if (busy) return;
		const v = version;
		busy = true;
		const target = Math.min(MAX_EXPERIMENTS, results.length + count);
		while (results.length < target && v === version) {
			const chunk: Outcome[] = [];
			const upto = Math.min(target, results.length + CHUNK);
			for (let i = results.length; i < upto; i++) chunk.push(simulateOne(rng).out);
			results = [...results, ...chunk];
			await new Promise((r) => setTimeout(r));
		}
		if (v === version) busy = false;
	}
	function newRun() {
		seed = randomSeed();
		clear();
	}

	const n = $derived(results.length);
	const hitsNaive = $derived(results.filter((r) => r.pNaive < ALPHA).length);
	const hitsDelta = $derived(results.filter((r) => r.pDelta < ALPHA).length);
	const rateNaive = $derived(n ? hitsNaive / n : 0);
	const rateDelta = $derived(n ? hitsDelta / n : 0);
	const barMax = $derived(Math.max(0.2, rateNaive * 1.1, rateDelta * 1.1));
	const bars = $derived([
		{ label: L.barNaive, hits: hitsNaive, r: rateNaive, color: 'var(--series-2)' },
		{ label: L.barDelta, hits: hitsDelta, r: rateDelta, color: 'var(--series-1)' }
	]);

	const seTrue = $derived(n >= 2 ? sd(results.map((r) => r.diff)) : NaN);
	const seNaiveMean = $derived(n ? results.reduce((s, r) => s + r.seNaive, 0) / n : NaN);
	const seDeltaMean = $derived(n ? results.reduce((s, r) => s + r.seDelta, 0) / n : NaN);
	const seMax = $derived(Math.max(seTrue || 0, seNaiveMean || 0, seDeltaMean || 0) * 1.05);
	const seBars = $derived([
		{ label: L.seTrue, v: seTrue, color: 'var(--series-3)' },
		{ label: L.seNaive, v: seNaiveMean, color: 'var(--series-2)' },
		{ label: L.seDelta, v: seDeltaMean, color: 'var(--series-1)' }
	]);
	const pp = (v: number) => `${fmt(lang, v * 100, 3)} ${L.ppUnit}`;
	const naiveShare = $derived(seNaiveMean / seTrue);

	// Scatter of the first users of group A.
	const dots = $derived(
		Array.from({ length: Math.min(SHOWN_USERS, users) }, (_, i) => {
			const s = first.A.sessions[i];
			const jitter = ((i * 0.6180339887) % 1) - 0.5;
			return { x: s + jitter * 0.7, y: first.A.clicks[i] / s };
		})
	);
	const maxSessions = $derived(Math.max(...first.A.sessions.slice(0, SHOWN_USERS)));
	const sessionTicks = $derived.by(() => {
		const step = Math.ceil(maxSessions / 10);
		return Array.from({ length: Math.floor(maxSessions / step) }, (_, i) => (i + 1) * step);
	});
	const o = $derived(first.out);
</script>

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.sessions}
			bind:value={meanSessions}
			min={1}
			max={10}
			step={0.5}
			format={(v) => fmt(lang, v, 1)}
		/>
		<Slider
			label={L.spread}
			bind:value={spread}
			min={0}
			max={1}
			step={0.01}
			format={() => fill(L.rho, { r: fmt(lang, rho, 2) })}
		/>
		<Slider
			label={L.users}
			bind:value={users}
			min={100}
			max={5000}
			step={100}
			format={(v) => v.toLocaleString(lang)}
		/>
	</div>

	<h3 class="title">{L.oneTitle}</h3>
	<p class="sub">{L.oneIntro}</p>
	<Chart label={L.chartUsers} height={250}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear()
				.domain([0.4, maxSessions + 0.6])
				.range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.ctrAxis} format={(v) => pct(v, 0)} />
			<AxisX
				scale={x}
				{innerHeight}
				label={L.userAxis}
				tickValues={sessionTicks}
				format={(v) => String(v)}
			/>
			{#each dots as d, i (i)}
				<circle cx={x(d.x)} cy={y(d.y)} r={3} class="user" />
			{/each}
			<RuleY
				value={o.rA}
				yScale={y}
				{innerWidth}
				labelAnchor="end"
				color="var(--series-2)"
				label="{L.ctrA}: {pct(o.rA)}"
				dashed={false}
			/>
		{/snippet}
	</Chart>

	<table class="tabular">
		<caption class="sr-only">{L.tableCaption}</caption>
		<thead>
			<tr>
				<th scope="col">{L.colMeasure}</th>
				<th scope="col">{L.colNaive}</th>
				<th scope="col">{L.colDelta}</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<th scope="row">{L.ctrA} / {L.ctrB}</th>
				<td colspan="2" class="center">{pct(o.rA, 2)} / {pct(o.rB, 2)} ({pp(o.diff)})</td>
			</tr>
			<tr>
				<th scope="row">{L.se}</th>
				<td>{pp(o.seNaive)}</td>
				<td>{pp(o.seDelta)}</td>
			</tr>
			<tr>
				<th scope="row">{L.p}</th>
				<td>{fmt(lang, o.pNaive, 3)}</td>
				<td>{fmt(lang, o.pDelta, 3)}</td>
			</tr>
			<tr>
				<th scope="row">{L.verdict}</th>
				<td class:bad={o.pNaive < ALPHA}>{o.pNaive < ALPHA ? L.signif : L.notSignif}</td>
				<td class:bad={o.pDelta < ALPHA}>{o.pDelta < ALPHA ? L.signif : L.notSignif}</td>
			</tr>
		</tbody>
	</table>

	<h3 class="title">{L.fpTitle}</h3>
	<div class="buttons">
		<Button variant="primary" onclick={() => run(100)} disabled={busy || n >= MAX_EXPERIMENTS}>
			{L.run100}
		</Button>
		<Button onclick={() => run(1000)} disabled={busy || n >= MAX_EXPERIMENTS}>{L.run1000}</Button>
		<Button onclick={clear}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>
	<p class="note">{L.note}</p>

	{#if n === 0}
		<p class="empty" role="status">{L.empty}</p>
	{:else}
		<div class="bars tabular" role="img" aria-label={L.chartBars}>
			<div class="scale" style:--ref="{(ALPHA / barMax) * 100}%">
				{#each bars as b (b.label)}
					<div class="bar-row">
						<div class="bar-head">
							<span>{b.label}</span>
							<span class="val"
								><strong>{pct(b.r)}</strong> · {fill(L.count, {
									k: b.hits.toLocaleString(lang),
									n: n.toLocaleString(lang)
								})}</span
							>
						</div>
						<div class="track">
							<div
								class="fill"
								style:width="{(b.r / barMax) * 100}%"
								style:background={b.color}
							></div>
							<div class="ref"></div>
						</div>
					</div>
				{/each}
				<span class="ref-label">{L.nominal}</span>
			</div>
			<p class="sub">
				{#if n >= 20}
					{rateNaive > 1.5 * ALPHA
						? fill(L.factor, { f: fmt(lang, rateNaive / ALPHA, 1) })
						: L.fine}
				{/if}
			</p>
		</div>

		<h3 class="title">{L.seTitle}</h3>
		{#if n >= 2}
			<div class="bars tabular" role="img" aria-label={L.chartSe}>
				<div class="scale se">
					{#each seBars as b (b.label)}
						<div class="bar-row">
							<div class="bar-head">
								<span>{b.label}</span>
								<span class="val"><strong>{pp(b.v)}</strong></span>
							</div>
							<div class="track">
								<div
									class="fill"
									style:width="{(b.v / seMax) * 100}%"
									style:background={b.color}
								></div>
							</div>
						</div>
					{/each}
				</div>
				<p class="sub">
					{naiveShare < 0.9 ? fill(L.seNote, { f: fmt(lang, naiveShare * 100, 0) }) : L.seNoteOk}
				</p>
			</div>
		{/if}
	{/if}
</div>

<PythonPanel
	code={python({
		meanSessions,
		kappa,
		users,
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
		grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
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
		margin: 0;
		color: var(--ink-2);
		font-size: 0.85rem;
	}
	.empty {
		margin: 0;
		padding: 1.2rem;
		text-align: center;
		color: var(--ink-2);
		background: var(--surface-2);
		border-radius: 8px;
	}
	.title {
		font-size: 1rem;
		margin: 0.5rem 0 0;
	}
	.sub {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
		min-height: 1.2em;
	}
	.user {
		fill: var(--series-1);
		fill-opacity: 0.45;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		text-align: right;
		padding: 0.35rem 0.5rem;
		border-bottom: 1px solid var(--border);
	}
	th[scope='row'],
	thead th:first-child {
		text-align: left;
		font-weight: 500;
		color: var(--ink-2);
	}
	thead th {
		font-weight: 600;
		color: var(--ink);
	}
	td.center {
		text-align: right;
	}
	td.bad {
		color: var(--critical);
		font-weight: 600;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.bars {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.8rem 1rem;
	}
	.scale {
		position: relative;
		display: grid;
		gap: 0.7rem;
		padding-bottom: 1.2rem;
	}
	.scale.se {
		padding-bottom: 0;
	}
	.bar-head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 1rem;
		font-size: 0.9rem;
		margin-bottom: 0.2rem;
	}
	.val {
		color: var(--ink-2);
	}
	.val strong {
		color: var(--ink);
		font-size: 1.05rem;
	}
	.track {
		position: relative;
		height: 18px;
		background: var(--surface);
		border-radius: 4px;
	}
	.fill {
		height: 100%;
		border-radius: 4px;
		min-width: 2px;
	}
	.ref {
		position: absolute;
		top: -4px;
		bottom: -4px;
		left: var(--ref);
		border-left: 2px dashed var(--ink-2);
	}
	.ref-label {
		position: absolute;
		bottom: 0;
		left: var(--ref);
		transform: translateX(-50%);
		font-size: 0.8rem;
		color: var(--ink-2);
	}
</style>
