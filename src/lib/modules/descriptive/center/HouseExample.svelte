<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { mean, median } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import DraggableDots from '#lib/viz/DraggableDots.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { pythonHouses } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'salary' | 'shoes' | 'houses' } = $props();

	// 20 distinct prices on a EUR 5k step, right-skewed: no raw mode.
	const DEFAULT = [
		185, 230, 255, 265, 270, 285, 295, 305, 315, 340, 355, 365, 375, 385, 405, 430, 470, 540, 640,
		750
	].map((v) => v * 1000);
	const LUXURY = [1150, 1175, 1200, 1225, 1250].map((v) => v * 1000);
	const LUXURY_FROM = 1_000_000;
	const NORMAL_MAX = 800_000;
	const WIDE_MAX = 1_400_000;

	const text = {
		en: {
			scenario: 'Sale prices of the 20 houses sold in one town last year',
			hint: 'Drag the dots, click empty space to add a sale, double-click a dot to remove it.',
			addLux: 'Add a new luxury development (5 sales at €1.2M)',
			removeLux: 'Remove the luxury development',
			bins: 'Bins',
			binNone: 'none',
			xAxis: 'Sale price (€)',
			mean: 'Mean',
			median: 'Median',
			mode: 'Mode',
			modalClass: 'Modal class',
			modalClasses: 'Modal classes',
			modes: 'Modes',
			noMode: 'none',
			noModeFull: 'no mode (all prices differ)',
			noModalFull: 'no class has more than one sale',
			n: 'Sales n',
			price: 'Sale price',
			dots: 'Sales',
			classBar: 'Sales per class',
			modalBar: 'Modal class',
			vsStart: 'vs. start data',
			sales: (k: number) => `${k} ${k === 1 ? 'sale' : 'sales'}`,
			chart:
				'Dot plot of house sale prices with vertical lines for the mean and the median, and optional bars for classes of equal width',
			lux: (m: number, d: number) =>
				`With the new development the mean price is ${m >= 0 ? 'up' : 'down'} ${Math.abs(Math.round(m))} %, the median only ${d >= 0 ? 'up' : 'down'} ${Math.abs(Math.round(d))} %. The typical house did not get any dearer.`,
			empty: 'No data – click the plot to add a sale.'
		},
		de: {
			scenario: 'Verkaufspreise der 20 Häuser, die im letzten Jahr in einer Stadt verkauft wurden',
			hint: 'Ziehe die Punkte, klicke auf freie Fläche, um einen Verkauf hinzuzufügen, und doppelklicke einen Punkt, um ihn zu entfernen.',
			addLux: 'Neues Luxusviertel hinzufügen (5 Verkäufe zu 1,2 Mio. €)',
			removeLux: 'Luxusviertel entfernen',
			bins: 'Klassenbreite',
			binNone: 'keine',
			xAxis: 'Verkaufspreis (€)',
			mean: 'Mittelwert',
			median: 'Median',
			mode: 'Modus',
			modalClass: 'Modale Klasse',
			modalClasses: 'Modale Klassen',
			modes: 'Modi',
			noMode: 'keiner',
			noModeFull: 'kein Modus (alle Preise verschieden)',
			noModalFull: 'keine Klasse hat mehr als einen Verkauf',
			n: 'Verkäufe n',
			price: 'Verkaufspreis',
			dots: 'Verkäufe',
			classBar: 'Verkäufe pro Klasse',
			modalBar: 'Modale Klasse',
			vsStart: 'ggü. Ausgangsdaten',
			sales: (k: number) => `${k} ${k === 1 ? 'Verkauf' : 'Verkäufe'}`,
			chart:
				'Punktdiagramm der Hausverkaufspreise mit senkrechten Linien für Mittelwert und Median und optional Balken für Klassen gleicher Breite',
			lux: (m: number, d: number) =>
				`Mit dem neuen Viertel ${m >= 0 ? 'steigt' : 'sinkt'} der Mittelwert um ${Math.abs(Math.round(m))} %, der Median nur um ${Math.abs(Math.round(d))} %. Das typische Haus ist nicht teurer geworden.`,
			empty: 'Keine Daten – klicke ins Diagramm, um einen Verkauf hinzuzufügen.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);

	let values = $state<number[]>([...DEFAULT]);
	let binWidth = $state(0);

	const n = $derived(values.length);
	const hasLux = $derived(values.some((v) => v >= LUXURY_FROM));
	const wide = $derived(values.some((v) => v > NORMAL_MAX));
	const axisMax = $derived(wide ? WIDE_MAX : NORMAL_MAX);

	const stats = $derived({
		mean: n ? mean(values) : NaN,
		median: n ? median(values) : NaN
	});
	const base = { mean: mean(DEFAULT), median: median(DEFAULT) };
	const sortedDefault = [...DEFAULT].sort((a, b) => a - b);
	const changed = $derived(
		n > 0 &&
			(n !== DEFAULT.length ||
				[...values].sort((a, b) => a - b).some((v, i) => v !== sortedDefault[i]))
	);
	const delta = $derived({
		mean: stats.mean - base.mean,
		median: stats.median - base.median
	});

	// Raw mode: most frequent value(s); none if every price occurs only once.
	const rawModes = $derived.by(() => {
		const counts: Record<number, number> = {};
		for (const v of values) counts[v] = (counts[v] ?? 0) + 1;
		const top = Math.max(0, ...Object.values(counts));
		return top > 1
			? Object.keys(counts)
					.map(Number)
					.filter((v) => counts[v] === top)
			: [];
	});

	// Classes [k*w, (k+1)*w) counted from 0, as np.histogram with edges from 0 does.
	const classes = $derived.by(() => {
		if (!binWidth) return [];
		const c: Record<number, number> = {};
		for (const v of values) {
			const k = Math.floor(v / binWidth);
			c[k] = (c[k] ?? 0) + 1;
		}
		return Object.entries(c)
			.map(([k, count]) => ({ x0: Number(k) * binWidth, x1: (Number(k) + 1) * binWidth, count }))
			.sort((a, b) => a.x0 - b.x0);
	});
	const topCount = $derived(Math.max(0, ...classes.map((c) => c.count)));
	// Modal class: the most frequent class (ties are all listed); none if no class has two sales.
	const modal = $derived(topCount > 1 ? classes.filter((c) => c.count === topCount) : []);

	const num = (v: number, d = 0) => fmt(lang, v, d);
	const eur = (v: number) => (lang === 'de' ? `${num(v)} €` : `€${num(v)}`);
	const signedEur = (v: number) => {
		const s = v < 0 ? '−' : v > 0 ? '+' : '±';
		return lang === 'de' ? `${s}${num(Math.abs(v))} €` : `${s}€${num(Math.abs(v))}`;
	};
	const k = (v: number) => num(v / 1000);
	const range = (c: { x0: number; x1: number }) =>
		lang === 'de' ? `${k(c.x0)}–${k(c.x1)} Tsd. €` : `€${k(c.x0)}k–€${k(c.x1)}k`;

	const binned = $derived(binWidth > 0);
	const modeText = $derived(
		binned
			? modal.length
				? modal.map(range).join(', ')
				: L.noMode
			: rawModes.length
				? rawModes.map(eur).join(', ')
				: L.noMode
	);
	const modeCount = $derived(binned ? modal.length : rawModes.length);
	const modeLabel = $derived(
		binned
			? modal.length > 1
				? L.modalClasses
				: L.modalClass
			: rawModes.length > 1
				? L.modes
				: L.mode
	);

	const pct = $derived({
		mean: ((stats.mean - base.mean) / base.mean) * 100,
		median: ((stats.median - base.median) / base.median) * 100
	});

	function toggleLux() {
		values = hasLux ? values.filter((v) => v < LUXURY_FROM) : [...values, ...LUXURY];
	}
	function reset() {
		values = [...DEFAULT];
		binWidth = 0;
	}

	const binOptions = $derived([
		{ value: 0, label: L.binNone },
		{ value: 25_000, label: lang === 'de' ? '25 Tsd. €' : '€25k' },
		{ value: 50_000, label: lang === 'de' ? '50 Tsd. €' : '€50k' },
		{ value: 100_000, label: lang === 'de' ? '100 Tsd. €' : '€100k' }
	]);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<p class="scenario">{L.scenario}</p>

	<div class="controls">
		<Button variant="primary" onclick={toggleLux}>{hasLux ? L.removeLux : L.addLux}</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
		<div class="seg">
			<span class="label">{L.bins}</span>
			<SegmentedControl label={L.bins} options={binOptions} bind:value={binWidth} />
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
		{#if binned}
			<li>
				<svg width="18" height="12" aria-hidden="true"
					><rect
						x="1"
						y="1"
						width="16"
						height="10"
						rx="2"
						fill="var(--series-4)"
						opacity="0.45"
					/></svg
				><span>{L.modalClass} = {modeText}</span>
			</li>
		{/if}
	</ul>

	<Chart label={L.chart} height={265} margin={{ top: 10, right: 20, bottom: 44, left: 20 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, axisMax]).range([0, innerWidth])}
			{@const y = scaleLinear()
				.domain([0, Math.max(8, topCount)])
				.range([innerHeight, 0])}
			<AxisX
				scale={x}
				{innerHeight}
				ticks={wide ? 7 : 8}
				format={(v) => (v === 0 ? '0' : `${k(v)}k`)}
				label={L.xAxis}
			/>
			{#each classes as c (c.x0)}
				{@const isModal = modal.includes(c)}
				<rect
					x={x(c.x0) + 1}
					y={y(c.count)}
					width={Math.max(0, x(c.x1) - x(c.x0) - 2)}
					height={innerHeight - y(c.count)}
					fill={isModal ? 'var(--series-4)' : 'var(--series-1)'}
					opacity={isModal ? 0.45 : 0.18}
				/>
			{/each}
			{#if n}
				<RuleX value={stats.mean} xScale={x} {innerHeight} dashed={false} color="var(--series-2)" />
				<RuleX value={stats.median} xScale={x} {innerHeight} color="var(--series-3)" />
			{/if}
			<DraggableDots
				bind:values
				xScale={x}
				{innerWidth}
				{innerHeight}
				radius={6}
				step={5000}
				min={0}
				max={axisMax}
				addOnClick
				removable
				describe={(v) => `${L.price} ${eur(v)}`}
			/>
		{/snippet}
	</Chart>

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
			<span class="tl">{modeLabel}</span>
			<strong class="tabular">{modeText}</strong>
			{#if n && binned && modal.length}<span class="delta tabular">{L.sales(topCount)}</span>
			{:else if n && !modeCount}<span class="delta">{binned ? L.noModalFull : L.noModeFull}</span
				>{/if}
		</div>
		<div class="tile">
			<span class="tl">{L.n}</span>
			<strong class="tabular">{n}</strong>
		</div>
	</div>

	{#if !n}
		<p class="hint">{L.empty}</p>
	{:else if hasLux}
		<p class="callout">{L.lux(pct.mean, pct.median)}</p>
	{/if}
</div>

<PythonPanel code={pythonHouses({ prices: values, binWidth })} />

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
		max-width: 100%;
		overflow-x: auto;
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
	.callout {
		margin: 0;
		padding: 0.5rem 0.75rem;
		border-radius: 8px;
		background: color-mix(in srgb, var(--series-2) 14%, var(--surface));
		border-left: 3px solid var(--series-2);
		font-size: 0.9rem;
	}
</style>
