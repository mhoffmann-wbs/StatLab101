<script lang="ts">
	import { scaleLinear, scaleLog } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { mean, median } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import DraggableDots from '#lib/viz/DraggableDots.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'salary' | 'shoes' | 'houses' } = $props();

	const DEFAULT = [
		1800, 2000, 2300, 2300, 2300, 2500, 2600, 2800, 3000, 3100, 3200, 3400, 3600, 3900, 4700
	];
	const CEO = 1_000_000;
	const NORMAL_MAX = 10_000;
	const WIDE_MAX = 1_100_000;
	// The wide view is logarithmic so the employees' cluster and the CEO are both visible.
	const WIDE_MIN = 1_000;
	const WIDE_TICKS = [1_000, 3_000, 10_000, 30_000, 100_000, 300_000, 1_000_000];

	const text = {
		en: {
			scenario: 'Monthly net salaries of the 15 employees of a small company',
			hint: 'Drag the dots, click empty space to add a salary, double-click a dot to remove it.',
			addCeo: 'Add the CEO (€1,000,000)',
			removeCeo: 'Remove the CEO',
			axis: 'Axis',
			axisNormal: 'up to €10,000',
			axisWide: 'up to €1,100,000 (log scale)',
			axisNote:
				'The axis is wide because a salary is above €10,000. It is logarithmic: each tick step is a factor, not a fixed amount.',
			xAxis: 'Monthly net salary (€)',
			mean: 'Mean',
			median: 'Median',
			mode: 'Mode',
			modes: 'Modes',
			noMode: 'none',
			noModeFull: 'no mode (all values differ)',
			n: 'Employees n',
			salary: 'Salary',
			dots: 'Salaries',
			vsStart: 'vs. start data',
			sorted: 'Sorted salaries – middle value highlighted',
			sortedOdd: 'n is odd: the median is the middle value.',
			sortedEven: 'n is even: the median is the average of the two middle values.',
			chart:
				'Dot plot of monthly salaries with vertical lines for the mean, the median and the mode',
			and: 'and',
			empty: 'No data – click the plot to add a salary.'
		},
		de: {
			scenario: 'Monatliche Nettogehälter der 15 Beschäftigten eines kleinen Unternehmens',
			hint: 'Ziehe die Punkte, klicke auf freie Fläche, um ein Gehalt hinzuzufügen, und doppelklicke einen Punkt, um ihn zu entfernen.',
			addCeo: 'Chef hinzufügen (1.000.000 €)',
			removeCeo: 'Chef entfernen',
			axis: 'Achse',
			axisNormal: 'bis 10.000 €',
			axisWide: 'bis 1.100.000 € (log. Skala)',
			axisNote:
				'Die Achse ist weit, weil ein Gehalt über 10.000 € liegt. Sie ist logarithmisch: Jeder Teilstrich ist ein Faktor, kein fester Betrag.',
			xAxis: 'Monatliches Nettogehalt (€)',
			mean: 'Mittelwert',
			median: 'Median',
			mode: 'Modus',
			modes: 'Modi',
			noMode: 'keiner',
			noModeFull: 'kein Modus (alle Werte verschieden)',
			n: 'Beschäftigte n',
			salary: 'Gehalt',
			dots: 'Gehälter',
			vsStart: 'ggü. Ausgangsdaten',
			sorted: 'Sortierte Gehälter – mittlerer Wert hervorgehoben',
			sortedOdd: 'n ist ungerade: Der Median ist der mittlere Wert.',
			sortedEven: 'n ist gerade: Der Median ist der Durchschnitt der beiden mittleren Werte.',
			chart:
				'Punktdiagramm der monatlichen Gehälter mit senkrechten Linien für Mittelwert, Median und Modus',
			and: 'und',
			empty: 'Keine Daten – klicke ins Diagramm, um ein Gehalt hinzuzufügen.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);

	let values = $state<number[]>([...DEFAULT]);
	let preferWide = $state(false);

	const sorted = $derived([...values].sort((a, b) => a - b));
	const n = $derived(values.length);
	const hasCeo = $derived(values.includes(CEO));
	const wide = $derived(preferWide || values.some((v) => v > NORMAL_MAX));
	const axisMax = $derived(wide ? WIDE_MAX : NORMAL_MAX);

	const stats = $derived({
		mean: n ? mean(values) : NaN,
		median: n ? median(values) : NaN
	});
	// Modes: the most frequent values; none if every value occurs only once.
	const modes = $derived.by(() => {
		const counts: Record<number, number> = {};
		for (const v of values) counts[v] = (counts[v] ?? 0) + 1;
		const top = Math.max(0, ...Object.values(counts));
		return top > 1
			? Object.keys(counts)
					.map(Number)
					.filter((v) => counts[v] === top)
			: [];
	});
	const base = { mean: mean(DEFAULT), median: median(DEFAULT) };
	const changed = $derived(
		n > 0 && (n !== DEFAULT.length || sorted.some((v, i) => v !== [...DEFAULT][i]))
	);

	const num = (v: number, d = 0) => fmt(lang, v, d);
	const eur = (v: number) => (lang === 'de' ? `${num(v)} €` : `€${num(v)}`);
	const signedEur = (v: number) => {
		const s = v < 0 ? '−' : v > 0 ? '+' : '±';
		return lang === 'de' ? `${s}${num(Math.abs(v))} €` : `${s}€${num(Math.abs(v))}`;
	};

	const modeText = $derived(modes.length ? modes.map(eur).join(', ') : L.noMode);

	function toggleCeo() {
		if (hasCeo) {
			const i = values.indexOf(CEO);
			values = values.filter((_, j) => j !== i);
			if (!values.some((v) => v > NORMAL_MAX)) preferWide = false;
		} else {
			values = [...values, CEO];
			preferWide = true;
		}
	}
	function reset() {
		values = [...DEFAULT];
		preferWide = false;
	}

	const axisOptions = $derived([
		{ value: 'normal', label: L.axisNormal },
		{ value: 'wide', label: L.axisWide }
	]);
	const axisChoice = $derived(wide ? 'wide' : 'normal');
	function setAxis(v: string) {
		preferWide = v === 'wide';
	}

	// Middle position(s) in the sorted list.
	const middle = $derived(n % 2 ? [(n - 1) / 2] : n ? [n / 2 - 1, n / 2] : []);
	const compact = (v: number) => num(v);
	const delta = $derived({
		mean: stats.mean - base.mean,
		median: stats.median - base.median
	});
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<p class="scenario">{L.scenario}</p>

	<div class="controls">
		<Button variant="primary" onclick={toggleCeo}>{hasCeo ? L.removeCeo : L.addCeo}</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
		<div class="seg">
			<span class="label">{L.axis}</span>
			<SegmentedControl
				label={L.axis}
				options={axisOptions}
				bind:value={() => axisChoice, setAxis}
			/>
		</div>
	</div>
	<p class="hint">{L.hint}</p>

	<ul class="legend">
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><circle cx="9" cy="6" r="4.5" fill="var(--series-1)" /></svg
			><span>{L.dots}</span>
		</li>
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><line x1="0" x2="18" y1="6" y2="6" stroke="var(--series-2)" stroke-width="2.5" /></svg
			><span>{L.mean} = {n ? eur(stats.mean) : '–'}</span>
		</li>
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><line
					x1="0"
					x2="18"
					y1="6"
					y2="6"
					stroke="var(--series-3)"
					stroke-width="2.5"
					stroke-dasharray="5 3"
				/></svg
			><span>{L.median} = {n ? eur(stats.median) : '–'}</span>
		</li>
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><line
					x1="1"
					x2="17"
					y1="6"
					y2="6"
					stroke="var(--series-4)"
					stroke-width="3"
					stroke-dasharray="0.1 4"
					stroke-linecap="round"
				/></svg
			><span>{modes.length > 1 ? L.modes : L.mode} = {modeText}</span>
		</li>
	</ul>

	<Chart label={L.chart} height={265} margin={{ top: 10, right: 20, bottom: 44, left: 20 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = wide
				? scaleLog().domain([WIDE_MIN, axisMax]).range([0, innerWidth])
				: scaleLinear().domain([0, axisMax]).range([0, innerWidth])}
			<AxisX
				scale={x}
				{innerHeight}
				ticks={10}
				tickValues={wide ? WIDE_TICKS : undefined}
				format={(v) => v.toLocaleString(lang)}
				label={L.xAxis}
			/>
			{#if n}
				<RuleX value={stats.mean} xScale={x} {innerHeight} dashed={false} color="var(--series-2)" />
				<RuleX value={stats.median} xScale={x} {innerHeight} color="var(--series-3)" />
				{#each modes as m (m)}
					{@const px = x(m)}
					<line
						x1={px}
						x2={px}
						y1={0}
						y2={innerHeight}
						stroke="var(--series-4)"
						stroke-width="2.5"
						stroke-dasharray="0.1 5"
						stroke-linecap="round"
					/>
				{/each}
			{/if}
			<DraggableDots
				bind:values
				xScale={x}
				{innerWidth}
				{innerHeight}
				radius={6}
				step={100}
				min={wide ? WIDE_MIN : 0}
				addOnClick
				removable
				describe={(v) => `${L.salary} ${eur(v)}`}
			/>
		{/snippet}
	</Chart>
	{#if wide && !preferWide}
		<p class="hint">{L.axisNote}</p>
	{/if}

	<div class="tiles">
		<div class="tile">
			<span class="tl">{L.mean}</span>
			<strong class="tabular">{n ? eur(stats.mean) : '–'}</strong>
			{#if changed}<span class="delta tabular">{L.vsStart}: {signedEur(delta.mean)}</span>{/if}
		</div>
		<div class="tile">
			<span class="tl">{L.median}</span>
			<strong class="tabular">{n ? eur(stats.median) : '–'}</strong>
			{#if changed}<span class="delta tabular">{L.vsStart}: {signedEur(delta.median)}</span>{/if}
		</div>
		<div class="tile">
			<span class="tl">{modes.length > 1 ? L.modes : L.mode}</span>
			<strong class="tabular">{modes.length ? modes.map(eur).join(', ') : L.noMode}</strong>
			{#if !modes.length && n}<span class="delta">{L.noModeFull}</span>{/if}
		</div>
		<div class="tile">
			<span class="tl">{L.n}</span>
			<strong class="tabular">{n}</strong>
		</div>
	</div>

	{#if n}
		<section>
			<h3>{L.sorted}</h3>
			<ol class="chips tabular">
				{#each sorted as v, i (i)}
					<li class:mid={middle.includes(i)}>{compact(v)}</li>
				{/each}
			</ol>
			<p class="hint">{n % 2 ? L.sortedOdd : L.sortedEven}</p>
		</section>
	{:else}
		<p class="hint">{L.empty}</p>
	{/if}
</div>

<PythonPanel code={python({ salaries: values })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 0.9rem;
	}
	.scenario {
		margin: 0;
		font-weight: 600;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 0.5rem;
		align-items: center;
	}
	.seg {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-left: auto;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 0.5rem;
	}
	.tile {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.5rem 0.75rem;
		display: grid;
		gap: 0.1rem;
		align-content: start;
	}
	.tl {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.tile strong {
		font-size: 1.15rem;
	}
	.delta {
		font-size: 0.78rem;
		color: var(--ink-2);
	}
	h3 {
		font-size: 0.95rem;
		margin: 0 0 0.4rem;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
		list-style: none;
		margin: 0 0 0.4rem;
		padding: 0;
		font-size: 0.8rem;
	}
	.chips li {
		padding: 0.15rem 0.45rem;
		border-radius: 6px;
		background: var(--surface-2);
		border: 1px solid transparent;
	}
	.chips li.mid {
		border-color: var(--series-3);
		font-weight: 700;
		background: color-mix(in srgb, var(--series-3) 20%, var(--surface));
	}
</style>
