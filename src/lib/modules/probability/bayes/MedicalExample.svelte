<script lang="ts">
	import { scaleLog, scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'medical' | 'spam' } = $props();

	const N = 1000;
	const COLS = 40;
	const ROWS = 25;
	const MIN_PREV = 0.001;
	const MAX_PREV = 0.5;
	const DEFAULTS = { prevalence: 0.01, sensitivity: 0.9, specificity: 0.95 };

	const text = {
		en: {
			prevalence: 'Prevalence (share with the condition)',
			sensitivity: 'Sensitivity (positive if condition)',
			specificity: 'Specificity (negative if no condition)',
			result: 'Explain the result',
			positive: 'Test positive',
			negative: 'Test negative',
			testAgain: 'Test again',
			testAgainHint:
				'Sets the prevalence to the probability above – as if a second, independent test were done on this group.',
			testAgainOff: 'The new probability is outside the slider range (0.1–50 %).',
			people: '{n} people',
			hasCond: 'With condition',
			noCond: 'Without condition',
			posWord: 'positive',
			negWord: 'negative',
			trueWord: 'true',
			falseWord: 'false',
			legendCond: 'has the condition (square)',
			legendHealthy: 'no condition (circle)',
			legendPos: 'tests positive (filled)',
			legendNeg: 'tests negative (hollow)',
			groupPos: 'Test positive: {n}',
			groupNeg: 'Test negative: {n}',
			tipTP: 'Has the condition, tests positive (true positive)',
			tipFN: 'Has the condition, tests negative (false negative)',
			tipFP: 'No condition, tests positive (false positive)',
			tipTN: 'No condition, tests negative (true negative)',
			gridLabel: 'Grid of 1,000 people, marked by condition and test result',
			treeLabel: 'Tree diagram of 1,000 people split by condition and test result',
			chartLabel: 'Probability as a function of prevalence for the current test',
			treeTitle: 'The same people as a tree',
			chartPos: 'P(condition | positive) by prevalence',
			chartNeg: 'P(no condition | negative) by prevalence',
			axisPrev: 'Prevalence (log scale)',
			axisPos: 'P(condition | positive)',
			axisNeg: 'P(no condition | negative)',
			current: 'current setting',
			prevShort: 'Prevalence',
			posSentence:
				'Of the {x} people who test positive, {y} actually have the condition ({z} of them do not).',
			negSentence:
				'Of the {x} people who test negative, {y} are indeed free of the condition ({z} have it).',
			posFormula: 'P(condition | positive)',
			negFormula: 'P(no condition | negative)',
			ratio: 'False positives vs. true positives: {fp} : {tp} (about {r} : 1)',
			ratioNone: 'False positives vs. true positives: {fp} : 0',
			resid: 'Residual risk after a negative result: P(condition | negative) = {w}',
			rounding: 'Counts are rounded to whole people; the percentage is exact.',
			caption: 'A hypothetical test – for illustration only.'
		},
		de: {
			prevalence: 'Prävalenz (Anteil mit der Erkrankung)',
			sensitivity: 'Sensitivität (positiv, wenn erkrankt)',
			specificity: 'Spezifität (negativ, wenn nicht erkrankt)',
			result: 'Ergebnis erklären',
			positive: 'Test positiv',
			negative: 'Test negativ',
			testAgain: 'Nochmal testen',
			testAgainHint:
				'Setzt die Prävalenz auf die Wahrscheinlichkeit oben – als würde diese Gruppe ein zweites, unabhängiges Mal getestet.',
			testAgainOff: 'Die neue Wahrscheinlichkeit liegt außerhalb des Schiebereglers (0,1–50 %).',
			people: '{n} Personen',
			hasCond: 'Mit Erkrankung',
			noCond: 'Ohne Erkrankung',
			posWord: 'positiv',
			negWord: 'negativ',
			trueWord: 'richtig',
			falseWord: 'falsch',
			legendCond: 'erkrankt (Quadrat)',
			legendHealthy: 'nicht erkrankt (Kreis)',
			legendPos: 'Test positiv (gefüllt)',
			legendNeg: 'Test negativ (hohl)',
			groupPos: 'Test positiv: {n}',
			groupNeg: 'Test negativ: {n}',
			tipTP: 'Erkrankt, Test positiv (richtig positiv)',
			tipFN: 'Erkrankt, Test negativ (falsch negativ)',
			tipFP: 'Nicht erkrankt, Test positiv (falsch positiv)',
			tipTN: 'Nicht erkrankt, Test negativ (richtig negativ)',
			gridLabel: 'Raster aus 1.000 Personen, markiert nach Erkrankung und Testergebnis',
			treeLabel: 'Baumdiagramm: 1.000 Personen nach Erkrankung und Testergebnis',
			chartLabel: 'Wahrscheinlichkeit in Abhängigkeit von der Prävalenz für den aktuellen Test',
			treeTitle: 'Dieselben Personen als Baum',
			chartPos: 'P(Erkrankung | positiv) je nach Prävalenz',
			chartNeg: 'P(nicht erkrankt | negativ) je nach Prävalenz',
			axisPrev: 'Prävalenz (log. Skala)',
			axisPos: 'P(Erkrankung | positiv)',
			axisNeg: 'P(nicht erkrankt | negativ)',
			current: 'aktuelle Einstellung',
			prevShort: 'Prävalenz',
			posSentence:
				'Von den {x} Personen mit positivem Test haben {y} die Erkrankung tatsächlich ({z} nicht).',
			negSentence:
				'Von den {x} Personen mit negativem Test sind {y} tatsächlich gesund (bei {z} wurde sie übersehen).',
			posFormula: 'P(Erkrankung | positiv)',
			negFormula: 'P(nicht erkrankt | negativ)',
			ratio: 'Falsch positiv vs. richtig positiv: {fp} : {tp} (etwa {r} : 1)',
			ratioNone: 'Falsch positiv vs. richtig positiv: {fp} : 0',
			resid: 'Restrisiko nach negativem Ergebnis: P(Erkrankung | negativ) = {w}',
			rounding: 'Die Anzahlen sind auf ganze Personen gerundet; der Prozentwert ist exakt.',
			caption: 'Ein hypothetischer Test – nur zur Veranschaulichung.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let prevalence = $state(DEFAULTS.prevalence);
	let sensitivity = $state(DEFAULTS.sensitivity);
	let specificity = $state(DEFAULTS.specificity);
	let view = $state<'pos' | 'neg'>('pos');
	let hoverX = $state<number | null>(null);
	let gridWidth = $state(0);
	let treeWidth = $state(0);

	const num = (v: number, max: number) =>
		v.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: max });
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const pctPrev = (v: number) => `${num(v * 100, v < 0.01 ? 2 : 1)} %`;
	const pctSmart = (v: number) => pct(v, v < 0.01 ? 2 : 1);
	const count = (n: number) => n.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US');
	const snap2 = (v: number) => Number(v.toPrecision(2));
	// Ties go down, so 940.5 people become 940 (the textbook 10 / 9 / 1 / 50 / 940 split).
	const roundHalfDown = (v: number) => Math.ceil(v - 0.5 - 1e-9);

	// Slider works on log10(prevalence) so the low end gets fine steps.
	const logPrev = {
		get: () => Math.log10(prevalence),
		set: (v: number) => (prevalence = Math.min(MAX_PREV, Math.max(MIN_PREV, snap2(10 ** v))))
	};

	// Exact Bayes
	const pPos = $derived(sensitivity * prevalence + (1 - specificity) * (1 - prevalence));
	const ppv = $derived((sensitivity * prevalence) / pPos);
	const npv = $derived((specificity * (1 - prevalence)) / (1 - pPos));
	const nextPrior = $derived(view === 'pos' ? ppv : 1 - npv);
	const canRepeat = $derived(nextPrior >= MIN_PREV && nextPrior <= MAX_PREV);

	// Natural frequencies for 1,000 people, rounded so that everything adds up.
	const freq = $derived.by(() => {
		const d = roundHalfDown(N * prevalence);
		const h = N - d;
		const tp = roundHalfDown(d * sensitivity);
		const tn = roundHalfDown(h * specificity);
		return { d, h, tp, fn: d - tp, tn, fp: h - tn };
	});
	const nPos = $derived(freq.tp + freq.fp);
	const nNeg = $derived(freq.tn + freq.fn);

	type Cls = 'tp' | 'fn' | 'fp' | 'tn';
	const order = $derived<Cls[]>(
		view === 'pos' ? ['tp', 'fp', 'fn', 'tn'] : ['fn', 'tn', 'tp', 'fp']
	);
	const nFocus = $derived(view === 'pos' ? nPos : nNeg);

	const LH = 22;
	const GAP = 10;
	const cell = $derived(gridWidth / COLS);
	const gridHeight = $derived(2 * LH + GAP + (ROWS + 1) * cell);
	const block2Top = $derived(LH + Math.ceil(nFocus / COLS) * cell + GAP + LH);

	// One element per person with a fixed id, so people move smoothly when the view changes.
	const people = $derived.by(() => {
		const start: Record<Cls, number> = {
			tp: 0,
			fn: freq.tp,
			fp: freq.tp + freq.fn,
			tn: freq.tp + freq.fn + freq.fp
		};
		const out = new Array<{ cls: Cls; x: number; y: number; focus: boolean }>(N);
		let rank = 0;
		for (const cls of order) {
			const size = { tp: freq.tp, fn: freq.fn, fp: freq.fp, tn: freq.tn }[cls];
			for (let k = 0; k < size; k++, rank++) {
				const focus = rank < nFocus;
				const r = focus ? rank : rank - nFocus;
				out[start[cls] + k] = {
					cls,
					x: (r % COLS) * cell,
					y: (focus ? LH : block2Top) + Math.floor(r / COLS) * cell,
					focus
				};
			}
		}
		return out;
	});

	const tip = $derived({ tp: L.tipTP, fn: L.tipFN, fp: L.tipFP, tn: L.tipTN });
	const isCond = (c: Cls) => c === 'tp' || c === 'fn';
	const isPos = (c: Cls) => c === 'tp' || c === 'fp';
	const color = (c: Cls) => (isCond(c) ? 'var(--series-2)' : 'var(--series-1)');
	const inFocus = (c: Cls) => (view === 'pos' ? isPos(c) : !isPos(c));

	// Result card
	const cardMain = $derived(
		view === 'pos'
			? fill(L.posSentence, { x: count(nPos), y: count(freq.tp), z: count(freq.fp) })
			: fill(L.negSentence, { x: count(nNeg), y: count(freq.tn), z: count(freq.fn) })
	);
	const cardValue = $derived(view === 'pos' ? ppv : npv);
	const cardLabel = $derived(view === 'pos' ? L.posFormula : L.negFormula);
	const cardRatio = $derived(
		view === 'pos'
			? freq.tp > 0
				? fill(L.ratio, {
						fp: count(freq.fp),
						tp: count(freq.tp),
						r: num(freq.fp / freq.tp, 1)
					})
				: fill(L.ratioNone, { fp: count(freq.fp) })
			: fill(L.resid, { w: pctSmart(1 - npv) })
	);

	// Chart: posterior as a function of prevalence
	const curveFn = $derived((p: number) => {
		const pp = sensitivity * p + (1 - specificity) * (1 - p);
		return view === 'pos' ? (sensitivity * p) / pp : (specificity * (1 - p)) / (1 - pp);
	});
	const curve = $derived(
		Array.from({ length: 121 }, (_, i) => {
			const p = MIN_PREV * (MAX_PREV / MIN_PREV) ** (i / 120);
			return { x: p, y: curveFn(p) };
		})
	);
	const prevTicks = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3];
	const hoverP = $derived(hoverX === null ? null : Math.min(MAX_PREV, Math.max(MIN_PREV, hoverX)));

	const viewOptions = $derived([
		{ value: 'pos' as const, label: L.positive },
		{ value: 'neg' as const, label: L.negative }
	]);

	function reset() {
		prevalence = DEFAULTS.prevalence;
		sensitivity = DEFAULTS.sensitivity;
		specificity = DEFAULTS.specificity;
		view = 'pos';
	}
	function testAgain() {
		if (canRepeat) prevalence = nextPrior;
	}

	// Tree geometry
	const TREE_H = 270;
	const leaves = $derived([
		{ cls: 'tp' as Cls, n: freq.tp, p: sensitivity },
		{ cls: 'fn' as Cls, n: freq.fn, p: 1 - sensitivity },
		{ cls: 'fp' as Cls, n: freq.fp, p: 1 - specificity },
		{ cls: 'tn' as Cls, n: freq.tn, p: specificity }
	]);
	const kindWord = (c: Cls) => (c === 'tp' || c === 'tn' ? L.trueWord : L.falseWord);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />

	<div class="controls">
		<Slider
			label={L.prevalence}
			bind:value={logPrev.get, logPrev.set}
			min={-3}
			max={Math.log10(MAX_PREV)}
			step={0.01}
			format={() => pctPrev(prevalence)}
		/>
		<Slider
			label={L.sensitivity}
			bind:value={sensitivity}
			min={0.5}
			max={0.999}
			step={0.001}
			format={(v) => pct(v)}
		/>
		<Slider
			label={L.specificity}
			bind:value={specificity}
			min={0.5}
			max={0.999}
			step={0.001}
			format={(v) => pct(v)}
		/>
	</div>

	<div class="buttons">
		<SegmentedControl label={L.result} options={viewOptions} bind:value={view} />
		<Button
			onclick={testAgain}
			disabled={!canRepeat}
			title={canRepeat ? L.testAgainHint : L.testAgainOff}
		>
			{L.testAgain}
		</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
	</div>

	<section class="card result" aria-live="polite">
		<p class="main">{cardMain}</p>
		<p class="formula">
			<span>{cardLabel} =</span>
			<strong class="tabular big">{pctSmart(cardValue)}</strong>
		</p>
		<p class="sub tabular">{cardRatio}</p>
		<p class="sub">{L.rounding} {L.caption}</p>
	</section>

	<ul class="legend">
		<li>
			<svg width="16" height="14" aria-hidden="true">
				<rect x="2" y="2" width="11" height="11" rx="1.5" fill="var(--series-2)" />
			</svg>
			{L.legendCond}
		</li>
		<li>
			<svg width="16" height="14" aria-hidden="true">
				<circle cx="8" cy="8" r="5.5" fill="var(--series-1)" />
			</svg>
			{L.legendHealthy}
		</li>
		<li>
			<svg width="16" height="14" aria-hidden="true">
				<circle cx="8" cy="8" r="5.5" fill="var(--ink-2)" />
			</svg>
			{L.legendPos}
		</li>
		<li>
			<svg width="16" height="14" aria-hidden="true">
				<circle cx="8" cy="8" r="4.8" fill="none" stroke="var(--ink-2)" stroke-width="1.6" />
			</svg>
			{L.legendNeg}
		</li>
	</ul>

	<div class="grid" bind:clientWidth={gridWidth} style:height="{gridHeight}px">
		{#if gridWidth > 0}
			<svg width={gridWidth} height={gridHeight} role="img" aria-label={L.gridLabel}>
				<text class="group" x={0} y={LH - 7}>
					{fill(view === 'pos' ? L.groupPos : L.groupNeg, { n: count(nFocus) })}
				</text>
				<text class="group dim" x={0} y={block2Top - 7}>
					{fill(view === 'pos' ? L.groupNeg : L.groupPos, { n: count(N - nFocus) })}
				</text>
				{#each people as p, i (i)}
					{@const r = cell * 0.38}
					<g
						class="person"
						style:transform="translate({p.x}px, {p.y}px)"
						opacity={p.focus ? 1 : 0.3}
					>
						<title>{tip[p.cls]}</title>
						{#if isCond(p.cls)}
							<rect
								x={cell / 2 - r * 0.9}
								y={cell / 2 - r * 0.9}
								width={r * 1.8}
								height={r * 1.8}
								rx={r * 0.25}
								fill={isPos(p.cls) ? color(p.cls) : 'none'}
								stroke={color(p.cls)}
								stroke-width="1.4"
								pointer-events="all"
							/>
						{:else}
							<circle
								cx={cell / 2}
								cy={cell / 2}
								r={isPos(p.cls) ? r : r - 0.7}
								fill={isPos(p.cls) ? color(p.cls) : 'none'}
								stroke={color(p.cls)}
								stroke-width="1.4"
								pointer-events="all"
							/>
						{/if}
					</g>
				{/each}
			</svg>
		{/if}
	</div>

	<h3 class="head">{L.treeTitle}</h3>
	<div class="tree" bind:clientWidth={treeWidth} style:height="{TREE_H}px">
		{#if treeWidth > 0}
			{@const w = treeWidth}
			{@const bw = Math.min(150, w / 2 - 12)}
			{@const lw = w / 4 - 6}
			{@const cx = [w / 4, (3 * w) / 4]}
			{@const lx = [w / 8, (3 * w) / 8, (5 * w) / 8, (7 * w) / 8]}
			<svg width={w} height={TREE_H} role="img" aria-label={L.treeLabel}>
				<!-- edges -->
				{#each cx as x, i (i)}
					<line x1={w / 2} y1={34} x2={x} y2={90} class="edge" />
				{/each}
				{#each lx as x, i (i)}
					<line x1={cx[i < 2 ? 0 : 1]} y1={124} x2={x} y2={184} class="edge" />
				{/each}
				<!-- edge labels -->
				<text class="elabel" x={(w / 2 + cx[0]) / 2 - 4} y={66} text-anchor="end"
					>{pctPrev(prevalence)}</text
				>
				<text class="elabel" x={(w / 2 + cx[1]) / 2 + 4} y={66} text-anchor="start"
					>{pctSmart(1 - prevalence)}</text
				>
				{#each leaves as l, i (l.cls)}
					{@const px = (cx[i < 2 ? 0 : 1] + lx[i]) / 2}
					<text
						class="elabel"
						x={px + (i % 2 === 0 ? -4 : 4)}
						y={158}
						text-anchor={i % 2 === 0 ? 'end' : 'start'}
					>
						{pctSmart(l.p)}
					</text>
				{/each}
				<!-- root -->
				<rect x={w / 2 - 70} y={0} width={140} height={34} rx={8} class="node" />
				<text class="count" x={w / 2} y={22} text-anchor="middle">
					{fill(L.people, { n: count(N) })}
				</text>
				<!-- condition nodes -->
				{#each [{ n: freq.d, label: L.hasCond, col: 'var(--series-2)' }, { n: freq.h, label: L.noCond, col: 'var(--series-1)' }] as nd, i (i)}
					<rect
						x={cx[i] - bw / 2}
						y={90}
						width={bw}
						height={34}
						rx={8}
						class="node"
						stroke={nd.col}
						stroke-width="2"
					/>
					<text class="count" x={cx[i]} y={105} text-anchor="middle">{count(nd.n)}</text>
					<text class="small" x={cx[i]} y={119} text-anchor="middle">{nd.label}</text>
				{/each}
				<!-- leaves -->
				{#each leaves as l, i (l.cls)}
					{@const x = lx[i]}
					<g opacity={inFocus(l.cls) ? 1 : 0.4}>
						<title>{tip[l.cls]}</title>
						<rect
							x={x - lw / 2}
							y={184}
							width={lw}
							height={76}
							rx={8}
							class="node"
							stroke={color(l.cls)}
							stroke-width={inFocus(l.cls) ? 3 : 1.5}
						/>
						<text class="count" {x} y={205} text-anchor="middle">{count(l.n)}</text>
						<text class="small" {x} y={221} text-anchor="middle">{kindWord(l.cls)}</text>
						<text class="small" x={x + 6} y={236} text-anchor="middle">
							{isPos(l.cls) ? L.posWord : L.negWord}
						</text>
						<!-- marker: shape = condition, fill = result -->
						{#if isCond(l.cls)}
							<rect
								x={x - 6 - (isPos(l.cls) ? L.posWord : L.negWord).length * 3 - 8}
								y={227}
								width={9}
								height={9}
								rx={2}
								fill={isPos(l.cls) ? color(l.cls) : 'none'}
								stroke={color(l.cls)}
								stroke-width="1.4"
							/>
						{:else}
							<circle
								cx={x - 6 - (isPos(l.cls) ? L.posWord : L.negWord).length * 3 - 4}
								cy={231.5}
								r={4.5}
								fill={isPos(l.cls) ? color(l.cls) : 'none'}
								stroke={color(l.cls)}
								stroke-width="1.4"
							/>
						{/if}
					</g>
				{/each}
			</svg>
		{/if}
	</div>

	<h3 class="head">{view === 'pos' ? L.chartPos : L.chartNeg}</h3>
	<Chart label={L.chartLabel} height={260}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLog().domain([MIN_PREV, MAX_PREV]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
			<AxisY
				scale={y}
				{innerWidth}
				label={view === 'pos' ? L.axisPos : L.axisNeg}
				tickValues={[0, 0.25, 0.5, 0.75, 1]}
				format={(v) => pct(v, 0)}
			/>
			<AxisX
				scale={x}
				{innerHeight}
				label={L.axisPrev}
				tickValues={prevTicks}
				format={(v) => pctPrev(v)}
			/>
			<RuleX value={prevalence} xScale={x} {innerHeight} label={pctPrev(prevalence)} />
			<Line points={curve} xScale={x} yScale={y} color="var(--series-3)" width={2.5} />
			<circle cx={x(prevalence)} cy={y(curveFn(prevalence))} r={6} class="dot" />
			{#if hoverP !== null}
				{@const hx = x(hoverP)}
				{@const hy = y(curveFn(hoverP))}
				<circle cx={hx} cy={hy} r={4} class="hdot" />
				<Tooltip
					x={hx}
					y={hy}
					{innerWidth}
					lines={[
						`${L.prevShort}: ${pctPrev(hoverP)}`,
						`${view === 'pos' ? L.posFormula : L.negFormula}: ${pctSmart(curveFn(hoverP))}`
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>
</div>

<PythonPanel code={python({ prevalence, sensitivity, specificity })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.75rem 1.5rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.7rem 0.9rem;
	}
	.main {
		margin: 0 0 0.3rem;
		font-size: 0.95rem;
	}
	.formula {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.2rem 0.6rem;
		font-weight: 600;
	}
	.big {
		font-size: 1.6rem;
	}
	.sub {
		margin: 0.3rem 0 0;
		font-size: 0.82rem;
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
		gap: 0.35rem;
	}
	.grid,
	.tree {
		width: 100%;
	}
	svg {
		display: block;
		overflow: visible;
		font-family: var(--font);
	}
	.person {
		transition:
			transform 0.5s ease,
			opacity 0.3s ease;
	}
	@media (prefers-reduced-motion: reduce) {
		.person {
			transition: none;
		}
	}
	.group {
		font-size: 13px;
		font-weight: 700;
		fill: var(--ink);
	}
	.group.dim {
		fill: var(--muted);
	}
	.head {
		margin: 0.25rem 0 0;
		font-size: 0.95rem;
		color: var(--ink-2);
	}
	.edge {
		stroke: var(--axis);
		stroke-width: 1.5;
	}
	.node {
		fill: var(--surface-2);
		stroke: var(--axis);
	}
	.count {
		font-size: 15px;
		font-weight: 700;
		fill: var(--ink);
		font-variant-numeric: tabular-nums;
	}
	.small {
		font-size: 11.5px;
		fill: var(--ink-2);
	}
	.elabel {
		font-size: 11.5px;
		fill: var(--muted);
		font-variant-numeric: tabular-nums;
	}
	.dot {
		fill: var(--series-2);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.hdot {
		fill: var(--series-3);
		stroke: var(--surface);
		stroke-width: 2;
	}
</style>
