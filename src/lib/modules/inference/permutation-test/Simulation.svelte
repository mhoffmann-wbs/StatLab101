<script lang="ts">
	import { scaleLinear } from 'd3';
	import { untrack } from 'svelte';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { createRng } from '#lib/stats/rng.ts';
	import { permutationPValue, shuffle } from '#lib/stats/resampling.ts';
	import { mean, median, sd } from '#lib/stats/descriptive.ts';
	import { summarize, twoSampleTTest, type Alternative } from '#lib/stats/tests.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import DraggableDots from '#lib/viz/DraggableDots.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import Legend from '#lib/viz/Legend.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python, type Stat } from './python';

	const BATCH = 1000;
	const SEED = 2024; // shuffle number i of a run always uses the same stream: seed + shuffles so far
	const X_MAX = 120; // seconds
	const N_BINS = 24;
	const R_DOT = 7;

	const text = {
		en: {
			scenario:
				'Time on page in seconds: 8 visitors saw design A, 8 saw design B. Drag a dot to change a value, click empty space to add a visitor, double-click a dot to remove it.',
			statistic: 'Statistic',
			mean: 'Difference in means',
			median: 'Difference in medians',
			alternative: 'Alternative',
			two: 'two-sided',
			greater: 'B > A',
			less: 'B < A',
			once: 'Shuffle once',
			many: 'Shuffle 1,000×',
			reset: 'Reset',
			groupA: 'Design A',
			groupB: 'Design B',
			xAxis: 'Time on page (s)',
			pooled: 'Pooled values',
			shuffled: 'One shuffle',
			pooledHint: 'Press "Shuffle once" to hand out the labels again at random.',
			shuffledHint:
				'The same 16 values, labels dealt out at random: {a} dots count as A, {b} as B. Difference B − A of this shuffle: {d} s.',
			markA: '{stat} of A',
			markB: '{stat} of B',
			avgMean: 'Mean',
			avgMedian: 'Median',
			histX: '{stat} difference B − A after shuffling (s)',
			histY: 'Number of shuffles',
			observedLabel: 'observed',
			legendShuffles: 'shuffled differences',
			legendExtreme: 'at least as extreme as observed',
			legendObs: 'observed difference',
			legendMirror: 'mirror image (two-sided)',
			chartA: 'Time on page of the eight visitors who saw design A, as draggable dots',
			chartB: 'Time on page of the eight visitors who saw design B, as draggable dots',
			chartShuffle: 'The pooled values with group labels dealt out at random',
			chartHist: 'Histogram of the differences between the group {stat} after shuffling the labels',
			tooFew: 'Each group needs at least two values.',
			rObserved: 'Observed difference B − A',
			rShuffles: 'Shuffles so far',
			rExtreme: 'At least as extreme',
			rPerm: 'Permutation p-value',
			rWelch: 'Welch t-test p-value (a test of means)',
			s: '{v} s'
		},
		de: {
			scenario:
				'Verweildauer auf der Seite in Sekunden: 8 Besucher sahen Design A, 8 sahen Design B. Ziehe einen Punkt, um einen Wert zu ändern, klicke auf freie Fläche, um einen Besucher hinzuzufügen, und doppelklicke auf einen Punkt, um ihn zu entfernen.',
			statistic: 'Kennzahl',
			mean: 'Differenz der Mittelwerte',
			median: 'Differenz der Mediane',
			alternative: 'Alternative',
			two: 'zweiseitig',
			greater: 'B > A',
			less: 'B < A',
			once: 'Einmal mischen',
			many: '1.000× mischen',
			reset: 'Zurücksetzen',
			groupA: 'Design A',
			groupB: 'Design B',
			xAxis: 'Verweildauer (s)',
			pooled: 'Alle Werte zusammen',
			shuffled: 'Eine Mischung',
			pooledHint: 'Klicke auf „Einmal mischen“, um die Gruppen neu zufällig zu verteilen.',
			shuffledHint:
				'Dieselben 16 Werte, die Zuordnung zufällig neu verteilt: {a} Punkte zählen als A, {b} als B. Differenz B − A dieser Mischung: {d} s.',
			markA: '{stat} von A',
			markB: '{stat} von B',
			avgMean: 'Mittelwert',
			avgMedian: 'Median',
			histX: '{stat}differenz B − A nach dem Mischen (s)',
			histY: 'Anzahl Mischungen',
			observedLabel: 'beobachtet',
			legendShuffles: 'Differenzen nach dem Mischen',
			legendExtreme: 'mindestens so extrem wie beobachtet',
			legendObs: 'beobachtete Differenz',
			legendMirror: 'Spiegelbild (zweiseitig)',
			chartA: 'Verweildauer der acht Besucher, die Design A sahen, als verschiebbare Punkte',
			chartB: 'Verweildauer der acht Besucher, die Design B sahen, als verschiebbare Punkte',
			chartShuffle: 'Alle Werte zusammen, die Gruppenzuordnung zufällig verteilt',
			chartHist: 'Histogramm der {stat}differenzen nach dem Mischen',
			tooFew: 'Jede Gruppe braucht mindestens zwei Werte.',
			rObserved: 'Beobachtete Differenz B − A',
			rShuffles: 'Bisherige Mischungen',
			rExtreme: 'Mindestens so extrem',
			rPerm: 'Permutations-p-Wert',
			rWelch: 'p-Wert des Welch-t-Tests (Test auf Mittelwerte)',
			s: '{v} s'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const num = (v: number, d = 1) => fmt(lang, v, d);
	const pFmt = (p: number) => fmt(lang, p, 3);

	let a = $state([12, 18, 22, 25, 31, 34, 40, 47]);
	let b = $state([20, 27, 33, 38, 45, 52, 60, 95]);
	let stat = $state<Stat>('mean');
	let alternative = $state<Alternative>('two-sided');
	let nulls = $state.raw<number[]>([]);
	let lastShuffle = $state.raw<{ a: number[]; b: number[] } | null>(null);

	const statFn = $derived(stat === 'mean' ? mean : median);
	const valid = $derived(a.length >= 2 && b.length >= 2);
	const pooled = $derived([...a, ...b]);
	const observed = $derived(valid ? statFn(b) - statFn(a) : 0);
	const statA = $derived(valid ? statFn(a) : 0);
	const statB = $derived(valid ? statFn(b) : 0);
	const statName = $derived(stat === 'mean' ? L.avgMean : L.avgMedian);

	// New data or a new statistic make the shuffles meaningless: start over. (The alternative only changes the p-value.)
	$effect(() => {
		void a;
		void b;
		void stat;
		untrack(() => {
			nulls = [];
			lastShuffle = null;
		});
	});

	function runShuffles(k: number) {
		if (!valid) return;
		const rng = createRng(SEED + nulls.length);
		const out = nulls.slice();
		const na = a.length;
		let last = lastShuffle;
		for (let i = 0; i < k; i++) {
			const s = shuffle(pooled, rng);
			const sa = s.slice(0, na);
			const sb = s.slice(na);
			out.push(statFn(sb) - statFn(sa));
			last = { a: sa, b: sb };
		}
		nulls = out;
		lastShuffle = last;
	}
	function reset() {
		nulls = [];
		lastShuffle = null;
	}

	const tol = $derived(1e-12 * Math.max(1, Math.abs(observed)));
	const extreme = $derived.by(() => {
		let k = 0;
		for (const v of nulls) {
			if (
				alternative === 'greater'
					? v >= observed - tol
					: alternative === 'less'
						? v <= observed + tol
						: Math.abs(v) >= Math.abs(observed) - tol
			)
				k++;
		}
		return k;
	});
	const pPerm = $derived(nulls.length > 0 ? permutationPValue(nulls, observed, alternative) : null);
	const pWelch = $derived(
		valid ? twoSampleTTest(summarize(a), summarize(b), { alternative }).pValue : null
	);

	const lastDiff = $derived(lastShuffle ? statFn(lastShuffle.b) - statFn(lastShuffle.a) : 0);

	// Histogram bins: symmetric around 0, with a range that depends on the data but not on the shuffles.
	const ext = $derived.by(() => {
		const s = valid ? sd(pooled) : 10;
		return Math.max(5, Math.ceil(Math.max(1.15 * Math.abs(observed), 2 * s) / 5) * 5);
	});
	const bins = $derived.by(() => {
		const w = (2 * ext) / N_BINS;
		const edges = Array.from({ length: N_BINS - 1 }, (_, i) => -ext + (i + 1) * w);
		return binValues(nulls, edges, [-ext, ext]);
	});
	const yMax = $derived(Math.max(5, ...bins.map((x) => x.count)) * 1.15);
	const isExtreme = (bin: { x0: number; x1: number }) => {
		const c = (bin.x0 + bin.x1) / 2;
		return alternative === 'greater'
			? c >= observed
			: alternative === 'less'
				? c <= observed
				: Math.abs(c) >= Math.abs(observed);
	};

	// Stacked static dots for the pooled / shuffled strip (same stacking rule as DraggableDots).
	function stack(items: { v: number; g: 'a' | 'b' | 'p' }[], x: (v: number) => number) {
		const order = items.map((it, i) => ({ px: x(it.v), i })).sort((p, q) => p.px - q.px);
		const last: number[] = [];
		const row = new Array<number>(items.length);
		for (const { px, i } of order) {
			let r = 0;
			while (last[r] !== undefined && px - last[r] < R_DOT * 2 + 1) r++;
			last[r] = px;
			row[i] = r;
		}
		return items.map((it, i) => ({ ...it, row: row[i] }));
	}
	const stripItems = $derived(
		lastShuffle
			? [
					...lastShuffle.a.map((v) => ({ v, g: 'a' as const })),
					...lastShuffle.b.map((v) => ({ v, g: 'b' as const }))
				]
			: pooled.map((v) => ({ v, g: 'p' as const }))
	);
	const FILL = { a: 'var(--series-1)', b: 'var(--series-2)', p: 'var(--muted)' };

	const M = { top: 6, right: 16, left: 84 };
	const statOptions = $derived([
		{ value: 'mean', label: L.mean },
		{ value: 'median', label: L.median }
	]);
	const altOptions = $derived([
		{ value: 'two-sided', label: L.two },
		{ value: 'greater', label: L.greater },
		{ value: 'less', label: L.less }
	]);
	const describe = (g: string) => (v: number) => `${g}: ${fill(L.s, { v })}`;
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>

	<div class="controls">
		<div class="seg">
			<span class="label">{L.statistic}</span>
			<SegmentedControl label={L.statistic} options={statOptions} bind:value={stat} />
		</div>
		<div class="seg">
			<span class="label">{L.alternative}</span>
			<SegmentedControl label={L.alternative} options={altOptions} bind:value={alternative} />
		</div>
	</div>

	<div class="rows">
		<Chart label={L.chartA} height={84} margin={{ ...M, bottom: 4 }}>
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
				{#if valid}
					<RuleX
						value={statA}
						xScale={x}
						{innerHeight}
						dashed={false}
						color="var(--series-1-ink)"
					/>
				{/if}
			{/snippet}
		</Chart>
		<Chart label={L.chartB} height={84} margin={{ ...M, bottom: 4 }}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([0, X_MAX]).range([0, innerWidth])}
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
				{#if valid}
					<RuleX value={statA} xScale={x} {innerHeight} color="var(--series-1-ink)" />
					<RuleX
						value={statB}
						xScale={x}
						{innerHeight}
						dashed={false}
						color="var(--series-2-ink)"
					/>
				{/if}
			{/snippet}
		</Chart>
		<Chart label={L.chartShuffle} height={120} margin={{ ...M, bottom: 36 }}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([0, X_MAX]).range([0, innerWidth])}
				<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => String(v)} />
				<text x={-10} y={innerHeight / 2} class="row-label" fill="var(--ink-2)"
					>{lastShuffle ? L.shuffled : L.pooled}</text
				>
				{#each stack(stripItems, x) as d, i (i)}
					<circle
						cx={x(d.v)}
						cy={Math.max(R_DOT, innerHeight - R_DOT - 2 - d.row * (R_DOT * 2 + 1))}
						r={R_DOT}
						fill={FILL[d.g]}
					/>
				{/each}
			{/snippet}
		</Chart>
	</div>
	<p class="hint">
		{#if !valid}
			{L.tooFew}
		{:else if lastShuffle}
			{fill(L.shuffledHint, {
				a: lastShuffle.a.length,
				b: lastShuffle.b.length,
				d: num(lastDiff)
			})}
		{:else}
			{L.pooledHint}
		{/if}
		<br />
		{fill(L.markA, { stat: statName })}: {num(statA)} s · {fill(L.markB, { stat: statName })}: {num(
			statB
		)} s
	</p>

	<div class="buttons">
		<Button variant="primary" onclick={() => runShuffles(1)} disabled={!valid}>{L.once}</Button>
		<Button onclick={() => runShuffles(BATCH)} disabled={!valid}>{L.many}</Button>
		<Button onclick={reset} disabled={nulls.length === 0}>{L.reset}</Button>
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.legendShuffles, color: 'var(--series-3)', kind: 'swatch' },
				{ label: L.legendExtreme, color: 'var(--series-4)', kind: 'swatch' },
				{ label: L.legendObs, color: 'var(--ink)' },
				...(alternative === 'two-sided'
					? [{ label: L.legendMirror, color: 'var(--ink)', dashed: true }]
					: [])
			]}
		/>
	</div>
	<Chart label={fill(L.chartHist, { stat: statName })} height={280}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([-ext, ext]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.histY} format={(v) => String(v)} />
			<AxisX
				scale={x}
				{innerHeight}
				label={fill(L.histX, { stat: statName })}
				format={(v) => String(v)}
			/>
			<Histogram
				{bins}
				xScale={x}
				yScale={y}
				color="var(--series-3)"
				highlight={isExtreme}
				highlightColor="var(--series-4)"
			/>
			{#if valid && Math.abs(observed) <= ext}
				<RuleX
					value={observed}
					xScale={x}
					{innerHeight}
					dashed={false}
					color="var(--ink)"
					label={L.observedLabel}
				/>
				{#if alternative === 'two-sided'}
					<RuleX value={-observed} xScale={x} {innerHeight} color="var(--ink)" />
				{/if}
			{/if}
		{/snippet}
	</Chart>

	<dl class="readouts">
		<div>
			<dt>{L.rObserved}</dt>
			<dd>{num(observed)} s</dd>
		</div>
		<div>
			<dt>{L.rShuffles}</dt>
			<dd>{nulls.length.toLocaleString(lang)}</dd>
		</div>
		<div>
			<dt>{L.rExtreme}</dt>
			<dd>{nulls.length ? extreme.toLocaleString(lang) : '–'}</dd>
		</div>
		<div>
			<dt>{L.rPerm}</dt>
			<dd>{pPerm === null ? '–' : pFmt(pPerm)}</dd>
		</div>
		<div>
			<dt>{L.rWelch}</dt>
			<dd>{pWelch === null ? '–' : pFmt(pWelch)}</dd>
		</div>
	</dl>
</div>

<PythonPanel
	code={python({ a, b, stat, alternative, shuffles: Math.max(10000, nulls.length), seed: SEED })}
/>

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
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.seg {
		display: grid;
		gap: 0.25rem;
		justify-items: start;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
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
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.readouts {
		margin: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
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
</style>
