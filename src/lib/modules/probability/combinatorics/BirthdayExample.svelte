<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { birthdayProbability, birthdayMatchYouProbability } from '#lib/stats/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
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
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import ExampleSwitch from './ExampleSwitch.svelte';
	import { pythonBirthday } from './python';

	let { example = $bindable() }: { example: 'ice' | 'birthday' } = $props();

	const DAYS = 365;
	const N_MAX = 80;
	const ROOMS = 1000;
	const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

	const text = {
		en: {
			n: 'People in the room n',
			newRoom: 'New room',
			sim: 'Simulate 1,000 rooms',
			pairs: 'pairs of people: C(n, 2) = {pairs}',
			shared: 'P(at least two share a birthday)',
			you: 'P(someone shares your birthday)',
			formula: 'P = 1 − (365 · 364 ⋯ {last}) / 365{n}',
			roomTitle: 'One random room, seed {s}',
			roomNone: 'No shared birthday in this room.',
			roomOne: 'Shared birthdays in this room: 1 day with two or more people.',
			roomSome: 'Shared birthdays in this room: {m} days with two or more people.',
			one: 'One person',
			free: 'free day',
			single: 'one person',
			multi: 'two or more people',
			simTitle: '{r} random rooms with n = {n}',
			simResult: 'Simulated: {sim} · exact: {exact}',
			simHint: 'Press the button to draw 1,000 rooms of {n} people.',
			chartTitle: 'Probability by group size',
			xAxis: 'People n',
			yAxis: 'Probability',
			half: '50 %',
			tipN: 'n = {n}',
			chart:
				'Two curves over group size n from 1 to 80: the probability that at least two people share a birthday rises steeply and passes 50 percent at 23 people, the probability that someone shares your birthday rises slowly. The current n is marked.',
			room: 'Calendar with 365 days, one cell per day. Cells with one person and cells with two or more people are coloured differently.'
		},
		de: {
			n: 'Personen im Raum n',
			newRoom: 'Neuer Raum',
			sim: '1.000 Räume simulieren',
			pairs: 'Paare von Personen: C(n, 2) = {pairs}',
			shared: 'P(mindestens zwei haben am selben Tag Geburtstag)',
			you: 'P(jemand hat an deinem Geburtstag Geburtstag)',
			formula: 'P = 1 − (365 · 364 ⋯ {last}) / 365{n}',
			roomTitle: 'Ein zufälliger Raum, Seed {s}',
			roomNone: 'In diesem Raum gibt es keinen gemeinsamen Geburtstag.',
			roomOne: 'Gemeinsame Geburtstage in diesem Raum: 1 Tag mit zwei oder mehr Personen.',
			roomSome: 'Gemeinsame Geburtstage in diesem Raum: {m} Tage mit zwei oder mehr Personen.',
			one: 'Eine Person',
			free: 'freier Tag',
			single: 'eine Person',
			multi: 'zwei oder mehr Personen',
			simTitle: '{r} zufällige Räume mit n = {n}',
			simResult: 'Simuliert: {sim} · exakt: {exact}',
			simHint: 'Drücke den Knopf, um 1.000 Räume mit {n} Personen zu ziehen.',
			chartTitle: 'Wahrscheinlichkeit nach Gruppengröße',
			xAxis: 'Personen n',
			yAxis: 'Wahrscheinlichkeit',
			half: '50 %',
			tipN: 'n = {n}',
			chart:
				'Zwei Kurven über der Gruppengröße n von 1 bis 80: Die Wahrscheinlichkeit, dass mindestens zwei Personen am selben Tag Geburtstag haben, steigt steil und überschreitet bei 23 Personen 50 Prozent. Die Wahrscheinlichkeit, dass jemand an deinem Geburtstag Geburtstag hat, steigt langsam. Das aktuelle n ist markiert.',
			room: 'Kalender mit 365 Tagen, eine Zelle pro Tag. Zellen mit einer Person und Zellen mit zwei oder mehr Personen sind verschieden gefärbt.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, key) => String(vars[key]));
	const sup = (v: number) =>
		String(v)
			.split('')
			.map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])
			.join('');
	const pct = (v: number) => `${fmt(lang, v * 100, 1)} %`;

	let n = $state(23);
	let seed = $state(7);
	let simulated = $state(false);

	const pShared = $derived(birthdayProbability(n, DAYS));
	const pYou = $derived(birthdayMatchYouProbability(n, DAYS));
	const pairs = $derived((n * (n - 1)) / 2);

	// One room: the first n draws of the seeded stream, so changing n only adds or removes people.
	const room = $derived.by(() => {
		const rng = createRng(seed);
		const counts = new Array<number>(DAYS).fill(0);
		for (let i = 0; i < n; i++) counts[Math.floor(rng.next() * DAYS)]++;
		return counts;
	});
	const matchDays = $derived(room.filter((c) => c >= 2).length);

	// Cell per day, 12 rows (months) of up to 31 columns.
	const cells = $derived.by(() => {
		const out: { key: number; col: number; row: number; count: number }[] = [];
		let d = 0;
		MONTH_DAYS.forEach((len, row) => {
			for (let col = 0; col < len; col++) out.push({ key: d, col, row, count: room[d++] });
		});
		return out;
	});

	const simShare = $derived.by(() => {
		if (!simulated) return null;
		const rng = createRng(seed + 1);
		let hits = 0;
		for (let r = 0; r < ROOMS; r++) {
			const seen = new Array<boolean>(DAYS).fill(false);
			let match = false;
			for (let i = 0; i < n; i++) {
				const d = Math.floor(rng.next() * DAYS);
				if (seen[d]) match = true;
				seen[d] = true;
			}
			if (match) hits++;
		}
		return hits / ROOMS;
	});

	function newRoom() {
		seed = randomSeed();
	}
	function runSim() {
		seed = randomSeed();
		simulated = true;
	}

	const xs = Array.from({ length: N_MAX }, (_, i) => i + 1);
	const sharedPts = xs.map((x) => ({ x, y: birthdayProbability(x, DAYS) }));
	const youPts = xs.map((x) => ({ x, y: birthdayMatchYouProbability(x, DAYS) }));
	const legendItems = $derived([
		{ label: L.shared, color: 'var(--series-1)' },
		{ label: L.you, color: 'var(--series-2)' },
		{ label: '50 %', color: 'var(--ink-2)', dashed: true }
	]);
	let hoverX = $state<number | null>(null);

	const pyCode = $derived(pythonBirthday({ n, seed: seed + 1 }));
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<Slider label={L.n} bind:value={n} min={2} max={N_MAX} step={1} />

	<div class="result" role="status">
		<div class="big tabular">{pct(pShared)}</div>
		<div class="case">{L.shared}</div>
		<div class="formula tabular">
			{fill(L.formula, { last: Math.max(DAYS - n + 1, 0), n: sup(n) })}
		</div>
		<div class="formula tabular">
			{fill(L.pairs, { pairs: pairs.toLocaleString(lang) })}
		</div>
		<div class="formula tabular">{L.you}: {pct(pYou)}</div>
	</div>

	<div class="growth">
		<h3>{L.chartTitle}</h3>
		<Legend items={legendItems} />
		<Chart label={L.chart} height={300} margin={{ top: 14, right: 16, bottom: 44, left: 52 }}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([1, N_MAX]).range([0, innerWidth])}
				{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
				{@const hn = hoverX === null ? null : Math.min(N_MAX, Math.max(1, Math.round(hoverX)))}
				<AxisY
					scale={y}
					{innerWidth}
					tickValues={[0, 0.25, 0.5, 0.75, 1]}
					format={(v) => `${Math.round(v * 100)} %`}
					label={L.yAxis}
				/>
				<AxisX scale={x} {innerHeight} tickValues={[1, 10, 23, 40, 60, 80]} label={L.xAxis} />
				<RuleY value={0.5} yScale={y} {innerWidth} />
				<Line points={sharedPts} xScale={x} yScale={y} color="var(--series-1)" width={2.5} />
				<Line points={youPts} xScale={x} yScale={y} color="var(--series-2)" width={2.5} />
				<line
					x1={x(n)}
					x2={x(n)}
					y1={0}
					y2={innerHeight}
					stroke="var(--ink-2)"
					stroke-dasharray="2 3"
				/>
				<circle cx={x(n)} cy={y(pShared)} r={6} fill="var(--series-1)" stroke="var(--surface)" />
				<circle cx={x(n)} cy={y(pYou)} r={6} fill="var(--series-2)" stroke="var(--surface)" />
				{#if hn !== null}
					<Tooltip
						x={x(hn)}
						y={innerHeight / 2}
						{innerWidth}
						lines={[
							fill(L.tipN, { n: hn }),
							pct(birthdayProbability(hn, DAYS)),
							pct(birthdayMatchYouProbability(hn, DAYS))
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
			{/snippet}
		</Chart>
	</div>

	<div class="roomwrap">
		<h3>{fill(L.roomTitle, { s: seed })}</h3>
		<div class="actions">
			<Button onclick={newRoom}>{L.newRoom}</Button>
		</div>
		<div class="cal" role="img" aria-label={L.room}>
			{#each cells as c (c.key)}
				<span
					class="day"
					class:one={c.count === 1}
					class:multi={c.count >= 2}
					style:grid-column={c.col + 1}
					style:grid-row={c.row + 1}
				></span>
			{/each}
		</div>
		<Legend
			items={[
				{ label: L.single, color: 'var(--series-1)', kind: 'swatch' },
				{ label: L.multi, color: 'var(--series-2)', kind: 'swatch' }
			]}
		/>
		<p class="note" role="status">
			{matchDays === 0
				? L.roomNone
				: matchDays === 1
					? L.roomOne
					: fill(L.roomSome, { m: matchDays })}
		</p>
	</div>

	<div class="simwrap">
		<h3>{fill(L.simTitle, { r: ROOMS.toLocaleString(lang), n })}</h3>
		<div class="actions">
			<Button onclick={runSim}>{L.sim}</Button>
		</div>
		<p class="note tabular" role="status">
			{#if simShare === null}
				{fill(L.simHint, { n })}
			{:else}
				{fill(L.simResult, { sim: pct(simShare), exact: pct(pShared) })}
			{/if}
		</p>
	</div>
</div>

<PythonPanel code={pyCode} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1.1rem;
	}
	h3 {
		margin: 0 0 0.4rem;
		font-size: 0.95rem;
	}
	.result {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.9rem;
	}
	.big {
		font-size: 1.9rem;
		font-weight: 700;
		line-height: 1.2;
	}
	.case {
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.formula {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		overflow-wrap: anywhere;
	}
	.actions {
		margin-bottom: 0.5rem;
	}
	.cal {
		display: grid;
		grid-template-columns: repeat(31, 1fr);
		gap: 2px;
	}
	.day {
		aspect-ratio: 1;
		border-radius: 2px;
		background: var(--surface-2);
		border: 1px solid var(--border);
		min-width: 0;
	}
	.day.one {
		background: var(--series-1);
		border-color: var(--series-1);
	}
	.day.multi {
		background: var(--series-2);
		border-color: var(--ink);
	}
	.note {
		margin: 0.4rem 0 0;
		font-size: 0.92rem;
	}
</style>
