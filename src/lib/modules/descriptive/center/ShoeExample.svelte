<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { mean, median } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import DraggableDots from '#lib/viz/DraggableDots.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { pythonShoes } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'salary' | 'shoes' | 'houses' } = $props();

	const DEFAULT = [
		37, 37, 38, 38, 38, 38, 38, 38, 38, 39, 39, 39, 39, 39, 39, 39, 39, 40, 42, 43, 43, 43, 43, 43,
		44, 44, 44, 44, 44, 44, 45, 45, 45, 45, 46, 46
	];
	const MIN = 35;
	const MAX = 48;

	const text = {
		en: {
			scenario:
				'A shoe shop wants to know which size to stock most of. Each dot is one customer and their EU shoe size.',
			hint: 'Drag a dot to another size, click empty space to add a customer, double-click a dot to remove it.',
			xAxis: 'EU shoe size',
			mean: 'Mean',
			median: 'Median',
			mode: 'Mode',
			modes: 'Modes',
			noMode: 'none',
			n: 'Customers n',
			dots: 'Customers',
			size: 'Size',
			chart:
				'Dot plot of customers by EU shoe size with vertical lines for the mean, the median and the mode',
			empty: 'No data – click the plot to add a customer.',
			wearers: (size: string, k: number) => `Customers who wear size ${size}: ${k}`,
			meanNote: (m: string, k: number) =>
				k === 0
					? `The mean is ${m}. That is not a shoe size, and nobody wears it. You cannot stock it.`
					: `The mean is ${m}. Only ${k} ${k === 1 ? 'customer wears' : 'customers wear'} the nearest size, far fewer than the mode.`,
			meanWhole: (m: string) =>
				`The mean is ${m}, a size you can stock. Drag dots until it is not.`,
			stock: (s: string) => `Stock most of size ${s}.`
		},
		de: {
			scenario:
				'Ein Schuhgeschäft will wissen, welche Größe es am häufigsten einkaufen soll. Jeder Punkt ist ein Kunde mit seiner EU-Schuhgröße.',
			hint: 'Ziehe einen Punkt auf eine andere Größe, klicke auf freie Fläche, um einen Kunden hinzuzufügen, und doppelklicke einen Punkt, um ihn zu entfernen.',
			xAxis: 'EU-Schuhgröße',
			mean: 'Mittelwert',
			median: 'Median',
			mode: 'Modus',
			modes: 'Modi',
			noMode: 'keiner',
			n: 'Kunden n',
			dots: 'Kunden',
			size: 'Größe',
			chart:
				'Punktdiagramm der Kunden nach EU-Schuhgröße mit senkrechten Linien für Mittelwert, Median und Modus',
			empty: 'Keine Daten – klicke ins Diagramm, um einen Kunden hinzuzufügen.',
			wearers: (size: string, k: number) => `Kunden mit Größe ${size}: ${k}`,
			meanNote: (m: string, k: number) =>
				k === 0
					? `Der Mittelwert ist ${m}. Das ist keine Schuhgröße, und niemand trägt sie. Du kannst sie nicht einkaufen.`
					: `Der Mittelwert ist ${m}. Nur ${k} ${k === 1 ? 'Kunde trägt' : 'Kunden tragen'} die nächste Größe, viel weniger als beim Modus.`,
			meanWhole: (m: string) =>
				`Der Mittelwert ist ${m}, eine Größe, die du einkaufen kannst. Ziehe Punkte, bis das nicht mehr stimmt.`,
			stock: (s: string) => `Kaufe am meisten Größe ${s} ein.`
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);

	let values = $state<number[]>([...DEFAULT]);

	const n = $derived(values.length);
	const stats = $derived({
		mean: n ? mean(values) : NaN,
		median: n ? median(values) : NaN
	});
	const counts = $derived.by(() => {
		const c: Record<number, number> = {};
		for (const v of values) c[v] = (c[v] ?? 0) + 1;
		return c;
	});
	// Modes: all most frequent sizes (ties are all listed). Unlike for salaries, a mode exists
	// whenever there is data, because sizes repeat.
	const modes = $derived.by(() => {
		const top = Math.max(0, ...Object.values(counts));
		return top > 0
			? Object.keys(counts)
					.map(Number)
					.filter((v) => counts[v] === top)
			: [];
	});
	const topCount = $derived(modes.length ? counts[modes[0]] : 0);
	const nearest = $derived(Math.round(stats.mean));
	const meanIsWhole = $derived(n > 0 && Number.isInteger(stats.mean));

	const num = (v: number, d = 1) => fmt(lang, v, d);
	const sz = (v: number) => fmt(lang, v, Number.isInteger(v) ? 0 : 1);
	const modeText = $derived(modes.length ? modes.map(sz).join(', ') : L.noMode);

	function reset() {
		values = [...DEFAULT];
	}
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<p class="scenario">{L.scenario}</p>

	<div class="controls">
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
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
			><span>{L.mean} = {n ? sz(stats.mean) : '–'}</span>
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
			><span>{L.median} = {n ? sz(stats.median) : '–'}</span>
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
			{@const x = scaleLinear().domain([MIN, MAX]).range([0, innerWidth])}
			<AxisX
				scale={x}
				{innerHeight}
				ticks={MAX - MIN}
				tickValues={Array.from({ length: MAX - MIN + 1 }, (_, i) => MIN + i)}
				format={(v) => String(v)}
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
				step={1}
				min={MIN}
				max={MAX}
				addOnClick
				removable
				describe={(v) => `${L.size} ${v}`}
			/>
		{/snippet}
	</Chart>

	<div class="tiles">
		<div class="tile">
			<span class="tl">{L.mean}</span>
			<strong class="tabular">{n ? sz(stats.mean) : '–'}</strong>
			{#if n}<span class="delta tabular">{L.wearers(sz(nearest), counts[nearest] ?? 0)}</span>{/if}
		</div>
		<div class="tile">
			<span class="tl">{L.median}</span>
			<strong class="tabular">{n ? sz(stats.median) : '–'}</strong>
		</div>
		<div class="tile">
			<span class="tl">{modes.length > 1 ? L.modes : L.mode}</span>
			<strong class="tabular">{modeText}</strong>
			{#if modes.length}<span class="delta tabular"
					>{L.wearers(modes.map(sz).join(', '), topCount)}</span
				>{/if}
		</div>
		<div class="tile">
			<span class="tl">{L.n}</span>
			<strong class="tabular">{n}</strong>
		</div>
	</div>

	{#if n}
		<p class="callout">
			{meanIsWhole
				? L.meanWhole(sz(stats.mean))
				: L.meanNote(num(stats.mean), counts[nearest] ?? 0)}
			<strong>{L.stock(modes.map(sz).join(` ${lang === 'de' ? 'oder' : 'or'} `))}</strong>
		</p>
	{:else}
		<p class="hint">{L.empty}</p>
	{/if}
</div>

<PythonPanel code={pythonShoes({ sizes: values })} />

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
