<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { correlation, covariance, mean, sd } from '#lib/stats/descriptive.ts';
	import { randomSeed } from '#lib/stats/rng.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import {
		DEFAULT_SEED,
		X_DOMAIN,
		X_UNITS,
		Y_DOMAIN,
		Y_UNITS,
		generatePoints,
		type Affine,
		type XUnit,
		type YUnit
	} from './data.ts';

	const text = {
		en: {
			xUnit: 'Unit of temperature',
			yUnit: 'Unit of sales',
			standardise: 'Standardise both (z-scores)',
			scoops: 'scoops',
			eur: '€ revenue',
			keur: 'thousand €',
			xAxis: 'Temperature',
			yAxis: 'Ice-cream sales',
			z: 'z-score',
			meanLine: 'means',
			quadPos: 'product of deviations +',
			quadNeg: 'product of deviations −',
			scatter: 'Scatter plot of daily temperature against ice-cream sales in the chosen units.',
			cov: 'Covariance cov(x, y)',
			r: 'Correlation r',
			unit: 'unit',
			unitless: 'no unit',
			covNote: 'changes with the units',
			rNote: 'never changes',
			zNote: 'Covariance cov(z_x, z_y)',
			equalsR: 'equals r',
			formula: 'r = cov(x, y) / (s_x · s_y)',
			tableTitle: 'Covariance in every unit combination',
			zHint: 'z-scores are the same whichever units you started from.',
			day: 'Day {i}: {x}, {y}',
			unitless2: 'unitless'
		},
		de: {
			xUnit: 'Einheit der Temperatur',
			yUnit: 'Einheit des Verkaufs',
			standardise: 'Beide standardisieren (z-Werte)',
			scoops: 'Kugeln',
			eur: '€ Umsatz',
			keur: 'Tausend €',
			xAxis: 'Temperatur',
			yAxis: 'Eisverkauf',
			z: 'z-Wert',
			meanLine: 'Mittelwerte',
			quadPos: 'Produkt der Abweichungen +',
			quadNeg: 'Produkt der Abweichungen −',
			scatter: 'Streudiagramm der Tagestemperatur gegen den Eisverkauf in den gewählten Einheiten.',
			cov: 'Kovarianz cov(x, y)',
			r: 'Korrelation r',
			unit: 'Einheit',
			unitless: 'ohne Einheit',
			covNote: 'ändert sich mit den Einheiten',
			rNote: 'ändert sich nie',
			zNote: 'Kovarianz cov(z_x, z_y)',
			equalsR: 'ist gleich r',
			formula: 'r = cov(x, y) / (s_x · s_y)',
			tableTitle: 'Kovarianz in jeder Einheiten-Kombination',
			zHint: 'z-Werte sind gleich, egal in welchen Einheiten du gestartet bist.',
			day: 'Tag {i}: {x}, {y}',
			unitless2: 'einheitenlos'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let seed = $state(DEFAULT_SEED);
	let xUnit = $state<XUnit>('C');
	let yUnit = $state<YUnit>('scoops');
	let standardised = $state(false);

	const points = $derived(generatePoints(seed));
	const baseX = $derived(points.map((p) => p.x));
	const baseY = $derived(points.map((p) => p.y));
	const mxB = $derived(mean(baseX));
	const myB = $derived(mean(baseY));
	const sxB = $derived(sd(baseX));
	const syB = $derived(sd(baseY));

	// Display value = a · base + b for each axis (standardised: z = (base − mean) / sd).
	const affX = $derived<Affine>(standardised ? { a: 1 / sxB, b: -mxB / sxB } : X_UNITS[xUnit]);
	const affY = $derived<Affine>(standardised ? { a: 1 / syB, b: -myB / syB } : Y_UNITS[yUnit]);
	const dx = $derived(baseX.map((v) => affX.a * v + affX.b));
	const dy = $derived(baseY.map((v) => affY.a * v + affY.b));

	const cov = $derived(covariance(dx, dy));
	const sdx = $derived(sd(dx));
	const sdy = $derived(sd(dy));
	const r = $derived(correlation(dx, dy));
	const rBase = $derived(correlation(baseX, baseY));

	// Sig. digits: covariance spans from 0.0x (thousand €) to several hundreds.
	function sig(v: number, n = 4): string {
		if (v === 0) return fmt(lang, 0, 0);
		const d = Math.min(6, Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(v)))));
		return fmt(lang, v, d);
	}

	const covText = $derived(standardised ? fmt(lang, cov, 2) : sig(cov));
	const sdText = (v: number) => (standardised ? fmt(lang, v, 2) : sig(v, 3));
	const xLabel = $derived(X_UNITS[xUnit].label);
	const yName = (k: YUnit) => (k === 'scoops' ? L.scoops : Y_UNITS[k].label);
	const yLabel = $derived(yName(yUnit));
	const covUnit = $derived(standardised ? L.unitless : `${xLabel} · ${yLabel}`);
	const sxUnit = $derived(standardised ? '' : ` ${xLabel}`);
	const syUnit = $derived(standardised ? '' : ` ${yLabel}`);

	// Table of covariance in all six unit combinations (computed from the same data).
	const xKeys: XUnit[] = ['C', 'F'];
	const yKeys: YUnit[] = ['scoops', 'eur', 'keur'];
	const table = $derived(
		yKeys.map((yk) => ({
			yk,
			cells: xKeys.map((xk) =>
				covariance(
					baseX.map((v) => X_UNITS[xk].a * v + X_UNITS[xk].b),
					baseY.map((v) => Y_UNITS[yk].a * v + Y_UNITS[yk].b)
				)
			)
		}))
	);

	const xOptions = $derived(xKeys.map((k) => ({ value: k, label: X_UNITS[k].label })));
	const yOptions = $derived(yKeys.map((k) => ({ value: k, label: L[k] })));

	function reset() {
		seed = DEFAULT_SEED;
		xUnit = 'C';
		yUnit = 'scoops';
		standardised = false;
	}

	// Ticks are placed in display units, then mapped back to the fixed base-unit scale.
	function ticksFor(domain: [number, number], aff: Affine, count: number) {
		const disp = scaleLinear()
			.domain([aff.a * domain[0] + aff.b, aff.a * domain[1] + aff.b])
			.ticks(count);
		return disp.map((v) => ({ base: (v - aff.b) / aff.a, disp: v }));
	}
	const tickFmt = (v: number) => {
		const s = Number(v.toPrecision(10));
		return s
			.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 4 })
			.replace('-', '−');
	};

	const xAxisLabel = $derived(standardised ? `${L.xAxis} (${L.z})` : `${L.xAxis} (${xLabel})`);
	const yAxisLabel = $derived(standardised ? `${L.yAxis} (${L.z})` : `${L.yAxis} (${yLabel})`);

	let boxWidth = $state(0);
	const chartHeight = $derived(Math.round(Math.min(Math.max(boxWidth * 0.8, 300), 420)));

	const legendItems = $derived([
		{ label: L.meanLine, color: 'var(--ink-2)', dashed: true },
		{ label: L.quadPos, color: 'var(--series-1)', kind: 'swatch' as const, opacity: 0.18 },
		{ label: L.quadNeg, color: 'var(--series-2)', kind: 'swatch' as const, opacity: 0.18 }
	]);
</script>

<div class="panel sim">
	<div class="controls">
		<div class="field">
			<span class="label">{L.xUnit}</span>
			<SegmentedControl label={L.xUnit} options={xOptions} bind:value={xUnit} />
		</div>
		<div class="field">
			<span class="label">{L.yUnit}</span>
			<SegmentedControl label={L.yUnit} options={yOptions} bind:value={yUnit} />
		</div>
	</div>
	<div class="buttons">
		<label class="check">
			<input type="checkbox" bind:checked={standardised} />
			<span>{L.standardise}</span>
		</label>
		<span class="spacer"></span>
		<Button variant="primary" onclick={() => (seed = randomSeed())}>
			{t(lang, 'controls.newSeed')}
		</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
	</div>
	{#if standardised}
		<p class="hint">{L.zHint}</p>
	{/if}

	<div class="main">
		<div class="plot" bind:clientWidth={boxWidth}>
			<Chart label={L.scatter} height={chartHeight}>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear().domain(X_DOMAIN).range([0, innerWidth])}
					{@const y = scaleLinear().domain(Y_DOMAIN).range([innerHeight, 0])}
					{@const xt = ticksFor(X_DOMAIN, affX, 6)}
					{@const yt = ticksFor(Y_DOMAIN, affY, 6)}
					{@const px = x(mxB)}
					{@const py = y(myB)}
					<rect x={0} y={0} width={px} height={py} class="q-neg" />
					<rect x={px} y={0} width={innerWidth - px} height={py} class="q-pos" />
					<rect x={0} y={py} width={px} height={innerHeight - py} class="q-pos" />
					<rect x={px} y={py} width={innerWidth - px} height={innerHeight - py} class="q-neg" />
					<AxisY
						scale={y}
						{innerWidth}
						label={yAxisLabel}
						grid
						tickValues={yt.map((d) => d.base)}
						format={(v) => tickFmt(affY.a * v + affY.b)}
					/>
					<AxisX
						scale={x}
						{innerHeight}
						label={xAxisLabel}
						tickValues={xt.map((d) => d.base)}
						format={(v) => tickFmt(affX.a * v + affX.b)}
					/>
					<RuleX value={mxB} xScale={x} {innerHeight} />
					<RuleY value={myB} yScale={y} {innerWidth} />
					{#each points as p, i (i)}
						<circle cx={x(p.x)} cy={y(p.y)} r="6">
							<title>
								{fill(L.day, {
									i: i + 1,
									x: `${tickFmt(Number(dx[i].toFixed(3)))}${sxUnit}`,
									y: `${tickFmt(Number(dy[i].toFixed(3)))}${syUnit}`
								})}
							</title>
						</circle>
					{/each}
				{/snippet}
			</Chart>
			<Legend items={legendItems} />
		</div>

		<div class="side tabular" role="status">
			<div class="cards">
				<div class="card">
					<div class="c-label">{standardised ? L.zNote : L.cov}</div>
					<div class="big">{covText}</div>
					<div class="c-unit">{L.unit}: {covUnit}</div>
					<div class="c-note changes">{standardised ? L.equalsR : L.covNote}</div>
				</div>
				<div class="card">
					<div class="c-label">{L.r}</div>
					<div class="big r">{fmt(lang, r, 2)}</div>
					<div class="c-unit">{L.unit}: {L.unitless}</div>
					<div class="c-note same">{L.rNote}</div>
				</div>
			</div>
			<div class="eq" aria-label={L.formula}>
				<span class="eq-title">{L.formula}</span>
				<span class="eq-line">
					{fmt(lang, r, 2)} = {covText} / ({sdText(sdx)}{sxUnit} · {sdText(sdy)}{syUnit})
				</span>
			</div>
			<table>
				<caption>{L.tableTitle}</caption>
				<thead>
					<tr>
						<td></td>
						{#each xKeys as xk (xk)}
							<th>{X_UNITS[xk].label}</th>
						{/each}
						<th>r</th>
					</tr>
				</thead>
				<tbody>
					{#each table as row (row.yk)}
						<tr>
							<th>{yName(row.yk)}</th>
							{#each row.cells as c, i (i)}
								<td class:active={!standardised && xKeys[i] === xUnit && row.yk === yUnit}>
									{sig(c)}
								</td>
							{/each}
							<td class="rcell">{fmt(lang, rBase, 2)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
</div>

<PythonPanel code={python({ points })} />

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
		align-items: end;
	}
	.field {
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
		align-items: center;
		gap: 0.4rem;
	}
	.spacer {
		flex: 1;
	}
	.check {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		cursor: pointer;
		font-weight: 600;
		margin-right: 0.5rem;
	}
	.check input {
		width: 1.1rem;
		height: 1.1rem;
		accent-color: var(--series-1);
	}
	.hint {
		margin: -0.5rem 0 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.main {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(280px, 1fr);
		gap: 1rem 1.5rem;
		align-items: start;
	}
	.plot {
		min-width: 0;
	}
	.q-pos {
		fill: var(--series-1);
		opacity: 0.1;
	}
	.q-neg {
		fill: var(--series-2);
		opacity: 0.1;
	}
	circle {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 2;
		opacity: 0.9;
	}
	circle:hover {
		stroke: var(--ink);
	}
	.side {
		display: grid;
		gap: 0.8rem;
	}
	.cards {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.7rem 0.8rem;
		min-width: 0;
	}
	.c-label {
		font-size: 0.82rem;
		color: var(--ink-2);
		min-height: 2.3em;
	}
	.big {
		font-size: 1.8rem;
		white-space: nowrap;
		font-weight: 700;
		line-height: 1.15;
		color: var(--series-2-ink);
		overflow-wrap: anywhere;
	}
	.big.r {
		color: var(--series-1-ink);
	}
	.c-unit {
		font-size: 0.82rem;
		color: var(--ink-2);
	}
	.c-note {
		font-size: 0.82rem;
		font-weight: 600;
		margin-top: 0.3rem;
	}
	.c-note.changes {
		color: var(--series-2-ink);
	}
	.c-note.same {
		color: var(--series-1-ink);
	}
	.eq {
		display: grid;
		gap: 0.15rem;
		font-size: 0.9rem;
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.8rem;
	}
	.eq-title {
		color: var(--ink-2);
		font-size: 0.82rem;
	}
	.eq-line {
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	table {
		border-collapse: collapse;
		width: 100%;
		font-size: 0.9rem;
	}
	caption {
		text-align: left;
		color: var(--ink-2);
		font-size: 0.82rem;
		margin-bottom: 0.25rem;
	}
	th,
	td {
		padding: 0.25rem 0.5rem;
		text-align: right;
		border-bottom: 1px solid var(--grid);
	}
	thead th {
		color: var(--ink-2);
		font-weight: 600;
	}
	tbody th {
		text-align: left;
		color: var(--ink-2);
		font-weight: 600;
	}
	td.active {
		background: color-mix(in srgb, var(--series-2) 22%, transparent);
		font-weight: 700;
	}
	td.rcell {
		color: var(--series-1-ink);
		font-weight: 600;
	}
	@media (max-width: 720px) {
		.main {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
