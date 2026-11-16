<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import ExampleSwitch from './ExampleSwitch.svelte';
	import { python } from './python';

	let { example = $bindable() }: { example: 'shop' | 'cards' | 'monty' } = $props();

	const PAIRS = 1000;
	const ACES = 4;
	const DECK = 52;

	type Mode = 'with' | 'without';
	type Cond = 'none' | 'a' | 'na' | 'b' | 'nb';
	// Cell index: 0 = first ace & second ace, 1 = first ace & second not, 2 = first not & second ace, 3 = neither
	const cellFirst = [true, true, false, false];
	const cellSecond = [true, false, true, false];

	const text = {
		en: {
			mode: 'Drawing',
			modeLabel: 'Put the first card back?',
			with: 'with replacement',
			without: 'without replacement',
			scenWith:
				'You draw a card from a 52-card deck, put it back, reshuffle, and draw a second card. A: the first card is an ace. B: the second card is an ace.',
			scenWithout:
				'You draw a card from a 52-card deck, keep it, and draw a second card from the remaining 51. A: the first card is an ace. B: the second card is an ace.',
			draw: 'Draw 1,000 new pairs',
			condLabel: 'Condition on (restrict attention to)',
			cond: 'Condition on',
			none: 'nothing',
			a: 'first ace',
			na: 'first not an ace',
			b: 'second ace',
			nb: 'second not an ace',
			treeTitle: 'Probability tree',
			treeNote:
				'Fractions on the branches are exact; the percentage at the end is the chance of that path.',
			first: 'First card',
			second: 'Second card',
			ace: 'ace',
			notAce: 'not an ace',
			path: 'path',
			colAce: 'Second: ace',
			colNot: 'Second: not an ace',
			total: 'Total',
			rowAce: 'First: ace',
			rowNot: 'First: not an ace',
			tableCaption: 'Two-way table of 1,000 simulated pairs of cards',
			tableNote:
				'One seeded run of 1,000 pairs. Orange percentages are shares within the selection.',
			sumNone: 'No condition: all {n} pairs count, and the four cells add up to 100 %.',
			sumA: 'Among the {n} pairs with an ace first, {k} ({p}) have an ace second. Exact: {e}.',
			sumNa: 'Among the {n} pairs with no ace first, {k} ({p}) have an ace second. Exact: {e}.',
			sumB: 'Among the {n} pairs with an ace second, {k} ({p}) have an ace first. Exact: {e}.',
			sumNb: 'Among the {n} pairs with no ace second, {k} ({p}) have an ace first. Exact: {e}.',
			sumEmpty: 'No pair is in this selection in this run, so the share is undefined.',
			compareTitle: 'Exact probabilities and this run',
			colExact: 'Exact',
			colSim: 'Simulated',
			pA: 'P(A)',
			pB: 'P(B)',
			pBA: 'P(B | A)',
			pBnA: 'P(B | not A)',
			undefinedShort: 'n/a',
			noteB:
				'Even without replacement P(B) is 4/52: by symmetry the second card is as likely to be an ace as the first, you just don’t know which card it is.',
			verdict: 'Independent? Is P(B | A) = P(B)?',
			verdictYes: '✓ Yes: {a} = {b}. The first card tells you nothing about the second.',
			verdictNo:
				'✗ No: {a} ≠ {b}. An ace gone from the deck leaves fewer aces for the second card.',
			seedNote: 'Seed {s}'
		},
		de: {
			mode: 'Ziehen',
			modeLabel: 'Erste Karte zurücklegen?',
			with: 'mit Zurücklegen',
			without: 'ohne Zurücklegen',
			scenWith:
				'Du ziehst eine Karte aus einem 52er-Kartenspiel, legst sie zurück, mischst neu und ziehst eine zweite Karte. A: Die erste Karte ist ein Ass. B: Die zweite Karte ist ein Ass.',
			scenWithout:
				'Du ziehst eine Karte aus einem 52er-Kartenspiel, behältst sie und ziehst eine zweite aus den übrigen 51. A: Die erste Karte ist ein Ass. B: Die zweite Karte ist ein Ass.',
			draw: '1.000 neue Paare ziehen',
			condLabel: 'Bedingung (betrachte nur …)',
			cond: 'Bedingung',
			none: 'keine',
			a: 'erstes Ass',
			na: 'erstes kein Ass',
			b: 'zweites Ass',
			nb: 'zweites kein Ass',
			treeTitle: 'Wahrscheinlichkeitsbaum',
			treeNote:
				'Die Brüche an den Ästen sind exakt; der Prozentwert am Ende ist die Wahrscheinlichkeit dieses Pfades.',
			first: 'Erste Karte',
			second: 'Zweite Karte',
			ace: 'Ass',
			notAce: 'kein Ass',
			path: 'Pfad',
			colAce: 'Zweite: Ass',
			colNot: 'Zweite: kein Ass',
			total: 'Gesamt',
			rowAce: 'Erste: Ass',
			rowNot: 'Erste: kein Ass',
			tableCaption: 'Kreuztabelle von 1.000 simulierten Kartenpaaren',
			tableNote:
				'Ein Lauf mit 1.000 Paaren und festem Seed. Orange Prozentwerte sind Anteile innerhalb der Auswahl.',
			sumNone: 'Keine Bedingung: Alle {n} Paare zählen, die vier Zellen ergeben zusammen 100 %.',
			sumA: 'Von den {n} Paaren mit einem Ass zuerst haben {k} ({p}) ein Ass an zweiter Stelle. Exakt: {e}.',
			sumNa:
				'Von den {n} Paaren ohne Ass zuerst haben {k} ({p}) ein Ass an zweiter Stelle. Exakt: {e}.',
			sumB: 'Von den {n} Paaren mit einem Ass an zweiter Stelle haben {k} ({p}) zuerst ein Ass gezogen. Exakt: {e}.',
			sumNb:
				'Von den {n} Paaren ohne Ass an zweiter Stelle haben {k} ({p}) zuerst ein Ass gezogen. Exakt: {e}.',
			sumEmpty:
				'In diesem Lauf gehört kein Paar zur Auswahl, der Anteil ist daher nicht definiert.',
			compareTitle: 'Exakte Wahrscheinlichkeiten und dieser Lauf',
			colExact: 'Exakt',
			colSim: 'Simuliert',
			pA: 'P(A)',
			pB: 'P(B)',
			pBA: 'P(B | A)',
			pBnA: 'P(B | nicht A)',
			undefinedShort: 'n. d.',
			noteB:
				'Auch ohne Zurücklegen ist P(B) gleich 4/52: Aus Symmetriegründen ist die zweite Karte genauso oft ein Ass wie die erste, du weißt nur nicht, welche Karte es ist.',
			verdict: 'Unabhängig? Gilt P(B | A) = P(B)?',
			verdictYes: '✓ Ja: {a} = {b}. Die erste Karte sagt nichts über die zweite.',
			verdictNo:
				'✗ Nein: {a} ≠ {b}. Ein Ass weniger im Stapel lässt weniger Asse für die zweite Karte übrig.',
			seedNote: 'Seed {s}'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number) => `${fmt(lang, v * 100, 1)} %`;
	const num = (v: number) => v.toLocaleString(lang);

	let mode = $state<Mode>('with');
	let seed = $state(42);
	let cond = $state<Cond>('none');
	let hover = $state<number | null>(null);

	function newRun() {
		seed = randomSeed();
	}

	// Exact fractions as [numerator, denominator], not reduced, as they come off the tree
	const replace = $derived(mode === 'with');
	const frac = $derived({
		a: [ACES, DECK] as [number, number],
		na: [DECK - ACES, DECK] as [number, number],
		bA: (replace ? [ACES, DECK] : [ACES - 1, DECK - 1]) as [number, number],
		nbA: (replace ? [DECK - ACES, DECK] : [DECK - ACES, DECK - 1]) as [number, number],
		bNa: (replace ? [ACES, DECK] : [ACES, DECK - 1]) as [number, number],
		nbNa: (replace ? [DECK - ACES, DECK] : [DECK - ACES - 1, DECK - 1]) as [number, number]
	});
	const val = (f: [number, number]) => f[0] / f[1];
	const str = (f: [number, number]) => `${f[0]}/${f[1]}`;

	const pA = $derived(val(frac.a));
	const pBA = $derived(val(frac.bA));
	const pBnA = $derived(val(frac.bNa));
	const joint = $derived([pA * pBA, pA * (1 - pBA), (1 - pA) * pBnA, (1 - pA) * (1 - pBnA)]);
	const pB = $derived(joint[0] + joint[2]);
	// Exact decision: P(B | A) = P(B) iff the cross-multiplied fractions agree
	const independent = $derived(replace);

	// Seeded simulation: cards 0..51, cards 0..3 are the aces (same scheme as the Python snippet)
	const counts = $derived.by(() => {
		const rng = createRng(seed);
		const c = [0, 0, 0, 0];
		for (let i = 0; i < PAIRS; i++) {
			const c1 = Math.floor(rng.next() * DECK);
			let c2: number;
			if (replace) c2 = Math.floor(rng.next() * DECK);
			else {
				c2 = Math.floor(rng.next() * (DECK - 1));
				if (c2 >= c1) c2++;
			}
			const a = c1 < ACES;
			const b = c2 < ACES;
			c[a ? (b ? 0 : 1) : b ? 2 : 3]++;
		}
		return c;
	});

	const simA = $derived(counts[0] + counts[1]);
	const simNa = $derived(counts[2] + counts[3]);
	const simB = $derived(counts[0] + counts[2]);
	const simPB = $derived(simB / PAIRS);
	const simPBA = $derived(simA > 0 ? counts[0] / simA : null);
	const simPBnA = $derived(simNa > 0 ? counts[2] / simNa : null);

	function active(i: number) {
		return (
			cond === 'none' ||
			(cond === 'a' && cellFirst[i]) ||
			(cond === 'na' && !cellFirst[i]) ||
			(cond === 'b' && cellSecond[i]) ||
			(cond === 'nb' && !cellSecond[i])
		);
	}
	const selCount = $derived(counts.reduce((s, c, i) => s + (active(i) ? c : 0), 0));
	const cellShare = (i: number) => (selCount > 0 ? counts[i] / selCount : 0);

	// Exact value of the conditional share shown in the summary
	const exactCond = $derived.by(() => {
		if (cond === 'a') return pBA;
		if (cond === 'na') return pBnA;
		if (cond === 'b') return joint[0] / pB;
		if (cond === 'nb') return joint[1] / (1 - pB);
		return 0;
	});

	const summary = $derived.by(() => {
		if (cond === 'none') return fill(L.sumNone, { n: num(PAIRS) });
		if (selCount === 0) return L.sumEmpty;
		const k =
			cond === 'a' ? counts[0] : cond === 'na' ? counts[2] : cond === 'b' ? counts[0] : counts[1];
		const vars = { n: num(selCount), k: num(k), p: pct(k / selCount), e: pct(exactCond) };
		const tpl = { a: L.sumA, na: L.sumNa, b: L.sumB, nb: L.sumNb }[cond];
		return fill(tpl, vars);
	});

	const condOptions = $derived(
		(['none', 'a', 'na', 'b', 'nb'] as Cond[]).map((v) => ({ value: v, label: L[v] }))
	);
	const modeOptions = $derived([
		{ value: 'with' as Mode, label: L.with },
		{ value: 'without' as Mode, label: L.without }
	]);

	const branches = $derived([
		{
			key: 'a',
			label: L.ace,
			p: str(frac.a),
			leaves: [
				{ label: L.ace, p: str(frac.bA), joint: joint[0] },
				{ label: L.notAce, p: str(frac.nbA), joint: joint[1] }
			]
		},
		{
			key: 'na',
			label: L.notAce,
			p: str(frac.na),
			leaves: [
				{ label: L.ace, p: str(frac.bNa), joint: joint[2] },
				{ label: L.notAce, p: str(frac.nbNa), joint: joint[3] }
			]
		}
	]);

	const simPct = (v: number | null) => (v === null ? L.undefinedShort : pct(v));
	const calc = $derived([
		{ key: 'pA', label: L.pA, expr: str(frac.a), value: pA, sim: simA / PAIRS, hl: false },
		{
			key: 'pB',
			label: L.pB,
			expr: replace
				? str(frac.a)
				: `${str(frac.a)} · ${str(frac.bA)} + ${str(frac.na)} · ${str(frac.bNa)} = ${ACES}/${DECK}`,
			value: pB,
			sim: simPB,
			hl: false
		},
		{ key: 'pBA', label: L.pBA, expr: str(frac.bA), value: pBA, sim: simPBA, hl: true },
		{ key: 'pBnA', label: L.pBnA, expr: str(frac.bNa), value: pBnA, sim: simPBnA, hl: false }
	]);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<div class="seg">
		<span class="label">{L.modeLabel}</span>
		<SegmentedControl label={L.mode} options={modeOptions} bind:value={mode} />
	</div>
	<p class="scenario">{replace ? L.scenWith : L.scenWithout}</p>

	<section aria-labelledby="tree-h">
		<h3 id="tree-h" class="sub">{L.treeTitle}</h3>
		<div class="tree" role="group" aria-label={L.treeTitle}>
			<div class="colhead">{L.first}</div>
			<div class="colhead">{L.second}</div>
			{#each branches as b (b.key)}
				<div class="group">
					<div class="node first">
						<span>{b.label}</span>
						<strong>{b.p}</strong>
					</div>
					<div class="leaves">
						{#each b.leaves as l, j (j)}
							<div class="leaf">
								<span class="edge">→</span>
								<div class="node">
									<span>{l.label}</span>
									<strong>{l.p}</strong>
								</div>
								<span class="end">{pct(l.joint)}</span>
							</div>
						{/each}
					</div>
				</div>
			{/each}
		</div>
		<p class="note">{L.treeNote}</p>
	</section>

	<div class="buttons">
		<Button onclick={newRun}>{L.draw}</Button>
		<span class="label seednote">{fill(L.seedNote, { s: seed })}</span>
	</div>

	<div class="seg">
		<span class="label">{L.condLabel}</span>
		<SegmentedControl label={L.cond} options={condOptions} bind:value={cond} />
	</div>

	<div class="tablewrap">
		<table class="tabular" aria-label={L.tableCaption}>
			<thead>
				<tr>
					<td></td>
					<th scope="col">{L.colAce}</th>
					<th scope="col">{L.colNot}</th>
					<th scope="col">{L.total}</th>
				</tr>
			</thead>
			<tbody>
				{#each [0, 1] as r (r)}
					<tr>
						<th scope="row">{r === 0 ? L.rowAce : L.rowNot}</th>
						{#each [2 * r, 2 * r + 1] as i (i)}
							{@const c = i}
							<td
								class="cell"
								class:off={!active(c)}
								class:hl={hover === c}
								onpointerenter={() => (hover = c)}
								onpointerleave={() => (hover = null)}
							>
								{num(counts[c])}
								{#if cond !== 'none' && active(c)}<small>{pct(cellShare(c))}</small>{/if}
							</td>
						{/each}
						<td class="tot" class:off={cond !== 'none' && cond !== (r === 0 ? 'a' : 'na')}>
							{num(r === 0 ? simA : simNa)}
						</td>
					</tr>
				{/each}
			</tbody>
			<tfoot>
				<tr>
					<th scope="row">{L.total}</th>
					<td class="tot" class:off={cond !== 'none' && cond !== 'b'}>{num(simB)}</td>
					<td class="tot" class:off={cond !== 'none' && cond !== 'nb'}>{num(PAIRS - simB)}</td>
					<td class="tot">{num(PAIRS)}</td>
				</tr>
			</tfoot>
		</table>
	</div>
	<p class="note">{L.tableNote}</p>
	<p class="summary" role="status">{summary}</p>

	<section class="card">
		<h3>{L.compareTitle}</h3>
		<table class="calc tabular">
			<thead>
				<tr>
					<td></td>
					<th scope="col">{L.colExact}</th>
					<th scope="col">{L.colSim}</th>
				</tr>
			</thead>
			<tbody>
				{#each calc as c (c.key)}
					<tr class:hl={c.hl}>
						<th scope="row">{c.label}</th>
						<td>
							<span class="expr">{c.expr}</span>
							<strong>= {pct(c.value)}</strong>
						</td>
						<td><strong>{simPct(c.sim)}</strong></td>
					</tr>
				{/each}
			</tbody>
		</table>
		<p class="compare">{L.noteB}</p>
		<p class="verdict" class:yes={independent} role="status">
			<strong>{L.verdict}</strong><br />
			{fill(independent ? L.verdictYes : L.verdictNo, {
				a: `${str(frac.bA)} = ${pct(pBA)}`,
				b: `${ACES}/${DECK} = ${pct(pB)}`
			})}
		</p>
	</section>
</div>

<PythonPanel code={python({ example: 'cards', replace, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem;
	}
	.seg {
		display: grid;
		gap: 0.25rem;
		overflow-x: auto;
		justify-items: start;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.scenario {
		margin: 0;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0 0 0.35rem;
	}
	h3.sub {
		margin: 0.25rem 0 0.5rem;
	}
	.tree {
		display: grid;
		grid-template-columns: minmax(8rem, 1fr) 2fr;
		gap: 0.35rem 1rem;
		align-items: center;
	}
	.colhead {
		font-size: 0.8rem;
		font-weight: 700;
		color: var(--ink-2);
	}
	.group {
		display: contents;
	}
	.node {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.1rem 0.5rem;
		padding: 0.35rem 0.6rem;
		border-radius: 6px;
		background: var(--surface-2);
		font-size: 0.9rem;
	}
	.node.first {
		border-left: 3px solid var(--series-1);
	}
	.leaves {
		display: grid;
		gap: 0.35rem;
	}
	.leaf {
		display: grid;
		grid-template-columns: auto 1fr auto;
		gap: 0.5rem;
		align-items: center;
	}
	.leaf .node {
		border-left: 3px solid var(--series-2);
	}
	.edge {
		color: var(--ink-2);
	}
	.end {
		min-width: 4.5rem;
		text-align: right;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.tablewrap {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.95rem;
	}
	th,
	td {
		padding: 0.5rem 0.6rem;
		text-align: right;
		border-bottom: 1px solid var(--axis);
		vertical-align: top;
		white-space: nowrap;
	}
	th:first-child {
		text-align: left;
	}
	thead th {
		color: var(--ink-2);
		font-weight: 600;
	}
	tbody th,
	tfoot th {
		font-weight: 700;
	}
	tfoot td,
	tfoot th {
		border-bottom: none;
	}
	td {
		transition: opacity 0.15s;
	}
	td.cell {
		font-weight: 700;
	}
	td.cell.hl {
		background: var(--surface-2);
	}
	td.tot {
		color: var(--ink-2);
	}
	td.off {
		opacity: 0.3;
	}
	small {
		display: block;
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--series-2-ink);
	}
	.note {
		margin: 0.4rem 0 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.summary {
		margin: 0;
		font-weight: 600;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.7rem 0.9rem;
		overflow-x: auto;
	}
	.calc th,
	.calc td {
		border-bottom: none;
		padding: 0.3rem 0.5rem;
	}
	.calc td:first-of-type {
		text-align: left;
	}
	.calc tr.hl {
		background: color-mix(in srgb, var(--series-2) 10%, transparent);
	}
	.calc tr.hl th:first-child {
		border-left: 3px solid var(--series-2);
	}
	.expr {
		color: var(--ink-2);
		font-size: 0.85rem;
		margin-right: 0.4rem;
	}
	.compare,
	.verdict {
		margin: 0.6rem 0 0;
		font-size: 0.9rem;
	}
	.compare {
		color: var(--ink-2);
	}
	.verdict {
		font-weight: 600;
		color: var(--critical);
	}
	.verdict.yes {
		color: var(--good);
	}
	@media (max-width: 640px) {
		.tree {
			grid-template-columns: 1fr;
		}
		.colhead:nth-child(2) {
			display: none;
		}
	}
</style>
