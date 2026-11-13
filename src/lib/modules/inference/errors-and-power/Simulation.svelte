<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { normal } from '#lib/stats/distributions.ts';
	import { criticalValues, pValue, type Alternative } from '#lib/stats/tests.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const MU0 = 500; // H₀: mean loaf weight in grams
	const BATCH = 1000;
	const MAX_SIMS = 10000;
	const X_MIN = 470;
	const X_MAX = 520;
	const MAX_N_CURVE = 200;

	const text = {
		en: {
			mu1: 'True mean in the H₁ world μ₁',
			sigma: 'Standard deviation σ (known)',
			n: 'Loaves per test n',
			alpha: 'Significance level α',
			alternative: 'Alternative hypothesis',
			less: 'one-sided: μ < 500 g',
			twoSided: 'two-sided: μ ≠ 500 g',
			g: 'g',
			cardAlpha: 'α – false alarm',
			cardBeta: 'β – missed effect',
			cardPower: 'Power = 1 − β',
			cardSe: 'Standard error σ/√n',
			cardCrit: 'Critical value of x̄',
			simulated: 'simulated {v}',
			h0: 'H₀ world: μ = 500 g',
			h1: 'H₁ world: μ = {m} g',
			critLine: 'critical value',
			swAlpha: 'α – false alarm',
			swBeta: 'β – missed effect',
			swPower: 'power (1 − β)',
			reject: 'reject H₀',
			xAxis: 'Sample mean x̄ of n loaves (g)',
			yAxis: 'Density',
			tipX: 'x̄ = {x} g',
			tipH0: 'H₀ density {v}',
			tipH1: 'H₁ density {v}',
			chart:
				'Sampling distribution of the sample mean in the H₀ world and in the H₁ world, with the critical value and the shaded areas for α, β and power',
			tableTitle: 'Decision versus truth',
			truth: 'Truth',
			decision: 'Decision',
			h0True: 'H₀ true',
			h1True: 'H₁ true',
			colReject: 'reject H₀',
			colKeep: 'don’t reject H₀',
			typeI: 'Type I error',
			typeII: 'Type II error',
			correct: 'correct',
			correctPower: 'correct – power',
			run: 'Run {k} tests in each world',
			runMore: 'Run {k} more in each world',
			maxReached: 'Maximum of {k} reached',
			reset: 'Clear simulation',
			simNone: 'Press “Run tests” to fill the table with simulated counts.',
			simInfo: '{n} tests per world, each with {m} loaves. Share in brackets.',
			powerChart: 'Power by number of loaves',
			powerAxisX: 'Loaves per test n',
			powerAxisY: 'Power',
			powerRef: '80 %',
			current: 'current n = {n}',
			tipN: 'n = {n}',
			tipPower: 'power {v}',
			powerChartLabel:
				'Power as a function of the number of loaves per test for the current settings, with the current n marked'
		},
		de: {
			mu1: 'Wahrer Mittelwert in der H₁-Welt μ₁',
			sigma: 'Standardabweichung σ (bekannt)',
			n: 'Brote pro Test n',
			alpha: 'Signifikanzniveau α',
			alternative: 'Alternativhypothese',
			less: 'einseitig: μ < 500 g',
			twoSided: 'zweiseitig: μ ≠ 500 g',
			g: 'g',
			cardAlpha: 'α – Fehlalarm',
			cardBeta: 'β – übersehener Effekt',
			cardPower: 'Power = 1 − β',
			cardSe: 'Standardfehler σ/√n',
			cardCrit: 'Kritischer Wert von x̄',
			simulated: 'simuliert {v}',
			h0: 'H₀-Welt: μ = 500 g',
			h1: 'H₁-Welt: μ = {m} g',
			critLine: 'kritischer Wert',
			swAlpha: 'α – Fehlalarm',
			swBeta: 'β – übersehener Effekt',
			swPower: 'Power (1 − β)',
			reject: 'H₀ ablehnen',
			xAxis: 'Stichprobenmittel x̄ aus n Broten (g)',
			yAxis: 'Dichte',
			tipX: 'x̄ = {x} g',
			tipH0: 'H₀-Dichte {v}',
			tipH1: 'H₁-Dichte {v}',
			chart:
				'Stichprobenverteilung des Mittelwerts in der H₀-Welt und in der H₁-Welt, mit kritischem Wert und den schattierten Flächen für α, β und Power',
			tableTitle: 'Entscheidung und Wahrheit',
			truth: 'Wahrheit',
			decision: 'Entscheidung',
			h0True: 'H₀ wahr',
			h1True: 'H₁ wahr',
			colReject: 'H₀ ablehnen',
			colKeep: 'H₀ nicht ablehnen',
			typeI: 'Fehler 1. Art',
			typeII: 'Fehler 2. Art',
			correct: 'richtig',
			correctPower: 'richtig – Power',
			run: '{k} Tests in jeder Welt durchführen',
			runMore: '{k} weitere in jeder Welt',
			maxReached: 'Maximum von {k} erreicht',
			reset: 'Simulation löschen',
			simNone: 'Drücke „Tests durchführen“, um die Tabelle mit simulierten Häufigkeiten zu füllen.',
			simInfo: '{n} Tests pro Welt, jeweils mit {m} Broten. Anteil in Klammern.',
			powerChart: 'Power in Abhängigkeit von der Anzahl der Brote',
			powerAxisX: 'Brote pro Test n',
			powerAxisY: 'Power',
			powerRef: '80 %',
			current: 'aktuell n = {n}',
			tipN: 'n = {n}',
			tipPower: 'Power {v}',
			powerChartLabel:
				'Power in Abhängigkeit von der Anzahl der Brote pro Test für die aktuellen Einstellungen, mit markiertem aktuellem n'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let mu1 = $state(495);
	let sigma = $state(10);
	let n = $state(20);
	let alpha = $state(0.05);
	let alternative = $state<'less' | 'two-sided'>('less');
	let seed = $state(42);
	let hoverX = $state<number | null>(null);
	let hoverN = $state<number | null>(null);

	// Simulation counts. Not reactive inside: replaced as a whole.
	let sim = $state.raw({ k: 0, rejH0: 0, rejH1: 0 });
	let rng: Rng | undefined;

	const alt = $derived<Alternative>(alternative);
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const num = (v: number) => v.toLocaleString(lang);

	// One-sample z-test with known σ. The sample mean has sd σ/√n in both worlds.
	// Local helper (stats/power.ts only covers the two-sample case): returns the critical values,
	// α, β and power from the two normal sampling distributions.
	function analyse(m1: number, s: number, size: number, a: number, direction: Alternative) {
		const se = s / Math.sqrt(size);
		const d0 = normal(MU0, se);
		const d1 = normal(m1, se);
		const c = criticalValues(d0, a, direction);
		const power = direction === 'less' ? d1.cdf(c.lower) : d1.cdf(c.lower) + d1.sf(c.upper);
		return { se, d0, d1, crit: c, power, beta: 1 - power };
	}

	const res = $derived(analyse(mu1, sigma, n, alpha, alt));
	const { se, d0, d1, crit, power, beta } = $derived(res);

	const rejection = $derived(
		alternative === 'less'
			? [{ from: -Infinity, to: crit.lower }]
			: [
					{ from: -Infinity, to: crit.lower },
					{ from: crit.upper, to: Infinity }
				]
	);
	const keeping = $derived([
		{ from: crit.lower, to: alternative === 'less' ? Infinity : crit.upper }
	]);
	const critValues = $derived(alternative === 'less' ? [crit.lower] : [crit.lower, crit.upper]);

	// Simulation: draw n loaves per test in each world, apply the z-test.
	function reset() {
		sim = { k: 0, rejH0: 0, rejH1: 0 };
		rng = undefined;
	}
	$effect(() => {
		void [mu1, sigma, n, alpha, alternative];
		reset();
	});
	function runTests() {
		rng ??= createRng(seed);
		const r = rng;
		const k = Math.min(BATCH, MAX_SIMS - sim.k);
		const nullZ = normal();
		const rejects = (mean: number) => {
			let sum = 0;
			for (let i = 0; i < n; i++) sum += r.normal(mean, sigma);
			return pValue((sum / n - MU0) / se, nullZ, alt) < alpha;
		};
		let rejH0 = sim.rejH0;
		let rejH1 = sim.rejH1;
		for (let i = 0; i < k; i++) {
			if (rejects(MU0)) rejH0++;
			if (rejects(mu1)) rejH1++;
		}
		sim = { k: sim.k + k, rejH0, rejH1 };
	}
	function newRun() {
		seed = randomSeed();
		reset();
	}
	const simShare = (count: number) => (sim.k ? count / sim.k : 0);

	// Power curve over n
	const curve = $derived(
		Array.from({ length: MAX_N_CURVE - 1 }, (_, i) => ({
			x: i + 2,
			y: analyse(mu1, sigma, i + 2, alpha, alt).power
		}))
	);

	const alphaOptions = [0.1, 0.05, 0.01].map((a) => ({ value: a, label: fmt(lang, a, 2) }));
	const altOptions = $derived([
		{ value: 'less' as const, label: L.less },
		{ value: 'two-sided' as const, label: L.twoSided }
	]);

	const yMax = $derived(Math.max(d0.pdf(MU0), d1.pdf(mu1)) * 1.15);
	const fmtG = (v: number, d = 2) => `${fmt(lang, v, d)} ${L.g}`;
</script>

{#snippet swatch(color: string, opacity: number)}
	<svg width="18" height="12" aria-hidden="true">
		<rect x="1" y="1" width="16" height="10" rx="2" fill={color} fill-opacity={opacity} />
	</svg>
{/snippet}

{#snippet cell(kind: 'ok' | 'err', title: string, value: number, count: number, color: string)}
	<td class:err={kind === 'err'} style="--cell: {color}">
		<span class="cell-title"
			><span class="icon" class:good={kind === 'ok'} class:bad={kind === 'err'} aria-hidden="true"
				>{kind === 'ok' ? '✓' : '✗'}</span
			>{title}</span
		>
		<span class="cell-val">{pct(value)}</span>
		{#if sim.k}
			<span class="cell-sim">{num(count)} / {num(sim.k)} ({pct(simShare(count))})</span>
		{/if}
	</td>
{/snippet}

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.mu1}
			bind:value={mu1}
			min={485}
			max={500}
			step={0.5}
			format={(v) => fmtG(v, 1)}
		/>
		<Slider
			label={L.sigma}
			bind:value={sigma}
			min={2}
			max={20}
			step={0.5}
			format={(v) => fmtG(v, 1)}
		/>
		<Slider label={L.n} bind:value={n} min={2} max={100} step={1} format={(v) => String(v)} />
		<div class="seg">
			<span class="label">{L.alpha}</span>
			<SegmentedControl label={L.alpha} options={alphaOptions} bind:value={alpha} />
		</div>
		<div class="seg wide">
			<span class="label">{L.alternative}</span>
			<SegmentedControl label={L.alternative} options={altOptions} bind:value={alternative} />
		</div>
	</div>

	<div class="board tabular">
		<section class="card">
			<h3>{L.cardAlpha}</h3>
			<p class="big alpha">{pct(alpha)}</p>
			{#if sim.k}<p class="sub">{fill(L.simulated, { v: pct(simShare(sim.rejH0)) })}</p>{/if}
		</section>
		<section class="card">
			<h3>{L.cardBeta}</h3>
			<p class="big beta">{pct(beta)}</p>
			{#if sim.k}<p class="sub">{fill(L.simulated, { v: pct(1 - simShare(sim.rejH1)) })}</p>{/if}
		</section>
		<section class="card">
			<h3>{L.cardPower}</h3>
			<p class="big power">{pct(power)}</p>
			{#if sim.k}<p class="sub">{fill(L.simulated, { v: pct(simShare(sim.rejH1)) })}</p>{/if}
		</section>
		<section class="card">
			<h3>{L.cardSe}</h3>
			<p class="big">{fmtG(se)}</p>
		</section>
		<section class="card">
			<h3>{L.cardCrit}</h3>
			<p class="big">
				{critValues.map((c) => fmtG(c)).join(' / ')}
			</p>
		</section>
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.h0, color: 'var(--series-1)' },
				{ label: fill(L.h1, { m: fmt(lang, mu1, 1) }), color: 'var(--series-2)' },
				{ label: L.critLine, color: 'var(--ink-2)', dashed: true }
			]}
		/>
		<ul class="swatches">
			<li>{@render swatch('var(--series-1)', 0.45)}<span>{L.swAlpha}</span></li>
			<li>{@render swatch('var(--series-2)', 0.45)}<span>{L.swBeta}</span></li>
			<li>{@render swatch('var(--series-2)', 0.2)}<span>{L.swPower}</span></li>
		</ul>
	</div>

	<Chart label={L.chart} height={340}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([X_MIN, X_MAX]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v, 2)} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => fmt(lang, v, 0)} />
			<!-- power: H₁ curve inside the rejection region (lighter) -->
			<g opacity={0.45}>
				<DensityCurve
					fn={(v) => d1.pdf(v)}
					xScale={x}
					yScale={y}
					color="none"
					shade={rejection.map((r) => ({ ...r, color: 'var(--series-2)' }))}
				/>
			</g>
			<!-- β: H₁ curve where H₀ is not rejected -->
			<DensityCurve
				fn={(v) => d1.pdf(v)}
				xScale={x}
				yScale={y}
				color="var(--series-2)"
				shade={keeping.map((r) => ({ ...r, color: 'var(--series-2)' }))}
			/>
			<!-- α: H₀ curve inside the rejection region -->
			<DensityCurve
				fn={(v) => d0.pdf(v)}
				xScale={x}
				yScale={y}
				color="var(--series-1)"
				shade={rejection.map((r) => ({ ...r, color: 'var(--series-1)' }))}
			/>
			{#each critValues as c, i (c)}
				{@const cx = x(c)}
				{@const isLower = i === 0}
				{@const left = isLower && cx >= 100}
				<RuleX value={c} xScale={x} {innerHeight} />
				{#if cx > -20 && cx < innerWidth + 20}
					<text
						x={left || (!isLower && cx > innerWidth - 100) ? cx - 6 : cx + 6}
						y={12}
						text-anchor={left || (!isLower && cx > innerWidth - 100) ? 'end' : 'start'}
						class="rule-label"
					>
						{isLower ? `← ${L.reject}` : `${L.reject} →`}
					</text>
				{/if}
			{/each}
			{#if hoverX !== null}
				{@const hx = x(hoverX)}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<Tooltip
					x={hx}
					y={y(Math.max(d0.pdf(hoverX), d1.pdf(hoverX))) + 50}
					{innerWidth}
					lines={[
						fill(L.tipX, { x: fmt(lang, hoverX, 1) }),
						fill(L.tipH0, { v: fmt(lang, d0.pdf(hoverX), 3) }),
						fill(L.tipH1, { v: fmt(lang, d1.pdf(hoverX), 3) })
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>

	<div class="buttons">
		<Button variant="primary" onclick={runTests} disabled={sim.k >= MAX_SIMS}>
			{sim.k
				? sim.k >= MAX_SIMS
					? fill(L.maxReached, { k: num(MAX_SIMS) })
					: fill(L.runMore, { k: num(BATCH) })
				: fill(L.run, { k: num(BATCH) })}
		</Button>
		<Button onclick={reset} disabled={!sim.k}>{L.reset}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<div class="table-wrap tabular">
		<table>
			<caption>{L.tableTitle}</caption>
			<thead>
				<tr>
					<th scope="col"><span class="corner">{L.truth} ↓ · {L.decision} →</span></th>
					<th scope="col">{L.colReject}</th>
					<th scope="col">{L.colKeep}</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row"
						><span class="dot" style="background: var(--series-1)" aria-hidden="true"
						></span>{L.h0True}
					</th>
					{@render cell('err', `${L.typeI} (α)`, alpha, sim.rejH0, 'var(--series-1)')}
					{@render cell(
						'ok',
						`${L.correct} (1 − α)`,
						1 - alpha,
						sim.k - sim.rejH0,
						'var(--series-1)'
					)}
				</tr>
				<tr>
					<th scope="row"
						><span class="dot" style="background: var(--series-2)" aria-hidden="true"
						></span>{L.h1True}
					</th>
					{@render cell('ok', `${L.correctPower} (1 − β)`, power, sim.rejH1, 'var(--series-2)')}
					{@render cell('err', `${L.typeII} (β)`, beta, sim.k - sim.rejH1, 'var(--series-2)')}
				</tr>
			</tbody>
		</table>
		<p class="sub">
			{sim.k ? fill(L.simInfo, { n: num(sim.k), m: n }) : L.simNone}
		</p>
	</div>

	<h3 class="chart-title">{L.powerChart}</h3>
	<Chart label={L.powerChartLabel} height={240}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([2, MAX_N_CURVE]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
			<AxisY
				scale={y}
				{innerWidth}
				label={L.powerAxisY}
				tickValues={[0, 0.25, 0.5, 0.75, 1]}
				format={(v) => pct(v, 0)}
			/>
			<AxisX scale={x} {innerHeight} label={L.powerAxisX} format={(v) => fmt(lang, v, 0)} />
			<RuleY value={0.8} yScale={y} {innerWidth} label={L.powerRef} labelAnchor="end" />
			<Line points={curve} xScale={x} yScale={y} color="var(--series-2)" />
			<RuleX value={n} xScale={x} {innerHeight} dashed={false} color="var(--ink)" />
			<circle
				cx={x(n)}
				cy={y(power)}
				r={5}
				fill="var(--series-2)"
				stroke="var(--ink)"
				stroke-width="2"
			/>
			{#if hoverN !== null}
				{@const hn = Math.max(2, Math.min(MAX_N_CURVE, Math.round(hoverN)))}
				{@const hp = analyse(mu1, sigma, hn, alpha, alt).power}
				<circle
					cx={x(hn)}
					cy={y(hp)}
					r={4}
					fill="var(--surface)"
					stroke="var(--series-2)"
					stroke-width="2"
				/>
				<Tooltip
					x={x(hn)}
					y={y(hp) + 50}
					{innerWidth}
					lines={[fill(L.tipN, { n: hn }), fill(L.tipPower, { v: pct(hp) })]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverN} />
		{/snippet}
	</Chart>
	<p class="sub">{fill(L.current, { n })} · {L.cardPower} = {pct(power)}</p>
</div>

<PythonPanel code={python({ mu1, sigma, n, alpha, alternative, seed })} />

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
	.seg {
		display: grid;
		gap: 0.25rem;
	}
	.seg.wide {
		grid-column: span 2;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.board {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
	}
	.card h3 {
		font-size: 0.85rem;
		margin: 0 0 0.25rem;
		color: var(--ink-2);
	}
	.big {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 700;
	}
	.big.alpha {
		border-left: 4px solid var(--series-1);
		padding-left: 0.4rem;
	}
	.big.beta,
	.big.power {
		border-left: 4px solid var(--series-2);
		padding-left: 0.4rem;
	}
	.big.power {
		border-left-style: dotted;
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
	}
	.swatches {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.swatches li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.chart-title {
		font-size: 1rem;
		margin: 0.5rem 0 0;
	}
	.crosshair {
		stroke: var(--axis);
	}
	.rule-label {
		font-size: 12px;
		fill: var(--ink-2);
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: separate;
		border-spacing: 4px;
		font-size: 0.85rem;
	}
	caption {
		text-align: left;
		font-weight: 700;
		font-size: 0.95rem;
		padding-bottom: 0.25rem;
	}
	th {
		font-weight: 600;
		text-align: left;
		padding: 0.3rem 0.5rem;
		vertical-align: middle;
	}
	thead th {
		color: var(--ink-2);
	}
	.corner {
		font-weight: 400;
		font-size: 0.75rem;
	}
	.dot {
		display: inline-block;
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 50%;
		margin-right: 0.4rem;
	}
	td {
		background: var(--surface-2);
		border-left: 4px solid var(--cell);
		border-radius: 6px;
		padding: 0.4rem 0.6rem;
		vertical-align: top;
	}
	td > span {
		display: block;
	}
	.cell-title {
		color: var(--ink-2);
	}
	.cell-val {
		font-size: 1.1rem;
		font-weight: 700;
	}
	.cell-sim {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.icon {
		display: inline-block;
		margin-right: 0.3rem;
		font-weight: 700;
	}
	.icon.good {
		color: var(--good);
	}
	.icon.bad {
		color: var(--critical);
	}
	@media (max-width: 560px) {
		.seg.wide {
			grid-column: auto;
		}
	}
</style>
