<script lang="ts">
	import { untrack } from 'svelte';
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { powerTwoMeans, sampleSizeTwoMeans } from '#lib/stats/power.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import NumberInput from '#lib/ui/NumberInput.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import ExampleSwitch from './ExampleSwitch.svelte';
	import VariantControls from './VariantControls.svelte';
	import VariantNote from './VariantNote.svelte';
	import { pythonMeans } from './python';

	let { example = $bindable() }: { example: 'conversion' | 'revenue' } = $props();

	const POINTS = 160;

	const text = {
		en: {
			scenario:
				'Your A/B test changes the revenue per user. Revenue is skewed: most users spend nothing and a few spend a lot, so the standard deviation is often larger than the mean.',
			mean: 'Baseline revenue per user',
			sd: 'Standard deviation of revenue per user',
			mde: 'Minimum detectable effect (MDE)',
			mdeKind: 'MDE is given as',
			relative: 'relative',
			absolute: 'absolute',
			alpha: 'Significance level α',
			power: 'Power (1 − β)',
			alternative: 'Alternative',
			twoSided: 'two-sided',
			oneSided: 'one-sided (B > A)',
			visitors: 'Visitors per day (all groups together)',
			perGroup: 'Users per group',
			total: 'Total users',
			duration: 'Duration',
			days: '{d} days',
			day: '1 day',
			from: 'from {a} to {b} per user',
			shift: '{abs}, {rel} relative',
			ratio: 'σ / δ = {r}: the noise is {r} times the effect you want to see.',
			sdHint: 'The standard deviation is larger than the mean – typical for revenue.',
			capHint: 'Capping extreme orders lowers σ and with it the sample size.',
			invalidTitle: 'No result',
			invalidZero:
				'The standard deviation and the minimum detectable effect must be greater than 0.',
			chartPower: 'Power against users per group',
			chartEffect: 'Power against the true effect',
			titlePower: 'How power grows with the sample size',
			titleEffect: 'What can you detect with this sample size?',
			nAxis: 'Users per group',
			powerAxis: 'Power',
			effectAxis: 'True effect (€ per user)',
			targetPower: 'target power {p}',
			requiredN: 'n = {n}',
			mdeMark: 'MDE {e}',
			tipN: 'n = {n} per group',
			tipPower: 'Power: {p}',
			tipEffect: 'True effect: {e} per user'
		},
		de: {
			scenario:
				'Dein A/B-Test verändert den Umsatz pro Nutzer. Umsatz ist schief verteilt: Die meisten Nutzer kaufen nichts, wenige kaufen viel – die Standardabweichung ist deshalb oft größer als der Mittelwert.',
			mean: 'Basis-Umsatz pro Nutzer',
			sd: 'Standardabweichung pro Nutzer',
			mde: 'Minimal nachweisbarer Effekt (MDE)',
			mdeKind: 'MDE angegeben als',
			relative: 'relativ',
			absolute: 'absolut',
			alpha: 'Signifikanzniveau α',
			power: 'Power (1 − β)',
			alternative: 'Alternative',
			twoSided: 'zweiseitig',
			oneSided: 'einseitig (B > A)',
			visitors: 'Besucher pro Tag (alle Gruppen)',
			perGroup: 'Nutzer pro Gruppe',
			total: 'Nutzer insgesamt',
			duration: 'Dauer',
			days: '{d} Tage',
			day: '1 Tag',
			from: 'von {a} auf {b} pro Nutzer',
			shift: '{abs}, {rel} relativ',
			ratio: 'σ / δ = {r}: Das Rauschen ist {r}-mal so groß wie der Effekt, den du sehen willst.',
			sdHint: 'Die Standardabweichung ist größer als der Mittelwert – typisch für Umsatz.',
			capHint: 'Extreme Bestellungen zu kappen senkt σ und damit die Stichprobengröße.',
			invalidTitle: 'Kein Ergebnis',
			invalidZero:
				'Die Standardabweichung und der minimal nachweisbare Effekt müssen größer als 0 sein.',
			chartPower: 'Power in Abhängigkeit von den Nutzern pro Gruppe',
			chartEffect: 'Power in Abhängigkeit vom wahren Effekt',
			titlePower: 'Wie die Power mit der Stichprobe wächst',
			titleEffect: 'Was erkennst du mit dieser Stichprobengröße?',
			nAxis: 'Nutzer pro Gruppe',
			powerAxis: 'Power',
			effectAxis: 'Wahrer Effekt (€ pro Nutzer)',
			targetPower: 'Ziel-Power {p}',
			requiredN: 'n = {n}',
			mdeMark: 'MDE {e}',
			tipN: 'n = {n} pro Gruppe',
			tipPower: 'Power: {p}',
			tipEffect: 'Wahrer Effekt: {e} pro Nutzer'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let mean = $state(5);
	let sd = $state(20);
	let mdeValue = $state(5);
	let mdeMode = $state<'relative' | 'absolute'>('relative');
	let alpha = $state(0.05);
	let powerPct = $state(80);
	let alternative = $state<'two-sided' | 'greater'>('two-sided');
	let visitorsPerDay = $state(5000);
	let groups = $state(2);
	let correction = $state<'bonferroni' | 'none'>('bonferroni');

	let hoverN = $state<number | null>(null);
	let hoverEffect = $state<number | null>(null);

	// Switching between relative and absolute keeps the same effect.
	let prevMode: 'relative' | 'absolute' = 'relative';
	$effect(() => {
		const mode = mdeMode;
		if (mode === prevMode) return;
		untrack(() => {
			mdeValue =
				mode === 'absolute'
					? Number(((mdeValue * mean) / 100).toFixed(3))
					: Number(((mdeValue / mean) * 100).toFixed(1));
		});
		prevMode = mode;
	});

	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const eur = (v: number, digits = 2) => `${fmt(lang, v, digits)} €`;
	const signedEur = (v: number, digits = 2) =>
		`${v > 0 ? '+' : v < 0 ? '−' : ''}${eur(Math.abs(v), digits)}`;
	const signedPct = (v: number, digits = 0) =>
		`${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(lang, Math.abs(v) * 100, digits)} %`;
	const int = (v: number) => Math.round(v).toLocaleString(lang);
	const compact = (v: number) => v.toLocaleString(lang, { notation: 'compact' });

	const delta = $derived(mdeMode === 'relative' ? (mean * mdeValue) / 100 : mdeValue);
	const power = $derived(powerPct / 100);
	const problem = $derived(!(sd > 0) || !(delta > 0));

	// Each variant is compared with A; Bonferroni splits α over these comparisons.
	const alphaTest = $derived(
		correction === 'bonferroni' && groups > 2 ? alpha / (groups - 1) : alpha
	);
	const design = $derived({ delta, sd, alpha: alphaTest, alternative });
	const n = $derived(problem ? 0 : sampleSizeTwoMeans({ ...design, power }));
	const nTwo = $derived(problem ? 0 : sampleSizeTwoMeans({ delta, sd, alpha, alternative, power }));
	const total = $derived(groups * n);
	const durationDays = $derived(Math.ceil(total / visitorsPerDay));
	const powerAtN = $derived(problem ? 0 : powerTwoMeans({ ...design, n }));
	const ratio = $derived(problem ? 0 : sd / delta);

	// Chart 1: power against n
	const nMax = $derived(Math.max(10, Math.ceil(n * 2.5)));
	const curve = $derived(
		problem
			? []
			: Array.from({ length: POINTS + 1 }, (_, i) => {
					const x = (nMax * i) / POINTS;
					return { x, y: powerTwoMeans({ ...design, n: x }) };
				})
	);
	const hoveredN = $derived(
		hoverN === null ? null : Math.min(nMax, Math.max(0, Math.round(hoverN)))
	);

	// Chart 2: power against the true effect in euros, with n fixed
	const effectDomain = $derived<[number, number]>(
		alternative === 'greater' ? [0, 3 * delta] : [-2 * delta, 2 * delta]
	);
	const powerAtEffect = (d: number) => powerTwoMeans({ ...design, delta: d, n });
	const effectCurve = $derived.by(() => {
		if (problem) return [];
		const [lo, hi] = effectDomain;
		return Array.from({ length: POINTS + 1 }, (_, i) => {
			const d = lo + ((hi - lo) * i) / POINTS;
			return { x: d, y: powerAtEffect(d) };
		});
	});
	const hoveredEffect = $derived.by(() => {
		if (hoverEffect === null || problem) return null;
		const [lo, hi] = effectDomain;
		const d = Math.min(hi, Math.max(lo, hoverEffect));
		return { d, y: powerAtEffect(d) };
	});

	const alphaOptions = [0.1, 0.05, 0.01].map((a) => ({ value: a, label: fmt(lang, a, 2) }));
	const altOptions = $derived([
		{ value: 'two-sided' as const, label: L.twoSided },
		{ value: 'greater' as const, label: L.oneSided }
	]);
	const modeOptions = $derived([
		{ value: 'relative' as const, label: L.relative },
		{ value: 'absolute' as const, label: L.absolute }
	]);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<p class="scenario">{L.scenario}</p>
	<div class="controls">
		<NumberInput label={L.mean} bind:value={mean} min={0.01} max={10000} step={0.5} suffix="€" />
		<NumberInput label={L.sd} bind:value={sd} min={0.01} max={100000} step={1} suffix="€" />
		<div class="field">
			<NumberInput
				label={L.mde}
				bind:value={mdeValue}
				min={0}
				max={mdeMode === 'relative' ? 1000 : 10000}
				step={mdeMode === 'relative' ? 1 : 0.1}
				suffix={mdeMode === 'relative' ? '%' : '€'}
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
		<VariantControls part="correction" bind:groups bind:correction />
	</div>

	<section class="result card" class:invalid={problem}>
		{#if problem}
			<h3>{L.invalidTitle}</h3>
			<p class="message" role="status">
				<span aria-hidden="true">⚠</span>
				{L.invalidZero}
			</p>
		{:else}
			<p class="rates tabular">
				{fill(L.from, { a: eur(mean), b: eur(mean + delta) })}
				<span class="sub">
					({fill(L.shift, { abs: signedEur(delta), rel: signedPct(delta / mean, 1) })})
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
			<p class="sub note tabular">
				{fill(L.ratio, { r: fmt(lang, ratio, ratio < 10 ? 1 : 0) })}
				{#if sd > mean}{L.sdHint}{/if}
				{L.capHint}
			</p>
		{/if}
	</section>

	{#if !problem}
		<h3 class="chart-title">{L.titlePower}</h3>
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
				<circle cx={x(n)} cy={y(powerAtN)} r={5} class="dot" />
				{#if hoveredN !== null}
					{@const hp = powerTwoMeans({ ...design, n: hoveredN })}
					<line x1={x(hoveredN)} x2={x(hoveredN)} y1={0} y2={innerHeight} class="crosshair" />
					<circle cx={x(hoveredN)} cy={y(hp)} r={4} class="hover-dot" />
					<Tooltip
						x={x(hoveredN)}
						y={y(hp)}
						{innerWidth}
						lines={[fill(L.tipN, { n: int(hoveredN) }), fill(L.tipPower, { p: pct(hp, 1) })]}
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
					format={(v) => fmt(lang, v, delta < 0.1 ? 3 : delta < 1 ? 2 : 1)}
				/>
				<RuleY
					value={power}
					yScale={y}
					{innerWidth}
					labelAnchor="end"
					label={fill(L.targetPower, { p: pct(power, 0) })}
				/>
				<RuleX
					value={delta}
					xScale={x}
					{innerHeight}
					label={fill(L.mdeMark, { e: signedEur(delta) })}
				/>
				<Line points={effectCurve} xScale={x} yScale={y} color="var(--series-3)" width={2.5} />
				<circle cx={x(delta)} cy={y(powerAtN)} r={5} class="dot" />
				{#if hoveredEffect}
					{@const hx = x(hoveredEffect.d)}
					{@const hy = y(hoveredEffect.y)}
					<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
					<circle cx={hx} cy={hy} r={4} class="hover-dot" />
					<Tooltip
						x={hx}
						y={hy}
						{innerWidth}
						lines={[
							fill(L.tipEffect, { e: signedEur(hoveredEffect.d, 3) }),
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
	code={pythonMeans({
		mean,
		delta,
		sd,
		alpha,
		power,
		alternative,
		visitorsPerDay,
		groups,
		correction,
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
	.scenario {
		margin: 0;
		font-size: 0.95rem;
		color: var(--ink-2);
	}
	.note {
		margin: 0.6rem 0 0;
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
</style>
