<script lang="ts">
	import { untrack } from 'svelte';
	import { scaleLinear, scaleLog } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { twoProportionZTest } from '#lib/stats/tests.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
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

	const ALPHA = 0.05;
	const MAX_EXPERIMENTS = 2000;
	const SHOWN_PATHS = 30;
	const P_FLOOR = 1e-4;

	type Schedule = 'daily' | 'weekly' | 'end';

	const text = {
		en: {
			rate: 'True conversion rate',
			visitors: 'Visitors per day and group',
			duration: 'Test duration',
			daysUnit: '{d} days',
			looks: 'How often you look',
			daily: 'every day',
			weekly: 'every week',
			end: 'only at the end',
			run100: 'Run 100 experiments',
			run1000: 'Run 1,000',
			alphaNote: 'α = {a} · both groups share the same true rate, so every winner is a false alarm',
			count: '{k} of {n} experiments',
			barEnd: 'Looking only at the end (day {d})',
			barPeek: 'Peeking: {s}',
			scheduleDaily: 'every day',
			scheduleWeekly: 'every week',
			nominal: 'α = 5 %',
			empty: 'Run some experiments to see how often a test with no real difference "wins".',
			sameNote: 'Same as the honest analysis – pick a more frequent schedule above to compare.',
			factor: 'About {f}× more false winners than the nominal 5 %.',
			pAxis: 'p-value (log scale)',
			dayAxis: 'Day',
			fpAxis: 'False-positive rate',
			looksAxis: 'Number of looks (log scale)',
			legendOk: 'p-value path',
			legendWin: 'false winner under this schedule',
			legendDot: 'stopped here – false winner',
			legendAlpha: 'α = 0.05',
			pathsTitle: 'p-value paths of the first {n} experiments',
			ratesTitle: 'False-positive rate by number of looks',
			day: 'Day {d}',
			experiment: 'Experiment {i}',
			looksTip: '{k} looks',
			chosen: 'your schedule',
			chartP: 'p-value paths of A/A experiments over time with the significance level',
			chartFp: 'False-positive rate against the number of looks',
			chartBars: 'Share of false winners when looking only at the end compared with peeking'
		},
		de: {
			rate: 'Wahre Conversion-Rate',
			visitors: 'Besucher pro Tag und Gruppe',
			duration: 'Testdauer',
			daysUnit: '{d} Tage',
			looks: 'Wie oft du nachschaust',
			daily: 'jeden Tag',
			weekly: 'jede Woche',
			end: 'nur am Ende',
			run100: '100 Experimente durchführen',
			run1000: '1.000 durchführen',
			alphaNote:
				'α = {a} · beide Gruppen haben dieselbe wahre Rate, jeder Gewinner ist also ein Fehlalarm',
			count: '{k} von {n} Experimenten',
			barEnd: 'Nur am Ende nachschauen (Tag {d})',
			barPeek: 'Zwischendurch schauen: {s}',
			scheduleDaily: 'jeden Tag',
			scheduleWeekly: 'jede Woche',
			nominal: 'α = 5 %',
			empty:
				'Führe ein paar Experimente durch und sieh, wie oft ein Test ohne echten Unterschied „gewinnt“.',
			sameNote:
				'Entspricht der ehrlichen Auswertung – wähle oben einen häufigeren Rhythmus zum Vergleich.',
			factor: 'Etwa {f}-mal so viele falsche Gewinner wie die nominellen 5 %.',
			pAxis: 'p-Wert (log. Skala)',
			dayAxis: 'Tag',
			fpAxis: 'Rate falscher Gewinner',
			looksAxis: 'Anzahl der Blicke (log. Skala)',
			legendOk: 'p-Wert-Verlauf',
			legendWin: 'falscher Gewinner bei diesem Rhythmus',
			legendDot: 'hier gestoppt – falscher Gewinner',
			legendAlpha: 'α = 0,05',
			pathsTitle: 'p-Wert-Verläufe der ersten {n} Experimente',
			ratesTitle: 'Rate falscher Gewinner nach Anzahl der Blicke',
			day: 'Tag {d}',
			experiment: 'Experiment {i}',
			looksTip: '{k} Blicke',
			chosen: 'dein Rhythmus',
			chartP: 'p-Wert-Verläufe von A/A-Experimenten über die Zeit mit dem Signifikanzniveau',
			chartFp: 'Rate falscher Gewinner in Abhängigkeit von der Anzahl der Blicke',
			chartBars:
				'Anteil falscher Gewinner beim Nachschauen nur am Ende im Vergleich zum Zwischendurch-Schauen'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;

	let rate = $state(0.1);
	let visitors = $state(500);
	let days = $state(28);
	let schedule = $state<Schedule>('daily');
	let seed = $state(42);

	// Every experiment is stored as its full p-value path (index d-1 = after day d), so changing
	// the look schedule re-evaluates exactly the same experiments.
	let paths = $state.raw<Float64Array[]>([]);
	let busy = $state(false);
	let rng: Rng = createRng(42);
	let version = 0;
	let hoverX = $state<number | null>(null);
	let hoverK = $state<number | null>(null);

	function clear() {
		version++;
		busy = false;
		paths = [];
		rng = createRng(seed);
	}

	// Changing the setup invalidates all results.
	$effect(() => {
		void [rate, visitors, days];
		untrack(clear);
	});

	function simulateOne(): Float64Array {
		const p = new Float64Array(days);
		let a = 0;
		let b = 0;
		for (let d = 1; d <= days; d++) {
			a += rng.binomial(visitors, rate);
			b += rng.binomial(visitors, rate);
			const n = d * visitors;
			p[d - 1] = twoProportionZTest({ successesA: a, nA: n, successesB: b, nB: n }).pValue;
		}
		return p;
	}

	async function run(count: number) {
		if (busy) return;
		const v = version;
		busy = true;
		const target = Math.min(MAX_EXPERIMENTS, paths.length + count);
		while (paths.length < target && v === version) {
			const chunk: Float64Array[] = [];
			const upto = Math.min(target, paths.length + 100);
			for (let i = paths.length; i < upto; i++) chunk.push(simulateOne());
			paths = [...paths, ...chunk];
			await new Promise((r) => setTimeout(r));
		}
		if (v === version) busy = false;
	}
	function newRun() {
		seed = randomSeed();
		clear();
	}

	const looksFor = (s: Schedule, d: number): number[] =>
		s === 'daily'
			? Array.from({ length: d }, (_, i) => i + 1)
			: s === 'weekly'
				? [...new Set([...Array.from({ length: Math.floor(d / 7) }, (_, i) => (i + 1) * 7), d])]
				: [d];

	/** Index of the first look (day) with p < α, or -1. Looks are 1-based days. */
	const firstHit = (p: Float64Array, looks: number[]) => {
		for (const d of looks) if (p[d - 1] < ALPHA) return d;
		return -1;
	};
	const countHits = (looks: number[]) => {
		let c = 0;
		for (const p of paths) if (firstHit(p, looks) > 0) c++;
		return c;
	};

	const n = $derived(paths.length);
	const looks = $derived(looksFor(schedule, days));
	const hitsEnd = $derived(countHits([days]));
	const hitsPeek = $derived(countHits(looks));
	const rateEnd = $derived(n ? hitsEnd / n : 0);
	const ratePeek = $derived(n ? hitsPeek / n : 0);

	// Rate by number of looks: evenly spaced looks that always end on the last day.
	const lookCounts = $derived(
		[...new Set([...[1, 2, 3, 4, 7, 14, 28, 56].filter((k) => k < days), days])].sort(
			(a, b) => a - b
		)
	);
	const curve = $derived(
		lookCounts.map((k) => {
			const ls = [
				...new Set(Array.from({ length: k }, (_, i) => Math.round((days * (i + 1)) / k)))
			];
			return { k, rate: n ? countHits(ls) / n : 0 };
		})
	);
	const curveMax = $derived(Math.max(0.1, ...curve.map((c) => c.rate)) * 1.15);

	const shown = $derived(paths.slice(0, SHOWN_PATHS));
	const shownHits = $derived(shown.map((p) => firstHit(p, looks)));

	const scheduleName = $derived(
		schedule === 'daily' ? L.scheduleDaily : schedule === 'weekly' ? L.scheduleWeekly : ''
	);
	const barMax = $derived(Math.max(0.3, ratePeek * 1.1, rateEnd * 1.1));

	const scheduleOptions = $derived([
		{ value: 'daily' as const, label: L.daily },
		{ value: 'weekly' as const, label: L.weekly },
		{ value: 'end' as const, label: L.end }
	]);
	const bars = $derived([
		{ label: fill(L.barEnd, { d: days }), hits: hitsEnd, r: rateEnd, color: 'var(--series-1)' },
		...(schedule === 'end'
			? []
			: [
					{
						label: fill(L.barPeek, { s: scheduleName }),
						hits: hitsPeek,
						r: ratePeek,
						color: 'var(--series-2)'
					}
				])
	]);

	const dayTicks = $derived(
		days <= 14
			? Array.from({ length: days }, (_, i) => i + 1)
			: [1, ...[7, 14, 21, 28, 35, 42, 49, 56].filter((d) => d <= days)]
	);
	const expTicks = ['', '⁻¹', '⁻²', '⁻³', '⁻⁴'];
	const hoverDay = $derived(
		hoverX === null ? null : Math.min(days, Math.max(1, Math.round(hoverX)))
	);
	const hoverCurve = $derived.by(() => {
		if (hoverK === null) return undefined;
		return curve.reduce((best, c) =>
			Math.abs(Math.log(c.k / hoverK!)) < Math.abs(Math.log(best.k / hoverK!)) ? c : best
		);
	});
	const chosenK = $derived(looks.length);
	const chosenPoint = $derived(curve.find((c) => c.k === chosenK));
</script>

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.rate}
			bind:value={rate}
			min={0.02}
			max={0.3}
			step={0.005}
			format={(v) => pct(v)}
		/>
		<Slider
			label={L.visitors}
			bind:value={visitors}
			min={100}
			max={2000}
			step={100}
			format={(v) => v.toLocaleString(lang)}
		/>
		<Slider
			label={L.duration}
			bind:value={days}
			min={7}
			max={56}
			step={1}
			format={(v) => fill(L.daysUnit, { d: v })}
		/>
		<div class="seg">
			<span class="label">{L.looks}</span>
			<SegmentedControl label={L.looks} options={scheduleOptions} bind:value={schedule} />
		</div>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={() => run(100)} disabled={busy || n >= MAX_EXPERIMENTS}>
			{L.run100}
		</Button>
		<Button onclick={() => run(1000)} disabled={busy || n >= MAX_EXPERIMENTS}>{L.run1000}</Button>
		<Button onclick={clear}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		<span class="note tabular">{fill(L.alphaNote, { a: fmt(lang, ALPHA, 2) })}</span>
	</div>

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
				{#if schedule === 'end'}
					{L.sameNote}
				{:else if n >= 20}
					{fill(L.factor, { f: fmt(lang, ratePeek / ALPHA, 1) })}
				{/if}
			</p>
		</div>
	{/if}

	<h3 class="title">{fill(L.pathsTitle, { n: Math.min(SHOWN_PATHS, n) || SHOWN_PATHS })}</h3>
	<div class="legend-row">
		<Legend
			items={[
				{ label: L.legendOk, color: 'var(--ink-2)' },
				{ label: L.legendWin, color: 'var(--critical)' },
				{ label: L.legendAlpha, color: 'var(--ink-2)', dashed: true }
			]}
		/>
		<span class="dot-legend"
			><svg width="12" height="12" aria-hidden="true"
				><circle cx="6" cy="6" r="4.5" class="stop" /></svg
			>{L.legendDot}</span
		>
	</div>
	<Chart label={L.chartP} height={270}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([1, days]).range([0, innerWidth])}
			{@const y = scaleLog().domain([P_FLOOR, 1]).range([innerHeight, 0])}
			<AxisY
				scale={y}
				{innerWidth}
				label={L.pAxis}
				tickValues={[1, 0.1, 0.01, 0.001, 0.0001]}
				format={(v) =>
					v >= 0.01
						? fmt(lang, v, Math.max(0, -Math.round(Math.log10(v))))
						: `10${expTicks[-Math.round(Math.log10(v))]}`}
			/>
			<AxisX scale={x} {innerHeight} label={L.dayAxis} tickValues={dayTicks} />
			{#if schedule === 'weekly'}
				{#each looks as d (d)}
					<line x1={x(d)} x2={x(d)} y1={0} y2={innerHeight} class="look" />
				{/each}
			{/if}
			{#each shown as p, i (i)}
				{#if shownHits[i] < 0}
					<Line
						points={Array.from(p, (v, d) => ({ x: d + 1, y: Math.max(P_FLOOR, v) }))}
						xScale={x}
						yScale={y}
						color="var(--ink-2)"
						width={1}
					/>
				{/if}
			{/each}
			{#each shown as p, i (i)}
				{#if shownHits[i] > 0}
					<Line
						points={Array.from(p, (v, d) => ({ x: d + 1, y: Math.max(P_FLOOR, v) }))}
						xScale={x}
						yScale={y}
						color="var(--critical)"
						width={1.6}
					/>
				{/if}
			{/each}
			<RuleY
				value={ALPHA}
				yScale={y}
				{innerWidth}
				labelAnchor="end"
				label="α = {fmt(lang, ALPHA, 2)}"
			/>
			{#each shown as p, i (i)}
				{#if shownHits[i] > 0}
					<circle
						cx={x(shownHits[i])}
						cy={y(Math.max(P_FLOOR, p[shownHits[i] - 1]))}
						r={4}
						class="stop"
					/>
				{/if}
			{/each}
			{#if hoverDay !== null && n > 0}
				{@const hx = x(hoverDay)}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<Tooltip
					x={hx}
					y={28}
					{innerWidth}
					lines={[
						fill(L.day, { d: hoverDay }),
						`${shown.filter((p) => p[hoverDay - 1] < ALPHA).length} / ${shown.length}: p < ${fmt(lang, ALPHA, 2)}`
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>

	<h3 class="title">{L.ratesTitle}</h3>
	<Chart label={L.chartFp} height={230}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLog().domain([1, days]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, curveMax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.fpAxis} format={(v) => pct(v, 0)} />
			<AxisX
				scale={x}
				{innerHeight}
				label={L.looksAxis}
				tickValues={lookCounts}
				format={(v) => String(v)}
			/>
			<RuleY
				value={ALPHA}
				yScale={y}
				{innerWidth}
				labelAnchor="end"
				label="α = {fmt(lang, ALPHA, 2)}"
			/>
			{#if n > 0}
				<Line
					points={curve.map((c) => ({ x: c.k, y: c.rate }))}
					xScale={x}
					yScale={y}
					color="var(--series-1)"
				/>
				{#each curve as c (c.k)}
					<circle cx={x(c.k)} cy={y(c.rate)} r={3.5} class="pt" />
				{/each}
				{#if chosenPoint}
					<circle cx={x(chosenPoint.k)} cy={y(chosenPoint.rate)} r={7} class="chosen" />
					<text
						x={x(chosenPoint.k)}
						y={y(chosenPoint.rate) - 12}
						text-anchor={chosenPoint.k > days / 2 ? 'end' : 'middle'}
						class="chosen-label">{L.chosen}</text
					>
				{/if}
				{#if hoverCurve}
					{@const hx = x(hoverCurve.k)}
					<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
					<Tooltip
						x={hx}
						y={y(hoverCurve.rate)}
						{innerWidth}
						lines={[fill(L.looksTip, { k: hoverCurve.k }), pct(hoverCurve.rate)]}
					/>
				{/if}
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverK} />
		{/snippet}
	</Chart>
</div>

<PythonPanel
	code={python({
		rate,
		visitorsPerDay: visitors,
		days,
		looks: schedule,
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
	.seg {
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
	.note {
		margin-left: auto;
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
	.sub {
		margin: 0.4rem 0 0;
		font-size: 0.85rem;
		color: var(--ink-2);
		min-height: 1.2em;
	}
	.title {
		font-size: 1rem;
		margin: 0.5rem 0 0;
	}
	.legend-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		align-items: center;
	}
	.dot-legend {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.stop {
		fill: var(--critical);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.look {
		stroke: var(--axis);
		opacity: 0.5;
	}
	.crosshair {
		stroke: var(--axis);
	}
	.pt {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.chosen {
		fill: none;
		stroke: var(--series-2);
		stroke-width: 2.5;
	}
	.chosen-label {
		font-size: 12px;
		font-weight: 600;
		fill: var(--ink-2);
	}
</style>
