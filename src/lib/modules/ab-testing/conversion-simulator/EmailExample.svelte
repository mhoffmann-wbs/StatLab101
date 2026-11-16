<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { twoProportionZTest, type TwoProportionResult } from '#lib/stats/tests.ts';
	import { proportionWilson } from '#lib/stats/intervals.ts';
	import { powerTwoProportions, sampleSizeTwoProportions } from '#lib/stats/power.ts';
	import { moduleHref } from '#lib/paths.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { pythonEmail } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'button' | 'email' } = $props();

	const ALPHA = 0.05;
	const BATCH = 100;

	const text = {
		en: {
			rateA: 'True click-through rate A',
			rateB: 'True click-through rate B',
			size: 'Recipients per subject line',
			send: 'Send',
			sendMany: 'Send 100 times',
			sends: 'Newsletters sent: {k}',
			groupA: 'Subject A',
			groupB: 'Subject B',
			delivered: 'Delivered',
			clicks: 'Clicks',
			ctr: 'Click-through rate',
			result: 'Result',
			diff: 'Difference B − A',
			rel: 'Relative lift',
			pValue: 'p-value',
			ci: '95 % CI',
			significant: 'Significant at α = 0.05',
			notSignificant: 'Not significant at α = 0.05',
			waiting: 'Press Send to mail the newsletter.',
			power: 'Power check',
			empirical: 'Significant in {s} of {k} sends ({pct})',
			emptyPower: 'Press "Send 100 times" to count how often the test notices the difference.',
			theory: 'Theoretical power with this list size',
			needed: 'Recipients per subject line for 80 % power',
			noEffect: 'no difference to detect',
			sampleSizeLink: 'More on sample size & power',
			pp: 'pp',
			ctrAxis: 'Click-through rate (95 % CI)',
			diffAxis: 'Difference B − A (percentage points), last {k} sends',
			trueRate: 'true rate',
			sigSend: 'significant',
			nsSend: 'not significant',
			trueDiff: 'true difference',
			noDiff: 'no difference',
			chartRates: 'Observed click-through rates of A and B with confidence intervals',
			chartDiffs:
				'Confidence intervals of the difference B minus A for many simulated newsletters, coloured by significance',
			note: 'The whole list goes out at once, so there is no waiting and no peeking: every send is one complete experiment.'
		},
		de: {
			rateA: 'Wahre Klickrate A',
			rateB: 'Wahre Klickrate B',
			size: 'Empfänger pro Betreffzeile',
			send: 'Senden',
			sendMany: '100-mal senden',
			sends: 'Versendete Newsletter: {k}',
			groupA: 'Betreff A',
			groupB: 'Betreff B',
			delivered: 'Zugestellt',
			clicks: 'Klicks',
			ctr: 'Klickrate',
			result: 'Ergebnis',
			diff: 'Unterschied B − A',
			rel: 'Relativer Zuwachs',
			pValue: 'p-Wert',
			ci: '95-%-KI',
			significant: 'Signifikant bei α = 0,05',
			notSignificant: 'Nicht signifikant bei α = 0,05',
			waiting: 'Drücke Senden, um den Newsletter zu verschicken.',
			power: 'Power-Check',
			empirical: 'Signifikant in {s} von {k} Versendungen ({pct})',
			emptyPower:
				'Drücke „100-mal senden“, um zu zählen, wie oft der Test den Unterschied bemerkt.',
			theory: 'Theoretische Power bei dieser Listengröße',
			needed: 'Empfänger pro Betreffzeile für 80 % Power',
			noEffect: 'kein Unterschied zu entdecken',
			sampleSizeLink: 'Mehr zu Stichprobengröße & Power',
			pp: 'Pp.',
			ctrAxis: 'Klickrate (95-%-KI)',
			diffAxis: 'Unterschied B − A (Prozentpunkte), letzte {k} Versendungen',
			trueRate: 'wahre Rate',
			sigSend: 'signifikant',
			nsSend: 'nicht signifikant',
			trueDiff: 'wahrer Unterschied',
			noDiff: 'kein Unterschied',
			chartRates: 'Beobachtete Klickraten von A und B mit Konfidenzintervallen',
			chartDiffs:
				'Konfidenzintervalle des Unterschieds B minus A für viele simulierte Newsletter, nach Signifikanz eingefärbt',
			note: 'Die ganze Liste wird auf einmal verschickt, also gibt es kein Abwarten und kein Zwischenschauen: Jede Versendung ist ein vollständiges Experiment.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let rateA = $state(0.02);
	let rateB = $state(0.024);
	let n = $state(5000);
	let seed = $state(42);

	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const pp = (v: number, digits = 2) =>
		`${v > 0 ? '+' : v < 0 ? '−' : '±'}${fmt(lang, Math.abs(v) * 100, digits)} ${L.pp}`;
	const fmtP = (p: number) => (p < 0.0001 ? `< ${fmt(lang, 0.0001, 4)}` : fmt(lang, p, 4));

	interface Send {
		clicksA: number;
		clicksB: number;
		test: TwoProportionResult;
	}

	// Sends belong to one parameter setting; changing a slider starts a fresh series.
	const key = $derived(`${rateA}|${rateB}|${n}|${seed}`);
	let sim = $state.raw<{ key: string; sends: Send[] }>({ key: '', sends: [] });
	let rng: Rng | undefined;
	const sends = $derived(sim.key === key ? sim.sends : []);
	const current = $derived(sends.at(-1));
	const significant = $derived(current ? current.test.pValue < ALPHA : false);
	const nSig = $derived(sends.filter((s) => s.test.pValue < ALPHA).length);

	function makeSend(): Send {
		rng ??= createRng(seed);
		const clicksA = rng.binomial(n, rateA);
		const clicksB = rng.binomial(n, rateB);
		return {
			clicksA,
			clicksB,
			test: twoProportionZTest({ successesA: clicksA, nA: n, successesB: clicksB, nB: n })
		};
	}
	function send(k: number) {
		if (sim.key !== key) {
			rng = undefined;
			sim = { key, sends: [] };
		}
		const next = sim.sends.slice();
		for (let i = 0; i < k; i++) next.push(makeSend());
		sim = { key, sends: next };
	}
	function reset() {
		sim = { key: '', sends: [] };
		rng = undefined;
	}
	function newRun() {
		reset();
		seed = randomSeed();
	}

	const trueDiff = $derived(rateB - rateA);
	const theoryPower = $derived(powerTwoProportions({ p1: rateA, p2: rateB, n }));
	const needed = $derived(sampleSizeTwoProportions({ p1: rateA, p2: rateB }));

	const recent = $derived(sends.slice(-BATCH));
	const seDiff = $derived(Math.sqrt((rateA * (1 - rateA) + rateB * (1 - rateB)) / n));
	const diffDomain = $derived<[number, number]>([
		Math.min(0, trueDiff) - 3.6 * seDiff,
		Math.max(0, trueDiff) + 3.6 * seDiff
	]);
	const clamp = (v: number, [lo, hi]: number[]) => Math.min(hi, Math.max(lo, v));
	const rateMax = $derived(Math.max(rateA, rateB) + 4 * Math.sqrt(Math.max(rateA, rateB) / n));

	const groups = $derived(
		current
			? [
					{ key: 'A', label: L.groupA, clicks: current.clicksA, color: 'var(--series-1)' },
					{ key: 'B', label: L.groupB, clicks: current.clicksB, color: 'var(--series-2)' }
				]
			: [
					{ key: 'A', label: L.groupA, clicks: undefined, color: 'var(--series-1)' },
					{ key: 'B', label: L.groupB, clicks: undefined, color: 'var(--series-2)' }
				]
	);
	const rateLegend = $derived([
		{ label: 'A', color: 'var(--series-1)', kind: 'dot' as const },
		{ label: 'B', color: 'var(--series-2)', kind: 'dot' as const },
		{ label: L.trueRate, color: 'var(--ink-2)', dashed: true }
	]);
	const diffLegend = $derived([
		{ label: L.sigSend, color: 'var(--good)' },
		{ label: L.nsSend, color: 'var(--ink-2)' },
		{ label: L.trueDiff, color: 'var(--ink-2)', dashed: true }
	]);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<div class="controls">
		<Slider
			label={L.rateA}
			bind:value={rateA}
			min={0.005}
			max={0.1}
			step={0.001}
			format={(v) => pct(v)}
		/>
		<Slider
			label={L.rateB}
			bind:value={rateB}
			min={0.005}
			max={0.1}
			step={0.001}
			format={(v) => pct(v)}
		/>
		<Slider
			label={L.size}
			bind:value={n}
			min={500}
			max={50000}
			step={500}
			format={(v) => v.toLocaleString(lang)}
		/>
	</div>

	<p class="note">{L.note}</p>

	<div class="buttons">
		<Button variant="primary" onclick={() => send(1)}>{L.send}</Button>
		<Button onclick={() => send(BATCH)}>{L.sendMany}</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		<span class="count tabular">{fill(L.sends, { k: sends.length })}</span>
	</div>

	<div class="board tabular">
		{#each groups as g (g.key)}
			{@const ci = g.clicks === undefined ? undefined : proportionWilson(g.clicks, n, 0.95)}
			<section class="card">
				<h3><span class="swatch" style:background={g.color}></span>{g.label}</h3>
				<dl>
					<dt>{L.delivered}</dt>
					<dd>{n.toLocaleString(lang)}</dd>
					<dt>{L.clicks}</dt>
					<dd>{(g.clicks ?? 0).toLocaleString(lang)}</dd>
					<dt>{L.ctr}</dt>
					<dd class="big">{g.clicks === undefined ? '–' : pct(g.clicks / n, 2)}</dd>
				</dl>
				{#if ci}
					<p class="sub">{L.ci}: <span class="nowrap">{pct(ci[0], 2)} – {pct(ci[1], 2)}</span></p>
				{/if}
			</section>
		{/each}
		<section class="card result" class:sig={significant}>
			<h3>{L.result}</h3>
			{#if current}
				<dl>
					<dt>{L.diff}</dt>
					<dd class="big">{pp(current.test.diff)}</dd>
					<dt>{L.rel}</dt>
					<dd>
						{Number.isFinite(current.test.relativeLift)
							? `${current.test.relativeLift > 0 ? '+' : ''}${pct(current.test.relativeLift, 1)}`
							: '–'}
					</dd>
					<dt>{L.pValue}</dt>
					<dd>{fmtP(current.test.pValue)}</dd>
				</dl>
				<p class="sub">
					{L.ci}: <span class="nowrap">{pp(current.test.ci[0])} … {pp(current.test.ci[1])}</span>
				</p>
				<p class="verdict" role="status">
					<span aria-hidden="true">{significant ? '✓' : '–'}</span>
					{significant ? L.significant : L.notSignificant}
				</p>
			{:else}
				<p class="sub">{L.waiting}</p>
			{/if}
		</section>
	</div>

	<Legend items={rateLegend} />
	<Chart label={L.chartRates} height={150} margin={{ top: 12, right: 16, bottom: 44, left: 16 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, rateMax]).range([0, innerWidth])}
			<AxisX scale={x} {innerHeight} label={L.ctrAxis} format={(v) => pct(v, 1)} />
			{#each groups as g, i (g.key)}
				{@const y = innerHeight * (i === 0 ? 0.3 : 0.7)}
				{@const truth = i === 0 ? rateA : rateB}
				<line
					x1={x(truth)}
					x2={x(truth)}
					y1={y - 16}
					y2={y + 16}
					stroke={g.color}
					stroke-width={2}
					stroke-dasharray="4 3"
				/>
				{#if g.clicks !== undefined}
					{@const ci = proportionWilson(g.clicks, n, 0.95)}
					<line
						x1={x(Math.min(ci[0], rateMax))}
						x2={x(Math.min(ci[1], rateMax))}
						y1={y}
						y2={y}
						stroke={g.color}
						stroke-width={3}
						stroke-linecap="round"
					/>
					<circle
						cx={x(Math.min(g.clicks / n, rateMax))}
						cy={y}
						r={5.5}
						fill={g.color}
						class="dot"
					/>
				{/if}
				<text x={Math.max(0, x(truth) - 8)} y={y - 20} class="tag" text-anchor="middle"
					>{g.key}</text
				>
			{/each}
		{/snippet}
	</Chart>

	<div class="power card">
		<h3>{L.power}</h3>
		<dl>
			<dt>{L.theory}</dt>
			<dd class="big">{pct(theoryPower, 0)}</dd>
			<dt>{L.needed}</dt>
			<dd class="big">{Number.isFinite(needed) ? needed.toLocaleString(lang) : L.noEffect}</dd>
		</dl>
		<p class="sub">
			{#if sends.length >= 2}
				{fill(L.empirical, {
					s: nSig,
					k: sends.length,
					pct: pct(nSig / sends.length, 0)
				})}
			{:else}
				{L.emptyPower}
			{/if}
			· <a href={moduleHref(lang, 'ab-testing', 'sample-size')}>{L.sampleSizeLink}</a>
		</p>
	</div>

	{#if recent.length > 1}
		<Legend items={diffLegend} />
		<Chart
			label={L.chartDiffs}
			height={Math.min(420, 120 + recent.length * 3.2)}
			margin={{ top: 24, right: 16, bottom: 44, left: 16 }}
		>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain(diffDomain).range([0, innerWidth])}
				{@const step = innerHeight / recent.length}
				<AxisX
					scale={x}
					{innerHeight}
					label={fill(L.diffAxis, { k: recent.length })}
					format={(v) => fmt(lang, v * 100, 1)}
				/>
				<line x1={x(0)} x2={x(0)} y1={0} y2={innerHeight} stroke="var(--ink)" stroke-width={1.5} />
				<line
					x1={x(trueDiff)}
					x2={x(trueDiff)}
					y1={0}
					y2={innerHeight}
					stroke="var(--ink-2)"
					stroke-dasharray="5 4"
				/>
				{#each recent as s, i (i)}
					{@const sig = s.test.pValue < ALPHA}
					<line
						x1={x(clamp(s.test.ci[0], diffDomain))}
						x2={x(clamp(s.test.ci[1], diffDomain))}
						y1={(i + 0.5) * step}
						y2={(i + 0.5) * step}
						stroke={sig ? 'var(--good)' : 'var(--ink-2)'}
						stroke-width={Math.max(1, Math.min(2, step * 0.6))}
						opacity={sig ? 1 : 0.55}
					/>
				{/each}
				<text x={x(0) - 6} y={-8} text-anchor="end" class="tag">{L.noDiff}</text>
				<text x={x(trueDiff) + 6} y={-8} class="tag">{L.trueDiff}: {pp(trueDiff, 1)}</text>
			{/snippet}
		</Chart>
	{/if}
</div>

<PythonPanel code={pythonEmail({ rateA, rateB, n, seed })} />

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
	.note {
		margin: 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
	}
	.count {
		margin-left: auto;
		color: var(--ink-2);
		font-weight: 600;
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
		font-weight: 600;
	}
	dd.big {
		font-size: 1.15rem;
		white-space: nowrap;
	}
	.sub {
		margin: 0.35rem 0 0;
		font-size: 0.8rem;
		color: var(--ink-2);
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
	.dot {
		stroke: var(--surface);
		stroke-width: 2;
	}
	.tag {
		font-size: 12px;
		fill: var(--ink-2);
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
