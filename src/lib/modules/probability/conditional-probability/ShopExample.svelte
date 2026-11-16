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
	import ExampleSwitch from './ExampleSwitch.svelte';
	import { python } from './python';

	let { example = $bindable() }: { example: 'shop' | 'cards' | 'monty' } = $props();

	const TOTAL = 1000;
	const DEFAULTS = { share: 60, rateM: 3, rateD: 6 };

	type Cond = 'none' | 'mobile' | 'desktop' | 'bought' | 'not';
	// Cell index: 0 = mobile & bought, 1 = mobile & not, 2 = desktop & bought, 3 = desktop & not
	const cellDevice = [0, 0, 1, 1];
	const cellBought = [true, false, true, false];

	const text = {
		en: {
			share: 'Share of mobile visitors',
			rateM: 'Purchase rate on mobile',
			rateD: 'Purchase rate on desktop',
			indep: 'Make them independent',
			cond: 'Condition on',
			condLabel: 'Condition on (restrict attention to)',
			none: 'nothing',
			mobile: 'mobile',
			desktop: 'desktop',
			bought: 'bought',
			notBought: 'didn’t buy',
			colBought: 'Bought',
			colNot: 'Didn’t buy',
			total: 'Total',
			rowMobile: 'Mobile',
			rowDesktop: 'Desktop',
			tableCaption: 'Two-way table of 1,000 visitors by device and purchase',
			tableNote:
				'Expected counts for 1,000 visitors, rounded to whole visitors. Orange percentages are shares within the selection.',
			sumNone: 'No condition: all {n} visitors count, and the four cells add up to 100 %.',
			sumMobile: 'Among the {n} mobile visitors, {p} bought something.',
			sumDesktop: 'Among the {n} desktop visitors, {p} bought something.',
			sumBought: 'Among the {n} visitors who bought something, {p} used a mobile device.',
			sumNot: 'Among the {n} visitors who didn’t buy, {p} used a mobile device.',
			sumEmpty: 'Nobody is in this selection, so the shares are undefined.',
			mosaicTitle:
				'Mosaic plot: column width = share of visitors per device, height = share within the device',
			yAxis: 'Share within device',
			chart:
				'Mosaic plot of device and purchase: column widths show the device shares, segment heights the purchase share within each device',
			tipCount: '≈ {n} of 1,000 visitors',
			tipJoint: 'P(both) = {p}',
			tipCond: 'Within {d}: {p}',
			formulas: 'The probabilities behind the table',
			pBought: 'P(bought)',
			pBM: 'P(bought | mobile)',
			pBD: 'P(bought | desktop)',
			pMB: 'P(mobile | bought)',
			notDefined: 'undefined',
			compare: 'These are different questions.',
			compareText:
				'P(bought | mobile) = {a} answers “how many mobile visitors buy?”, P(mobile | bought) = {b} answers “how many buyers are on mobile?”.',
			verdict: 'Independent? Is P(bought | mobile) = P(bought)?',
			verdictYes: '✓ Yes: {a} = {b}. The device tells you nothing about buying.',
			verdictNo: '✗ No: {a} ≠ {b}. Knowing the device changes the chance of a purchase.',
			verdictUndef: '✓ Yes: nobody buys, so the device makes no difference.',
			legBought: 'bought',
			legNot: 'didn’t buy'
		},
		de: {
			share: 'Anteil mobiler Besucher',
			rateM: 'Kaufquote auf Mobilgeräten',
			rateD: 'Kaufquote am Desktop',
			indep: 'Unabhängig machen',
			cond: 'Bedingung',
			condLabel: 'Bedingung (betrachte nur …)',
			none: 'keine',
			mobile: 'mobil',
			desktop: 'Desktop',
			bought: 'gekauft',
			notBought: 'nicht gekauft',
			colBought: 'Gekauft',
			colNot: 'Nicht gekauft',
			total: 'Gesamt',
			rowMobile: 'Mobil',
			rowDesktop: 'Desktop',
			tableCaption: 'Kreuztabelle von 1.000 Besuchern nach Gerät und Kauf',
			tableNote:
				'Erwartete Anzahlen für 1.000 Besucher, auf ganze Besucher gerundet. Orange Prozentwerte sind Anteile innerhalb der Auswahl.',
			sumNone: 'Keine Bedingung: Alle {n} Besucher zählen, die vier Zellen ergeben zusammen 100 %.',
			sumMobile: 'Von den {n} mobilen Besuchern haben {p} etwas gekauft.',
			sumDesktop: 'Von den {n} Desktop-Besuchern haben {p} etwas gekauft.',
			sumBought: 'Von den {n} Besuchern, die etwas gekauft haben, nutzten {p} ein Mobilgerät.',
			sumNot: 'Von den {n} Besuchern, die nichts gekauft haben, nutzten {p} ein Mobilgerät.',
			sumEmpty: 'Niemand gehört zu dieser Auswahl, die Anteile sind daher nicht definiert.',
			mosaicTitle:
				'Mosaikplot: Spaltenbreite = Anteil der Besucher je Gerät, Höhe = Anteil innerhalb des Geräts',
			yAxis: 'Anteil innerhalb des Geräts',
			chart:
				'Mosaikplot von Gerät und Kauf: Die Spaltenbreiten zeigen die Geräteanteile, die Segmenthöhen den Kaufanteil innerhalb jedes Geräts',
			tipCount: '≈ {n} von 1.000 Besuchern',
			tipJoint: 'P(beides) = {p}',
			tipCond: 'Innerhalb von {d}: {p}',
			formulas: 'Die Wahrscheinlichkeiten hinter der Tabelle',
			pBought: 'P(gekauft)',
			pBM: 'P(gekauft | mobil)',
			pBD: 'P(gekauft | Desktop)',
			pMB: 'P(mobil | gekauft)',
			notDefined: 'nicht definiert',
			compare: 'Das sind verschiedene Fragen.',
			compareText:
				'P(gekauft | mobil) = {a} beantwortet „Wie viele mobile Besucher kaufen?“, P(mobil | gekauft) = {b} beantwortet „Wie viele Käufer sind mobil unterwegs?“.',
			verdict: 'Unabhängig? Gilt P(gekauft | mobil) = P(gekauft)?',
			verdictYes: '✓ Ja: {a} = {b}. Das Gerät sagt nichts darüber, ob gekauft wird.',
			verdictNo: '✗ Nein: {a} ≠ {b}. Wer das Gerät kennt, kennt eine andere Kaufchance.',
			verdictUndef: '✓ Ja: Niemand kauft, das Gerät macht also keinen Unterschied.',
			legBought: 'gekauft',
			legNot: 'nicht gekauft'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number) => `${fmt(lang, v * 100, 1)} %`;
	const num = (v: number) => v.toLocaleString(lang);

	let share = $state(DEFAULTS.share);
	let rateM = $state(DEFAULTS.rateM);
	let rateD = $state(DEFAULTS.rateD);
	let cond = $state<Cond>('none');
	let hover = $state<number | null>(null);

	function reset() {
		share = DEFAULTS.share;
		rateM = DEFAULTS.rateM;
		rateD = DEFAULTS.rateD;
		cond = 'none';
	}

	// Equal rates, keeping the overall purchase rate (rounded to the slider step)
	function makeIndependent() {
		const v = Math.round(((rateM * share + rateD * (100 - share)) / 100) * 2) / 2;
		rateM = v;
		rateD = v;
	}

	// Exact joint probabilities and expected counts (largest-remainder rounding so they sum to 1 000)
	const pM = $derived(share / 100);
	const joint = $derived([
		pM * (rateM / 100),
		pM * (1 - rateM / 100),
		(1 - pM) * (rateD / 100),
		(1 - pM) * (1 - rateD / 100)
	]);
	const counts = $derived.by(() => {
		const exact = joint.map((p) => p * TOTAL);
		const out = exact.map(Math.floor);
		let extra = TOTAL - out.reduce((a, b) => a + b, 0);
		const order = exact.map((e, i) => [e - out[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
		for (const [, i] of order) {
			if (extra-- <= 0) break;
			out[i]++;
		}
		return out;
	});

	const pBought = $derived(joint[0] + joint[2]);
	const pBM = $derived(rateM / 100);
	const pBD = $derived(rateD / 100);
	const pMB = $derived(pBought > 0 ? joint[0] / pBought : null);
	const independent = $derived(rateM === rateD);

	function active(i: number) {
		return (
			cond === 'none' ||
			(cond === 'mobile' && cellDevice[i] === 0) ||
			(cond === 'desktop' && cellDevice[i] === 1) ||
			(cond === 'bought' && cellBought[i]) ||
			(cond === 'not' && !cellBought[i])
		);
	}
	const selProb = $derived(joint.reduce((s, p, i) => s + (active(i) ? p : 0), 0));
	const selCount = $derived(counts.reduce((s, c, i) => s + (active(i) ? c : 0), 0));
	const cellShare = (i: number) => (selProb > 0 ? joint[i] / selProb : 0);

	const summary = $derived.by(() => {
		if (cond === 'none') return fill(L.sumNone, { n: num(TOTAL) });
		if (selProb === 0) return L.sumEmpty;
		const n = num(selCount);
		if (cond === 'mobile') return fill(L.sumMobile, { n, p: pct(cellShare(0)) });
		if (cond === 'desktop') return fill(L.sumDesktop, { n, p: pct(cellShare(2)) });
		const mobileShare = cellShare(cond === 'bought' ? 0 : 1);
		return fill(cond === 'bought' ? L.sumBought : L.sumNot, { n, p: pct(mobileShare) });
	});

	const condOptions = $derived(
		(['none', 'mobile', 'desktop', 'bought', 'not'] as Cond[]).map((v) => ({
			value: v,
			label: v === 'not' ? L.notBought : L[v]
		}))
	);

	const cellName = (i: number) =>
		`${cellDevice[i] === 0 ? L.rowMobile : L.rowDesktop}, ${cellBought[i] ? L.legBought : L.legNot}`;

	// Mosaic geometry: columns = devices, segments = bought (bottom) / didn't buy (top)
	const GAP = 3;
	function rects(w: number, h: number) {
		const wM = pM * (w - GAP);
		const ws = [wM, w - GAP - wM];
		const xs = [0, wM + GAP];
		const rates = [rateM / 100, rateD / 100];
		return [0, 1, 2, 3].map((i) => {
			const d = cellDevice[i];
			const bought = cellBought[i];
			const segH = (bought ? rates[d] : 1 - rates[d]) * h;
			return { i, x: xs[d], w: ws[d], y: bought ? h - segH : 0, h: segH, cx: xs[d] + ws[d] / 2 };
		});
	}

	const calc = $derived([
		{
			key: 'pBought',
			label: L.pBought,
			expr: `${pct(joint[0])} + ${pct(joint[2])}`,
			value: pct(pBought),
			highlight: false
		},
		{
			key: 'pBM',
			label: L.pBM,
			expr: `${pct(joint[0])} / ${pct(pM)}`,
			value: pct(pBM),
			highlight: true
		},
		{
			key: 'pBD',
			label: L.pBD,
			expr: `${pct(joint[2])} / ${pct(1 - pM)}`,
			value: pct(pBD),
			highlight: false
		},
		{
			key: 'pMB',
			label: L.pMB,
			expr: `${pct(joint[0])} / ${pct(pBought)}`,
			value: pMB === null ? L.notDefined : pct(pMB),
			highlight: true
		}
	]);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<div class="controls">
		<Slider
			label={L.share}
			bind:value={share}
			min={10}
			max={90}
			step={1}
			format={(v) => `${v} %`}
		/>
		<Slider
			label={L.rateM}
			bind:value={rateM}
			min={0}
			max={30}
			step={0.5}
			format={(v) => `${fmt(lang, v, 1)} %`}
		/>
		<Slider
			label={L.rateD}
			bind:value={rateD}
			min={0}
			max={30}
			step={0.5}
			format={(v) => `${fmt(lang, v, 1)} %`}
		/>
	</div>
	<div class="buttons">
		<Button onclick={makeIndependent}>{L.indep}</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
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
					<th scope="col">{L.colBought}</th>
					<th scope="col">{L.colNot}</th>
					<th scope="col">{L.total}</th>
				</tr>
			</thead>
			<tbody>
				{#each [0, 1] as d (d)}
					<tr>
						<th scope="row">{d === 0 ? L.rowMobile : L.rowDesktop}</th>
						{#each [2 * d, 2 * d + 1] as i (i)}
							<td
								class="cell"
								class:off={!active(i)}
								class:hl={hover === i}
								onpointerenter={() => (hover = i)}
								onpointerleave={() => (hover = null)}
							>
								{num(counts[i])}
								{#if cond !== 'none' && active(i)}<small>{pct(cellShare(i))}</small>{/if}
							</td>
						{/each}
						<td
							class="tot"
							class:off={cond !== 'none' && cond !== (d === 0 ? 'mobile' : 'desktop')}
						>
							{num(counts[2 * d] + counts[2 * d + 1])}
						</td>
					</tr>
				{/each}
			</tbody>
			<tfoot>
				<tr>
					<th scope="row">{L.total}</th>
					<td class="tot" class:off={cond !== 'none' && cond !== 'bought'}>
						{num(counts[0] + counts[2])}
					</td>
					<td class="tot" class:off={cond !== 'none' && cond !== 'not'}>
						{num(counts[1] + counts[3])}
					</td>
					<td class="tot">{num(TOTAL)}</td>
				</tr>
			</tfoot>
		</table>
	</div>
	<p class="note">{L.tableNote}</p>
	<p class="summary" role="status">{summary}</p>

	<h3 class="sub">{L.mosaicTitle}</h3>
	<Legend
		items={[
			{ label: L.legBought, color: 'var(--series-2)', kind: 'swatch', opacity: 0.9 },
			{ label: L.legNot, color: 'var(--series-1)', kind: 'swatch', opacity: 0.4 }
		]}
	/>
	<Chart label={L.chart} height={300} margin={{ top: 40, right: 12, bottom: 12, left: 68 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
			{@const rs = rects(innerWidth, innerHeight)}
			<AxisY
				scale={y}
				{innerWidth}
				ticks={5}
				grid={false}
				label={L.yAxis}
				format={(v) => `${fmt(lang, v * 100, 0)} %`}
			/>
			{#each [0, 1] as d (d)}
				{@const r = rs[2 * d]}
				<text x={r.cx} y={-24} text-anchor="middle" class="colhead">
					{d === 0 ? L.rowMobile : L.rowDesktop}
				</text>
				<text x={r.cx} y={-9} text-anchor="middle" class="colshare">
					{pct(d === 0 ? pM : 1 - pM)}
				</text>
			{/each}
			{#each rs as r (r.i)}
				<rect
					x={r.x}
					y={r.y}
					width={r.w}
					height={r.h}
					fill={cellBought[r.i] ? 'var(--series-2)' : 'var(--series-1)'}
					fill-opacity={cellBought[r.i] ? (active(r.i) ? 0.9 : 0.18) : active(r.i) ? 0.4 : 0.08}
					stroke={hover === r.i ? 'var(--ink)' : 'var(--surface)'}
					stroke-width={hover === r.i ? 2 : 1}
					role="img"
					aria-label={cellName(r.i)}
					onpointerenter={() => (hover = r.i)}
					onpointerleave={() => (hover = null)}
				/>
			{/each}
			{#each [0, 2] as i (i)}
				{@const r = rs[i]}
				{#if r.w > 44}
					<text
						x={r.cx}
						y={r.y - 5}
						text-anchor="middle"
						class="seglabel"
						opacity={active(i) ? 1 : 0.4}
					>
						{L.legBought}: {pct(i === 0 ? rateM / 100 : rateD / 100)}
					</text>
				{/if}
			{/each}
			{#if hover !== null}
				{@const r = rs[hover]}
				{@const d = cellDevice[hover]}
				<Tooltip
					x={r.cx}
					y={r.y + r.h / 2 + 30}
					{innerWidth}
					lines={[
						cellName(hover),
						fill(L.tipCount, { n: num(counts[hover]) }),
						fill(L.tipJoint, { p: pct(joint[hover]) }),
						fill(L.tipCond, {
							p: pct(joint[hover] / (d === 0 ? pM : 1 - pM)),
							d: d === 0 ? L.rowMobile : L.rowDesktop
						})
					]}
				/>
			{/if}
		{/snippet}
	</Chart>

	<section class="card">
		<h3>{L.formulas}</h3>
		<dl class="calc tabular">
			{#each calc as c (c.key)}
				<div class="row" class:hl={c.highlight}>
					<dt>{c.label}</dt>
					<dd>
						<span class="expr">{c.expr}</span>
						<strong>= {c.value}</strong>
					</dd>
				</div>
			{/each}
		</dl>
		<p class="compare">
			<strong>{L.compare}</strong>
			{fill(L.compareText, { a: pct(pBM), b: pMB === null ? L.notDefined : pct(pMB) })}
		</p>
		<p class="verdict" class:yes={independent || pBought === 0} role="status">
			<strong>{L.verdict}</strong><br />
			{#if pBought === 0}
				{L.verdictUndef}
			{:else}
				{fill(independent ? L.verdictYes : L.verdictNo, { a: pct(pBM), b: pct(pBought) })}
			{/if}
		</p>
	</section>
</div>

<PythonPanel
	code={python({
		example: 'shop',
		mobileShare: share / 100,
		rateMobile: rateM / 100,
		rateDesktop: rateD / 100,
		total: TOTAL
	})}
/>

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 0.75rem 1.5rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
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
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.summary {
		margin: 0;
		font-weight: 600;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0 0 0.35rem;
	}
	h3.sub {
		margin: 0.5rem 0 0;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.7rem 0.9rem;
	}
	.calc {
		margin: 0;
		display: grid;
		gap: 0.3rem;
	}
	.row {
		display: grid;
		grid-template-columns: 11rem 1fr;
		gap: 0.2rem 0.75rem;
		padding: 0.3rem 0.5rem;
		border-radius: 6px;
		border-left: 3px solid transparent;
	}
	.row.hl {
		border-left-color: var(--series-2);
		background: color-mix(in srgb, var(--series-2) 10%, transparent);
	}
	dt {
		font-weight: 700;
	}
	dd {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.1rem 0.6rem;
		align-items: baseline;
	}
	.expr {
		color: var(--ink-2);
		font-size: 0.85rem;
	}
	dd strong {
		font-size: 1.1rem;
	}
	.compare,
	.verdict {
		margin: 0.6rem 0 0;
		font-size: 0.9rem;
	}
	.verdict {
		font-weight: 600;
		color: var(--critical);
	}
	.verdict.yes {
		color: var(--good);
	}
	:global(.colhead) {
		font-size: 0.8rem;
		font-weight: 700;
		fill: var(--ink);
	}
	:global(.seglabel) {
		font-size: 0.75rem;
		font-weight: 600;
		fill: var(--ink);
	}
	:global(.colshare) {
		font-size: 0.75rem;
		fill: var(--ink-2);
	}
	@media (max-width: 640px) {
		.row {
			grid-template-columns: 1fr;
		}
	}
</style>
