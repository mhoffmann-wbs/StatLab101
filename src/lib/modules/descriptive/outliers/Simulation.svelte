<script lang="ts">
	import { untrack } from 'svelte';
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { boxStats, mean, median, quantile, sd } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import BoxPlot from '#lib/viz/BoxPlot.svelte';
	import DraggableDots from '#lib/viz/DraggableDots.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const DEFAULT = [
		268, 281, 290, 297, 303, 309, 314, 318, 323, 327, 332, 337, 342, 348, 354, 361, 369, 378, 389,
		401
	];
	const TYPO = 3500;
	const TIERS = [500, 1000, 2000, 4000];

	const text = {
		en: {
			rule: 'Outlier rule',
			ruleBox: 'Box-plot rule (1.5·IQR)',
			ruleZ: 'z-score rule (|z| > k)',
			threshold: 'z threshold k',
			addTypo: 'Add a typo ({v} ms)',
			hint: 'Drag the dots, click to add, double-click to remove.',
			axis: 'Reaction time (ms)',
			ms: 'ms',
			chart:
				'Dot plot of reaction times in milliseconds with a box plot below; flagged outliers are highlighted',
			dotsFlagged: 'flagged as outlier',
			dotsNormal: 'regular value',
			mean: 'mean',
			fences: 'fences',
			band: 'mean ± {k}·sd',
			fenceLine: 'Fences: {a} to {b} ms. ',
			bandLine: 'Normal range, mean ± {k}·sd: {a} to {b} ms. ',
			flaggedCount: 'Flagged: {c} of {n} points.',
			tableTitle: 'How much do the measures change when the flagged points are removed?',
			measure: 'Measure',
			all: 'All points',
			without: 'Without flagged',
			change: 'Change',
			mMean: 'Mean',
			mMedian: 'Median',
			mSd: 'Standard deviation',
			mIqr: 'IQR',
			nothing: 'No point is flagged by the current rule, so nothing is removed.',
			tooFew: 'Keep at least 4 points to see the statistics.',
			noteNone: 'Neither rule flags a point.',
			noteSame: 'Both rules flag the same {c} point(s).',
			noteBoxOnly:
				'The box-plot rule flags {b} point(s), the z-score rule flags {z}. The extreme values inflate the mean and the sd, which hides them from the z-score rule: the largest |z| is only {m}.',
			noteZOnly: 'The z-score rule flags {z} point(s), the box-plot rule flags {b}.',
			noteDiff:
				'The box-plot rule flags {b} point(s), the z-score rule flags {z} (different ones).',
			bound: ' With n = {n}, no |z| can exceed (n − 1)/√n = {max}, so k = {k} is {verdict}.',
			boundNever: 'impossible to reach',
			boundPossible: 'barely reachable'
		},
		de: {
			rule: 'Ausreißer-Regel',
			ruleBox: 'Boxplot-Regel (1,5·IQR)',
			ruleZ: 'z-Wert-Regel (|z| > k)',
			threshold: 'z-Schwelle k',
			addTypo: 'Tippfehler hinzufügen ({v} ms)',
			hint: 'Ziehe die Punkte, klicke zum Hinzufügen, doppelklicke zum Entfernen.',
			axis: 'Reaktionszeit (ms)',
			ms: 'ms',
			chart:
				'Punktdiagramm der Reaktionszeiten in Millisekunden mit Boxplot darunter; markierte Ausreißer sind hervorgehoben',
			dotsFlagged: 'als Ausreißer markiert',
			dotsNormal: 'normaler Wert',
			mean: 'Mittelwert',
			fences: 'Zäune',
			band: 'Mittelwert ± {k}·s',
			fenceLine: 'Zäune: {a} bis {b} ms. ',
			bandLine: 'Normalbereich, Mittelwert ± {k}·s: {a} bis {b} ms. ',
			flaggedCount: 'Markiert: {c} von {n} Punkten.',
			tableTitle: 'Wie stark ändern sich die Kennzahlen, wenn die markierten Punkte wegfallen?',
			measure: 'Kennzahl',
			all: 'Alle Punkte',
			without: 'Ohne Markierte',
			change: 'Änderung',
			mMean: 'Mittelwert',
			mMedian: 'Median',
			mSd: 'Standardabweichung',
			mIqr: 'IQR',
			nothing: 'Die aktuelle Regel markiert keinen Punkt, also fällt nichts weg.',
			tooFew: 'Lass mindestens 4 Punkte stehen, um die Kennzahlen zu sehen.',
			noteNone: 'Keine der beiden Regeln markiert einen Punkt.',
			noteSame: 'Beide Regeln markieren dieselben {c} Punkt(e).',
			noteBoxOnly:
				'Die Boxplot-Regel markiert {b} Punkt(e), die z-Wert-Regel {z}. Die Extremwerte blähen Mittelwert und Standardabweichung auf und verstecken sich so vor der z-Wert-Regel: Das größte |z| beträgt nur {m}.',
			noteZOnly: 'Die z-Wert-Regel markiert {z} Punkt(e), die Boxplot-Regel {b}.',
			noteDiff: 'Die Boxplot-Regel markiert {b} Punkt(e), die z-Wert-Regel {z} (jeweils andere).',
			bound:
				' Bei n = {n} kann |z| höchstens (n − 1)/√n = {max} werden, also ist k = {k} {verdict}.',
			boundNever: 'nicht erreichbar',
			boundPossible: 'kaum erreichbar'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let values = $state([...DEFAULT]);
	let rule = $state<'box' | 'z'>('box');
	let k = $state(3);

	// The x-axis grows in steps. While dragging it only expands (when a dot reaches the edge),
	// and it fits itself again after release, so a dot never runs away from the pointer.
	let tier = $state(TIERS[0]);
	let dragging = $state(false);
	const fitTier = (m: number, slack: number) =>
		TIERS.find((tr) => m <= tr * slack) ?? TIERS[TIERS.length - 1];
	$effect(() => {
		const m = values.length ? Math.max(...values) : 0;
		const current = untrack(() => tier);
		if (dragging) {
			if (m >= current) tier = TIERS.find((tr) => tr > m) ?? current;
		} else {
			tier = fitTier(m, 0.92);
		}
	});

	const n = $derived(values.length);
	const ready = $derived(n >= 4);
	const box = $derived(ready ? boxStats(values) : undefined);
	const mu = $derived(ready ? mean(values) : NaN);
	const s = $derived(ready ? sd(values) : NaN);
	const maxZ = $derived(ready ? Math.max(...values.map((v) => Math.abs(v - mu) / s)) : NaN);
	const zBound = $derived((n - 1) / Math.sqrt(n));

	const isBox = (v: number) => !!box && (v < box.lowerFence || v > box.upperFence);
	const isZ = (v: number) => ready && s > 0 && Math.abs(v - mu) / s > k;
	const boxCount = $derived(values.filter(isBox).length);
	const zCount = $derived(values.filter(isZ).length);
	const flagged = (v: number) => (rule === 'box' ? isBox(v) : isZ(v));
	const flaggedCount = $derived(rule === 'box' ? boxCount : zCount);
	const sameSets = $derived(values.every((v) => isBox(v) === isZ(v)));

	const measures = [
		{ key: 'mMean', f: (xs: number[]) => mean(xs) },
		{ key: 'mMedian', f: (xs: number[]) => median(xs) },
		{ key: 'mSd', f: (xs: number[]) => sd(xs) },
		{ key: 'mIqr', f: (xs: number[]) => quantile(xs, 0.75) - quantile(xs, 0.25) }
	] as const;
	const rows = $derived.by(() => {
		if (!ready) return [];
		const kept = values.filter((v) => !flagged(v));
		return measures.map((m) => {
			const a = m.f(values);
			const b = kept.length >= 2 ? m.f(kept) : NaN;
			return { key: m.key, a, b, rel: (b - a) / Math.abs(a) };
		});
	});
	const maxRel = $derived(
		Math.max(0.0001, ...rows.map((r) => (isNaN(r.rel) ? 0 : Math.abs(r.rel))))
	);

	const num = (v: number) => fmt(lang, v, Math.abs(v) < 100 ? 1 : 0);
	const pct = (v: number) =>
		`${v > 0 ? '+' : v < 0 ? '−' : ''}${fmt(lang, Math.abs(v) * 100, Math.abs(v) < 0.1 ? 1 : 0)} %`;

	const note = $derived.by(() => {
		if (!ready) return '';
		const base = { b: boxCount, z: zCount, c: boxCount, m: fmt(lang, maxZ, 2) };
		let msg: string;
		if (boxCount === 0 && zCount === 0) msg = L.noteNone;
		else if (sameSets) msg = fill(L.noteSame, base);
		else if (zCount === 0) msg = fill(L.noteBoxOnly, base);
		else if (boxCount === 0) msg = fill(L.noteZOnly, base);
		else msg = fill(L.noteDiff, base);
		if (rule === 'z' && zBound <= k + 0.5) {
			msg += fill(L.bound, {
				n,
				max: fmt(lang, zBound, 2),
				k: fmt(lang, k, 1),
				verdict: zBound <= k ? L.boundNever : L.boundPossible
			});
		}
		return msg;
	});

	const legendItems = $derived([
		{ label: L.dotsNormal, color: 'var(--series-1)', kind: 'dot' as const },
		{ label: L.dotsFlagged, color: 'var(--critical)', kind: 'dot' as const },
		{ label: L.mean, color: 'var(--ink-2)', dashed: true },
		rule === 'box'
			? { label: L.fences, color: 'var(--muted)', dashed: true }
			: {
					label: fill(L.band, { k: fmt(lang, k, 1) }),
					color: 'var(--series-2)',
					kind: 'swatch' as const,
					opacity: 0.2
				}
	]);

	const ruleOptions = $derived([
		{ value: 'box' as const, label: L.ruleBox },
		{ value: 'z' as const, label: L.ruleZ }
	]);

	const reset = () => {
		values = [...DEFAULT];
		rule = 'box';
		k = 3;
	};
</script>

<div class="panel sim">
	<div class="controls">
		<div class="rule">
			<span class="label">{L.rule}</span>
			<SegmentedControl label={L.rule} options={ruleOptions} bind:value={rule} />
		</div>
		{#if rule === 'z'}
			<Slider
				label={L.threshold}
				bind:value={k}
				min={1.5}
				max={4}
				step={0.5}
				format={(v) => fmt(lang, v, 1)}
			/>
		{/if}
	</div>

	<div class="buttons">
		<Button onclick={() => (values = [...values, TYPO])}>
			{fill(L.addTypo, { v: TYPO.toLocaleString(lang) })}
		</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
		<span class="hint">{L.hint}</span>
	</div>

	<Legend items={legendItems} />

	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		onpointerdowncapture={() => (dragging = true)}
		onpointerup={() => (dragging = false)}
		onpointercancel={() => (dragging = false)}
	>
		<Chart label={L.chart} height={330} margin={{ top: 12, right: 24, bottom: 44, left: 24 }}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([0, tier]).range([0, innerWidth])}
				{@const dotsH = innerHeight - 58}
				{@const clampX = (v: number) => Math.min(tier, Math.max(0, v))}
				<AxisX
					scale={x}
					{innerHeight}
					label={L.axis}
					ticks={tier <= 500 ? 5 : 8}
					format={(v) => v.toLocaleString(lang)}
				/>
				{#if ready && rule === 'z'}
					{@const a = x(clampX(mu - k * s))}
					{@const b = x(clampX(mu + k * s))}
					<rect
						x={a}
						y={0}
						width={Math.max(0, b - a)}
						height={innerHeight}
						fill="var(--series-2)"
						fill-opacity="0.14"
					/>
					{#each [a, b] as e, i (i)}
						<line
							x1={e}
							x2={e}
							y1={0}
							y2={innerHeight}
							stroke="var(--series-2)"
							stroke-width="1.5"
						/>
					{/each}
				{/if}
				{#if ready}
					<RuleX value={clampX(mu)} xScale={x} {innerHeight} label="{L.mean} {num(mu)}" />
				{/if}
				{#if box && rule === 'box'}
					<BoxPlot stats={box} xScale={x} y={dotsH + 30} showFences />
				{/if}
				<DraggableDots
					bind:values
					xScale={x}
					{innerWidth}
					innerHeight={dotsH}
					radius={5}
					step={5}
					addOnClick
					removable
					highlight={flagged}
					highlightColor="var(--critical)"
					describe={(v) => `${v.toLocaleString(lang)} ${L.ms}`}
				/>
			{/snippet}
		</Chart>
	</div>

	{#if ready && box}
		<p class="info tabular">
			{#if rule === 'box'}
				{fill(L.fenceLine, { a: num(box.lowerFence), b: num(box.upperFence) })}
			{:else}
				{fill(L.bandLine, {
					k: fmt(lang, k, 1),
					a: num(mu - k * s),
					b: num(mu + k * s)
				})}
			{/if}
			{fill(L.flaggedCount, { c: flaggedCount, n })}
		</p>
		<p class="note" role="status">{note}</p>

		<section>
			<h3>{L.tableTitle}</h3>
			<div class="table-wrap">
				<table class="tabular">
					<thead>
						<tr>
							<th>{L.measure}</th>
							<th>{L.all}</th>
							<th>{L.without}</th>
							<th>{L.change}</th>
						</tr>
					</thead>
					<tbody>
						{#each rows as r (r.key)}
							<tr>
								<th scope="row">{L[r.key]}</th>
								<td>{num(r.a)} {L.ms}</td>
								<td>{flaggedCount ? `${num(r.b)} ${L.ms}` : '–'}</td>
								<td>
									{#if flaggedCount && !isNaN(r.rel)}
										<span class="rel">{r.rel < 0 ? '▼' : r.rel > 0 ? '▲' : '='} {pct(r.rel)}</span>
										<span class="bar" aria-hidden="true">
											<span style:width="{(Math.abs(r.rel) / maxRel) * 100}%"></span>
										</span>
									{:else}
										–
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			{#if !flaggedCount}
				<p class="info">{L.nothing}</p>
			{/if}
		</section>
	{:else}
		<p class="note">{L.tooFew}</p>
	{/if}
</div>

<PythonPanel code={python({ values, zThreshold: k })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 0.9rem;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.controls :global(.seg) {
		flex-wrap: wrap;
	}
	.rule {
		display: grid;
		gap: 0.25rem;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 0.6rem;
		align-items: center;
	}
	.hint {
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.info {
		margin: 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.note {
		margin: 0;
		padding: 0.5rem 0.75rem;
		background: var(--surface-2);
		border-radius: 8px;
		font-size: 0.9rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0 0 0.4rem;
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.88rem;
	}
	th,
	td {
		padding: 0.35rem 0.5rem;
		text-align: right;
		border-bottom: 1px solid var(--surface-2);
		vertical-align: top;
	}
	th:first-child {
		text-align: left;
		font-weight: 600;
	}
	thead th {
		color: var(--ink-2);
		font-weight: 600;
	}
	.rel {
		font-weight: 600;
		white-space: nowrap;
	}
	.bar {
		display: block;
		height: 6px;
		margin-top: 3px;
		background: var(--surface-2);
		border-radius: 3px;
		min-width: 60px;
	}
	.bar span {
		display: block;
		height: 100%;
		background: var(--series-2);
		border-radius: 3px;
		margin-left: auto;
	}
</style>
