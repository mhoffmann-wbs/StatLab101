<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { mean, variance, sd } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import DraggableDots from '#lib/viz/DraggableDots.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const X_MIN = -4;
	const X_MAX = 24; // minutes
	const DEFAULT = [1, 2, 3, 4, 4.5, 5, 6, 7, 8, 13.5];
	const MARGIN = { top: 8, right: 16, bottom: 8, left: 16 };
	const DOT_MARGIN = { top: 8, right: 16, bottom: 44, left: 16 };

	const text = {
		en: {
			scenario: 'Minutes a train was late on each day',
			hint: 'Drag the dots, click to add, double-click to remove.',
			xAxis: 'Minutes late',
			reset: 'Reset',
			spread: 'Spread out (×1.5)',
			bunch: 'Bunch together (×⅔)',
			divide: 'Divide by',
			divN1: 'n − 1 (sample)',
			divN: 'n (whole population)',
			divNote1:
				'Dividing by n − 1 is the usual choice when the days are a sample and you want to estimate the spread of all days.',
			divNote0:
				'Dividing by n gives the average square exactly, and is right when these days are all the data there is.',
			dot: 'day (dot)',
			meanLabel: 'mean x̄',
			square: 'squared deviation (side = |x − x̄|)',
			avgSquare: 'average square (side = s)',
			band: 'x̄ ± s',
			tMean: 'Mean x̄',
			tRange: 'Range (max − min)',
			tVar: 'Variance',
			tSd: 'Standard deviation',
			unitMin: 'min',
			unitMin2: 'min²',
			tableTitle: 'Deviations',
			colX: 'x',
			colDev: 'x − x̄',
			colSq: '(x − x̄)²',
			sum: 'Sum',
			sumNote: 'Positive and negative deviations cancel exactly, which is why they get squared.',
			chart:
				'Draggable dots for the minutes a train was late, with one square above each dot whose side is its distance to the mean, the mean as a vertical line and a band of one standard deviation around it',
			dotsChart: 'Number line with the draggable data points',
			dotLabel: '{v} minutes late',
			tooFew: 'Add at least two days to compute a spread.',
			sqTitle: '{x} min: deviation {d}, square {q}'
		},
		de: {
			scenario: 'Verspätung eines Zuges in Minuten an jedem Tag',
			hint: 'Ziehe die Punkte, klicke zum Hinzufügen, doppelklicke zum Entfernen.',
			xAxis: 'Verspätung in Minuten',
			reset: 'Zurücksetzen',
			spread: 'Auseinanderziehen (×1,5)',
			bunch: 'Zusammenrücken (×⅔)',
			divide: 'Teilen durch',
			divN1: 'n − 1 (Stichprobe)',
			divN: 'n (Grundgesamtheit)',
			divNote1:
				'Das Teilen durch n − 1 ist die übliche Wahl, wenn die Tage eine Stichprobe sind und du die Streuung aller Tage schätzen willst.',
			divNote0:
				'Das Teilen durch n liefert genau die mittlere Quadratfläche und passt, wenn diese Tage alle vorhandenen Daten sind.',
			dot: 'Tag (Punkt)',
			meanLabel: 'Mittelwert x̄',
			square: 'quadrierte Abweichung (Seite = |x − x̄|)',
			avgSquare: 'mittleres Quadrat (Seite = s)',
			band: 'x̄ ± s',
			tMean: 'Mittelwert x̄',
			tRange: 'Spannweite (max − min)',
			tVar: 'Varianz',
			tSd: 'Standardabweichung',
			unitMin: 'Min.',
			unitMin2: 'Min.²',
			tableTitle: 'Abweichungen',
			colX: 'x',
			colDev: 'x − x̄',
			colSq: '(x − x̄)²',
			sum: 'Summe',
			sumNote:
				'Positive und negative Abweichungen heben sich genau auf – deshalb werden sie quadriert.',
			chart:
				'Verschiebbare Punkte für die Verspätung eines Zuges in Minuten, über jedem Punkt ein Quadrat, dessen Seite der Abstand zum Mittelwert ist, dazu der Mittelwert als senkrechte Linie und ein Band von einer Standardabweichung darum',
			dotsChart: 'Zahlengerade mit den verschiebbaren Datenpunkten',
			dotLabel: '{v} Minuten Verspätung',
			tooFew: 'Füge mindestens zwei Tage hinzu, um die Streuung zu berechnen.',
			sqTitle: '{x} Min.: Abweichung {d}, Quadrat {q}'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const num = (v: number, d = 2) => fmt(lang, Math.abs(v) < 1e-9 ? 0 : v, d);

	let values = $state([...DEFAULT]);
	let mode = $state<'n1' | 'n'>('n1');
	let width = $state(0);

	const ddof = $derived(mode === 'n1' ? 1 : 0);
	const n = $derived(values.length);
	const m = $derived(mean(values));
	const devs = $derived(values.map((v) => v - m));
	const rows = $derived(
		values.map((x, i) => ({ x, d: devs[i], q: devs[i] ** 2 })).sort((a, b) => a.x - b.x)
	);
	const sumDev = $derived(devs.reduce((a, b) => a + b, 0));
	const sumSq = $derived(devs.reduce((a, d) => a + d * d, 0));
	const v = $derived(variance(values, ddof)); // NaN if too few points
	const s = $derived(sd(values, ddof));
	const ok = $derived(Number.isFinite(v));
	const range = $derived(n ? Math.max(...values) - Math.min(...values) : 0);

	// Squares need equal pixel scaling on both axes: the height of the squares chart follows from the width.
	const ppu = $derived(Math.max(0, width - MARGIN.left - MARGIN.right) / (X_MAX - X_MIN));
	const maxSide = $derived(Math.max(0, ...devs.map(Math.abs), ok ? s : 0));
	const sqHeight = $derived(Math.max(120, MARGIN.top + MARGIN.bottom + maxSide * ppu + 6));

	function scaleAround(f: number) {
		const next = values.map((x) => m + (x - m) * f);
		if (next.some((x) => x < X_MIN - 1e-9 || x > X_MAX + 1e-9)) return;
		values = next;
	}
	const canSpread = $derived(
		n > 0 && values.every((x) => m + (x - m) * 1.5 >= X_MIN && m + (x - m) * 1.5 <= X_MAX)
	);

	const modeOptions = $derived([
		{ value: 'n1' as const, label: L.divN1 },
		{ value: 'n' as const, label: L.divN }
	]);
</script>

{#snippet swatch(fillColor: string, opacity: number, stroke: string, dash: string)}
	<svg width="18" height="12" aria-hidden="true">
		<rect
			x="1"
			y="1"
			width="16"
			height="10"
			rx="2"
			fill={fillColor}
			fill-opacity={opacity}
			{stroke}
			stroke-width="1.5"
			stroke-dasharray={dash}
		/>
	</svg>
{/snippet}

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>

	<div class="buttons">
		<Button onclick={() => (values = [...DEFAULT])}>{L.reset}</Button>
		<Button disabled={!canSpread} onclick={() => scaleAround(1.5)}>{L.spread}</Button>
		<Button disabled={n === 0} onclick={() => scaleAround(2 / 3)}>{L.bunch}</Button>
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.dot, color: 'var(--series-1)', kind: 'dot' },
				{ label: L.meanLabel, color: 'var(--ink)', dashed: false }
			]}
		/>
		<ul class="swatches">
			<li>
				{@render swatch('var(--series-1)', 0.2, 'var(--series-1)', '')}<span>{L.square}</span>
			</li>
			<li>
				{@render swatch('var(--series-2)', 0.15, 'var(--series-2)', '3 2')}<span>{L.avgSquare}</span
				>
			</li>
			<li>{@render swatch('var(--series-2)', 0.15, 'none', '')}<span>{L.band}</span></li>
		</ul>
	</div>

	<div class="charts" bind:clientWidth={width}>
		<Chart label={L.chart} height={sqHeight} margin={MARGIN}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([X_MIN, X_MAX]).range([0, innerWidth])}
				{@const k = innerWidth / (X_MAX - X_MIN)}
				{#if ok}
					<rect
						x={x(m - s)}
						width={2 * s * k}
						y={0}
						height={innerHeight}
						fill="var(--series-2)"
						fill-opacity={0.12}
					/>
				{/if}
				{#each rows as r, i (i)}
					{@const side = Math.abs(r.d) * k}
					{#if side > 0}
						<rect
							x={x(Math.min(r.x, m))}
							y={innerHeight - side}
							width={side}
							height={side}
							fill="var(--series-1)"
							fill-opacity={0.15}
							stroke="var(--series-1)"
							stroke-opacity={0.8}
						>
							<title>
								{fill(L.sqTitle, { x: num(r.x, 1), d: num(r.d), q: num(r.q) })}
							</title>
						</rect>
					{/if}
				{/each}
				{#if ok}
					<rect
						x={x(m)}
						y={innerHeight - s * k}
						width={s * k}
						height={s * k}
						fill="var(--series-2)"
						fill-opacity={0.2}
						stroke="var(--series-2)"
						stroke-width={2}
						stroke-dasharray="5 3"
					/>
				{/if}
				{#if n > 0}
					<RuleX value={m} xScale={x} {innerHeight} dashed={false} color="var(--ink)" />
				{/if}
			{/snippet}
		</Chart>
		<Chart label={L.dotsChart} height={130} margin={DOT_MARGIN}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([X_MIN, X_MAX]).range([0, innerWidth])}
				{#if ok}
					<rect
						x={x(m - s)}
						width={2 * s * (innerWidth / (X_MAX - X_MIN))}
						y={0}
						height={innerHeight}
						fill="var(--series-2)"
						fill-opacity={0.12}
					/>
				{/if}
				<AxisX scale={x} {innerHeight} label={L.xAxis} format={(t) => String(t)} />
				{#if n > 0}
					<RuleX value={m} xScale={x} {innerHeight} dashed={false} color="var(--ink)" />
				{/if}
				<DraggableDots
					bind:values
					xScale={x}
					{innerWidth}
					{innerHeight}
					step={0.5}
					addOnClick
					removable
					describe={(d) => fill(L.dotLabel, { v: num(d, 1) })}
				/>
			{/snippet}
		</Chart>
	</div>
	<p class="hint">{L.hint}</p>

	<div class="tiles">
		<div class="tile">
			<span class="tl">{L.tMean}</span>
			<span class="tv tabular">{n ? num(m) : '–'} <small>{L.unitMin}</small></span>
		</div>
		<div class="tile">
			<span class="tl">{L.tRange}</span>
			<span class="tv tabular">{n ? num(range, 1) : '–'} <small>{L.unitMin}</small></span>
		</div>
		<div class="tile">
			<span class="tl">{L.tVar} {mode === 'n1' ? 's²' : 'σ²'}</span>
			<span class="tv tabular">{ok ? num(v) : '–'} <small>{L.unitMin2}</small></span>
			{#if ok}<span class="ts tabular">{num(sumSq)} ÷ {n - ddof}</span>{/if}
		</div>
		<div class="tile">
			<span class="tl">{L.tSd} {mode === 'n1' ? 's' : 'σ'}</span>
			<span class="tv tabular">{ok ? num(s) : '–'} <small>{L.unitMin}</small></span>
			{#if ok}<span class="ts tabular">√{num(v)}</span>{/if}
		</div>
	</div>
	{#if !ok}<p class="hint" role="status">{L.tooFew}</p>{/if}

	<div class="div-row">
		<span class="label">{L.divide}</span>
		<SegmentedControl label={L.divide} options={modeOptions} bind:value={mode} />
	</div>
	<p class="hint">{mode === 'n1' ? L.divNote1 : L.divNote0}</p>

	<section>
		<h3>{L.tableTitle}</h3>
		<div class="table-wrap">
			<table class="tabular">
				<thead>
					<tr>
						<th>{L.colX}</th>
						<th>{L.colDev}</th>
						<th>{L.colSq}</th>
					</tr>
				</thead>
				<tbody>
					{#each rows as r, i (i)}
						<tr>
							<td>{num(r.x, 1)}</td>
							<td>{r.d < -1e-9 ? '' : r.d > 1e-9 ? '+' : ''}{num(r.d)}</td>
							<td>{num(r.q)}</td>
						</tr>
					{/each}
				</tbody>
				<tfoot>
					<tr>
						<th>{L.sum}</th>
						<th>{num(sumDev)}</th>
						<th>{num(sumSq)}</th>
					</tr>
				</tfoot>
			</table>
		</div>
		<p class="hint">{L.sumNote}</p>
	</section>
</div>

<PythonPanel code={python({ values, ddof })} />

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
	.buttons,
	.legend,
	.swatches,
	.div-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
	}
	.legend,
	.swatches {
		gap: 0.25rem 1rem;
	}
	.swatches {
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
	.charts {
		display: grid;
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
		margin-right: 0.4rem;
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 0.6rem;
	}
	.tile {
		display: grid;
		gap: 0.1rem;
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.5rem 0.75rem;
	}
	.tl {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.tv {
		font-size: 1.3rem;
		font-weight: 700;
	}
	.tv small {
		font-size: 0.8rem;
		font-weight: 400;
		color: var(--ink-2);
	}
	.ts {
		font-size: 0.78rem;
		color: var(--ink-2);
	}
	h3 {
		font-size: 0.95rem;
		margin: 0 0 0.4rem;
	}
	.table-wrap {
		overflow-x: auto;
		margin-bottom: 0.4rem;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		text-align: right;
		padding: 0.3rem 0.6rem;
		border-bottom: 1px solid var(--border);
		white-space: nowrap;
	}
	thead th {
		font-size: 0.8rem;
		color: var(--ink-2);
		position: sticky;
		top: 0;
		background: var(--surface);
	}
	tfoot th {
		font-weight: 700;
		border-top: 2px solid var(--ink-2);
	}
	tfoot th:first-child,
	thead th:first-child,
	td:first-child {
		text-align: left;
	}
</style>
