<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import ExampleSwitch from './ExampleSwitch.svelte';
	import { pythonSurvivorship } from './python';
	import {
		SECTIONS,
		SHAPES,
		BASE_LETHALITY,
		flyMissions,
		relativeDensity,
		type Section
	} from './planes';

	let { example = $bindable() }: { example: 'income' | 'survivorship' } = $props();

	const text = {
		en: {
			scenario:
				'Aircraft fly missions and take hits, spread evenly over the plane. A hit to the engine or cockpit often brings the plane down, so those planes never land – and you only get to inspect the ones that return.',
			planes: 'Planes per run',
			lethality: 'Chance an engine or cockpit hit is fatal',
			lethalityNote:
				'A hit to the fuel system is 30 % as deadly (at least 5 %); any other hit has a 5 % chance.',
			fly: 'Fly {n} missions',
			view: 'Which planes do you see?',
			returned: 'Returned planes only',
			all: 'All planes, including lost ones',
			sections: {
				engine: 'Engine',
				cockpit: 'Cockpit',
				fuel: 'Fuel',
				fuselage: 'Fuselage',
				wings: 'Wings',
				tail: 'Tail'
			},
			legendReturned: 'hole in a returned plane',
			legendLost: 'hole in a lost plane',
			planeAria: 'Top view of an aircraft with bullet holes marked as dots',
			flown: 'Planes flown',
			back: 'Came back',
			backSub: '{k} of {n} planes ({p})',
			naive: 'Most holes per area (returned)',
			naiveSub: 'the tempting place to add armour',
			wald: 'Fewest holes per area (returned)',
			waldSub: 'where planes that were hit did not come back',
			densityTitle: 'Holes per area, relative to an even spread',
			densityNote: '1× means a section has as many holes per area as you would expect by chance.',
			returnedRow: 'Returned',
			allRow: 'All planes',
			chart: 'Bar chart of the relative number of holes per area for each section of the plane'
		},
		de: {
			scenario:
				'Flugzeuge fliegen Einsätze und werden getroffen, gleichmäßig über die ganze Maschine verteilt. Ein Treffer im Triebwerk oder Cockpit holt das Flugzeug oft vom Himmel, es landet also nie – und untersuchen kannst du nur die, die zurückkommen.',
			planes: 'Flugzeuge pro Durchgang',
			lethality: 'Chance, dass ein Treffer in Triebwerk oder Cockpit tödlich ist',
			lethalityNote:
				'Ein Treffer im Tanksystem ist zu 30 % so gefährlich (mindestens 5 %); jeder andere Treffer mit 5 %.',
			fly: '{n} Einsätze fliegen',
			view: 'Welche Flugzeuge siehst du?',
			returned: 'Nur zurückgekehrte',
			all: 'Alle, auch abgeschossene',
			sections: {
				engine: 'Triebwerk',
				cockpit: 'Cockpit',
				fuel: 'Tank',
				fuselage: 'Rumpf',
				wings: 'Flügel',
				tail: 'Leitwerk'
			},
			legendReturned: 'Loch in zurückgekehrtem Flugzeug',
			legendLost: 'Loch in abgeschossenem Flugzeug',
			planeAria: 'Draufsicht auf ein Flugzeug, Einschusslöcher sind als Punkte markiert',
			flown: 'Geflogene Flugzeuge',
			back: 'Zurückgekehrt',
			backSub: '{k} von {n} Flugzeugen ({p})',
			naive: 'Meiste Löcher pro Fläche (zurückgekehrt)',
			naiveSub: 'die verlockende Stelle für mehr Panzerung',
			wald: 'Wenigste Löcher pro Fläche (zurückgekehrt)',
			waldSub: 'hier kamen getroffene Flugzeuge nicht zurück',
			densityTitle: 'Löcher pro Fläche, relativ zu einer gleichmäßigen Verteilung',
			densityNote:
				'1× heißt: Der Bereich hat pro Fläche so viele Löcher, wie du zufällig erwarten würdest.',
			returnedRow: 'Zurückgekehrt',
			allRow: 'Alle Flugzeuge',
			chart: 'Balkendiagramm der relativen Anzahl Löcher pro Fläche für jeden Bereich des Flugzeugs'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let n = $state(200);
	let lethality = $state(0.7);
	let view = $state<'returned' | 'all'>('returned');
	let seed = $state(42);

	const planes = $derived(flyMissions(n, lethality, createRng(seed)));
	const back = $derived(planes.filter((p) => p.returned));
	const dReturned = $derived(relativeDensity(back));
	const dAll = $derived(relativeDensity(planes));

	const ranked = $derived(
		SECTIONS.filter((s) => dReturned[s] !== null).sort((a, b) => dReturned[a]! - dReturned[b]!)
	);
	const fewest = $derived(ranked.at(0));
	const most = $derived(ranked.at(-1));

	// All dots, drawn once per run; the lost planes' holes only when asked for.
	const dotsReturned = $derived(back.flatMap((p) => p.hits));
	const dotsLost = $derived(planes.filter((p) => !p.returned).flatMap((p) => p.hits));

	const AXIS_MAX = $derived(Math.max(1.5, ...SECTIONS.map((s) => dReturned[s] ?? 0)));
	const pts = (poly: [number, number][]) => poly.map((q) => q.join(',')).join(' ');
	const labelPos: Record<Section, [number, number]> = {
		engine: [64, 123],
		cockpit: [125, 123],
		fuel: [188, 123],
		fuselage: [272, 123],
		wings: [230, 60],
		tail: [357, 123]
	};
	const pct = (v: number) => `${fmt(lang, v * 100, 0)} %`;
	const times = (v: number | null) => (v === null ? '–' : `${fmt(lang, v, 2)}×`);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<p class="note">{L.scenario}</p>

	<div class="controls">
		<Slider label={L.planes} bind:value={n} min={50} max={1000} step={50} />
		<div>
			<Slider
				label={L.lethality}
				bind:value={lethality}
				min={BASE_LETHALITY}
				max={0.95}
				step={0.05}
				format={pct}
			/>
		</div>
	</div>
	<p class="note small">{L.lethalityNote}</p>

	<div class="buttons">
		<Button variant="primary" onclick={() => (seed = randomSeed())}>
			{fill(L.fly, { n: n.toLocaleString(lang) })}
		</Button>
		<div class="seg">
			<SegmentedControl
				label={L.view}
				options={[
					{ value: 'returned', label: L.returned },
					{ value: 'all', label: L.all }
				]}
				bind:value={view}
			/>
		</div>
	</div>

	<div class="plane">
		<svg viewBox="0 0 400 240" role="img" aria-label={L.planeAria}>
			{#each SECTIONS as s (s)}
				{#each SHAPES[s] as poly, i (i)}
					<polygon class="sect" points={pts(poly)} />
				{/each}
			{/each}
			{#if view === 'all'}
				{#each dotsLost as h, i (i)}
					<circle cx={h.x} cy={h.y} r="2.4" class="lost" />
				{/each}
			{/if}
			{#each dotsReturned as h, i (i)}
				<circle cx={h.x} cy={h.y} r="2.4" class="ret" />
			{/each}
			{#each SECTIONS as s (s)}
				<text class="lab" x={labelPos[s][0]} y={labelPos[s][1]} text-anchor="middle">
					{L.sections[s]}
				</text>
			{/each}
		</svg>
	</div>

	<Legend
		items={[
			{ label: L.legendReturned, color: 'var(--series-1)', kind: 'dot' },
			...(view === 'all'
				? [{ label: L.legendLost, color: 'var(--series-2)', kind: 'dot' as const }]
				: [])
		]}
	/>

	<div class="board tabular">
		<section class="card">
			<h3>{L.back}</h3>
			<p class="big">{pct(back.length / n)}</p>
			<p class="sub">
				{fill(L.backSub, {
					k: back.length.toLocaleString(lang),
					n: n.toLocaleString(lang),
					p: pct(back.length / n)
				})}
			</p>
		</section>
		<section class="card">
			<h3>{L.naive}</h3>
			<p class="big">{most ? L.sections[most] : '–'}</p>
			<p class="sub">{L.naiveSub}</p>
		</section>
		<section class="card">
			<h3>{L.wald}</h3>
			<p class="big">{fewest ? L.sections[fewest] : '–'}</p>
			<p class="sub">{L.waldSub}</p>
		</section>
	</div>

	<div class="dens" role="img" aria-label={L.chart}>
		<h3>{L.densityTitle}</h3>
		<p class="note small">{L.densityNote}</p>
		<Legend
			items={[
				{ label: L.returnedRow, color: 'var(--series-1)', kind: 'swatch' },
				...(view === 'all'
					? [{ label: L.allRow, color: 'var(--series-2)', kind: 'swatch' as const }]
					: [])
			]}
		/>
		<div class="grid tabular">
			{#each SECTIONS as s (s)}
				<span class="rowlabel">{L.sections[s]}</span>
				<div class="bars">
					<div class="track">
						<div class="fillbar a" style="width:{((dReturned[s] ?? 0) / AXIS_MAX) * 100}%"></div>
						<span class="val">{times(dReturned[s])}</span>
					</div>
					{#if view === 'all'}
						<div class="track">
							<div class="fillbar b" style="width:{((dAll[s] ?? 0) / AXIS_MAX) * 100}%"></div>
							<span class="val">{times(dAll[s])}</span>
						</div>
					{/if}
				</div>
			{/each}
		</div>
	</div>
</div>

<PythonPanel code={pythonSurvivorship({ planes: n, lethality, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.note {
		margin: 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.note.small {
		font-size: 0.82rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		align-items: center;
	}
	.seg {
		overflow-x: auto;
	}
	.plane svg {
		display: block;
		width: 100%;
		max-width: 640px;
		margin: 0 auto;
	}
	.sect {
		fill: var(--surface-2);
		stroke: var(--axis);
		stroke-width: 1.2;
		stroke-linejoin: round;
	}
	.lab {
		font-size: 10px;
		font-weight: 600;
		fill: var(--ink);
		paint-order: stroke;
		stroke: var(--surface-2);
		stroke-width: 3px;
		pointer-events: none;
	}
	.ret {
		fill: var(--series-1);
		fill-opacity: 0.75;
	}
	.lost {
		fill: var(--series-2);
		fill-opacity: 0.75;
	}
	.board {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
	}
	.card h3,
	.dens h3 {
		font-size: 0.95rem;
		margin: 0 0 0.25rem;
	}
	.card .big {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 700;
	}
	.card .sub {
		margin: 0.2rem 0 0;
		hyphens: none;
		font-size: 0.78rem;
		line-height: 1.35;
		color: var(--ink-2);
	}
	.grid {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.4rem 0.75rem;
		align-items: center;
		margin-top: 0.4rem;
	}
	.rowlabel {
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.bars {
		display: grid;
		gap: 2px;
	}
	.track {
		position: relative;
		height: 14px;
		display: flex;
		align-items: center;
	}
	.fillbar {
		height: 100%;
		border-radius: 3px;
		min-width: 1px;
	}
	.fillbar.a {
		background: var(--series-1);
	}
	.fillbar.b {
		background: var(--series-2);
	}
	.val {
		margin-left: 0.4rem;
		font-size: 0.78rem;
		color: var(--ink-2);
	}
	@media (max-width: 700px) {
		.board {
			grid-template-columns: 1fr;
		}
	}
</style>
