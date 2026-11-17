<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { normal, normalLogLikelihood } from '#lib/stats/distributions.ts';
	import { mean } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import DraggableDots from '#lib/viz/DraggableDots.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python, SIGMA } from './python.ts';

	const N = 12;
	const LO = 220;
	const HI = 280;
	const TRUE_MU = 250;
	const GRID = 0.01; // resolution of the numerical maximum
	const CUT = 1.92; // half of the 95 % quantile of chi-square with 1 df (3.84)
	const R_DOT = 6;
	const YSPAN = 25; // the log-likelihood axis shows the top 25 units only

	const text = {
		en: {
			scenario:
				'12 measurements of the fill volume of a coffee machine (ml), standard deviation σ = 8 ml known',
			newSample: 'New sample',
			mu: 'Candidate μ',
			view: 'Curve below',
			likelihood: 'Likelihood',
			logLikelihood: 'Log-likelihood',
			xAxis: 'Fill volume (ml)',
			yDensity: 'Density f(x | μ)',
			muAxis: 'Candidate μ (ml)',
			yLik: 'L(μ) relative to the maximum',
			yLog: 'Log-likelihood ℓ(μ)',
			data: 'measurement',
			model: 'model N(μ, σ)',
			stick: 'density at a measurement',
			candidate: 'candidate μ',
			maximum: 'maximum μ̂',
			interval: 'log L within 1.92 of the maximum',
			topChart:
				'Twelve draggable measurements on a ml axis with a normal density curve for the candidate mean; a vertical line from each measurement to the curve shows its density',
			bottomLik:
				'Likelihood of the candidate mean, relative to its maximum, with the candidate and the maximum marked',
			bottomLog:
				'Log-likelihood of the candidate mean with the candidate, the maximum and the 95 % likelihood interval marked',
			tableTitle: 'Readouts',
			colWhat: 'Quantity',
			colValue: 'Value',
			rMu: 'Candidate μ',
			rProd: 'L(μ) = product of the 12 densities',
			rLog: 'ℓ(μ) = sum of the 12 log-densities',
			rHat: 'Maximum of the curve μ̂ (grid search)',
			rMean: 'Mean of the data x̄',
			rInt: 'Interval where ℓ ≥ max − 1.92',
			rIntF: 'x̄ ± 1.96·σ/√n',
			unit: 'ml',
			hint: 'Drag the dots, or use the arrow keys on a focused dot.'
		},
		de: {
			scenario:
				'12 Messungen des Füllvolumens einer Kaffeemaschine (ml), Standardabweichung σ = 8 ml bekannt',
			newSample: 'Neue Stichprobe',
			mu: 'Kandidat μ',
			view: 'Kurve unten',
			likelihood: 'Likelihood',
			logLikelihood: 'Log-Likelihood',
			xAxis: 'Füllvolumen (ml)',
			yDensity: 'Dichte f(x | μ)',
			muAxis: 'Kandidat μ (ml)',
			yLik: 'L(μ) relativ zum Maximum',
			yLog: 'Log-Likelihood ℓ(μ)',
			data: 'Messwert',
			model: 'Modell N(μ, σ)',
			stick: 'Dichte an einem Messwert',
			candidate: 'Kandidat μ',
			maximum: 'Maximum μ̂',
			interval: 'log L höchstens 1,92 unter dem Maximum',
			topChart:
				'Zwölf verschiebbare Messwerte auf einer ml-Achse mit der Normalverteilungsdichte für den Kandidaten-Mittelwert; eine senkrechte Linie von jedem Messwert zur Kurve zeigt seine Dichte',
			bottomLik:
				'Likelihood des Kandidaten-Mittelwerts relativ zu ihrem Maximum, Kandidat und Maximum markiert',
			bottomLog:
				'Log-Likelihood des Kandidaten-Mittelwerts mit Kandidat, Maximum und dem 95-%-Likelihood-Intervall',
			tableTitle: 'Werte',
			colWhat: 'Größe',
			colValue: 'Wert',
			rMu: 'Kandidat μ',
			rProd: 'L(μ) = Produkt der 12 Dichten',
			rLog: 'ℓ(μ) = Summe der 12 Log-Dichten',
			rHat: 'Maximum der Kurve μ̂ (Gittersuche)',
			rMean: 'Mittelwert der Daten x̄',
			rInt: 'Intervall mit ℓ ≥ Max − 1,92',
			rIntF: 'x̄ ± 1,96·σ/√n',
			unit: 'ml',
			hint: 'Ziehe die Punkte oder nutze die Pfeiltasten auf einem fokussierten Punkt.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const num = (v: number, d = 1) => fmt(lang, v, d);

	function draw(seed: number): number[] {
		const rng = createRng(seed);
		return Array.from({ length: N }, () =>
			Math.min(HI, Math.max(LO, Math.round(rng.normal(TRUE_MU, SIGMA))))
		);
	}

	let seed = $state(7);
	let values = $state<number[]>(draw(7));
	let mu = $state(238);
	let view = $state<'lik' | 'log'>('log');

	function newSample() {
		seed = randomSeed();
		values = draw(seed);
	}

	const ll = (m: number) => normalLogLikelihood(values, m, SIGMA);
	const xbar = $derived(mean(values));

	// Curve over the whole range, on a fine grid (also used for the maximum and the interval).
	const grid = $derived.by(() => {
		const m: number[] = [];
		const l: number[] = [];
		for (let i = 0; i <= Math.round((HI - LO) / GRID); i++) {
			const v = LO + i * GRID;
			m.push(v);
			l.push(ll(v));
		}
		return { m, l };
	});
	const best = $derived.by(() => {
		let k = 0;
		for (let i = 1; i < grid.l.length; i++) if (grid.l[i] > grid.l[k]) k = i;
		return { mu: grid.m[k], ll: grid.l[k] };
	});
	const interval = $derived.by(() => {
		let a = -1;
		let b = -1;
		for (let i = 0; i < grid.l.length; i++)
			if (grid.l[i] >= best.ll - CUT) {
				if (a < 0) a = i;
				b = i;
			}
		return a < 0 ? null : ([grid.m[a], grid.m[b]] as [number, number]);
	});
	const halfWidth = $derived((1.96 * SIGMA) / Math.sqrt(values.length));

	const candLL = $derived(ll(mu));
	const dens = $derived(normal(mu, SIGMA));

	// Likelihood in scientific notation, from the log (the product itself would be fine here, but not for large n).
	function sci(logL: number): string {
		const l10 = logL / Math.LN10;
		let e = Math.floor(l10);
		let mant = 10 ** (l10 - e);
		if (mant >= 9.995) {
			mant = 1;
			e += 1;
		}
		return `${fmt(lang, mant, 2)} × 10${String(e)
			.replace('-', '⁻')
			.replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])}`;
	}

	const curve = $derived.by(() => {
		const pts: { x: number; y: number }[] = [];
		for (let i = 0; i < grid.m.length; i += 25) {
			const rel = grid.l[i] - best.ll;
			if (view === 'lik') pts.push({ x: grid.m[i], y: Math.exp(rel) });
			else if (rel >= -YSPAN) pts.push({ x: grid.m[i], y: grid.l[i] });
		}
		return pts;
	});
	const sticks = $derived(values.map((v) => ({ x: v, y: dens.pdf(v) })));
	const densCurve = $derived(
		Array.from({ length: 121 }, (_, i) => {
			const x = LO + i * 0.5;
			return { x, y: dens.pdf(x) };
		})
	);
	const modelPeak = normal(0, SIGMA).pdf(0);

	const rows = $derived([
		{ name: L.rMu, value: `${num(mu)} ${L.unit}` },
		{ name: L.rProd, value: sci(candLL) },
		{ name: L.rLog, value: num(candLL, 2) },
		{ name: L.rHat, value: `${num(best.mu, 2)} ${L.unit}` },
		{ name: L.rMean, value: `${num(xbar, 2)} ${L.unit}` },
		...(interval
			? [
					{
						name: L.rInt,
						value: `${num(interval[0], 2)} – ${num(interval[1], 2)} ${L.unit}`
					}
				]
			: []),
		{
			name: L.rIntF,
			value: `${num(xbar - halfWidth, 2)} – ${num(xbar + halfWidth, 2)} ${L.unit}`
		}
	]);

	const viewOptions = $derived([
		{ value: 'lik' as const, label: L.likelihood },
		{ value: 'log' as const, label: L.logLikelihood }
	]);
	const describe = (v: number) => `${num(v, 0)} ${L.unit}`;
	const M1 = { top: 12, right: 16, bottom: 44, left: 64 };
	const M2 = { top: 16, right: 16, bottom: 44, left: 64 };
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>
	<div class="controls">
		<Slider
			label={L.mu}
			bind:value={mu}
			min={LO}
			max={HI}
			step={0.5}
			format={(v) => `${num(v)} ml`}
		/>
		<div class="seg">
			<span class="label">{L.view}</span>
			<SegmentedControl label={L.view} options={viewOptions} bind:value={view} />
		</div>
	</div>
	<div class="buttons">
		<Button onclick={newSample}>{L.newSample}</Button>
		<span class="hint">{L.hint}</span>
	</div>

	<Legend
		items={[
			{ label: L.data, color: 'var(--series-1)', kind: 'dot' },
			{ label: L.model, color: 'var(--series-2)' },
			{ label: L.stick, color: 'var(--series-2)', dashed: true }
		]}
	/>
	<Chart label={L.topChart} height={260} margin={M1}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([LO, HI]).range([0, innerWidth])}
			{@const y = scaleLinear()
				.domain([0, modelPeak * 1.1])
				.range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.yDensity} format={(v) => fmt(lang, v, 2)} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => String(v)} />
			<Line points={densCurve} xScale={x} yScale={y} color="var(--series-2)" />
			{#each sticks as s, i (i)}
				<line
					x1={x(s.x)}
					x2={x(s.x)}
					y1={y(0)}
					y2={y(s.y)}
					stroke="var(--series-2)"
					stroke-width="1.5"
					stroke-dasharray="4 3"
				/>
				<circle cx={x(s.x)} cy={y(s.y)} r="3" fill="var(--series-2)" />
			{/each}
			<DraggableDots
				bind:values
				xScale={x}
				{innerWidth}
				{innerHeight}
				radius={R_DOT}
				min={LO}
				max={HI}
				step={1}
				{describe}
			/>
		{/snippet}
	</Chart>

	<Legend
		items={[
			{ label: L.candidate, color: 'var(--series-2)', kind: 'dot' },
			{ label: L.maximum, color: 'var(--ink-2)', dashed: true },
			...(view === 'log' && interval
				? [
						{
							label: L.interval,
							color: 'var(--series-1)',
							kind: 'swatch' as const,
							opacity: 0.25
						}
					]
				: [])
		]}
	/>
	<Chart label={view === 'lik' ? L.bottomLik : L.bottomLog} height={280} margin={M2}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([LO, HI]).range([0, innerWidth])}
			{@const y =
				view === 'lik'
					? scaleLinear().domain([0, 1.08]).range([innerHeight, 0])
					: scaleLinear()
							.domain([best.ll - YSPAN, best.ll + 2])
							.range([innerHeight, 0])}
			{@const candY = view === 'lik' ? Math.exp(candLL - best.ll) : candLL}
			<AxisY
				scale={y}
				{innerWidth}
				label={view === 'lik' ? L.yLik : L.yLog}
				format={(v) => (view === 'lik' ? fmt(lang, v, 1) : String(Math.round(v)))}
			/>
			<AxisX scale={x} {innerHeight} label={L.muAxis} format={(v) => String(v)} />
			{#if view === 'log' && interval}
				<rect
					x={x(interval[0])}
					y={0}
					width={Math.max(0, x(interval[1]) - x(interval[0]))}
					height={innerHeight}
					fill="var(--series-1)"
					fill-opacity="0.15"
				/>
			{/if}
			<RuleX value={best.mu} xScale={x} {innerHeight} color="var(--ink-2)" />
			<Line points={curve} xScale={x} yScale={y} color="var(--series-1)" />
			<circle
				cx={x(mu)}
				cy={Math.min(innerHeight, y(candY))}
				r="6"
				fill="var(--series-2)"
				stroke="var(--surface)"
				stroke-width="2"
			/>
		{/snippet}
	</Chart>

	<section>
		<h3>{L.tableTitle}</h3>
		<div class="table-wrap">
			<table class="tabular">
				<thead>
					<tr><th>{L.colWhat}</th><th>{L.colValue}</th></tr>
				</thead>
				<tbody>
					{#each rows as r (r.name)}
						<tr><th scope="row">{r.name}</th><td>{r.value}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
</div>

<PythonPanel code={python({ values: [...values].sort((a, b) => a - b), mu, lo: LO, hi: HI })} />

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
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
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
		align-items: center;
		gap: 0.5rem 1rem;
	}
	.hint {
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	section {
		display: grid;
		gap: 0.6rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0;
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		text-align: left;
		padding: 0.35rem 0.6rem;
		border-bottom: 1px solid var(--border);
	}
	thead th {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	tbody th {
		font-weight: 600;
	}
</style>
