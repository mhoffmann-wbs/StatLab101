<script lang="ts">
	import { scaleLinear, scaleLog } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { twoProportionZTest, type TwoProportionResult } from '#lib/stats/tests.ts';
	import { proportionWilson } from '#lib/stats/intervals.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Area from '#lib/viz/Area.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'button' | 'email' } = $props();

	const MAX_DAYS = 42;
	const MAX_PER_GROUP_DAY = 2500;
	const P_FLOOR = 1e-6;

	const text = {
		en: {
			rateA: 'True conversion rate A',
			rateB: 'True conversion rate B',
			visitors: 'Visitors per day (A + B)',
			alpha: 'Significance level α',
			day: 'Day {d} of {max}',
			plusDay: '+1 day',
			plusWeek: '+1 week',
			groupA: 'A · control',
			groupB: 'B · variant',
			visitorsShort: 'Visitors',
			conversions: 'Conversions',
			rate: 'Conversion rate',
			result: 'Result',
			diff: 'Difference B − A',
			ci: '{c} % CI',
			pValue: 'p-value',
			significant: 'Significant at α = {a}',
			notSignificant: 'Not significant at α = {a}',
			waiting: 'Press Play to start the experiment.',
			viewRates: 'Conversion rates',
			viewDiff: 'Difference B − A',
			view: 'Top chart shows',
			observedA: 'A observed',
			observedB: 'B observed',
			trueRate: 'true rate',
			observedDiff: 'observed difference',
			trueDiff: 'true difference',
			noDiff: 'no difference',
			dayAxis: 'Day',
			rateAxis: 'Conversion rate',
			diffAxis: 'B − A (percentage points)',
			pAxis: 'p-value (log scale)',
			sigZone: 'significant',
			pp: 'pp',
			rel: 'relative',
			chartRates: 'Observed conversion rates of A and B per day with confidence bands',
			chartDiff: 'Observed difference between B and A per day with confidence band',
			chartP: 'p-value of the z-test after each day compared with the significance level'
		},
		de: {
			rateA: 'Wahre Conversion-Rate A',
			rateB: 'Wahre Conversion-Rate B',
			visitors: 'Besucher pro Tag (A + B)',
			alpha: 'Signifikanzniveau α',
			day: 'Tag {d} von {max}',
			plusDay: '+1 Tag',
			plusWeek: '+1 Woche',
			groupA: 'A · Kontrolle',
			groupB: 'B · Variante',
			visitorsShort: 'Besucher',
			conversions: 'Conversions',
			rate: 'Conversion-Rate',
			result: 'Ergebnis',
			diff: 'Unterschied B − A',
			ci: '{c}-%-KI',
			pValue: 'p-Wert',
			significant: 'Signifikant bei α = {a}',
			notSignificant: 'Nicht signifikant bei α = {a}',
			waiting: 'Drücke Abspielen, um das Experiment zu starten.',
			viewRates: 'Conversion-Raten',
			viewDiff: 'Unterschied B − A',
			view: 'Oberes Diagramm zeigt',
			observedA: 'A beobachtet',
			observedB: 'B beobachtet',
			trueRate: 'wahre Rate',
			observedDiff: 'beobachteter Unterschied',
			trueDiff: 'wahrer Unterschied',
			noDiff: 'kein Unterschied',
			dayAxis: 'Tag',
			rateAxis: 'Conversion-Rate',
			diffAxis: 'B − A (Prozentpunkte)',
			pAxis: 'p-Wert (log. Skala)',
			sigZone: 'signifikant',
			pp: 'Pp.',
			rel: 'relativ',
			chartRates: 'Beobachtete Conversion-Raten von A und B pro Tag mit Konfidenzbändern',
			chartDiff: 'Beobachteter Unterschied zwischen B und A pro Tag mit Konfidenzband',
			chartP: 'p-Wert des z-Tests nach jedem Tag im Vergleich zum Signifikanzniveau'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let rateA = $state(0.1);
	let rateB = $state(0.11);
	let visitorsPerDay = $state(1000);
	let alpha = $state(0.05);
	let seed = $state(42);
	let days = $state(0);
	let playing = $state(false);
	let view = $state<'rates' | 'diff'>('rates');
	let hoverX = $state<number | null>(null);

	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const pp = (v: number, digits = 2) =>
		`${v > 0 ? '+' : v < 0 ? '−' : '±'}${fmt(lang, Math.abs(v) * 100, digits)} ${L.pp}`;
	const fmtP = (p: number) => (p < 0.0001 ? `< ${fmt(lang, 0.0001, 4)}` : fmt(lang, p, 4));

	// One fixed uniform draw per potential visitor. A visitor converts if the draw is below the
	// group's true rate, so moving a rate slider replays the *same* visitors with a new rate.
	const draws = $derived.by(() => {
		const rng = createRng(seed);
		const size = MAX_DAYS * MAX_PER_GROUP_DAY;
		return {
			a: Float64Array.from({ length: size }, () => rng.next()),
			b: Float64Array.from({ length: size }, () => rng.next())
		};
	});

	interface DayResult {
		day: number;
		n: number;
		convA: number;
		convB: number;
		ciA: [number, number];
		ciB: [number, number];
		test: TwoProportionResult;
	}

	const perGroupPerDay = $derived(Math.round(visitorsPerDay / 2));
	const confidence = $derived(1 - alpha);

	const results = $derived.by(() => {
		const out: DayResult[] = [];
		let convA = 0;
		let convB = 0;
		for (let d = 1; d <= days; d++) {
			for (let i = (d - 1) * perGroupPerDay; i < d * perGroupPerDay; i++) {
				if (draws.a[i] < rateA) convA++;
				if (draws.b[i] < rateB) convB++;
			}
			const n = d * perGroupPerDay;
			out.push({
				day: d,
				n,
				convA,
				convB,
				ciA: proportionWilson(convA, n, confidence),
				ciB: proportionWilson(convB, n, confidence),
				test: twoProportionZTest({ successesA: convA, nA: n, successesB: convB, nB: n, confidence })
			});
		}
		return out;
	});

	const current = $derived(results.at(-1));
	const significant = $derived(current ? current.test.pValue < alpha : false);

	function advance(k: number) {
		days = Math.min(MAX_DAYS, days + k);
		if (days === MAX_DAYS) stop();
	}

	let timer: ReturnType<typeof setInterval> | undefined;
	function stop() {
		playing = false;
		clearInterval(timer);
	}
	function togglePlay() {
		if (playing) return stop();
		if (days === MAX_DAYS) days = 0;
		playing = true;
		timer = setInterval(() => advance(1), 280);
	}
	function reset() {
		stop();
		days = 0;
	}
	function newRun() {
		reset();
		seed = randomSeed();
	}
	$effect(() => () => clearInterval(timer));

	const hovered = $derived.by(() => {
		if (hoverX === null || !days) return undefined;
		const d = Math.min(days, Math.max(1, Math.round(hoverX)));
		return results[d - 1];
	});

	// Fixed axes so the picture doesn't jump while the experiment runs.
	const rateMax = $derived(Math.min(1, Math.max(rateA, rateB) * 1.8 + 0.01));
	const diffSpan = $derived(
		Math.max(Math.abs(rateB - rateA) * 2.2, 0.02 + Math.max(rateA, rateB) * 0.1)
	);
	const diffDomain = $derived([
		Math.min(0, rateB - rateA) - diffSpan / 2,
		Math.max(0, rateB - rateA) + diffSpan / 2
	]);
	const clamp = (v: number, [lo, hi]: number[]) => Math.min(hi, Math.max(lo, v));

	const alphaOptions = [0.1, 0.05, 0.01].map((a) => ({ value: a, label: fmt(lang, a, 2) }));
	const viewOptions = $derived([
		{ value: 'rates' as const, label: L.viewRates },
		{ value: 'diff' as const, label: L.viewDiff }
	]);
	const legendItems = $derived(
		view === 'rates'
			? [
					{ label: L.observedA, color: 'var(--series-1)' },
					{ label: L.observedB, color: 'var(--series-2)' },
					{ label: L.trueRate, color: 'var(--ink-2)', dashed: true }
				]
			: [
					{ label: L.observedDiff, color: 'var(--series-3)' },
					{ label: L.trueDiff, color: 'var(--ink-2)', dashed: true }
				]
	);
	const dayTicks = [1, 7, 14, 21, 28, 35, 42];
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<div class="controls">
		<Slider
			label={L.rateA}
			bind:value={rateA}
			min={0.01}
			max={0.3}
			step={0.005}
			format={(v) => pct(v)}
		/>
		<Slider
			label={L.rateB}
			bind:value={rateB}
			min={0.01}
			max={0.3}
			step={0.005}
			format={(v) => pct(v)}
		/>
		<Slider
			label={L.visitors}
			bind:value={visitorsPerDay}
			min={100}
			max={2 * MAX_PER_GROUP_DAY}
			step={100}
			format={(v) => v.toLocaleString(lang)}
		/>
		<div class="alpha">
			<span class="label">{L.alpha}</span>
			<SegmentedControl label={L.alpha} options={alphaOptions} bind:value={alpha} />
		</div>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={togglePlay}>
			{playing ? t(lang, 'controls.pause') : t(lang, 'controls.play')}
		</Button>
		<Button onclick={() => advance(1)} disabled={days >= MAX_DAYS}>{L.plusDay}</Button>
		<Button onclick={() => advance(7)} disabled={days >= MAX_DAYS}>{L.plusWeek}</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		<span class="day tabular">{fill(L.day, { d: days, max: MAX_DAYS })}</span>
	</div>

	<div class="board tabular">
		{#each [{ key: 'A', label: L.groupA, conv: current?.convA, ci: current?.ciA, color: 'var(--series-1)' }, { key: 'B', label: L.groupB, conv: current?.convB, ci: current?.ciB, color: 'var(--series-2)' }] as g (g.key)}
			<section class="card">
				<h3><span class="swatch" style:background={g.color}></span>{g.label}</h3>
				<dl>
					<dt>{L.visitorsShort}</dt>
					<dd>{(current?.n ?? 0).toLocaleString(lang)}</dd>
					<dt>{L.conversions}</dt>
					<dd>{(g.conv ?? 0).toLocaleString(lang)}</dd>
					<dt>{L.rate}</dt>
					<dd class="big">{current && g.conv !== undefined ? pct(g.conv / current.n, 2) : '–'}</dd>
				</dl>
				{#if g.ci}
					<p class="sub">
						{fill(L.ci, { c: fmt(lang, confidence * 100, 0) })}:
						<span class="nowrap">{pct(g.ci[0], 2)} – {pct(g.ci[1], 2)}</span>
					</p>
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
					<dd>{current.test.relativeLift > 0 ? '+' : ''}{pct(current.test.relativeLift, 1)}</dd>
					<dt>{L.pValue}</dt>
					<dd>{fmtP(current.test.pValue)}</dd>
				</dl>
				<p class="sub">
					{fill(L.ci, { c: fmt(lang, confidence * 100, 0) })}:
					<span class="nowrap">{pp(current.test.ci[0])} … {pp(current.test.ci[1])}</span>
				</p>
				<p class="verdict" role="status">
					<span aria-hidden="true">{significant ? '✓' : '–'}</span>
					{fill(significant ? L.significant : L.notSignificant, { a: fmt(lang, alpha, 2) })}
				</p>
			{:else}
				<p class="sub">{L.waiting}</p>
			{/if}
		</section>
	</div>

	<div class="chart-head">
		<Legend items={legendItems} />
		<SegmentedControl label={L.view} options={viewOptions} bind:value={view} />
	</div>

	<Chart label={view === 'rates' ? L.chartRates : L.chartDiff} height={280}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([1, MAX_DAYS]).range([0, innerWidth])}
			{#if view === 'rates'}
				{@const y = scaleLinear().domain([0, rateMax]).range([innerHeight, 0])}
				{@const dom = y.domain()}
				<AxisY scale={y} {innerWidth} label={L.rateAxis} format={(v) => pct(v, 0)} />
				<AxisX scale={x} {innerHeight} label={L.dayAxis} tickValues={dayTicks} />
				{#each [{ key: 'A', ci: 'ciA', conv: 'convA', color: 'var(--series-1)', rate: rateA }, { key: 'B', ci: 'ciB', conv: 'convB', color: 'var(--series-2)', rate: rateB }] as const as g (g.key)}
					<Area
						data={results.map((r) => ({
							x: r.day,
							y0: clamp(r[g.ci][0], dom),
							y1: clamp(r[g.ci][1], dom)
						}))}
						xScale={x}
						yScale={y}
						color={g.color}
						opacity={0.15}
					/>
					<RuleY
						value={g.rate}
						yScale={y}
						{innerWidth}
						color={g.color}
						labelAnchor="end"
						label="{g.key}: {pct(g.rate)}"
					/>
					<Line
						points={results.map((r) => ({ x: r.day, y: clamp(r[g.conv] / r.n, dom) }))}
						xScale={x}
						yScale={y}
						color={g.color}
					/>
				{/each}
				{#if hovered}
					{@const hx = x(hovered.day)}
					<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
					<Tooltip
						x={hx}
						y={8}
						{innerWidth}
						lines={[
							fill(L.day, { d: hovered.day, max: MAX_DAYS }),
							`A: ${pct(hovered.convA / hovered.n, 2)}`,
							`B: ${pct(hovered.convB / hovered.n, 2)}`
						]}
					/>
				{/if}
			{:else}
				{@const y = scaleLinear().domain(diffDomain).range([innerHeight, 0])}
				<AxisY
					scale={y}
					{innerWidth}
					label={L.diffAxis}
					format={(v) => fmt(lang, v * 100, Math.abs(diffDomain[1] - diffDomain[0]) < 0.05 ? 1 : 0)}
				/>
				<AxisX scale={x} {innerHeight} label={L.dayAxis} tickValues={dayTicks} />
				<RuleY value={0} yScale={y} {innerWidth} dashed={false} label={L.noDiff} />
				<Area
					data={results.map((r) => ({
						x: r.day,
						y0: clamp(r.test.ci[0], diffDomain),
						y1: clamp(r.test.ci[1], diffDomain)
					}))}
					xScale={x}
					yScale={y}
					color="var(--series-3)"
					opacity={0.2}
				/>
				<RuleY
					value={rateB - rateA}
					yScale={y}
					{innerWidth}
					labelAnchor="end"
					label="{L.trueDiff}: {pp(rateB - rateA, 1)}"
				/>
				<Line
					points={results.map((r) => ({ x: r.day, y: clamp(r.test.diff, diffDomain) }))}
					xScale={x}
					yScale={y}
					color="var(--series-3)"
				/>
				{#if hovered}
					{@const hx = x(hovered.day)}
					<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
					<Tooltip
						x={hx}
						y={8}
						{innerWidth}
						lines={[
							fill(L.day, { d: hovered.day, max: MAX_DAYS }),
							`B − A: ${pp(hovered.test.diff)}`,
							`${pp(hovered.test.ci[0])} … ${pp(hovered.test.ci[1])}`
						]}
					/>
				{/if}
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>

	<Chart label={L.chartP} height={250}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([1, MAX_DAYS]).range([0, innerWidth])}
			{@const y = scaleLog().domain([P_FLOOR, 1]).range([innerHeight, 0])}
			<rect
				x={0}
				y={y(alpha)}
				width={innerWidth}
				height={innerHeight - y(alpha)}
				class="sig-zone"
			/>
			<text x={6} y={innerHeight - 8} class="zone-label">{L.sigZone}</text>
			<AxisY
				scale={y}
				{innerWidth}
				label={L.pAxis}
				tickValues={[1, 0.1, 0.01, 0.001, 0.0001, 0.000001]}
				format={(v) =>
					v >= 0.01
						? fmt(lang, v, Math.max(0, -Math.round(Math.log10(v))))
						: `10${['⁻³', '⁻⁴', '⁻⁵', '⁻⁶'][-Math.round(Math.log10(v)) - 3]}`}
			/>
			<AxisX scale={x} {innerHeight} label={L.dayAxis} tickValues={dayTicks} />
			<RuleY
				value={alpha}
				yScale={y}
				{innerWidth}
				labelAnchor="end"
				label="α = {fmt(lang, alpha, 2)}"
			/>
			<Line
				points={results.map((r) => ({ x: r.day, y: Math.max(P_FLOOR, r.test.pValue) }))}
				xScale={x}
				yScale={y}
				color="var(--ink)"
			/>
			{#if hovered}
				{@const hx = x(hovered.day)}
				{@const hy = y(Math.max(P_FLOOR, hovered.test.pValue))}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<circle cx={hx} cy={hy} r={4.5} class="dot" />
				<Tooltip
					x={hx}
					y={hy}
					{innerWidth}
					lines={[
						fill(L.day, { d: hovered.day, max: MAX_DAYS }),
						`${L.pValue}: ${fmtP(hovered.test.pValue)}`
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>
</div>

<PythonPanel
	code={python({ rateA, rateB, visitorsPerDay, days: Math.max(days, 14), alpha, seed })}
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
	.alpha {
		display: grid;
		gap: 0.25rem;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
	}
	.day {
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
	.chart-head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 0.5rem;
	}
	.crosshair {
		stroke: var(--axis);
	}
	.dot {
		fill: var(--ink);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.sig-zone {
		fill: var(--good);
		opacity: 0.08;
	}
	.zone-label {
		font-size: 12px;
		fill: var(--good);
		font-weight: 600;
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
