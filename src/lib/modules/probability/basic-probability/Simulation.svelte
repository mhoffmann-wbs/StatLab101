<script lang="ts">
	import { scaleLinear, scaleLog } from 'd3';
	import { untrack } from 'svelte';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Area from '#lib/viz/Area.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import {
		python,
		type CardEventKey,
		type CoinEventKey,
		type DiceEventKey,
		type Example
	} from './python';

	const MAX_ROLLS = 10000;
	const FACES = [1, 2, 3, 4, 5, 6];

	const text = {
		en: {
			event: 'Event',
			sum7: 'sum is 7',
			six: 'at least one six',
			doubles: 'doubles',
			sum10: 'sum ≥ 10',
			roll: 'Roll once',
			rollK: 'Roll {k}',
			grid: 'All 36 outcomes',
			die1: 'Die 1',
			die2: 'Die 2',
			favourable: 'favourable outcome',
			lastRoll: 'last roll',
			gridNote: 'favourable / possible = {f}/36',
			cellTip: 'Die 1 = {a}, die 2 = {b} (sum {s}): rolled {c}×',
			last: 'Last roll',
			sum: 'Sum',
			noRoll: 'No roll yet',
			inEvent: 'in the event',
			notInEvent: 'not in the event',
			occurred: 'Event occurred',
			timesIn: '{x} times in {n} rolls',
			theory: 'theory',
			noData: 'Roll the dice to start counting.',
			xLabel: 'Number of rolls',
			yLabel: 'Relative frequency',
			band: '95 % range',
			legendFreq: 'relative frequency of the event',
			legendTheory: 'probability {f}/36',
			rolls: 'Rolls',
			tipRolls: 'Rolls: {n}',
			tipFreq: 'Relative frequency: {v}',
			chart:
				'Running relative frequency of the chosen event over the number of rolls, compared with its theoretical probability',
			sumTitle: 'Distribution of the sum',
			sumX: 'Sum of the two dice',
			sumY: 'Relative frequency',
			obs: 'observed',
			exact: 'theory (number of outcomes / 36)',
			tipSum: 'Sum {s}',
			tipObs: 'observed: {v}',
			tipTheory: 'theory: {a}/36 = {v}',
			sumChart:
				'Relative frequency of each sum from 2 to 12: observed as bars, theoretical probabilities as dots forming a triangle with its peak at 7',
			logScale: 'Logarithmic x-axis',
			select: 'Choose an event',
			example: 'Example',
			dice: 'Two dice',
			cards: 'Playing cards',
			heart: 'heart',
			face: 'face card (J, Q, K)',
			ace: 'ace',
			redKing: 'red card or a king',
			draw: 'Draw once',
			drawK: 'Draw {k}',
			cardsGrid: 'All 52 cards',
			suitNames: ['spades', 'hearts', 'diamonds', 'clubs'],
			cardsNote: 'favourable / possible = {f}/52',
			cardTip: '{card}: drawn {c}×',
			lastCard: 'Last card',
			noCard: 'No card yet',
			cardsOcc: '{x} times in {n} draws',
			cardsNoData: 'Draw cards to start counting.',
			drawsAxis: 'Number of draws',
			legendCards: 'probability {f}/52',
			cardsChart:
				'Running relative frequency of the chosen card event over the number of draws, compared with its theoretical probability',
			scenario:
				'Draw one card from a well-shuffled deck of 52, put it back and reshuffle. Every draw is independent of the previous ones, and each card has probability 1/52.',
			redKingNote: '26 red cards + 4 kings − 2 red kings (counted twice) = 28 favourable cards',
			tipDraws: 'Draws: {n}',
			coins: 'Coins',
			coinCount: 'Number of coins',
			exactly2: 'exactly 2 heads',
			atLeast1: 'at least 1 head',
			allSame: 'all the same',
			firstHeads: 'first coin heads',
			toss: 'Toss once',
			tossK: 'Toss {k}',
			coinScenario:
				'Toss fair coins together and record the sequence, e.g. HHT (H = heads, T = tails). With {k} coins there are {total} sequences, and each is equally likely.',
			coinsGrid: 'All {total} sequences',
			coinsNote: 'favourable / possible = {f}/{total}',
			coinTip: '{seq}: tossed {c}×',
			lastToss: 'Last toss',
			noToss: 'No toss yet',
			coinsOcc: '{x} times in {n} tosses',
			coinsNoData: 'Toss the coins to start counting.',
			tossesAxis: 'Number of tosses',
			legendCoins: 'probability {f}/{total}',
			coinsChart:
				'Running relative frequency of the chosen coin event over the number of tosses, compared with its theoretical probability',
			tipTosses: 'Tosses: {n}',
			complementNote:
				'Complement rule: "no head" is the single sequence {seq}, so P(at least 1 head) = 1 − 1/{total} = {f}/{total}.'
		},
		de: {
			event: 'Ereignis',
			sum7: 'Summe ist 7',
			six: 'mindestens eine Sechs',
			doubles: 'Pasch',
			sum10: 'Summe ≥ 10',
			roll: 'Einmal würfeln',
			rollK: '{k}× würfeln',
			grid: 'Alle 36 Ergebnisse',
			die1: 'Würfel 1',
			die2: 'Würfel 2',
			favourable: 'günstiges Ergebnis',
			lastRoll: 'letzter Wurf',
			gridNote: 'günstige / mögliche = {f}/36',
			cellTip: 'Würfel 1 = {a}, Würfel 2 = {b} (Summe {s}): {c}× gewürfelt',
			last: 'Letzter Wurf',
			sum: 'Summe',
			noRoll: 'Noch kein Wurf',
			inEvent: 'günstig',
			notInEvent: 'nicht günstig',
			occurred: 'Ereignis trat ein',
			timesIn: '{x}× bei {n} Würfen',
			theory: 'Theorie',
			noData: 'Wirf die Würfel, um mit dem Zählen zu beginnen.',
			xLabel: 'Anzahl Würfe',
			yLabel: 'Relative Häufigkeit',
			band: '95-%-Bereich',
			legendFreq: 'relative Häufigkeit des Ereignisses',
			legendTheory: 'Wahrscheinlichkeit {f}/36',
			rolls: 'Würfe',
			tipRolls: 'Würfe: {n}',
			tipFreq: 'Relative Häufigkeit: {v}',
			chart:
				'Laufende relative Häufigkeit des gewählten Ereignisses über die Anzahl der Würfe, im Vergleich zur theoretischen Wahrscheinlichkeit',
			sumTitle: 'Verteilung der Summe',
			sumX: 'Summe der beiden Würfel',
			sumY: 'Relative Häufigkeit',
			obs: 'beobachtet',
			exact: 'Theorie (Anzahl Ergebnisse / 36)',
			tipSum: 'Summe {s}',
			tipObs: 'beobachtet: {v}',
			tipTheory: 'Theorie: {a}/36 = {v}',
			sumChart:
				'Relative Häufigkeit jeder Summe von 2 bis 12: beobachtet als Balken, theoretische Wahrscheinlichkeiten als Punkte in Dreiecksform mit der Spitze bei 7',
			logScale: 'Logarithmische x-Achse',
			select: 'Ereignis wählen',
			example: 'Beispiel',
			dice: 'Zwei Würfel',
			cards: 'Spielkarten',
			heart: 'Herz',
			face: 'Bildkarte (B, D, K)',
			ace: 'Ass',
			redKing: 'rote Karte oder ein König',
			draw: 'Einmal ziehen',
			drawK: '{k}× ziehen',
			cardsGrid: 'Alle 52 Karten',
			suitNames: ['Pik', 'Herz', 'Karo', 'Kreuz'],
			cardsNote: 'günstige / mögliche = {f}/52',
			cardTip: '{card}: {c}× gezogen',
			lastCard: 'Letzte Karte',
			noCard: 'Noch keine Karte',
			cardsOcc: '{x}× bei {n} Zügen',
			cardsNoData: 'Ziehe Karten, um mit dem Zählen zu beginnen.',
			drawsAxis: 'Anzahl Züge',
			legendCards: 'Wahrscheinlichkeit {f}/52',
			cardsChart:
				'Laufende relative Häufigkeit des gewählten Kartenereignisses über die Anzahl der Züge, im Vergleich zur theoretischen Wahrscheinlichkeit',
			scenario:
				'Ziehe eine Karte aus einem gut gemischten Stapel mit 52 Karten, lege sie zurück und mische neu. Jeder Zug ist unabhängig von den vorherigen, und jede Karte hat die Wahrscheinlichkeit 1/52.',
			redKingNote:
				'26 rote Karten + 4 Könige − 2 rote Könige (doppelt gezählt) = 28 günstige Karten',
			tipDraws: 'Züge: {n}',
			coins: 'Münzen',
			coinCount: 'Anzahl Münzen',
			exactly2: 'genau 2-mal Kopf',
			atLeast1: 'mindestens 1-mal Kopf',
			allSame: 'alle gleich',
			firstHeads: 'erste Münze Kopf',
			toss: 'Einmal werfen',
			tossK: '{k}× werfen',
			coinScenario:
				'Wirf faire Münzen gemeinsam und notiere die Reihenfolge, z. B. KKZ (K = Kopf, Z = Zahl). Bei {k} Münzen gibt es {total} Folgen, und jede ist gleich wahrscheinlich.',
			coinsGrid: 'Alle {total} Folgen',
			coinsNote: 'günstige / mögliche = {f}/{total}',
			coinTip: '{seq}: {c}× geworfen',
			lastToss: 'Letzter Wurf',
			noToss: 'Noch kein Wurf',
			coinsOcc: '{x}× bei {n} Würfen',
			coinsNoData: 'Wirf die Münzen, um mit dem Zählen zu beginnen.',
			tossesAxis: 'Anzahl Würfe',
			legendCoins: 'Wahrscheinlichkeit {f}/{total}',
			coinsChart:
				'Laufende relative Häufigkeit des gewählten Münzereignisses über die Anzahl der Würfe, im Vergleich zur theoretischen Wahrscheinlichkeit',
			tipTosses: 'Würfe: {n}',
			complementNote:
				'Gegenereignis: „kein Kopf“ ist die eine Folge {seq}, also P(mindestens 1-mal Kopf) = 1 − 1/{total} = {f}/{total}.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, key) => String(vars[key]));

	const EVENTS: Record<DiceEventKey, (a: number, b: number) => boolean> = {
		sum7: (a, b) => a + b === 7,
		six: (a, b) => a === 6 || b === 6,
		doubles: (a, b) => a === b,
		sum10: (a, b) => a + b >= 10
	};
	const eventKeys = Object.keys(EVENTS) as DiceEventKey[];

	// Card index = suit * 13 + rank (suits: spades, hearts, diamonds, clubs; ranks: A, 2 … 10, J, Q, K).
	const CARD_EVENTS: Record<CardEventKey, (suit: number, rank: number) => boolean> = {
		heart: (s) => s === 1,
		face: (_, r) => r >= 10,
		ace: (_, r) => r === 0,
		redKing: (s, r) => s === 1 || s === 2 || r === 12
	};
	const cardKeys = Object.keys(CARD_EVENTS) as CardEventKey[];
	const SUITS = ['♠', '♥', '♦', '♣'];
	const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
	const cardName = (i: number) => `${RANKS[i % 13]}${SUITS[Math.floor(i / 13)]}`;

	const COIN_EVENTS: Record<CoinEventKey, (heads: number, first: boolean, k: number) => boolean> = {
		exactly2: (h) => h === 2,
		atLeast1: (h) => h >= 1,
		allSame: (h, _, k) => h === 0 || h === k,
		firstHeads: (_, first) => first
	};
	const coinKeys = Object.keys(COIN_EVENTS) as CoinEventKey[];
	const MAX_COINS = 4;

	let example = $state<Example>('dice');
	let coinEvent = $state<CoinEventKey>('exactly2');
	let coinN = $state(3);
	let diceEvent = $state<DiceEventKey>('sum7');
	let cardEvent = $state<CardEventKey>('heart');
	const isDice = $derived(example === 'dice');
	const isCoins = $derived(example === 'coins');
	const total = $derived(isDice ? 36 : isCoins ? 2 ** coinN : 52);
	const eventLabel = $derived(isDice ? L[diceEvent] : isCoins ? L[coinEvent] : L[cardEvent]);
	let seed = $state(42);
	let n = $state(0);
	let logScale = $state(true);
	let playing = $state(false);

	// The dice are fixed by the seed; switching the event re-evaluates the *same* rolls.
	const rolls = $derived.by(() => {
		const rng = createRng(seed);
		const d1 = new Uint8Array(MAX_ROLLS);
		const d2 = new Uint8Array(MAX_ROLLS);
		for (let i = 0; i < MAX_ROLLS; i++) {
			d1[i] = 1 + Math.floor(rng.next() * 6);
			d2[i] = 1 + Math.floor(rng.next() * 6);
		}
		return { d1, d2 };
	});

	// A second, independent stream of card draws (the deck is reshuffled after every draw).
	const cards = $derived.by(() => {
		const rng = createRng(seed);
		const c = new Uint8Array(MAX_ROLLS);
		for (let i = 0; i < MAX_ROLLS; i++) c[i] = Math.floor(rng.next() * 52);
		return c;
	});

	// Coin tosses: up to 4 coins per toss (1 = tails). Using fewer coins just ignores the later ones.
	const coinTosses = $derived.by(() => {
		const rng = createRng(seed);
		const c = new Uint8Array(MAX_ROLLS * MAX_COINS);
		for (let i = 0; i < c.length; i++) c[i] = rng.next() < 0.5 ? 0 : 1;
		return c;
	});
	// Outcome index with the first coin as the highest bit: 0 = HH…H, 1 = HH…T, …
	const coinOutcome = (i: number, k: number) => {
		let idx = 0;
		for (let j = 0; j < k; j++) idx = idx * 2 + coinTosses[i * MAX_COINS + j];
		return idx;
	};
	const isFavCoin = $derived((idx: number) => {
		const k = coinN;
		let heads = 0;
		for (let j = 0; j < k; j++) heads += (idx >> (k - 1 - j)) & 1 ? 0 : 1;
		return COIN_EVENTS[coinEvent](heads, ((idx >> (k - 1)) & 1) === 0, k);
	});
	const coinSeq = (idx: number, k: number) => {
		const [h, tl] = lang === 'de' ? ['K', 'Z'] : ['H', 'T'];
		let out = '';
		for (let j = k - 1; j >= 0; j--) out += (idx >> j) & 1 ? tl : h;
		return out;
	};
	const coinFav = $derived(
		Array.from({ length: 2 ** coinN }, (_, i) => isFavCoin(i)).filter(Boolean).length
	);

	const isFav = $derived(EVENTS[diceEvent]);
	const isFavCard = $derived((i: number) => CARD_EVENTS[cardEvent](Math.floor(i / 13), i % 13));
	const diceFav = $derived(
		FACES.flatMap((a) => FACES.map((b) => isFav(a, b))).filter(Boolean).length
	);
	const cardFav = $derived(
		Array.from({ length: 52 }, (_, i) => isFavCard(i)).filter(Boolean).length
	);
	const favCount = $derived(isDice ? diceFav : isCoins ? coinFav : cardFav);
	const prob = $derived(favCount / total);
	const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
	const reduced = $derived(`${favCount / gcd(favCount, total)}/${total / gcd(favCount, total)}`);

	const cum = $derived.by(() => {
		const out = new Int32Array(n);
		let h = 0;
		for (let i = 0; i < n; i++) {
			const hit = isDice
				? isFav(rolls.d1[i], rolls.d2[i])
				: isCoins
					? isFavCoin(coinOutcome(i, coinN))
					: isFavCard(cards[i]);
			if (hit) h++;
			out[i] = h;
		}
		return out;
	});
	const hits = $derived(n ? cum[n - 1] : 0);

	const cellCounts = $derived.by(() => {
		const c = new Int32Array(36);
		for (let i = 0; i < n; i++) c[(rolls.d1[i] - 1) * 6 + (rolls.d2[i] - 1)]++;
		return c;
	});
	const cardCounts = $derived.by(() => {
		const c = new Int32Array(52);
		for (let i = 0; i < n; i++) c[cards[i]]++;
		return c;
	});
	const coinCounts = $derived.by(() => {
		const c = new Int32Array(2 ** coinN);
		for (let i = 0; i < n; i++) c[coinOutcome(i, coinN)]++;
		return c;
	});
	const sumCounts = $derived.by(() => {
		const c = new Array<number>(13).fill(0);
		for (let a = 1; a <= 6; a++)
			for (let b = 1; b <= 6; b++) c[a + b] += cellCounts[(a - 1) * 6 + b - 1];
		return c;
	});

	const lastCard = $derived(n ? cards[n - 1] : -1);
	const lastCoin = $derived(n ? coinOutcome(n - 1, coinN) : -1);
	const lastA = $derived(n ? rolls.d1[n - 1] : 0);
	const lastB = $derived(n ? rolls.d2[n - 1] : 0);

	function add(k: number) {
		n = Math.min(MAX_ROLLS, n + k);
		if (n === MAX_ROLLS) playing = false;
	}

	let frame = 0;
	function tick() {
		add(Math.max(1, Math.floor(n / 40)));
		if (playing) frame = requestAnimationFrame(tick);
	}
	function togglePlay() {
		playing = !playing;
		if (playing) {
			if (n === MAX_ROLLS) n = 0;
			frame = requestAnimationFrame(tick);
		} else cancelAnimationFrame(frame);
	}
	function reset() {
		playing = false;
		cancelAnimationFrame(frame);
		n = 0;
	}
	function newRun() {
		reset();
		seed = randomSeed();
	}
	$effect(() => () => cancelAnimationFrame(frame));
	// Switching the example starts a fresh run; each example keeps its own chosen event.
	$effect(() => {
		void example;
		void coinN;
		untrack(reset);
	});

	const pct = (v: number) => `${fmt(lang, v * 100, 1)} %`;

	const xMax = $derived(Math.max(n, 10));
	function samplePoints(count: number): number[] {
		const stride = Math.max(1, Math.floor(count / 600));
		const idx: number[] = [];
		for (let i = 1; i <= count; i += stride) idx.push(i);
		if (idx.at(-1) !== count) idx.push(count);
		return idx;
	}

	let hoverX = $state<number | null>(null);
	let sumHover = $state<number | null>(null);

	// Pip positions (in a 3 x 3 grid) for each die face.
	const PIPS: Record<number, [number, number][]> = {
		1: [[1, 1]],
		2: [
			[0, 0],
			[2, 2]
		],
		3: [
			[0, 0],
			[1, 1],
			[2, 2]
		],
		4: [
			[0, 0],
			[2, 0],
			[0, 2],
			[2, 2]
		],
		5: [
			[0, 0],
			[2, 0],
			[1, 1],
			[0, 2],
			[2, 2]
		],
		6: [
			[0, 0],
			[2, 0],
			[0, 1],
			[2, 1],
			[0, 2],
			[2, 2]
		]
	};

	// Grid geometry (SVG user units)
	const CELL = 48;
	const HEAD = 30;
	const GRID_W = HEAD + 6 * CELL;
	const CW = 38;
	const CH = 44;
	const CARDS_W = HEAD + 13 * CW;
	const CARDS_H = HEAD + 4 * CH;
	const COIN_W = 80;
	const COIN_H = 46;
	const COIN_COLS = 4;
	const seqIdx = $derived(Array.from({ length: 2 ** coinN }, (_, i) => i));
	const coinRows = $derived(Math.ceil(2 ** coinN / COIN_COLS));
	const coinCols = $derived(Math.min(COIN_COLS, 2 ** coinN));

	// Per-example wording for the shared readout, chart and buttons
	const U = $derived({
		go: isDice ? L.roll : isCoins ? L.toss : L.draw,
		goK: isDice ? L.rollK : isCoins ? L.tossK : L.drawK,
		axis: isDice ? L.xLabel : isCoins ? L.tossesAxis : L.drawsAxis,
		chart: isDice ? L.chart : isCoins ? L.coinsChart : L.cardsChart,
		tip: isDice ? L.tipRolls : isCoins ? L.tipTosses : L.tipDraws,
		legend: isDice ? L.legendTheory : isCoins ? L.legendCoins : L.legendCards
	});
</script>

<div class="panel sim">
	<div class="select">
		<span>{L.example}</span>
		<SegmentedControl
			label={L.example}
			options={[
				{ value: 'dice', label: L.dice },
				{ value: 'cards', label: L.cards },
				{ value: 'coins', label: L.coins }
			]}
			bind:value={example}
		/>
	</div>
	{#if isCoins}
		<p class="scenario">{fill(L.coinScenario, { k: coinN, total })}</p>
	{:else if !isDice}
		<p class="scenario">{L.scenario}</p>
	{/if}
	<div class="controls">
		<label class="select">
			<span>{L.event}</span>
			{#if isDice}
				<select bind:value={diceEvent} aria-label={L.select}>
					{#each eventKeys as k (k)}
						<option value={k}>{L[k]}</option>
					{/each}
				</select>
			{:else if isCoins}
				<select bind:value={coinEvent} aria-label={L.select}>
					{#each coinKeys as k (k)}
						<option value={k}>{L[k]}</option>
					{/each}
				</select>
			{:else}
				<select bind:value={cardEvent} aria-label={L.select}>
					{#each cardKeys as k (k)}
						<option value={k}>{L[k]}</option>
					{/each}
				</select>
			{/if}
		</label>
		{#if isCoins}
			<div class="select">
				<span>{L.coinCount}</span>
				<SegmentedControl
					label={L.coinCount}
					options={[2, 3, 4].map((v) => ({ value: v, label: String(v) }))}
					bind:value={coinN}
				/>
			</div>
		{/if}
		<div class="buttons">
			<Button variant="primary" onclick={() => add(1)} disabled={n >= MAX_ROLLS}>{U.go}</Button>
			{#each [10, 100, 1000] as k (k)}
				<Button onclick={() => add(k)} disabled={n >= MAX_ROLLS}
					>{fill(U.goK, { k: k.toLocaleString(lang) })}</Button
				>
			{/each}
			<Button onclick={togglePlay}>
				{playing ? t(lang, 'controls.pause') : t(lang, 'controls.play')}
			</Button>
			<Button onclick={reset} disabled={n === 0}>{t(lang, 'controls.reset')}</Button>
			<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		</div>
	</div>

	{#if isDice}
		<div class="top">
			<figure class="gridbox">
				<figcaption>
					{L.grid} · <strong class="tabular">{fill(L.gridNote, { f: favCount })}</strong>
				</figcaption>
				<svg viewBox="0 0 {GRID_W} {GRID_W}" role="group" aria-label={L.grid}>
					<text class="axis-title" x={HEAD + 3 * CELL} y={10} text-anchor="middle">{L.die2}</text>
					<text
						class="axis-title"
						transform="translate(9,{HEAD + 3 * CELL}) rotate(-90)"
						text-anchor="middle">{L.die1}</text
					>
					{#each FACES as f (f)}
						<text class="head" x={HEAD + (f - 0.5) * CELL} y={HEAD - 6} text-anchor="middle"
							>{f}</text
						>
						<text class="head" x={HEAD - 7} y={HEAD + (f - 0.5) * CELL + 5} text-anchor="middle"
							>{f}</text
						>
					{/each}
					{#each FACES as a (a)}
						{#each FACES as b (b)}
							{@const fav = isFav(a, b)}
							{@const c = cellCounts[(a - 1) * 6 + b - 1]}
							{@const cx = HEAD + 1 + (b - 1) * CELL}
							{@const cy = HEAD + 1 + (a - 1) * CELL}
							<g>
								<title
									>{fill(L.cellTip, { a, b, s: a + b, c })}{fav ? ` · ${L.favourable}` : ''}</title
								>
								<rect
									class="cell"
									class:fav
									x={cx}
									y={cy}
									width={CELL - 3}
									height={CELL - 3}
									rx="5"
								/>
								{#if fav}
									<circle class="mark" cx={cx + 8} cy={cy + 8} r="3.5" />
								{/if}
								{#if n > 0}
									<text
										class="count tabular"
										x={cx + (CELL - 3) / 2}
										y={cy + (CELL - 3) / 2 + 5}
										text-anchor="middle">{c}</text
									>
								{/if}
								{#if n > 0 && a === lastA && b === lastB}
									<rect
										class="last-outline"
										x={cx + 2}
										y={cy + 2}
										width={CELL - 7}
										height={CELL - 7}
										rx="4"
									/>
								{/if}
							</g>
						{/each}
					{/each}
				</svg>
				<Legend
					items={[
						{ label: L.favourable, color: 'var(--series-1)', kind: 'swatch', opacity: 0.35 },
						{ label: L.lastRoll, color: 'var(--ink)', kind: 'line' }
					]}
				/>
			</figure>

			<div class="side">
				<div class="dice-card">
					<span class="label">{L.last}</span>
					<div class="dice" role="status">
						{#each [lastA, lastB] as v, i (i)}
							<svg
								viewBox="0 0 60 60"
								width="64"
								height="64"
								aria-label={v ? String(v) : undefined}
							>
								<rect x="2" y="2" width="56" height="56" rx="11" class="die" />
								{#if v}
									{#each PIPS[v] as [px, py], j (j)}
										<circle cx={14 + px * 16} cy={14 + py * 16} r="5" class="pip" />
									{/each}
								{/if}
							</svg>
						{/each}
						<div class="sumbox tabular">
							{#if n}
								<span class="label">{L.sum}</span>
								<strong>{lastA} + {lastB} = {lastA + lastB}</strong>
								<span class="verdict" class:yes={isFav(lastA, lastB)}
									>{isFav(lastA, lastB) ? `✓ ${L.inEvent}` : `✗ ${L.notInEvent}`}</span
								>
							{:else}
								<span class="label">{L.noRoll}</span>
							{/if}
						</div>
					</div>
				</div>

				<div class="readout tabular" role="status">
					<span class="label">{L.occurred}: {eventLabel}</span>
					{#if n}
						<p class="big">
							{fill(L.timesIn, { x: hits.toLocaleString(lang), n: n.toLocaleString(lang) })}
							= {pct(hits / n)}
						</p>
					{:else}
						<p class="big muted">{L.noData}</p>
					{/if}
					<p class="sub">{L.theory}: {favCount}/36 = {pct(prob)}</p>
				</div>
			</div>
		</div>
	{:else if isCoins}
		<div class="top coins">
			<figure class="gridbox">
				<figcaption>
					{fill(L.coinsGrid, { total })} ·
					<strong class="tabular">{fill(L.coinsNote, { f: favCount, total })}</strong>
				</figcaption>
				<svg
					viewBox="0 0 {coinCols * COIN_W + 1} {coinRows * COIN_H + 1}"
					role="group"
					aria-label={fill(L.coinsGrid, { total })}
				>
					{#each seqIdx as i (i)}
						{@const fav = isFavCoin(i)}
						{@const cx = 1 + (i % COIN_COLS) * COIN_W}
						{@const cy = 1 + Math.floor(i / COIN_COLS) * COIN_H}
						<g>
							<title
								>{fill(L.coinTip, { seq: coinSeq(i, coinN), c: coinCounts[i] })}{fav
									? ` · ${L.favourable}`
									: ''}</title
							>
							<rect
								class="cell"
								class:fav
								x={cx}
								y={cy}
								width={COIN_W - 4}
								height={COIN_H - 4}
								rx="6"
							/>
							{#if fav}
								<circle class="mark" cx={cx + 8} cy={cy + 8} r="3.5" />
							{/if}
							<text class="seq" x={cx + (COIN_W - 4) / 2} y={cy + 19} text-anchor="middle"
								>{coinSeq(i, coinN)}</text
							>
							{#if n > 0}
								<text
									class="count tabular"
									x={cx + (COIN_W - 4) / 2}
									y={cy + 35}
									text-anchor="middle">{coinCounts[i]}</text
								>
							{/if}
							{#if n > 0 && i === lastCoin}
								<rect
									class="last-outline"
									x={cx + 2}
									y={cy + 2}
									width={COIN_W - 8}
									height={COIN_H - 8}
									rx="5"
								/>
							{/if}
						</g>
					{/each}
				</svg>
				<Legend
					items={[
						{ label: L.favourable, color: 'var(--series-1)', kind: 'swatch', opacity: 0.35 },
						{ label: L.lastToss, color: 'var(--ink)', kind: 'line' }
					]}
				/>
				{#if coinEvent === 'atLeast1'}
					<p class="note">
						{fill(L.complementNote, {
							seq: coinSeq(total - 1, coinN),
							total,
							f: favCount
						})}
					</p>
				{/if}
			</figure>

			<div class="side">
				<div class="dice-card">
					<span class="label">{L.lastToss}</span>
					<div class="dice" role="status">
						{#each seqIdx.slice(0, coinN) as j (j)}
							{@const tails = lastCoin >= 0 ? (lastCoin >> (coinN - 1 - j)) & 1 : -1}
							<svg
								viewBox="0 0 60 60"
								width="52"
								height="52"
								aria-label={tails >= 0 ? coinSeq(lastCoin, coinN)[j] : undefined}
							>
								<circle cx="30" cy="30" r="27" class="die" class:heads={tails === 0} />
								{#if tails >= 0}
									<text class="coinface" x="30" y="39" text-anchor="middle"
										>{coinSeq(lastCoin, coinN)[j]}</text
									>
								{/if}
							</svg>
						{/each}
						<div class="sumbox tabular">
							{#if n}
								<strong>{coinSeq(lastCoin, coinN)}</strong>
								<span class="verdict" class:yes={isFavCoin(lastCoin)}
									>{isFavCoin(lastCoin) ? `✓ ${L.inEvent}` : `✗ ${L.notInEvent}`}</span
								>
							{:else}
								<span class="label">{L.noToss}</span>
							{/if}
						</div>
					</div>
				</div>
				<div class="readout tabular" role="status">
					<span class="label">{L.occurred}: {eventLabel}</span>
					{#if n}
						<p class="big">
							{fill(L.coinsOcc, { x: hits.toLocaleString(lang), n: n.toLocaleString(lang) })}
							= {pct(hits / n)}
						</p>
					{:else}
						<p class="big muted">{L.coinsNoData}</p>
					{/if}
					<p class="sub">
						{L.theory}: {favCount}/{total}{reduced !== `${favCount}/${total}`
							? ` = ${reduced}`
							: ''} = {pct(prob)}
					</p>
				</div>
			</div>
		</div>
	{:else}
		<div class="top cards">
			<figure class="gridbox">
				<figcaption>
					{L.cardsGrid} · <strong class="tabular">{fill(L.cardsNote, { f: favCount })}</strong>
				</figcaption>
				<svg viewBox="0 0 {CARDS_W} {CARDS_H}" role="group" aria-label={L.cardsGrid}>
					{#each RANKS as r, j (r)}
						<text class="head" x={HEAD + (j + 0.5) * CW} y={HEAD - 6} text-anchor="middle">{r}</text
						>
					{/each}
					{#each SUITS as sym, s (sym)}
						<text class="head suit" x={HEAD - 7} y={HEAD + (s + 0.5) * CH + 7} text-anchor="middle"
							><title>{L.suitNames[s]}</title>{sym}</text
						>
					{/each}
					{#each SUITS as sym, s (sym)}
						{#each RANKS as r, j (r)}
							{@const i = s * 13 + j}
							{@const fav = isFavCard(i)}
							{@const cx = HEAD + 1 + j * CW}
							{@const cy = HEAD + 1 + s * CH}
							<g>
								<title
									>{fill(L.cardTip, { card: `${r}${sym}`, c: cardCounts[i] })}{fav
										? ` · ${L.favourable}`
										: ''}</title
								>
								<rect class="cell" class:fav x={cx} y={cy} width={CW - 3} height={CH - 3} rx="5" />
								{#if fav}
									<circle class="mark" cx={cx + 7} cy={cy + 7} r="3" />
								{/if}
								{#if n > 0}
									<text
										class="count tabular small"
										x={cx + (CW - 3) / 2}
										y={cy + (CH - 3) / 2 + 4}
										text-anchor="middle">{cardCounts[i]}</text
									>
								{/if}
								{#if n > 0 && i === lastCard}
									<rect
										class="last-outline"
										x={cx + 2}
										y={cy + 2}
										width={CW - 7}
										height={CH - 7}
										rx="4"
									/>
								{/if}
							</g>
						{/each}
					{/each}
				</svg>
				<Legend
					items={[
						{ label: L.favourable, color: 'var(--series-1)', kind: 'swatch', opacity: 0.35 },
						{ label: L.lastCard, color: 'var(--ink)', kind: 'line' }
					]}
				/>
				{#if cardEvent === 'redKing'}
					<p class="note">{L.redKingNote}</p>
				{/if}
			</figure>

			<div class="side">
				<div class="dice-card">
					<span class="label">{L.lastCard}</span>
					<div class="dice" role="status">
						<svg
							viewBox="0 0 64 90"
							width="64"
							height="90"
							aria-label={lastCard >= 0
								? `${RANKS[lastCard % 13]} ${L.suitNames[Math.floor(lastCard / 13)]}`
								: undefined}
						>
							<rect x="2" y="2" width="60" height="86" rx="8" class="die" />
							{#if lastCard >= 0}
								<text class="cardrank" x="9" y="22">{RANKS[lastCard % 13]}</text>
								<text class="cardsuit" x="32" y="62" text-anchor="middle"
									>{SUITS[Math.floor(lastCard / 13)]}</text
								>
							{/if}
						</svg>
						<div class="sumbox tabular">
							{#if n}
								<strong>{cardName(lastCard)}</strong>
								<span class="verdict" class:yes={isFavCard(lastCard)}
									>{isFavCard(lastCard) ? `✓ ${L.inEvent}` : `✗ ${L.notInEvent}`}</span
								>
							{:else}
								<span class="label">{L.noCard}</span>
							{/if}
						</div>
					</div>
				</div>
				<div class="readout tabular" role="status">
					<span class="label">{L.occurred}: {eventLabel}</span>
					{#if n}
						<p class="big">
							{fill(L.cardsOcc, { x: hits.toLocaleString(lang), n: n.toLocaleString(lang) })}
							= {pct(hits / n)}
						</p>
					{:else}
						<p class="big muted">{L.cardsNoData}</p>
					{/if}
					<p class="sub">
						{L.theory}: {favCount}/52{reduced !== `${favCount}/52` ? ` = ${reduced}` : ''} = {pct(
							prob
						)}
					</p>
				</div>
			</div>
		</div>
	{/if}

	<Legend
		items={[
			{ label: L.legendFreq, color: 'var(--series-1)' },
			{
				label: fill(U.legend, { f: favCount, total }),
				color: 'var(--ink-2)',
				dashed: true
			},
			{ label: L.band, color: 'var(--series-1)', kind: 'swatch', opacity: 0.2 }
		]}
	/>
	<Chart label={U.chart} height={300}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = (logScale ? scaleLog() : scaleLinear()).domain([1, xMax]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
			{@const se = (k: number) => 1.96 * Math.sqrt((prob * (1 - prob)) / k)}
			{@const band = samplePoints(xMax).map((k) => ({
				x: k,
				y0: Math.max(0, prob - se(k)),
				y1: Math.min(1, prob + se(k))
			}))}
			{@const pts = n ? samplePoints(n).map((k) => ({ x: k, y: cum[k - 1] / k })) : []}
			{@const k = hoverX === null ? 0 : Math.round(hoverX)}
			{@const hoverN = n && k >= 1 ? Math.min(k, n) : null}
			{@const logTicks = [1, 10, 100, 1000, 10000].filter((v) => v <= xMax)}

			<AxisY scale={y} {innerWidth} label={L.yLabel} format={(v) => fmt(lang, v, 1)} />
			<AxisX
				scale={x}
				{innerHeight}
				label={U.axis}
				tickValues={logScale ? logTicks : undefined}
				format={(v) => v.toLocaleString(lang)}
			/>
			<Area data={band} xScale={x} yScale={y} />
			<RuleY value={prob} yScale={y} {innerWidth} label="" />
			<Line points={pts} xScale={x} yScale={y} />

			{#if hoverN !== null}
				{@const hx = x(hoverN)}
				{@const hy = y(cum[hoverN - 1] / hoverN)}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<circle cx={hx} cy={hy} r={4.5} class="dot" />
				<Tooltip
					x={hx}
					y={hy}
					{innerWidth}
					lines={[
						fill(U.tip, { n: hoverN.toLocaleString(lang) }),
						fill(L.tipFreq, { v: pct(cum[hoverN - 1] / hoverN) })
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>
	<label class="check"><input type="checkbox" bind:checked={logScale} /> {L.logScale}</label>

	{#if isDice}
		<h3>{L.sumTitle}</h3>
		<Legend
			items={[
				{ label: L.obs, color: 'var(--series-1)', kind: 'swatch', opacity: 0.6 },
				{ label: L.exact, color: 'var(--ink)', kind: 'dot' }
			]}
		/>
		<Chart label={L.sumChart} height={240}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([1.5, 12.5]).range([0, innerWidth])}
				{@const yTop = Math.max(0.2, ...sumCounts.map((c) => (n ? (c / n) * 1.1 : 0)))}
				{@const y = scaleLinear().domain([0, yTop]).range([innerHeight, 0])}
				{@const sums = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]}
				{@const hs = sumHover === null ? null : Math.min(12, Math.max(2, Math.round(sumHover)))}
				{@const bw = x(1.5 + 1) - x(1.5) - 4}
				<AxisY scale={y} {innerWidth} label={L.sumY} format={(v) => fmt(lang, v, 2)} />
				<AxisX scale={x} {innerHeight} label={L.sumX} tickValues={sums} format={(v) => String(v)} />
				{#each sums as s (s)}
					{@const f = n ? sumCounts[s] / n : 0}
					<rect
						x={x(s) - bw / 2}
						y={y(f)}
						width={bw}
						height={y(0) - y(f)}
						rx="2"
						fill="var(--series-1)"
						fill-opacity="0.6"
					/>
				{/each}
				{#each sums as s (s)}
					<circle
						cx={x(s)}
						cy={y((6 - Math.abs(s - 7)) / 36)}
						r="4"
						fill="var(--ink)"
						stroke="var(--surface)"
						stroke-width="1"
					/>
				{/each}
				{#if hs !== null}
					{@const th = (6 - Math.abs(hs - 7)) / 36}
					<line x1={x(hs)} x2={x(hs)} y1={0} y2={innerHeight} class="crosshair" />
					<Tooltip
						x={x(hs)}
						y={y(th) + 62}
						{innerWidth}
						lines={[
							fill(L.tipSum, { s: hs }),
							n ? fill(L.tipObs, { v: pct(sumCounts[hs] / n) }) : '',
							fill(L.tipTheory, { a: 6 - Math.abs(hs - 7), v: pct(th) })
						].filter(Boolean)}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={sumHover} />
			{/snippet}
		</Chart>
	{/if}
</div>

<PythonPanel
	code={python({
		example,
		event: isDice ? diceEvent : isCoins ? coinEvent : cardEvent,
		coins: coinN,
		n: Math.max(n, 1000),
		seed
	})}
/>

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.select {
		display: grid;
		gap: 0.2rem;
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	select {
		font: inherit;
		font-size: 0.9rem;
		color: var(--ink);
		background: var(--surface-2);
		border: 1px solid var(--border);
		border-radius: 8px;
		padding: 0.35rem 0.6rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.top {
		display: grid;
		grid-template-columns: minmax(0, 340px) minmax(0, 1fr);
		gap: 1rem 1.5rem;
		align-items: start;
	}
	.gridbox {
		margin: 0;
		display: grid;
		gap: 0.5rem;
	}
	figcaption {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	figcaption strong {
		color: var(--ink);
	}
	.axis-title {
		font-size: 11px;
		fill: var(--ink-2);
	}
	.head {
		font-size: 13px;
		font-weight: 600;
		fill: var(--ink-2);
	}
	.cell {
		fill: var(--surface-2);
	}
	.cell.fav {
		fill: color-mix(in srgb, var(--series-1) 35%, var(--surface-2));
		stroke: var(--series-1);
		stroke-width: 1.5;
	}
	.suit {
		font-size: 16px;
	}
	.count.small {
		font-size: 11px;
	}
	.note {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.scenario {
		margin: 0;
		color: var(--ink-2);
		font-size: 0.95rem;
	}
	.cardrank {
		font-size: 16px;
		font-weight: 700;
		fill: var(--ink);
	}
	.cardsuit {
		font-size: 40px;
		fill: var(--ink);
	}
	.seq {
		font-size: 14px;
		font-weight: 600;
		fill: var(--ink-2);
		letter-spacing: 0.08em;
	}
	.coinface {
		font-size: 24px;
		font-weight: 700;
		fill: var(--ink);
	}
	.die.heads {
		fill: color-mix(in srgb, var(--series-1) 25%, var(--surface));
	}
	.top.cards {
		grid-template-columns: minmax(0, 520px) minmax(0, 1fr);
	}
	.mark {
		fill: var(--series-1);
	}
	.count {
		font-size: 13px;
		fill: var(--ink);
	}
	.last-outline {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2.5;
		pointer-events: none;
	}
	.side {
		display: grid;
		gap: 1rem;
	}
	.label {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.dice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem;
		margin-top: 0.3rem;
	}
	.die {
		fill: var(--surface);
		stroke: var(--ink-2);
		stroke-width: 2;
	}
	.pip {
		fill: var(--ink);
	}
	.sumbox {
		display: grid;
		font-size: 1.1rem;
	}
	.verdict {
		font-weight: 700;
		color: var(--ink-2);
	}
	.verdict.yes {
		color: var(--series-1-ink);
	}
	.readout {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.9rem;
	}
	.readout p {
		margin: 0.15rem 0 0;
	}
	.big {
		font-size: 1.15rem;
		font-weight: 600;
	}
	.sub {
		color: var(--ink-2);
		font-size: 0.95rem;
	}
	.muted {
		color: var(--ink-2);
		font-weight: 400;
		font-size: 1rem;
	}
	h3 {
		margin: 0.5rem 0 0;
		font-size: 1rem;
	}
	.crosshair {
		stroke: var(--axis);
	}
	.dot {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.check {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	@media (max-width: 720px) {
		.top {
			grid-template-columns: 1fr;
		}
		.gridbox {
			max-width: 340px;
		}
		.top.cards .gridbox {
			max-width: none;
		}
		.top.cards {
			grid-template-columns: 1fr;
		}
	}
</style>
