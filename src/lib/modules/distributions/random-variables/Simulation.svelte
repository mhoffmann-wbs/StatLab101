<script lang="ts">
	import { scaleLinear, scaleLog } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng } from '#lib/stats/rng.ts';
	import { discreteMoments } from '#lib/stats/distributions.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python.ts';
	import {
		EXAMPLES,
		EXAMPLE_IDS,
		setProbability,
		type Example,
		type ExampleId
	} from './examples.ts';

	const SEED = 42;
	const MAX_ROUNDS = 100000;

	const text = {
		en: {
			example: 'Example',
			fair: 'Fair die',
			loaded: 'Loaded die',
			ticket: 'Lottery ticket',
			custom: 'Custom',
			scenario: {
				fair: 'X is the number a fair die shows. Every face has the same probability.',
				loaded:
					'X is the number a loaded die shows: the 6 comes up half of the time, the other faces share the rest.',
				ticket:
					'X is the prize of one lottery ticket in euros: nothing, 5 € or 100 €. A ticket costs 2 €.',
				custom: 'X is any number from 0 to 10. You decide how likely each value is.'
			},
			dragHint:
				'Drag the bars (or focus one and press the arrow keys) to change the probabilities. The others adjust so that they always add up to 100 %. Your changes stay with the selected example, and any change starts the simulation over.',
			resetProbs: 'Reset probabilities',
			pmfChart:
				'Bar chart of the probabilities of X with draggable bars, the observed shares of the simulated rounds, and a triangle under the axis at the expected value',
			barLabel: 'Probability of X = {x}',
			barValue: '{p} percent',
			yAxis: 'Probability',
			prob: 'probability P(X = x)',
			observed: 'observed share',
			mean: 'E[X] (balance point)',
			ex: 'E[X]',
			var: 'Var(X)',
			sd: 'sd',
			profit: 'Expected profit E[X] − {price}',
			play1: 'Play 1 round',
			play100: 'Play 100',
			play10000: 'Play 10,000',
			rounds: 'Rounds played',
			avg: 'Average so far',
			avgProfit: 'Average profit so far',
			none: '–',
			capped: 'Maximum of {max} rounds reached. Press Reset to start over.',
			runTitle: 'Play rounds and watch the average',
			runChart:
				'Line chart of the average of all outcomes so far against the number of rounds, with a horizontal line at the expected value',
			xRounds: 'Rounds (logarithmic)',
			yAvg: 'Average so far',
			runLine: 'average so far'
		},
		de: {
			example: 'Beispiel',
			fair: 'Fairer Würfel',
			loaded: 'Gezinkter Würfel',
			ticket: 'Los',
			custom: 'Eigene Verteilung',
			scenario: {
				fair: 'X ist die Zahl, die ein fairer Würfel zeigt. Jede Seite hat die gleiche Wahrscheinlichkeit.',
				loaded:
					'X ist die Zahl, die ein gezinkter Würfel zeigt: Die 6 fällt in der Hälfte der Fälle, die anderen Seiten teilen sich den Rest.',
				ticket: 'X ist der Gewinn eines Loses in Euro: nichts, 5 € oder 100 €. Ein Los kostet 2 €.',
				custom:
					'X ist eine beliebige Zahl von 0 bis 10. Du bestimmst, wie wahrscheinlich jeder Wert ist.'
			},
			dragHint:
				'Ziehe die Balken (oder fokussiere einen und drücke die Pfeiltasten), um die Wahrscheinlichkeiten zu ändern. Die übrigen passen sich an, sodass sie immer 100 % ergeben. Deine Änderungen gehören zum gewählten Beispiel, und jede Änderung startet die Simulation neu.',
			resetProbs: 'Wahrscheinlichkeiten zurücksetzen',
			pmfChart:
				'Balkendiagramm der Wahrscheinlichkeiten von X mit ziehbaren Balken, den beobachteten Anteilen der simulierten Runden und einem Dreieck unter der Achse beim Erwartungswert',
			barLabel: 'Wahrscheinlichkeit von X = {x}',
			barValue: '{p} Prozent',
			yAxis: 'Wahrscheinlichkeit',
			prob: 'Wahrscheinlichkeit P(X = x)',
			observed: 'beobachteter Anteil',
			mean: 'E[X] (Schwerpunkt)',
			ex: 'E[X]',
			var: 'Var(X)',
			sd: 'sd',
			profit: 'Erwarteter Gewinn E[X] − {price}',
			play1: '1 Runde spielen',
			play100: '100 spielen',
			play10000: '10.000 spielen',
			rounds: 'Gespielte Runden',
			avg: 'Durchschnitt bisher',
			avgProfit: 'Durchschnittlicher Gewinn bisher',
			none: '–',
			capped: 'Höchstzahl von {max} Runden erreicht. Mit „Zurücksetzen“ beginnst du neu.',
			runTitle: 'Spiele Runden und beobachte den Durchschnitt',
			runChart:
				'Liniendiagramm des Durchschnitts aller bisherigen Ergebnisse über der Zahl der Runden, mit einer waagerechten Linie beim Erwartungswert',
			xRounds: 'Runden (logarithmisch)',
			yAvg: 'Durchschnitt bisher',
			runLine: 'Durchschnitt bisher'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const num = (v: number, d = 2) => fmt(lang, v, d);
	const pct = (p: number, d = 1) => `${fmt(lang, p * 100, d)} %`;

	let example = $state<ExampleId>('fair');
	// Edited probabilities per example (the presets themselves stay untouched in EXAMPLES).
	let probsById = $state<Record<ExampleId, number[]>>({
		fair: [...EXAMPLES.fair.probs],
		loaded: [...EXAMPLES.loaded.probs],
		ticket: [...EXAMPLES.ticket.probs],
		custom: [...EXAMPLES.custom.probs]
	});
	const base = $derived(EXAMPLES[example]);
	const values = $derived(base.values);
	const probs = $derived(probsById[example]);
	const ex = $derived<Example>({ ...base, probs });
	const moments = $derived(discreteMoments(values, probs));
	const edited = $derived(probs.some((p, i) => Math.abs(p - base.probs[i]) > 1e-9));

	// Simulation state
	let rounds = $state(0);
	let counts = $state.raw<number[]>([]);
	let total = $state(0);
	let trace = $state.raw<{ n: number; mean: number }[]>([]);

	function reset() {
		rounds = 0;
		total = 0;
		counts = values.map(() => 0);
		trace = [];
	}
	function play(k: number) {
		const m = Math.min(k, MAX_ROUNDS - rounds);
		if (m <= 0) return;
		const rng = createRng(SEED + rounds);
		const cum: number[] = [];
		probs.reduce((s, p, i) => (cum[i] = s + p), 0);
		const c = [...counts];
		const tr = [...trace];
		let sum = total;
		for (let j = 1; j <= m; j++) {
			const u = rng.next() * cum[cum.length - 1];
			let i = cum.findIndex((q) => u < q);
			if (i < 0) i = cum.length - 1;
			c[i]++;
			sum += values[i];
			const n = rounds + j;
			if (n <= 300 || n % 50 === 0 || j === m) tr.push({ n, mean: sum / n });
		}
		counts = c;
		trace = tr;
		total = sum;
		rounds += m;
	}
	// Any change of the example or of the probabilities starts a new experiment.
	$effect(() => {
		void example;
		void probs.join();
		reset();
	});

	function resetProbs() {
		probsById[example] = [...base.probs];
	}
	function change(i: number, p: number) {
		probsById[example] = setProbability(probs, i, Math.min(p, base.yMax));
	}

	const avg = $derived(rounds > 0 ? total / rounds : null);
	const options = $derived(EXAMPLE_IDS.map((v) => ({ value: v, label: L[v] })));

	const M = { top: 24, right: 16, bottom: 92, left: 72 };
	const MR = { top: 16, right: 16, bottom: 44, left: 72 };

	let plot = $state<SVGGElement>();
	let dragging = $state<number | null>(null);

	function pointerP(e: PointerEvent, inv: (v: number) => number) {
		const ctm = plot?.getScreenCTM();
		if (!ctm) return null;
		return inv(new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse()).y);
	}
	function down(e: PointerEvent, i: number, inv: (v: number) => number) {
		const el = e.currentTarget as SVGElement;
		el.setPointerCapture(e.pointerId);
		dragging = i;
		const p = pointerP(e, inv);
		if (p !== null) change(i, p);
		el.focus();
	}
	function move(e: PointerEvent, i: number, inv: (v: number) => number) {
		if (dragging !== i) return;
		const p = pointerP(e, inv);
		if (p !== null) change(i, p);
	}
	function key(e: KeyboardEvent, i: number) {
		const step = e.shiftKey ? 0.05 : 0.01;
		let p: number;
		if (e.key === 'ArrowUp' || e.key === 'ArrowRight') p = probs[i] + step;
		else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') p = probs[i] - step;
		else if (e.key === 'Home') p = 0;
		else if (e.key === 'End') p = base.yMax;
		else return;
		e.preventDefault();
		change(i, Math.round(p * 100) / 100);
	}
	const valueText = (v: number) =>
		base.price > 0 ? (lang === 'de' ? `${v} €` : `€${v}`) : String(v);

	// Running-average axis
	const runDomain = $derived.by(() => {
		let lo = moments.mean;
		let hi = moments.mean;
		for (const p of trace) {
			lo = Math.min(lo, p.mean);
			hi = Math.max(hi, p.mean);
		}
		const pad = Math.max((hi - lo) * 0.12, (values[values.length - 1] - values[0]) * 0.03);
		return [lo - pad, hi + pad] as [number, number];
	});
	const runPoints = $derived(trace.map((p) => ({ x: p.n, y: p.mean })));
</script>

<div class="panel sim">
	<div class="seg">
		<span class="label">{L.example}</span>
		<SegmentedControl label={L.example} {options} bind:value={example} />
	</div>
	<p class="scenario">{L.scenario[example]}</p>

	<Legend
		items={[
			{ label: L.prob, color: 'var(--series-1)', kind: 'swatch' },
			{ label: L.observed, color: 'var(--series-2)', kind: 'dot' },
			{ label: L.mean, color: 'var(--series-2)', kind: 'swatch' }
		]}
	/>

	<Chart label={L.pmfChart} height={370} margin={M}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const lo = values[0]}
			{@const hi = values[values.length - 1]}
			{@const padV = (hi - lo) * 0.07 + 0.5}
			{@const x = scaleLinear()
				.domain([lo - padV, hi + padV])
				.range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, base.yMax]).range([innerHeight, 0])}
			{@const gap = Math.min(...values.slice(1).map((v, i) => x(v) - x(values[i])), innerWidth)}
			{@const bw = Math.max(8, Math.min(48, gap * 0.78))}
			{@const m = moments.mean}
			{@const a = Math.max(x(m - moments.sd), 0)}
			{@const b = Math.min(x(m + moments.sd), innerWidth)}
			<g bind:this={plot}>
				<AxisY
					scale={y}
					{innerWidth}
					label={L.yAxis}
					ticks={5}
					format={(v) => `${fmt(lang, v * 100, 0)} %`}
				/>
				<AxisX scale={x} {innerHeight} tickValues={values} format={valueText} />
				{#each values as v, i (v)}
					{@const top = y(probs[i])}
					{@const labelY =
						Math.min(top, rounds > 0 ? y(Math.min(counts[i] / rounds, base.yMax)) : top) - 10}
					<g
						class="bar"
						class:active={dragging === i}
						role="slider"
						tabindex="0"
						aria-label={fill(L.barLabel, { x: valueText(v) })}
						aria-orientation="vertical"
						aria-valuemin={0}
						aria-valuemax={base.yMax * 100}
						aria-valuenow={Math.round(probs[i] * 1000) / 10}
						aria-valuetext={fill(L.barValue, { p: fmt(lang, probs[i] * 100, 1) })}
						onkeydown={(e) => key(e, i)}
						onpointerdown={(e) => down(e, i, y.invert)}
						onpointermove={(e) => move(e, i, y.invert)}
						onpointerup={() => (dragging = null)}
						onpointercancel={() => (dragging = null)}
					>
						<rect
							class="body"
							x={x(v) - bw / 2}
							y={top}
							width={bw}
							height={innerHeight - top}
							rx="2"
						/>
						<rect class="cap" x={x(v) - bw / 2 - 2} y={top - 3} width={bw + 4} height="6" rx="3" />
						<rect
							class="hit"
							x={x(v) - Math.max(bw, 24) / 2}
							y={0}
							width={Math.max(bw, 24)}
							height={innerHeight + 4}
							fill="transparent"
						/>
						<text class="pct" class:crowded={gap < 38} x={x(v)} y={labelY} text-anchor="middle"
							>{pct(probs[i], 1)}</text
						>
					</g>
					{#if rounds > 0}
						{@const fy = y(Math.min(counts[i] / rounds, base.yMax))}
						<line class="obs" x1={x(v) - bw / 2 - 5} x2={x(v) + bw / 2 + 5} y1={fy} y2={fy} />
						<circle class="obs-dot" cx={x(v)} cy={fy} r="4" />
					{/if}
				{/each}

				<!-- Balance picture: the band E[X] ± sd and the fulcrum at E[X] -->
				<line x1="0" x2={innerWidth} y1={innerHeight + 38} y2={innerHeight + 38} class="rail" />
				<rect
					class="band"
					x={a}
					y={innerHeight + 34}
					width={Math.max(b - a, 1)}
					height="8"
					rx="3"
				/>
				<path
					class="fulcrum"
					d="M{x(m) - 11},{innerHeight + 62}L{x(m)},{innerHeight + 44}L{x(m) + 11},{innerHeight +
						62}Z"
				/>
				<text
					class="mean-label"
					x={Math.min(Math.max(x(m), 70), innerWidth - 70)}
					y={innerHeight + 80}
					text-anchor="middle">E[X] = {num(m, 2)}, sd = {num(moments.sd, 2)}</text
				>
			</g>
		{/snippet}
	</Chart>
	<p class="hint">{L.dragHint}</p>
	<div class="buttons">
		<Button onclick={resetProbs} disabled={!edited}>{L.resetProbs}</Button>
	</div>

	<dl class="readouts">
		<div>
			<dt>{L.ex}</dt>
			<dd>{num(moments.mean, 2)}</dd>
		</div>
		<div>
			<dt>{L.var}</dt>
			<dd>{num(moments.variance, 2)}</dd>
		</div>
		<div>
			<dt>{L.sd}</dt>
			<dd>{num(moments.sd, 2)}</dd>
		</div>
		{#if base.price > 0}
			<div>
				<dt>{fill(L.profit, { price: valueText(base.price) })}</dt>
				<dd>{num(moments.mean - base.price, 2)} €</dd>
			</div>
		{/if}
	</dl>

	<section>
		<h3>{L.runTitle}</h3>
		<div class="buttons">
			<Button variant="primary" onclick={() => play(1)} disabled={rounds >= MAX_ROUNDS}>
				{L.play1}
			</Button>
			<Button onclick={() => play(100)} disabled={rounds >= MAX_ROUNDS}>{L.play100}</Button>
			<Button onclick={() => play(10000)} disabled={rounds >= MAX_ROUNDS}>{L.play10000}</Button>
			<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
		</div>
		<dl class="readouts" aria-live="polite">
			<div>
				<dt>{L.rounds}</dt>
				<dd>{rounds.toLocaleString(lang)}</dd>
			</div>
			<div>
				<dt>{L.avg}</dt>
				<dd>{avg === null ? L.none : num(avg, 3)}</dd>
			</div>
			{#if base.price > 0}
				<div>
					<dt>{L.avgProfit}</dt>
					<dd>{avg === null ? L.none : `${num(avg - base.price, 3)} €`}</dd>
				</div>
			{/if}
		</dl>
		{#if rounds >= MAX_ROUNDS}
			<p class="hint">{fill(L.capped, { max: MAX_ROUNDS.toLocaleString(lang) })}</p>
		{/if}
		<Legend
			items={[
				{ label: L.runLine, color: 'var(--series-1)' },
				{ label: 'E[X]', color: 'var(--series-2)', dashed: true }
			]}
		/>
		<Chart label={L.runChart} height={260} margin={MR}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const xMax = Math.max(10, rounds)}
				{@const xs = scaleLog().domain([1, xMax]).range([0, innerWidth])}
				{@const ys = scaleLinear().domain(runDomain).range([innerHeight, 0])}
				{@const ticks = [1, 10, 100, 1000, 10000, 100000].filter((v) => v <= xMax)}
				<AxisY scale={ys} {innerWidth} label={L.yAvg} ticks={5} format={(v) => fmt(lang, v, 1)} />
				<AxisX
					scale={xs}
					{innerHeight}
					label={L.xRounds}
					tickValues={ticks}
					format={(v) => v.toLocaleString(lang)}
				/>
				<RuleY
					value={moments.mean}
					yScale={ys}
					{innerWidth}
					color="var(--series-2)"
					label={`E[X] = ${num(moments.mean, 2)}`}
					labelAnchor="end"
				/>
				<Line points={runPoints} xScale={xs} yScale={ys} />
			{/snippet}
		</Chart>
	</section>
</div>

<PythonPanel code={python({ example: ex, rounds, seed: SEED })} />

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
		gap: 0.5rem 0.75rem;
		align-items: center;
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	section {
		display: grid;
		gap: 0.75rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0;
	}
	.readouts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 2rem;
		margin: 0;
	}
	.readouts div {
		display: grid;
		gap: 0.1rem;
	}
	dt {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		font-size: 1.15rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.bar {
		outline: none;
	}
	.bar .body {
		fill: var(--series-1);
		fill-opacity: 0.55;
		stroke: var(--series-1);
		stroke-width: 1.5;
	}
	.bar .cap {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.bar .hit {
		cursor: ns-resize;
		touch-action: none;
	}
	.bar:focus-visible .body,
	.bar.active .body {
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.pct.crowded {
		display: none;
	}
	.bar:focus .pct.crowded,
	.bar.active .pct.crowded {
		display: block;
	}
	.pct {
		font-size: 11px;
		fill: var(--ink);
		pointer-events: none;
		font-variant-numeric: tabular-nums;
	}
	.obs {
		stroke: var(--series-2);
		stroke-width: 2;
		pointer-events: none;
	}
	.obs-dot {
		fill: var(--series-2);
		stroke: var(--surface);
		stroke-width: 1.5;
		pointer-events: none;
	}
	.band {
		fill: var(--series-2);
		fill-opacity: 0.35;
	}
	.rail {
		stroke: var(--border);
		stroke-width: 2;
	}
	.fulcrum {
		fill: var(--series-2);
	}
	.mean-label {
		font-size: 12px;
		font-weight: 600;
		fill: var(--series-2-ink);
	}
</style>
