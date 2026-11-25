<script lang="ts">
	import { untrack } from 'svelte';
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { twoProportionZTest } from '#lib/stats/tests.ts';
	import { powerTwoProportions, sampleSizeTwoProportions } from '#lib/stats/power.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import NumberInput from '#lib/ui/NumberInput.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import ExampleSwitch from './ExampleSwitch.svelte';
	import VariantControls from './VariantControls.svelte';
	import VariantNote from './VariantNote.svelte';
	import { python } from './python';

	let { example = $bindable() }: { example: 'conversion' | 'revenue' } = $props();

	const RUNS = 500;
	const MAX_SIM_N = 2_000_000;
	/** Rough cap on the number of random draws (binomial cost grows with n·p). */
	const MAX_SIM_WORK = 1.5e8;
	const POINTS = 160;

	const text = {
		en: {
			baseline: 'Baseline conversion rate',
			mde: 'Minimum detectable effect (MDE)',
			mdeKind: 'MDE is given as',
			relative: 'relative',
			absolute: 'absolute',
			alpha: 'Significance level α',
			power: 'Power (1 − β)',
			alternative: 'Alternative',
			twoSided: 'two-sided',
			oneSided: 'one-sided (B > A)',
			nullVariance: 'Variance under H0 from',
			pooledRate: 'pooled rate',
			baselineRate: 'baseline rate only',
			visitors: 'Visitors per day (all groups together)',
			perGroup: 'Users per group',
			total: 'Total users',
			duration: 'Duration',
			days: '{d} days',
			day: '1 day',
			from: 'from {a} to {b}',
			shift: '{pp} percentage points, {rel} relative',
			invalidTitle: 'No result',
			invalidZero: 'The minimum detectable effect must be greater than 0.',
			invalidRange:
				'With these inputs the variant rate would be {p} – it has to stay between 0 % and 100 %. Lower the baseline or the effect.',
			actualPower: 'Calculated power at this n',
			simTitle: 'Check by simulation',
			simButton: 'Check by simulation ({r} experiments)',
			simTooBig:
				'Too many users per group for a quick simulation – try a larger effect or a smaller power.',
			simResult: 'Significant in {k} of {r} experiments = {y}',
			simCompare: 'Calculated power: {c}',
			simHint:
				'Simulates {r} A/B tests with the true rates {a} and {b} and counts how many are significant.',
			simHintMulti:
				'Simulates {r} comparisons of one variant with A (true rates {a} and {b}, each tested at α = {al}) and counts how many are significant.',
			chartPower: 'Power against users per group',
			chartEffect: 'Power against the true effect',
			titlePower: 'How power grows with the sample size',
			titleEffect: 'What can you detect with this sample size?',
			nAxis: 'Users per group',
			powerAxis: 'Power',
			effectAxis: 'True effect (relative to the baseline)',
			targetPower: 'target power {p}',
			requiredN: 'n = {n}',
			legendCurve: 'Calculated power',
			legendSim: 'Simulation (±2 SE)',
			mdeMark: 'MDE {e}',
			tipN: 'n = {n} per group',
			tipPower: 'Power: {p}',
			tipEffect: 'True effect: {e}',
			tipRates: 'B converts at {p}',
			noEffect: 'no effect: only α',
			missed: 'Smaller effects are often missed.',
			pp: 'pp'
		},
		de: {
			baseline: 'Basis-Conversion-Rate',
			mde: 'Minimal nachweisbarer Effekt (MDE)',
			mdeKind: 'MDE angegeben als',
			relative: 'relativ',
			absolute: 'absolut',
			alpha: 'Signifikanzniveau α',
			power: 'Power (1 − β)',
			alternative: 'Alternative',
			twoSided: 'zweiseitig',
			oneSided: 'einseitig (B > A)',
			nullVariance: 'Varianz unter H0 aus',
			pooledRate: 'gepoolter Rate',
			baselineRate: 'nur der Basisrate',
			visitors: 'Besucher pro Tag (alle Gruppen)',
			perGroup: 'Nutzer pro Gruppe',
			total: 'Nutzer insgesamt',
			duration: 'Dauer',
			days: '{d} Tage',
			day: '1 Tag',
			from: 'von {a} auf {b}',
			shift: '{pp} Prozentpunkte, {rel} relativ',
			invalidTitle: 'Kein Ergebnis',
			invalidZero: 'Der minimal nachweisbare Effekt muss größer als 0 sein.',
			invalidRange:
				'Mit diesen Eingaben läge die Rate der Variante bei {p} – sie muss zwischen 0 % und 100 % bleiben. Senke die Basisrate oder den Effekt.',
			actualPower: 'Berechnete Power bei diesem n',
			simTitle: 'Per Simulation prüfen',
			simButton: 'Per Simulation prüfen ({r} Experimente)',
			simTooBig:
				'Zu viele Nutzer pro Gruppe für eine schnelle Simulation – wähle einen größeren Effekt oder eine kleinere Power.',
			simResult: 'Signifikant in {k} von {r} Experimenten = {y}',
			simCompare: 'Berechnete Power: {c}',
			simHint:
				'Simuliert {r} A/B-Tests mit den wahren Raten {a} und {b} und zählt, wie viele signifikant werden.',
			simHintMulti:
				'Simuliert {r} Vergleiche einer Variante mit A (wahre Raten {a} und {b}, jeweils getestet bei α = {al}) und zählt, wie viele signifikant werden.',
			chartPower: 'Power in Abhängigkeit von den Nutzern pro Gruppe',
			chartEffect: 'Power in Abhängigkeit vom wahren Effekt',
			titlePower: 'Wie die Power mit der Stichprobe wächst',
			titleEffect: 'Was erkennst du mit dieser Stichprobengröße?',
			nAxis: 'Nutzer pro Gruppe',
			powerAxis: 'Power',
			effectAxis: 'Wahrer Effekt (relativ zur Basisrate)',
			targetPower: 'Ziel-Power {p}',
			requiredN: 'n = {n}',
			legendCurve: 'Berechnete Power',
			legendSim: 'Simulation (±2 SE)',
			mdeMark: 'MDE {e}',
			tipN: 'n = {n} pro Gruppe',
			tipPower: 'Power: {p}',
			tipEffect: 'Wahrer Effekt: {e}',
			tipRates: 'B konvertiert mit {p}',
			noEffect: 'kein Effekt: nur α',
			missed: 'Kleinere Effekte werden oft übersehen.',
			pp: 'Pp.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let baselinePct = $state(10);
	let mdeValue = $state(10);
	let mdeMode = $state<'relative' | 'absolute'>('relative');
	let alpha = $state(0.05);
	let powerPct = $state(80);
	let alternative = $state<'two-sided' | 'greater'>('two-sided');
	let nullVariance = $state<'pooled' | 'baseline'>('pooled');
	let visitorsPerDay = $state(1000);
	let groups = $state(2);
	let correction = $state<'bonferroni' | 'none'>('bonferroni');
	let seed = $state(42);

	let hoverN = $state<number | null>(null);
	let hoverEffect = $state<number | null>(null);

	// Switching between relative and absolute keeps the same variant rate.
	let prevMode: 'relative' | 'absolute' = 'relative';
	$effect(() => {
		const mode = mdeMode;
		if (mode === prevMode) return;
		untrack(() => {
			mdeValue =
				mode === 'absolute'
					? Number(((mdeValue * baselinePct) / 100).toFixed(2))
					: Number(((mdeValue / baselinePct) * 100).toFixed(1));
		});
		prevMode = mode;
	});

	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const int = (v: number) => Math.round(v).toLocaleString(lang);
	const compact = (v: number) => v.toLocaleString(lang, { notation: 'compact' });
	const signedPct = (v: number, digits = 0) =>
		`${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(lang, Math.abs(v) * 100, digits)} %`;

	const p1 = $derived(baselinePct / 100);
	const p2 = $derived(mdeMode === 'relative' ? p1 * (1 + mdeValue / 100) : p1 + mdeValue / 100);
	const power = $derived(powerPct / 100);
	const problem = $derived<'zero' | 'range' | null>(
		!(mdeValue > 0) ? 'zero' : !(p2 > 0 && p2 < 1) ? 'range' : null
	);

	// Each variant is compared with A; Bonferroni splits α over these comparisons.
	const alphaTest = $derived(
		correction === 'bonferroni' && groups > 2 ? alpha / (groups - 1) : alpha
	);
	const design = $derived({ p1, p2, alpha: alphaTest, alternative, nullVariance });
	const n = $derived(problem ? 0 : sampleSizeTwoProportions({ ...design, power }));
	const nTwo = $derived(
		problem ? 0 : sampleSizeTwoProportions({ p1, p2, alpha, alternative, nullVariance, power })
	);
	const total = $derived(groups * n);
	const durationDays = $derived(Math.ceil(total / visitorsPerDay));
	const powerAtN = $derived(problem ? 0 : powerTwoProportions({ ...design, n }));
	const relEffect = $derived((p2 - p1) / p1);

	const simWork = $derived(problem ? 0 : RUNS * n * (Math.min(p1, 1 - p1) + Math.min(p2, 1 - p2)));
	const simAllowed = $derived(!problem && n <= MAX_SIM_N && simWork <= MAX_SIM_WORK);

	// The result is tied to the inputs that produced it and disappears when any of them changes.
	const simKey = $derived(JSON.stringify([p1, p2, alphaTest, powerPct, alternative, nullVariance]));
	let sim = $state<{ key: string; k: number } | null>(null);
	const simShown = $derived(sim && sim.key === simKey && simAllowed ? sim : null);
	const simProp = $derived(simShown ? simShown.k / RUNS : 0);
	const simSe = $derived(Math.sqrt((simProp * (1 - simProp)) / RUNS));

	let running = $state(false);
	function runSimulation() {
		if (!simAllowed) return;
		running = true;
		const key = simKey;
		// Let the "running" state paint before the synchronous loop starts.
		setTimeout(() => {
			const rng = createRng(seed);
			let k = 0;
			for (let i = 0; i < RUNS; i++) {
				const test = twoProportionZTest({
					successesA: rng.binomial(n, p1),
					nA: n,
					successesB: rng.binomial(n, p2),
					nB: n,
					alternative
				});
				if (test.pValue < alphaTest) k++;
			}
			sim = { key, k };
			running = false;
		}, 20);
	}
	function newRun() {
		seed = randomSeed();
		runSimulation();
	}

	// Chart 1: power against n
	const nMax = $derived(Math.max(10, Math.ceil(n * 2.5)));
	const curve = $derived(
		problem
			? []
			: Array.from({ length: POINTS + 1 }, (_, i) => {
					const x = (nMax * i) / POINTS;
					return { x, y: powerTwoProportions({ ...design, n: x }) };
				})
	);
	const hoveredN = $derived(
		hoverN === null ? null : Math.min(nMax, Math.max(0, Math.round(hoverN)))
	);

	// Chart 2: power against the true relative effect, with n fixed
	const effectDomain = $derived<[number, number]>(
		alternative === 'greater'
			? [0, 3 * relEffect]
			: [Math.max(-0.99, -2 * relEffect), 2 * relEffect]
	);
	const effectCurve = $derived.by(() => {
		if (problem) return [];
		const [lo, hi] = effectDomain;
		const pts: { x: number; y: number }[] = [];
		for (let i = 0; i <= POINTS; i++) {
			const r = lo + ((hi - lo) * i) / POINTS;
			const q = p1 * (1 + r);
			if (q <= 0 || q >= 1) continue;
			pts.push({ x: r, y: powerTwoProportions({ ...design, p2: q, n }) });
		}
		return pts;
	});
	const hoveredEffect = $derived.by(() => {
		if (hoverEffect === null || problem) return null;
		const [lo, hi] = effectDomain;
		const r = Math.min(hi, Math.max(lo, hoverEffect));
		const q = p1 * (1 + r);
		if (q <= 0 || q >= 1) return null;
		return { r, q, y: powerTwoProportions({ ...design, p2: q, n }) };
	});

	const alphaOptions = [0.1, 0.05, 0.01].map((a) => ({ value: a, label: fmt(lang, a, 2) }));
	const altOptions = $derived([
		{ value: 'two-sided' as const, label: L.twoSided },
		{ value: 'greater' as const, label: L.oneSided }
	]);
	const nullOptions = $derived([
		{ value: 'pooled' as const, label: L.pooledRate },
		{ value: 'baseline' as const, label: L.baselineRate }
	]);
	const modeOptions = $derived([
		{ value: 'relative' as const, label: L.relative },
		{ value: 'absolute' as const, label: L.absolute }
	]);
	const legendItems = $derived([
		{ label: L.legendCurve, color: 'var(--series-1)' },
		...(simShown ? [{ label: L.legendSim, color: 'var(--series-2)' }] : [])
	]);
	const ppValue = $derived(`${p2 > p1 ? '+' : '−'}${fmt(lang, Math.abs(p2 - p1) * 100, 2)}`);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<div class="controls">
		<NumberInput
			label={L.baseline}
			bind:value={baselinePct}
			min={0.1}
			max={90}
			step={0.5}
			suffix="%"
		/>
		<div class="field">
			<NumberInput
				label={L.mde}
				bind:value={mdeValue}
				min={0}
				max={mdeMode === 'relative' ? 1000 : 100}
				step={mdeMode === 'relative' ? 1 : 0.1}
				suffix={mdeMode === 'relative' ? '%' : L.pp}
			/>
			<SegmentedControl label={L.mdeKind} options={modeOptions} bind:value={mdeMode} />
		</div>
		<Slider
			label={L.power}
			bind:value={powerPct}
			min={50}
			max={99}
			step={1}
			format={(v) => `${fmt(lang, v, 0)} %`}
		/>
		<NumberInput
			label={L.visitors}
			bind:value={visitorsPerDay}
			min={1}
			max={100000000}
			step={100}
		/>
		<VariantControls part="groups" bind:groups bind:correction />
		<div class="field">
			<span class="label">{L.alpha}</span>
			<SegmentedControl label={L.alpha} options={alphaOptions} bind:value={alpha} />
		</div>
		<div class="field">
			<span class="label">{L.alternative}</span>
			<SegmentedControl label={L.alternative} options={altOptions} bind:value={alternative} />
		</div>
		<div class="field">
			<span class="label">{L.nullVariance}</span>
			<SegmentedControl label={L.nullVariance} options={nullOptions} bind:value={nullVariance} />
		</div>
		<VariantControls part="correction" bind:groups bind:correction />
	</div>

	<section class="result card" class:invalid={problem}>
		{#if problem}
			<h3>{L.invalidTitle}</h3>
			<p class="message" role="status">
				<span aria-hidden="true">⚠</span>
				{problem === 'zero' ? L.invalidZero : fill(L.invalidRange, { p: pct(p2, 1) })}
			</p>
		{:else}
			<p class="rates tabular">
				{fill(L.from, { a: pct(p1, 1), b: pct(p2, 1) })}
				<span class="sub">
					({fill(L.shift, { pp: ppValue, rel: signedPct(relEffect, 1) })})
				</span>
			</p>
			<dl class="stats tabular">
				<div>
					<dt>{L.perGroup}</dt>
					<dd class="big">{int(n)}</dd>
				</div>
				<div>
					<dt>{L.total}</dt>
					<dd class="big">{int(total)}</dd>
				</div>
				<div>
					<dt>{L.duration}</dt>
					<dd class="big">
						{durationDays === 1 ? L.day : fill(L.days, { d: int(durationDays) })}
					</dd>
				</div>
			</dl>
			{#if groups > 2}
				<VariantNote {groups} {correction} {alpha} {n} {nTwo} {visitorsPerDay} />
			{/if}
		{/if}
	</section>

	{#if !problem}
		<div class="simrow">
			<div class="simcontrols">
				<Button variant="primary" onclick={runSimulation} disabled={!simAllowed || running}>
					{fill(L.simButton, { r: RUNS })}
				</Button>
				<Button onclick={newRun} disabled={!simAllowed || running}>
					{t(lang, 'controls.newSeed')}
				</Button>
			</div>
			<div class="simresult tabular" role="status">
				{#if !simAllowed}
					<span class="sub">{L.simTooBig}</span>
				{:else if simShown}
					<strong>{fill(L.simResult, { k: simShown.k, r: RUNS, y: pct(simProp, 1) })}</strong>
					<span class="sub">
						{fill(L.simCompare, { c: pct(powerAtN, 1) })}
					</span>
				{:else}
					<span class="sub">
						{fill(groups > 2 ? L.simHintMulti : L.simHint, {
							r: RUNS,
							a: pct(p1, 1),
							b: pct(p2, 1),
							al: fmt(lang, alphaTest, 4)
						})}
					</span>
				{/if}
			</div>
		</div>

		<h3 class="chart-title">{L.titlePower}</h3>
		<Legend items={legendItems} />
		<Chart label={L.chartPower} height={290}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([0, nMax]).range([0, innerWidth])}
				{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
				<AxisY
					scale={y}
					{innerWidth}
					label={L.powerAxis}
					tickValues={[0, 0.2, 0.4, 0.6, 0.8, 1]}
					format={(v) => pct(v, 0)}
				/>
				<AxisX scale={x} {innerHeight} label={L.nAxis} ticks={6} format={compact} />
				<RuleY
					value={power}
					yScale={y}
					{innerWidth}
					labelAnchor="end"
					label={fill(L.targetPower, { p: pct(power, 0) })}
				/>
				<RuleX value={n} xScale={x} {innerHeight} label={fill(L.requiredN, { n: int(n) })} />
				<Line points={curve} xScale={x} yScale={y} color="var(--series-1)" width={2.5} />
				{#if simShown}
					{@const lo = Math.max(0, simProp - 2 * simSe)}
					{@const hi = Math.min(1, simProp + 2 * simSe)}
					<g class="sim-mark">
						<line x1={x(n)} x2={x(n)} y1={y(lo)} y2={y(hi)} />
						<line x1={x(n) - 5} x2={x(n) + 5} y1={y(lo)} y2={y(lo)} />
						<line x1={x(n) - 5} x2={x(n) + 5} y1={y(hi)} y2={y(hi)} />
						<rect x={x(n) - 5} y={y(simProp) - 5} width={10} height={10} rx={2} />
					</g>
				{/if}
				<circle cx={x(n)} cy={y(powerAtN)} r={5} class="dot" />
				{#if hoveredN !== null}
					{@const hy = y(powerTwoProportions({ ...design, n: hoveredN }))}
					<line x1={x(hoveredN)} x2={x(hoveredN)} y1={0} y2={innerHeight} class="crosshair" />
					<circle cx={x(hoveredN)} cy={hy} r={4} class="hover-dot" />
					<Tooltip
						x={x(hoveredN)}
						y={hy}
						{innerWidth}
						lines={[
							fill(L.tipN, { n: int(hoveredN) }),
							fill(L.tipPower, {
								p: pct(powerTwoProportions({ ...design, n: hoveredN }), 1)
							})
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverN} />
			{/snippet}
		</Chart>

		<h3 class="chart-title">{L.titleEffect}</h3>
		<Chart label={L.chartEffect} height={290}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain(effectDomain).range([0, innerWidth])}
				{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
				<AxisY
					scale={y}
					{innerWidth}
					label={L.powerAxis}
					tickValues={[0, 0.2, 0.4, 0.6, 0.8, 1]}
					format={(v) => pct(v, 0)}
				/>
				<AxisX
					scale={x}
					{innerHeight}
					label={L.effectAxis}
					ticks={7}
					format={(v) => signedPct(v, 0)}
				/>
				<RuleY
					value={power}
					yScale={y}
					{innerWidth}
					labelAnchor="end"
					label={fill(L.targetPower, { p: pct(power, 0) })}
				/>
				<RuleX
					value={relEffect}
					xScale={x}
					{innerHeight}
					label={fill(L.mdeMark, { e: signedPct(relEffect, 1) })}
				/>
				<Line points={effectCurve} xScale={x} yScale={y} color="var(--series-3)" width={2.5} />
				<circle cx={x(relEffect)} cy={y(powerAtN)} r={5} class="dot" />
				{#if hoveredEffect}
					{@const hx = x(hoveredEffect.r)}
					{@const hy = y(hoveredEffect.y)}
					<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
					<circle cx={hx} cy={hy} r={4} class="hover-dot" />
					<Tooltip
						x={hx}
						y={hy}
						{innerWidth}
						lines={[
							fill(L.tipEffect, { e: signedPct(hoveredEffect.r, 1) }),
							fill(L.tipRates, { p: pct(hoveredEffect.q, 2) }),
							fill(L.tipPower, { p: pct(hoveredEffect.y, 1) })
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverEffect} />
			{/snippet}
		</Chart>
	{/if}
</div>

<PythonPanel
	code={python({
		p1,
		p2,
		alpha,
		power,
		alternative,
		nullVariance,
		visitorsPerDay,
		groups,
		correction,
		seed,
		valid: !problem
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
		/* At most three columns, so the controls keep fixed positions. */
		grid-template-columns: repeat(auto-fit, minmax(max(210px, calc((100% - 3rem) / 3)), 1fr));
		gap: 0.75rem 1.5rem;
		align-items: start;
	}
	.field {
		display: grid;
		gap: 0.35rem;
		justify-items: start;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.8rem 1rem;
		border: 1px solid transparent;
	}
	.card h3 {
		font-size: 0.95rem;
		margin: 0 0 0.35rem;
	}
	.card.invalid {
		border-color: var(--critical);
	}
	.message {
		margin: 0;
		font-weight: 600;
		color: var(--critical);
	}
	.rates {
		margin: 0 0 0.5rem;
		font-weight: 700;
		font-size: 1.05rem;
	}
	.sub {
		font-size: 0.85rem;
		font-weight: 400;
		color: var(--ink-2);
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 0.5rem 1.5rem;
		margin: 0;
	}
	dt {
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		font-weight: 700;
	}
	dd.big {
		font-size: 1.6rem;
		line-height: 1.25;
	}
	.simrow {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem 1.25rem;
		align-items: center;
	}
	.simcontrols {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.simresult {
		display: grid;
		gap: 0.1rem;
		min-width: 0;
		flex: 1 1 240px;
		text-wrap: balance;
	}
	.chart-title {
		font-size: 1rem;
		margin: 0.5rem 0 -0.5rem;
	}
	.crosshair {
		stroke: var(--axis);
	}
	.dot {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.hover-dot {
		fill: var(--ink);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.sim-mark line {
		stroke: var(--series-2);
		stroke-width: 2;
	}
	.sim-mark rect {
		fill: var(--series-2);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
</style>
