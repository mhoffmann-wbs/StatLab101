<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { createRng } from '#lib/stats/rng.ts';
	import { mean, median } from '#lib/stats/descriptive.ts';
	import { mannWhitneyU, ranks, summarize, twoSampleTTest } from '#lib/stats/tests.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import DraggableDots from '#lib/viz/DraggableDots.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const SEED = 106; // fixed seed of the default sample: A ~ N(60, 8), B ~ N(52, 8), n = 10 each
	const X_MAX = 200; // seconds
	const OUTLIER = 180;
	const R_DOT = 7;
	const CELL_H = 14;

	const text = {
		en: {
			scenario:
				'Task completion time in seconds: 10 users tried design A, 10 tried design B. Drag a dot to change a value, click empty space to add a user, double-click a dot to remove it.',
			addOutlier: 'Add an outlier to B',
			removeOutlier: 'Remove the outlier',
			newSample: 'New sample',
			reset: 'Reset',
			groupA: 'Design A',
			groupB: 'Design B',
			xAxis: 'Completion time (s)',
			legendMean: 'mean',
			legendMedian: 'median',
			chartA: 'Completion times of the users of design A, as draggable dots',
			chartB: 'Completion times of the users of design B, as draggable dots',
			chartRanks:
				'All completion times sorted from fastest to slowest, each labelled with its rank and coloured by design',
			chartGrid:
				'Grid of all pairs of one A value and one B value; a cell is coloured when the B value is larger',
			rankTitle: 'Ranks: all values in one line, fastest first',
			rankHint:
				'Rank 1 is the fastest user overall. The number inside a dot is its rank, the number below is the time in seconds. Tied times share the average of their ranks.',
			rankSumA: 'Rank sum of A',
			rankSumB: 'Rank sum of B',
			gridTitle: 'Pairs: how many times is B the larger one?',
			gridHint:
				'Each cell is one pair (one user of A, one of B), both sorted from fast to slow. A coloured cell means the B user took longer, a half-coloured one is a tie. U is the number of coloured cells.',
			gridRowsA: 'A (sorted)',
			gridColsB: 'B (sorted) →',
			welch: 'Welch t-test (compares means)',
			mw: 'Mann–Whitney U test (compares ranks)',
			diff: 'Mean B − A',
			pValue: 'p-value',
			u: 'U (pairs with B larger)',
			prob: 'Estimated P(B > A)',
			significant: 'significant at 5 %',
			notSignificant: 'not significant at 5 %',
			tooFew: 'Each group needs at least two values.',
			s: '{v} s',
			median: 'median'
		},
		de: {
			scenario:
				'Bearbeitungszeit einer Aufgabe in Sekunden: 10 Nutzer probierten Design A, 10 probierten Design B. Ziehe einen Punkt, um einen Wert zu ändern, klicke auf freie Fläche, um einen Nutzer hinzuzufügen, und doppelklicke auf einen Punkt, um ihn zu entfernen.',
			addOutlier: 'Ausreißer zu B hinzufügen',
			removeOutlier: 'Ausreißer entfernen',
			newSample: 'Neue Stichprobe',
			reset: 'Zurücksetzen',
			groupA: 'Design A',
			groupB: 'Design B',
			xAxis: 'Bearbeitungszeit (s)',
			legendMean: 'Mittelwert',
			legendMedian: 'Median',
			chartA: 'Bearbeitungszeiten der Nutzer von Design A als verschiebbare Punkte',
			chartB: 'Bearbeitungszeiten der Nutzer von Design B als verschiebbare Punkte',
			chartRanks:
				'Alle Bearbeitungszeiten von schnell bis langsam sortiert, jeweils mit ihrem Rang beschriftet und nach Design gefärbt',
			chartGrid:
				'Gitter aller Paare aus einem A-Wert und einem B-Wert; eine Zelle ist gefärbt, wenn der B-Wert größer ist',
			rankTitle: 'Ränge: alle Werte in einer Reihe, der schnellste zuerst',
			rankHint:
				'Rang 1 ist der insgesamt schnellste Nutzer. Die Zahl im Punkt ist sein Rang, die Zahl darunter die Zeit in Sekunden. Gleiche Zeiten teilen sich den Durchschnitt ihrer Ränge.',
			rankSumA: 'Rangsumme von A',
			rankSumB: 'Rangsumme von B',
			gridTitle: 'Paare: wie oft ist B der größere Wert?',
			gridHint:
				'Jede Zelle ist ein Paar (ein Nutzer aus A, einer aus B), beide von schnell nach langsam sortiert. Eine gefärbte Zelle heißt: Der B-Nutzer brauchte länger, eine halb gefärbte ist ein Gleichstand. U ist die Zahl der gefärbten Zellen.',
			gridRowsA: 'A (sortiert)',
			gridColsB: 'B (sortiert) →',
			welch: 'Welch-t-Test (vergleicht Mittelwerte)',
			mw: 'Mann-Whitney-U-Test (vergleicht Ränge)',
			diff: 'Mittelwert B − A',
			pValue: 'p-Wert',
			u: 'U (Paare mit größerem B)',
			prob: 'Geschätzte P(B > A)',
			significant: 'signifikant zu 5 %',
			notSignificant: 'nicht signifikant zu 5 %',
			tooFew: 'Jede Gruppe braucht mindestens zwei Werte.',
			s: '{v} s',
			median: 'Median'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const num = (v: number, d = 1) => fmt(lang, v, d);
	const pFmt = (p: number) => fmt(lang, p, 3);

	function sample(seed: number) {
		const rng = createRng(seed);
		const a = Array.from({ length: 10 }, () => Math.round(rng.normal(60, 8)));
		const b = Array.from({ length: 10 }, () => Math.round(rng.normal(52, 8)));
		return { a, b };
	}

	const initial = sample(SEED);
	let a = $state(initial.a);
	let b = $state(initial.b);
	let draws = 0;

	function reset() {
		({ a, b } = sample(SEED));
	}
	function newSample() {
		draws++;
		({ a, b } = sample(SEED + draws));
	}
	const hasOutlier = $derived(b.includes(OUTLIER));
	function toggleOutlier() {
		const i = b.indexOf(OUTLIER);
		b = i >= 0 ? b.filter((_, j) => j !== i) : [...b, OUTLIER];
	}

	const valid = $derived(a.length >= 2 && b.length >= 2);
	const welch = $derived(valid ? twoSampleTTest(summarize(a), summarize(b)) : null);
	const mw = $derived(a.length > 0 && b.length > 0 ? mannWhitneyU(a, b) : null);

	// Rank view: all values in one line, sorted by rank (ties keep A before B).
	const ranked = $derived.by(() => {
		const all = [
			...a.map((v) => ({ v, g: 'a' as const })),
			...b.map((v) => ({ v, g: 'b' as const }))
		];
		const r = ranks(all.map((d) => d.v));
		return all.map((d, i) => ({ ...d, rank: r[i] })).sort((p, q) => p.rank - q.rank);
	});
	const rankSumA = $derived(ranked.filter((d) => d.g === 'a').reduce((s, d) => s + d.rank, 0));
	const rankSumB = $derived(ranked.filter((d) => d.g === 'b').reduce((s, d) => s + d.rank, 0));

	// Pair grid.
	const sa = $derived([...a].sort((p, q) => p - q));
	const sb = $derived([...b].sort((p, q) => p - q));

	const M = { top: 6, right: 16, left: 84 };
	const describe = (g: string) => (v: number) => `${g}: ${L.s.replace('{v}', String(v))}`;
</script>

{#snippet medianMark(x: number, color: string)}
	<path d="M{x - 6},0 L{x + 6},0 L{x},9 Z" fill={color} />
{/snippet}

{#snippet verdict(p: number)}
	<span class="badge" class:sig={p < 0.05}>{p < 0.05 ? L.significant : L.notSignificant}</span>
{/snippet}

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>

	<div class="buttons">
		<Button variant="primary" onclick={toggleOutlier}
			>{hasOutlier ? L.removeOutlier : L.addOutlier}</Button
		>
		<Button onclick={newSample}>{L.newSample}</Button>
		<Button onclick={reset}>{L.reset}</Button>
	</div>

	<div class="rows">
		<Chart label={L.chartA} height={116} margin={{ ...M, bottom: 4 }}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([0, X_MAX]).range([0, innerWidth])}
				<text x={-10} y={innerHeight / 2} class="row-label" fill="var(--series-1-ink)"
					>{L.groupA}</text
				>
				<DraggableDots
					bind:values={a}
					xScale={x}
					{innerWidth}
					{innerHeight}
					color="var(--series-1)"
					radius={R_DOT}
					addOnClick
					removable
					describe={describe(L.groupA)}
				/>
				{#if a.length > 0}
					<RuleX
						value={mean(a)}
						xScale={x}
						{innerHeight}
						dashed={false}
						color="var(--series-1-ink)"
					/>
					{@render medianMark(x(median(a)), 'var(--series-1-ink)')}
				{/if}
			{/snippet}
		</Chart>
		<Chart label={L.chartB} height={156} margin={{ ...M, bottom: 36 }}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([0, X_MAX]).range([0, innerWidth])}
				<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => String(v)} />
				<text x={-10} y={innerHeight / 2} class="row-label" fill="var(--series-2-ink)"
					>{L.groupB}</text
				>
				<DraggableDots
					bind:values={b}
					xScale={x}
					{innerWidth}
					{innerHeight}
					color="var(--series-2)"
					radius={R_DOT}
					addOnClick
					removable
					describe={describe(L.groupB)}
				/>
				{#if b.length > 0}
					<RuleX
						value={mean(b)}
						xScale={x}
						{innerHeight}
						dashed={false}
						color="var(--series-2-ink)"
					/>
					{@render medianMark(x(median(b)), 'var(--series-2-ink)')}
				{/if}
			{/snippet}
		</Chart>
	</div>
	<p class="key">
		<span
			><svg width="16" height="12" aria-hidden="true"
				><line x1="8" x2="8" y1="0" y2="12" stroke="var(--ink-2)" stroke-width="2" /></svg
			>
			{L.legendMean}</span
		>
		<span
			><svg width="16" height="12" aria-hidden="true"
				><path d="M2,1 L14,1 L8,10 Z" fill="var(--ink-2)" /></svg
			>
			{L.legendMedian}</span
		>
	</p>

	<h3>{L.rankTitle}</h3>
	<Chart label={L.chartRanks} height={72} margin={{ top: 6, right: 12, left: 12, bottom: 22 }}>
		{#snippet children({ innerWidth })}
			{@const n = ranked.length}
			{@const step = n > 0 ? innerWidth / n : innerWidth}
			{@const r = Math.max(5, Math.min(12, step / 2 - 2.5))}
			{#each ranked as d, i (i)}
				<circle
					cx={step * (i + 0.5)}
					cy={r + 1}
					{r}
					fill="var(--surface)"
					stroke={d.g === 'a' ? 'var(--series-1)' : 'var(--series-2)'}
					stroke-width="3"
				/>
				<text
					x={step * (i + 0.5)}
					y={r + 1}
					class="rank-num"
					style:font-size="{Math.min(
						11,
						(2 * r - 5) / (0.62 * num(d.rank, d.rank % 1 ? 1 : 0).length)
					)}px">{num(d.rank, d.rank % 1 ? 1 : 0)}</text
				>
				<text x={step * (i + 0.5)} y={2 * r + 15} class="rank-val">{d.v}</text>
			{/each}
		{/snippet}
	</Chart>
	<p class="hint">{L.rankHint}</p>
	<dl class="readouts">
		<div>
			<dt>{L.rankSumA}</dt>
			<dd class="a">{num(rankSumA, rankSumA % 1 ? 1 : 0)}</dd>
		</div>
		<div>
			<dt>{L.rankSumB}</dt>
			<dd class="b">{num(rankSumB, rankSumB % 1 ? 1 : 0)}</dd>
		</div>
	</dl>

	<div class="results">
		<div class="card">
			<h3>{L.welch}</h3>
			{#if welch}
				<dl class="readouts">
					<div>
						<dt>{L.diff}</dt>
						<dd>{num(welch.diff)} s</dd>
					</div>
					<div>
						<dt>{L.pValue}</dt>
						<dd>{pFmt(welch.pValue)}</dd>
					</div>
				</dl>
				{@render verdict(welch.pValue)}
			{:else}
				<p class="hint">{L.tooFew}</p>
			{/if}
		</div>
		<div class="card">
			<h3>{L.mw}</h3>
			{#if mw}
				<dl class="readouts">
					<div>
						<dt>{L.u}</dt>
						<dd>{num(mw.u, mw.u % 1 ? 1 : 0)}</dd>
					</div>
					<div>
						<dt>{L.prob}</dt>
						<dd>{num(mw.probabilityOfSuperiority, 2)}</dd>
					</div>
					<div>
						<dt>{L.pValue}</dt>
						<dd>{pFmt(mw.pValue)}</dd>
					</div>
				</dl>
				{@render verdict(mw.pValue)}
			{/if}
		</div>
	</div>

	{#if sa.length > 0 && sb.length > 0}
		<h3>{L.gridTitle}</h3>
		<Chart
			label={L.chartGrid}
			height={sa.length * CELL_H + 34}
			margin={{ top: 22, right: 12, left: 84, bottom: 4 }}
		>
			{#snippet children({ innerWidth })}
				{@const cw = Math.min(28, innerWidth / sb.length)}
				<text x={-10} y={-8} class="row-label" fill="var(--ink-2)">{L.gridColsB}</text>
				<text x={-10} y={(sa.length * CELL_H) / 2} class="row-label" fill="var(--ink-2)"
					>{L.gridRowsA}</text
				>
				{#each sa as av, i (i)}
					{#each sb as bv, j (j)}
						<rect
							x={j * cw + 0.5}
							y={i * CELL_H + 0.5}
							width={Math.max(1, cw - 1)}
							height={CELL_H - 1}
							rx="2"
							fill={bv === av ? 'var(--series-2)' : bv > av ? 'var(--series-2)' : 'var(--grid)'}
							fill-opacity={bv === av ? 0.45 : 1}
						/>
					{/each}
				{/each}
			{/snippet}
		</Chart>
		<p class="hint">{L.gridHint}</p>
	{/if}
</div>

<PythonPanel code={python({ a, b })} />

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
	h3 {
		margin: 0.5rem 0 0;
		font-size: 1rem;
	}
	.rows {
		display: grid;
	}
	.row-label {
		font-size: 0.8rem;
		font-weight: 600;
		text-anchor: end;
		dominant-baseline: middle;
	}
	.rank-num {
		fill: var(--ink);
		font-weight: 700;
		text-anchor: middle;
		dominant-baseline: central;
		font-variant-numeric: tabular-nums;
	}
	.rank-val {
		fill: var(--ink-2);
		font-size: 9px;
		text-anchor: middle;
		font-variant-numeric: tabular-nums;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.key {
		margin: 0;
		display: flex;
		gap: 1.25rem;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.results {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 1rem;
	}
	.card {
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 0.75rem 1rem;
		display: grid;
		gap: 0.6rem;
		align-content: start;
	}
	.card h3 {
		margin: 0;
	}
	.badge {
		justify-self: start;
		font-size: 0.8rem;
		font-weight: 600;
		padding: 0.1rem 0.6rem;
		border-radius: 999px;
		border: 1px solid var(--border);
		color: var(--ink-2);
	}
	.badge.sig {
		border-color: var(--ink);
		color: var(--ink);
	}
	.readouts {
		margin: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
		gap: 0.75rem 1rem;
	}
	.readouts dt {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.readouts dd {
		margin: 0;
		font-size: 1.15rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.readouts dd.a {
		color: var(--series-1-ink);
	}
	.readouts dd.b {
		color: var(--series-2-ink);
	}
</style>
