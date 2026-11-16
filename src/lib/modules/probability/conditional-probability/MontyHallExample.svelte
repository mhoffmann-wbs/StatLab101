<script lang="ts">
	import { untrack } from 'svelte';
	import { scaleLinear, scaleLog } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import ExampleSwitch from './ExampleSwitch.svelte';
	import { python } from './python';

	let { example = $bindable() }: { example: 'shop' | 'cards' | 'monty' } = $props();

	const MAX_GAMES = 3000;

	const text = {
		en: {
			doors: 'Number of doors',
			scenario:
				'Behind one door is a car, behind all others a goat. You pick a door. The host knows where the car is and opens every other door except one, always showing goats. Then you may stay or switch to the last closed door.',
			handTitle: 'Play a round yourself',
			pick: 'Pick a door.',
			choose:
				'The host opened {k} goat door(s) and left door {o} closed. Stay with door {p} or switch to door {o}?',
			stay: 'Stay with door {p}',
			switch: 'Switch to door {o}',
			won: 'You won the car.',
			lost: 'You got a goat.',
			wouldWin: 'Staying would have {r}; switching would have {s}.',
			won2: 'won',
			lost2: 'lost',
			next: 'Play another round',
			door: 'Door {i}',
			car: 'Car',
			goat: 'Goat',
			yours: 'your pick',
			closed: 'closed',
			handTally: 'Your rounds',
			stayed: 'Stayed',
			switched: 'Switched',
			none: '–',
			simTitle: 'Simulate many games',
			add: '+{k} games',
			add1: '+1 game',
			reset: 'Reset',
			games: 'Games',
			stayRate: 'Always stay',
			switchRate: 'Always switch',
			xLabel: 'Number of games',
			yLabel: 'Share won',
			chart: 'Running share of won games for always staying and always switching',
			refStay: '1/{n}',
			refSwitch: '{a}/{n}',
			condTitle: 'The conditional probability',
			cond: 'You pick door 1 and the host opens door {h}. P(car behind the last closed door | your pick, host’s choice) = {a}/{n} = {p}. P(car behind your door | …) = 1/{n} = {q}.',
			condWhy:
				'The host’s choice depends on the car: if you picked the car, he may leave any goat door closed; if you picked a goat, he is forced to leave the car door closed. Seeing which door stays closed is therefore evidence, and that is why switching wins whenever your first pick was wrong ({a}/{n} of the time).',
			seedNote: 'Seed {s}'
		},
		de: {
			doors: 'Anzahl der Türen',
			scenario:
				'Hinter einer Tür steht ein Auto, hinter allen anderen eine Ziege. Du wählst eine Tür. Der Moderator weiß, wo das Auto steht, und öffnet alle übrigen Türen bis auf eine, immer mit einer Ziege dahinter. Dann darfst du bleiben oder zur letzten geschlossenen Tür wechseln.',
			handTitle: 'Spiel selbst eine Runde',
			pick: 'Wähle eine Tür.',
			choose:
				'Der Moderator hat {k} Ziegentür(en) geöffnet und Tür {o} geschlossen gelassen. Bei Tür {p} bleiben oder zu Tür {o} wechseln?',
			stay: 'Bei Tür {p} bleiben',
			switch: 'Zu Tür {o} wechseln',
			won: 'Du hast das Auto gewonnen.',
			lost: 'Du hast eine Ziege bekommen.',
			wouldWin: 'Bleiben hätte {r}, Wechseln hätte {s}.',
			won2: 'gewonnen',
			lost2: 'verloren',
			next: 'Noch eine Runde spielen',
			door: 'Tür {i}',
			car: 'Auto',
			goat: 'Ziege',
			yours: 'deine Wahl',
			closed: 'geschlossen',
			handTally: 'Deine Runden',
			stayed: 'Geblieben',
			switched: 'Gewechselt',
			none: '–',
			simTitle: 'Viele Spiele simulieren',
			add: '+{k} Spiele',
			add1: '+1 Spiel',
			reset: 'Zurücksetzen',
			games: 'Spiele',
			stayRate: 'Immer bleiben',
			switchRate: 'Immer wechseln',
			xLabel: 'Anzahl Spiele',
			yLabel: 'Gewinnanteil',
			chart: 'Laufender Gewinnanteil bei immer Bleiben und immer Wechseln',
			refStay: '1/{n}',
			refSwitch: '{a}/{n}',
			condTitle: 'Die bedingte Wahrscheinlichkeit',
			cond: 'Du wählst Tür 1 und der Moderator öffnet Tür {h}. P(Auto hinter der letzten geschlossenen Tür | deine Wahl, Wahl des Moderators) = {a}/{n} = {p}. P(Auto hinter deiner Tür | …) = 1/{n} = {q}.',
			condWhy:
				'Die Wahl des Moderators hängt vom Auto ab: Hast du das Auto gewählt, darf er irgendeine Ziegentür geschlossen lassen; hast du eine Ziege gewählt, muss er die Autotür geschlossen lassen. Welche Tür zu bleibt, ist also ein Hinweis, und deshalb gewinnt Wechseln immer dann, wenn deine erste Wahl falsch war (in {a}/{n} der Fälle).',
			seedNote: 'Seed {s}'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number) => `${fmt(lang, v * 100, 1)} %`;

	let doors = $state(3);
	let seed = $state(42);

	// ---- Play by hand ----
	type Phase = 'pick' | 'choose' | 'done';
	let phase = $state<Phase>('pick');
	let round = $state(0);
	let picked = $state(0);
	let other = $state(0);
	let finalDoor = $state(0);
	let tally = $state({ stayN: 0, stayWin: 0, switchN: 0, switchWin: 0 });

	// The car's door is fixed by seed and round number (not by what you pick).
	const car = $derived(Math.floor(createRng((seed + round * 7919) >>> 0).next() * doors));

	function pickDoor(i: number) {
		if (phase !== 'pick') return;
		picked = i;
		if (i === car) {
			// You hit the car: the host leaves a random goat door closed.
			const r = createRng((seed + round * 7919 + 1) >>> 0).next();
			const skip = Math.floor(r * (doors - 1)); // index among the doors other than yours
			other = skip >= i ? skip + 1 : skip;
		} else other = car; // You hit a goat: the host must leave the car door closed.
		phase = 'choose';
	}
	function decide(doSwitch: boolean) {
		if (phase !== 'choose') return;
		finalDoor = doSwitch ? other : picked;
		const win = finalDoor === car;
		tally = doSwitch
			? { ...tally, switchN: tally.switchN + 1, switchWin: tally.switchWin + (win ? 1 : 0) }
			: { ...tally, stayN: tally.stayN + 1, stayWin: tally.stayWin + (win ? 1 : 0) };
		phase = 'done';
	}
	function nextRound() {
		round++;
		phase = 'pick';
	}
	function setDoors() {
		round++;
		phase = 'pick';
		tally = { stayN: 0, stayWin: 0, switchN: 0, switchWin: 0 };
		reset();
	}

	// A new number of doors starts everything afresh.
	$effect(() => {
		void doors;
		untrack(setDoors);
	});

	type DoorState = 'closed' | 'picked' | 'goat' | 'car';
	function doorState(i: number): DoorState {
		if (phase === 'pick') return 'closed';
		if (phase === 'choose') return i === picked ? 'picked' : i === other ? 'closed' : 'goat';
		return i === car ? 'car' : 'goat';
	}
	const doorList = $derived(Array.from({ length: doors }, (_, i) => i));
	const stayWouldWin = $derived(picked === car);
	const switchWouldWin = $derived(other === car);

	// ---- Simulation ----
	let n = $state(0);
	// Same scheme as the Python snippet: car and pick are uniform; stay wins iff pick == car,
	// switch wins iff the pick was wrong (the host then leaves the car door closed).
	const stayCum = $derived.by(() => {
		const rng = createRng((seed + 12345) >>> 0);
		const out = new Int32Array(MAX_GAMES);
		let s = 0;
		for (let i = 0; i < MAX_GAMES; i++) {
			const c = Math.floor(rng.next() * doors);
			const p = Math.floor(rng.next() * doors);
			if (c === p) s++;
			out[i] = s;
		}
		return out;
	});
	const stayWins = $derived(n ? stayCum[n - 1] : 0);
	const switchWins = $derived(n - stayWins);
	const stayShare = $derived(n ? stayWins / n : NaN);
	const switchShare = $derived(n ? switchWins / n : NaN);

	function add(k: number) {
		n = Math.min(MAX_GAMES, n + k);
	}
	function reset() {
		n = 0;
	}
	function newRun() {
		reset();
		seed = randomSeed();
		round++;
		phase = 'pick';
	}

	function samplePoints(count: number): number[] {
		const stride = Math.max(1, Math.floor(count / 600));
		const idx: number[] = [];
		for (let i = 1; i <= count; i += stride) idx.push(i);
		if (idx.at(-1) !== count) idx.push(count);
		return idx;
	}
	const xMax = $derived(Math.max(n, 10));
	const pStay = $derived(1 / doors);
	const pSwitch = $derived((doors - 1) / doors);
	const handRate = (w: number, k: number) => (k ? `${w}/${k}` : L.none);

	const legendItems = $derived([
		{ label: L.stayRate, color: 'var(--series-1)' },
		{ label: L.switchRate, color: 'var(--series-2)' }
	]);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<p class="scenario">{L.scenario}</p>

	<Slider label={L.doors} bind:value={doors} min={3} max={10} step={1} format={(v) => String(v)} />

	<section class="hand" aria-labelledby="hand-h">
		<h3 id="hand-h">{L.handTitle}</h3>
		<div class="doors" role="group" aria-label={L.handTitle}>
			{#each doorList as i (i)}
				{@const st = doorState(i)}
				<button
					type="button"
					class="door {st}"
					disabled={phase !== 'pick'}
					onclick={() => pickDoor(i)}
					aria-label={`${fill(L.door, { i: i + 1 })}: ${
						st === 'car' ? L.car : st === 'goat' ? L.goat : st === 'picked' ? L.yours : L.closed
					}`}
				>
					<span class="num">{i + 1}</span>
					<span class="what">
						{#if st === 'car'}{L.car}{:else if st === 'goat'}{L.goat}{:else if st === 'picked'}{L.yours}{:else}&nbsp;{/if}
					</span>
				</button>
			{/each}
		</div>

		<div class="status" role="status">
			{#if phase === 'pick'}
				<p>{L.pick}</p>
			{:else if phase === 'choose'}
				<p>{fill(L.choose, { k: doors - 2, o: other + 1, p: picked + 1 })}</p>
				<div class="buttons">
					<Button variant="primary" onclick={() => decide(false)}
						>{fill(L.stay, { p: picked + 1 })}</Button
					>
					<Button variant="primary" onclick={() => decide(true)}
						>{fill(L.switch, { o: other + 1 })}</Button
					>
				</div>
			{:else}
				<p class="verdict" class:yes={finalDoor === car}>
					<strong>{finalDoor === car ? L.won : L.lost}</strong>
					{fill(L.wouldWin, {
						r: stayWouldWin ? L.won2 : L.lost2,
						s: switchWouldWin ? L.won2 : L.lost2
					})}
				</p>
				<div class="buttons">
					<Button onclick={nextRound}>{L.next}</Button>
				</div>
			{/if}
		</div>

		<dl class="stats tabular">
			<div>
				<dt>{L.handTally}: {L.stayed}</dt>
				<dd>{handRate(tally.stayWin, tally.stayN)}</dd>
			</div>
			<div>
				<dt>{L.handTally}: {L.switched}</dt>
				<dd>{handRate(tally.switchWin, tally.switchN)}</dd>
			</div>
		</dl>
	</section>

	<section class="simsec" aria-labelledby="sim-h">
		<h3 id="sim-h">{L.simTitle}</h3>
		<div class="buttons">
			{#each [1, 10, 100, 1000] as k (k)}
				<Button onclick={() => add(k)} disabled={n >= MAX_GAMES}
					>{k === 1 ? L.add1 : fill(L.add, { k: k.toLocaleString(lang) })}</Button
				>
			{/each}
			<Button onclick={reset}>{L.reset}</Button>
			<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
			<span class="label">{fill(L.seedNote, { s: seed })}</span>
		</div>

		<dl class="stats tabular">
			<div>
				<dt>{L.games}</dt>
				<dd>{n.toLocaleString(lang)}</dd>
			</div>
			<div>
				<dt>{L.stayRate}</dt>
				<dd>{n ? pct(stayShare) : '–'}</dd>
			</div>
			<div>
				<dt>{L.switchRate}</dt>
				<dd>{n ? pct(switchShare) : '–'}</dd>
			</div>
		</dl>

		<Legend items={legendItems} />
		<Chart label={L.chart} height={300}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLog().domain([1, xMax]).range([0, innerWidth])}
				{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
				{@const logTicks = [1, 10, 100, 1000, 10000].filter((v) => v <= xMax)}
				{@const pts = n ? samplePoints(n) : []}
				<AxisY scale={y} {innerWidth} label={L.yLabel} format={(v) => fmt(lang, v, 1)} />
				<AxisX
					scale={x}
					{innerHeight}
					label={L.xLabel}
					tickValues={logTicks}
					format={(v) => v.toLocaleString(lang)}
				/>
				<RuleY value={pStay} yScale={y} {innerWidth} label={fill(L.refStay, { n: doors })} />
				<RuleY
					value={pSwitch}
					yScale={y}
					{innerWidth}
					label={fill(L.refSwitch, { a: doors - 1, n: doors })}
				/>
				<Line
					points={pts.map((k) => ({ x: k, y: stayCum[k - 1] / k }))}
					xScale={x}
					yScale={y}
					color="var(--series-1)"
				/>
				<Line
					points={pts.map((k) => ({ x: k, y: 1 - stayCum[k - 1] / k }))}
					xScale={x}
					yScale={y}
					color="var(--series-2)"
				/>
			{/snippet}
		</Chart>
	</section>

	<section class="card">
		<h3>{L.condTitle}</h3>
		<p>
			{fill(L.cond, {
				h: doors,
				a: doors - 1,
				n: doors,
				p: pct(pSwitch),
				q: pct(pStay)
			})}
		</p>
		<p class="why">{fill(L.condWhy, { a: doors - 1, n: doors })}</p>
	</section>
</div>

<PythonPanel code={python({ example: 'monty', doors, games: Math.max(n, 1000), seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.scenario {
		margin: 0;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0 0 0.5rem;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.hand,
	.simsec {
		display: grid;
		gap: 0.75rem;
	}
	.hand h3,
	.simsec h3 {
		margin: 0;
	}
	.doors {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(4.5rem, 1fr));
		gap: 0.5rem;
	}
	.door {
		display: grid;
		gap: 0.15rem;
		justify-items: center;
		padding: 0.6rem 0.3rem;
		border-radius: 8px;
		border: 2px solid var(--axis);
		background: var(--surface-2);
		color: var(--ink);
		font: inherit;
		cursor: pointer;
	}
	.door:disabled {
		cursor: default;
	}
	.door .num {
		font-size: 1.3rem;
		font-weight: 700;
	}
	.door .what {
		font-size: 0.8rem;
		font-weight: 600;
		min-height: 1.1em;
	}
	.door.closed:not(:disabled):hover {
		border-color: var(--series-1);
	}
	.door.picked {
		border-color: var(--series-1);
		background: color-mix(in srgb, var(--series-1) 15%, transparent);
		color: var(--series-1-ink);
	}
	.door.goat {
		opacity: 0.55;
	}
	.door.car {
		border-color: var(--series-2);
		background: color-mix(in srgb, var(--series-2) 18%, transparent);
		color: var(--series-2-ink);
	}
	.status {
		display: grid;
		gap: 0.5rem;
		min-height: 4.2rem;
		align-content: start;
	}
	.status p {
		margin: 0;
	}
	.verdict {
		color: var(--critical);
	}
	.verdict.yes {
		color: var(--good);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
		gap: 0.5rem;
		margin: 0;
	}
	.stats div {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.4rem 0.75rem;
	}
	dt {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 600;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.7rem 0.9rem;
	}
	.card p {
		margin: 0;
		font-size: 0.95rem;
	}
	.card .why {
		margin-top: 0.5rem;
		color: var(--ink-2);
		font-size: 0.9rem;
	}
</style>
