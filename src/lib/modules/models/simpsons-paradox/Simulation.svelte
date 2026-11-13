<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import TrendReversal from './TrendReversal.svelte';
	import { python } from './python';

	const VISITORS = 10000;
	const DEFAULTS = {
		desktopA: 0.1,
		desktopB: 0.11,
		mobileA: 0.03,
		mobileB: 0.04,
		shareA: 0.8,
		shareB: 0.2
	};

	const text = {
		en: {
			example: 'Example',
			exAb: 'A/B test segments',
			exTrend: 'Trend reversal in a scatter plot',
			rateDA: 'Conversion rate A, desktop',
			rateDB: 'Conversion rate B, desktop',
			rateMA: 'Conversion rate A, mobile',
			rateMB: 'Conversion rate B, mobile',
			shareA: 'Share of A’s visitors on desktop',
			shareB: 'Share of B’s visitors on desktop',
			randomise: 'Randomise properly',
			segment: 'Segment',
			desktop: 'Desktop',
			mobile: 'Mobile',
			all: 'All visitors',
			variantA: 'A · control',
			variantB: 'B · variant',
			visitors: 'Visitors',
			conversions: 'Conv.',
			rate: 'Rate',
			winner: 'Higher rate',
			tie: 'tie',
			trafficShare: '{p} of traffic',
			eachNote: '{n} per variant',
			paradox: '{w} wins in every segment but loses overall.',
			paradoxHint:
				'The segments are mixed differently: the pooled rates compare mostly-desktop visitors with mostly-mobile visitors.',
			consistent: 'No reversal: the pooled result agrees with both segments.',
			mixed: 'The segments disagree with each other, so there is no clear reversal.',
			formula: 'Pooled rate of {v} = {w1} × {r1} + {w2} × {r2} = {p}',
			axis: 'Conversion rate',
			chart:
				'Conversion rates of A and B for desktop, mobile and all visitors together, with the traffic share of each variant per segment',
			visitorsTip: '{n} visitors',
			shareTip: '{s} % of {v}’s traffic'
		},
		de: {
			example: 'Beispiel',
			exAb: 'A/B-Test-Segmente',
			exTrend: 'Trendumkehr im Streudiagramm',
			rateDA: 'Conversion-Rate A, Desktop',
			rateDB: 'Conversion-Rate B, Desktop',
			rateMA: 'Conversion-Rate A, Mobil',
			rateMB: 'Conversion-Rate B, Mobil',
			shareA: 'Anteil von A-Besuchern am Desktop',
			shareB: 'Anteil von B-Besuchern am Desktop',
			randomise: 'Sauber randomisieren',
			segment: 'Segment',
			desktop: 'Desktop',
			mobile: 'Mobil',
			all: 'Alle Besucher',
			variantA: 'A · Kontrolle',
			variantB: 'B · Variante',
			visitors: 'Besucher',
			conversions: 'Conv.',
			rate: 'Rate',
			winner: 'Höhere Rate',
			tie: 'Gleichstand',
			trafficShare: '{p} des Traffics',
			eachNote: '{n} pro Variante',
			paradox: '{w} gewinnt in jedem Segment, verliert aber insgesamt.',
			paradoxHint:
				'Die Segmente sind unterschiedlich gemischt: Die Gesamtraten vergleichen überwiegend Desktop-Besucher mit überwiegend Mobil-Besuchern.',
			consistent: 'Keine Umkehr: Das Gesamtergebnis passt zu beiden Segmenten.',
			mixed: 'Die Segmente widersprechen sich, es gibt also keine klare Umkehr.',
			formula: 'Gesamtrate von {v} = {w1} × {r1} + {w2} × {r2} = {p}',
			axis: 'Conversion-Rate',
			chart:
				'Conversion-Raten von A und B für Desktop, Mobil und alle Besucher zusammen, mit dem Traffic-Anteil jeder Variante pro Segment',
			visitorsTip: '{n} Besucher',
			shareTip: '{s} % des Traffics von {v}'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let example = $state<'ab' | 'trend'>('ab');
	let trendCode = $state('');
	const exampleOptions = $derived([
		{ value: 'ab' as const, label: L.exAb },
		{ value: 'trend' as const, label: L.exTrend }
	]);

	let desktopA = $state(DEFAULTS.desktopA);
	let desktopB = $state(DEFAULTS.desktopB);
	let mobileA = $state(DEFAULTS.mobileA);
	let mobileB = $state(DEFAULTS.mobileB);
	let shareA = $state(DEFAULTS.shareA);
	let shareB = $state(DEFAULTS.shareB);
	let hover = $state<string | null>(null);

	function reset() {
		({ desktopA, desktopB, mobileA, mobileB, shareA, shareB } = DEFAULTS);
	}
	function randomise() {
		shareA = 0.5;
		shareB = 0.5;
	}

	// Round to whole percent / whole visitors so the sliders' decimals never leak into the counts.
	const r2 = (v: number) => Math.round(v * 100) / 100;
	const pct = (v: number, digits?: number) => {
		const d = digits ?? (Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 ? 0 : 1);
		return `${fmt(lang, v * 100, d)} %`;
	};
	const num = (n: number) => n.toLocaleString(lang);

	type Variant = 'A' | 'B';
	interface Cell {
		n: number;
		conv: number;
		rate: number;
	}
	interface Row {
		key: 'desktop' | 'mobile' | 'all';
		label: string;
		A: Cell;
		B: Cell;
		winner: Variant | 'tie';
	}

	const cell = (n: number, rate: number): Cell => {
		const conv = Math.round(n * rate);
		return { n, conv, rate: n ? conv / n : 0 };
	};
	const pooled = (a: Cell, b: Cell): Cell => {
		const n = a.n + b.n;
		const conv = a.conv + b.conv;
		return { n, conv, rate: conv / n };
	};
	const winnerOf = (a: Cell, b: Cell): Variant | 'tie' =>
		Math.abs(a.rate - b.rate) < 1e-12 ? 'tie' : b.rate > a.rate ? 'B' : 'A';

	const rows = $derived.by<Row[]>(() => {
		const sa = r2(shareA);
		const sb = r2(shareB);
		const dA = cell(Math.round(VISITORS * sa), desktopA);
		const dB = cell(Math.round(VISITORS * sb), desktopB);
		const mA = cell(VISITORS - dA.n, mobileA);
		const mB = cell(VISITORS - dB.n, mobileB);
		const allA = pooled(dA, mA);
		const allB = pooled(dB, mB);
		return [
			{ key: 'desktop', label: L.desktop, A: dA, B: dB, winner: winnerOf(dA, dB) },
			{ key: 'mobile', label: L.mobile, A: mA, B: mB, winner: winnerOf(mA, mB) },
			{ key: 'all', label: L.all, A: allA, B: allB, winner: winnerOf(allA, allB) }
		];
	});

	const verdict = $derived.by(() => {
		const [d, m, all] = rows;
		if (d.winner !== 'tie' && d.winner === m.winner) {
			if (all.winner !== 'tie' && all.winner !== d.winner)
				return { kind: 'paradox' as const, winner: d.winner };
			return { kind: 'consistent' as const };
		}
		return { kind: 'mixed' as const };
	});

	const share = (row: Row, v: Variant) => row[v].n / VISITORS;
	const explain = $derived.by(() =>
		(['A', 'B'] as const).map((v) => {
			const d = rows[0][v];
			const m = rows[1][v];
			// Weights are shown exactly as the sliders define them.
			return fill(L.formula, {
				v,
				w1: pct(d.n / VISITORS, 0),
				r1: pct(d.rate),
				w2: pct(m.n / VISITORS, 0),
				r2: pct(m.rate),
				p: pct(rows[2][v].rate)
			});
		})
	);

	const yMax = $derived(Math.max(...rows.flatMap((r) => [r.A.rate, r.B.rate])) * 1.2 + 0.005);

	const legendItems = $derived([
		{ label: L.variantA, color: 'var(--series-1)', kind: 'swatch' as const },
		{ label: L.variantB, color: 'var(--series-2)', kind: 'swatch' as const }
	]);
	const ariaPct = pct;
</script>

<div class="panel sim">
	<div class="example">
		<SegmentedControl label={L.example} options={exampleOptions} bind:value={example} />
	</div>

	{#if example === 'trend'}
		<TrendReversal bind:code={trendCode} />
	{:else}
		<div class="controls">
			<Slider
				label={L.rateDA}
				bind:value={desktopA}
				min={0.01}
				max={0.3}
				step={0.01}
				format={(v) => pct(r2(v))}
			/>
			<Slider
				label={L.rateDB}
				bind:value={desktopB}
				min={0.01}
				max={0.3}
				step={0.01}
				format={(v) => pct(r2(v))}
			/>
			<Slider
				label={L.rateMA}
				bind:value={mobileA}
				min={0.01}
				max={0.3}
				step={0.01}
				format={(v) => pct(r2(v))}
			/>
			<Slider
				label={L.rateMB}
				bind:value={mobileB}
				min={0.01}
				max={0.3}
				step={0.01}
				format={(v) => pct(r2(v))}
			/>
			<Slider
				label={L.shareA}
				bind:value={shareA}
				min={0.05}
				max={0.95}
				step={0.05}
				format={(v) => pct(r2(v), 0)}
			/>
			<Slider
				label={L.shareB}
				bind:value={shareB}
				min={0.05}
				max={0.95}
				step={0.05}
				format={(v) => pct(r2(v), 0)}
			/>
		</div>

		<div class="buttons">
			<Button variant="primary" onclick={randomise}>{L.randomise}</Button>
			<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
		</div>

		<div class="table-wrap">
			<table class="tabular">
				<thead>
					<tr>
						<th rowspan="2" scope="col">{L.segment}</th>
						<th colspan="3" scope="colgroup"
							><span class="swatch" style:background="var(--series-1)"></span>{L.variantA}</th
						>
						<th colspan="3" scope="colgroup"
							><span class="swatch" style:background="var(--series-2)"></span>{L.variantB}</th
						>
						<th rowspan="2" scope="col">{L.winner}</th>
					</tr>
					<tr class="sub">
						<th scope="col">{L.visitors}</th>
						<th scope="col">{L.conversions}</th>
						<th scope="col">{L.rate}</th>
						<th scope="col">{L.visitors}</th>
						<th scope="col">{L.conversions}</th>
						<th scope="col">{L.rate}</th>
					</tr>
				</thead>
				<tbody>
					{#each rows as row (row.key)}
						<tr
							class:total={row.key === 'all'}
							class:flip={row.key === 'all' && verdict.kind === 'paradox'}
						>
							<th scope="row">{row.label}</th>
							<td>{num(row.A.n)}</td>
							<td>{num(row.A.conv)}</td>
							<td class="rate">{pct(row.A.rate, 2)}</td>
							<td>{num(row.B.n)}</td>
							<td>{num(row.B.conv)}</td>
							<td class="rate">{pct(row.B.rate, 2)}</td>
							<td class="win">
								{#if row.winner === 'tie'}
									<span class="muted">{L.tie}</span>
								{:else}
									<span aria-hidden="true">✓</span>
									<span
										class="swatch"
										style:background={row.winner === 'A' ? 'var(--series-1)' : 'var(--series-2)'}
									></span>{row.winner}
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<div class="note" class:alert={verdict.kind === 'paradox'} role="status">
			{#if verdict.kind === 'paradox'}
				<p class="headline">
					<span aria-hidden="true">⚠</span>
					{fill(L.paradox, { w: verdict.winner })}
				</p>
				<p>{L.paradoxHint}</p>
			{:else if verdict.kind === 'consistent'}
				<p class="headline"><span aria-hidden="true">✓</span> {L.consistent}</p>
			{:else}
				<p class="headline">{L.mixed}</p>
			{/if}
		</div>

		<Legend items={legendItems} />

		<Chart label={L.chart} height={320} margin={{ top: 22, right: 8, bottom: 62, left: 48 }}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
				{@const gw = innerWidth / 3}
				{@const bw = Math.min(46, gw * 0.32)}
				<AxisY scale={y} {innerWidth} label={L.axis} format={(v) => pct(v, 0)} />
				<line x1={gw} x2={gw} y1={0} y2={innerHeight + 52} class="sep" />
				<line x1={2 * gw} x2={2 * gw} y1={0} y2={innerHeight + 52} class="sep strong" />
				{#each rows as row, i (row.key)}
					{@const cx = gw * i + gw / 2}
					{#each ['A', 'B'] as const as v, j (v)}
						{@const bx = cx + (j === 0 ? -bw - 2 : 2)}
						{@const h = innerHeight - y(row[v].rate)}
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<g
							onpointerenter={() => (hover = `${row.key}-${v}`)}
							onpointerleave={() => (hover = null)}
							class="bar"
							class:dim={hover !== null && hover !== `${row.key}-${v}`}
						>
							<rect
								x={bx}
								y={y(row[v].rate)}
								width={bw}
								height={h}
								rx={2}
								fill={v === 'A' ? 'var(--series-1)' : 'var(--series-2)'}
							/>
							<text x={bx + bw / 2} y={y(row[v].rate) - 5} class="val" text-anchor="middle">
								{ariaPct(row[v].rate)}
							</text>
						</g>
					{/each}
					<text x={cx} y={innerHeight + 18} class="seg" text-anchor="middle">{row.label}</text>
					{#if row.key === 'all'}
						<text x={cx} y={innerHeight + 35} class="share" text-anchor="middle">
							{fill(L.eachNote, { n: num(VISITORS) })}
						</text>
					{:else}
						<text x={cx} y={innerHeight + 35} class="share" text-anchor="middle">
							A: {fill(L.trafficShare, { p: pct(share(row, 'A'), 0) })}
						</text>
						<text x={cx} y={innerHeight + 50} class="share" text-anchor="middle">
							B: {fill(L.trafficShare, { p: pct(share(row, 'B'), 0) })}
						</text>
					{/if}
				{/each}
				{#if hover}
					{@const [k, v] = hover.split('-') as [string, Variant]}
					{@const i = rows.findIndex((r) => r.key === k)}
					{@const row = rows[i]}
					{@const bx = gw * i + gw / 2 + (v === 'A' ? -bw / 2 - 2 : bw / 2 + 2)}
					<Tooltip
						x={bx}
						y={y(row[v].rate)}
						{innerWidth}
						lines={[
							`${v} · ${row.label}`,
							`${pct(row[v].rate, 2)} (${num(row[v].conv)} / ${num(row[v].n)})`,
							row.key === 'all'
								? fill(L.visitorsTip, { n: num(row[v].n) })
								: fill(L.shareTip, { s: fmt(lang, share(row, v) * 100, 0), v })
						]}
					/>
				{/if}
			{/snippet}
		</Chart>

		<div class="explain tabular">
			{#each explain as line, i (i)}
				<p class:b={i === 1}>{line}</p>
			{/each}
		</div>
	{/if}
</div>

<PythonPanel
	code={example === 'trend'
		? trendCode
		: python({
				example: 'ab',
				rates: {
					desktopA: r2(desktopA),
					desktopB: r2(desktopB),
					mobileA: r2(mobileA),
					mobileB: r2(mobileB)
				},
				shareA: r2(shareA),
				shareB: r2(shareB),
				visitors: VISITORS
			})}
/>

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.example {
		display: flex;
		flex-wrap: wrap;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
		gap: 0.75rem 1.5rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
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
		white-space: nowrap;
		border-bottom: 1px solid var(--border);
	}
	thead th {
		font-weight: 600;
	}
	thead th[colspan] {
		text-align: center;
	}
	thead tr.sub th {
		font-weight: 400;
		color: var(--ink-2);
		font-size: 0.8rem;
	}
	th:first-child,
	td:first-child {
		text-align: left;
	}
	tbody th {
		font-weight: 600;
	}
	td.rate {
		font-weight: 700;
	}
	td.win {
		font-weight: 700;
		text-align: left;
	}
	.muted {
		color: var(--ink-2);
		font-weight: 400;
	}
	.swatch {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 3px;
		margin: 0 0.3rem 0 0.15rem;
	}
	tr.total th,
	tr.total td {
		border-top: 2px solid var(--axis);
		background: var(--surface-2);
	}
	tr.flip th,
	tr.flip td {
		background: color-mix(in srgb, var(--critical) 12%, var(--surface));
	}
	.note {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
		border-left: 4px solid var(--border);
		font-size: 0.9rem;
	}
	.note p {
		margin: 0;
	}
	.note p + p {
		margin-top: 0.25rem;
		color: var(--ink-2);
	}
	.note .headline {
		font-weight: 700;
	}
	.note.alert {
		border-left-color: var(--critical);
	}
	.note.alert .headline {
		color: var(--critical);
	}
	.sep {
		stroke: var(--border);
		stroke-dasharray: 3 3;
	}
	.sep.strong {
		stroke: var(--axis);
		stroke-dasharray: none;
	}
	.bar {
		transition: opacity 0.1s;
	}
	.bar.dim {
		opacity: 0.55;
	}
	.val {
		font-size: 12px;
		font-weight: 600;
		fill: var(--ink);
	}
	.seg {
		font-size: 13px;
		font-weight: 600;
		fill: var(--ink);
	}
	.share {
		font-size: 11px;
		fill: var(--ink-2);
	}
	.explain p {
		margin: 0;
		font-size: 0.92rem;
	}
	.explain p + p {
		margin-top: 0.2rem;
	}
</style>
