<script lang="ts">
	import { scaleLinear, scaleLog } from 'd3';
	import { currentLang } from '#lib/i18n/index.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import ExampleSwitch from './ExampleSwitch.svelte';
	import { python } from './python';

	let { example = $bindable() }: { example: 'ice' | 'birthday' } = $props();

	const K_MAX = 6;
	const CHART_K_MAX = 8;
	const FULL_LIMIT = 120;
	const PREVIEW = 60;

	const text = {
		en: {
			n: 'Flavours n',
			k: 'Scoops k',
			order: 'Order of scoops matters',
			repeat: 'Same flavour may repeat',
			yes: 'yes',
			no: 'no',
			possibilities: 'possibilities',
			one: 'possibility',
			enumTitle: 'All possibilities',
			enumPart: 'The first {shown} of {total}',
			more: '… and {rest} more',
			orderedRep: 'Order matters, repeats allowed',
			orderedNoRep: 'Order matters, no repeats',
			unorderedRep: 'Order ignored, repeats allowed',
			unorderedNoRep: 'Order ignored, no repeats',
			cmp: 'The four cases for n = {n}, k = {k}',
			rowYes: 'Order matters',
			rowNo: 'Order ignored',
			colYes: 'Repeats allowed',
			colNo: 'No repeats',
			growth: 'How the counts grow with k (n = {n})',
			xAxis: 'Scoops k',
			yAxis: 'Number of possibilities (log scale)',
			tipK: 'k = {k}',
			notDef: 'not possible (k > n)',
			realTitle: 'Real-world sizes',
			lottery:
				'Lottery 6 out of 49: order is irrelevant and no number is drawn twice, so there are C(49, 6) = {lot} possible tickets. One ticket wins with probability 1 in {lot}.',
			pin: 'A 4-digit PIN: order matters and digits repeat, so there are 10⁴ = {pin} PINs.',
			flavour: 'Flavour {f}',
			scoopsOf: 'Scoops in order',
			chart:
				'Number of possibilities on a logarithmic axis for scoops k = 1 to 8, one line for each of the four counting cases, with the current setting marked'
		},
		de: {
			n: 'Sorten n',
			k: 'Kugeln k',
			order: 'Reihenfolge der Kugeln zählt',
			repeat: 'Sorte darf sich wiederholen',
			yes: 'ja',
			no: 'nein',
			possibilities: 'Möglichkeiten',
			one: 'Möglichkeit',
			enumTitle: 'Alle Möglichkeiten',
			enumPart: 'Die ersten {shown} von {total}',
			more: '… und {rest} weitere',
			orderedRep: 'Reihenfolge zählt, Wiederholung erlaubt',
			orderedNoRep: 'Reihenfolge zählt, ohne Wiederholung',
			unorderedRep: 'Reihenfolge egal, Wiederholung erlaubt',
			unorderedNoRep: 'Reihenfolge egal, ohne Wiederholung',
			cmp: 'Die vier Fälle für n = {n}, k = {k}',
			rowYes: 'Reihenfolge zählt',
			rowNo: 'Reihenfolge egal',
			colYes: 'Mit Wiederholung',
			colNo: 'Ohne Wiederholung',
			growth: 'Wie die Anzahlen mit k wachsen (n = {n})',
			xAxis: 'Kugeln k',
			yAxis: 'Anzahl Möglichkeiten (logarithmisch)',
			tipK: 'k = {k}',
			notDef: 'nicht möglich (k > n)',
			realTitle: 'Größenordnungen aus dem Alltag',
			lottery:
				'Lotto 6 aus 49: Die Reihenfolge ist egal und keine Zahl wird doppelt gezogen, also gibt es C(49, 6) = {lot} mögliche Tippreihen. Eine Tippreihe gewinnt mit der Wahrscheinlichkeit 1 zu {lot}.',
			pin: 'Eine vierstellige PIN: Die Reihenfolge zählt und Ziffern dürfen sich wiederholen, also gibt es 10⁴ = {pin} PINs.',
			flavour: 'Sorte {f}',
			scoopsOf: 'Kugeln der Reihe nach',
			chart:
				'Anzahl der Möglichkeiten auf logarithmischer Achse für k = 1 bis 8 Kugeln, je eine Linie für die vier Zählfälle, die aktuelle Einstellung ist markiert'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, key) => String(vars[key]));
	const num = (v: number) => v.toLocaleString(lang);

	let n = $state(4);
	let k = $state(2);
	let order = $state<'yes' | 'no'>('yes');
	let repeat = $state<'yes' | 'no'>('no');

	const ordered = $derived(order === 'yes');
	const rep = $derived(repeat === 'yes');
	const kMax = $derived(rep ? K_MAX : Math.min(K_MAX, n));
	const kk = $derived(Math.min(k, kMax));
	$effect(() => {
		if (k > kMax) k = kMax;
	});

	// Exact for everything this module shows (all values stay far below 2^53).
	function comb(a: number, b: number): number {
		if (b < 0 || b > a) return 0;
		let r = 1;
		for (let i = 1; i <= Math.min(b, a - b); i++) r = (r * (a - i + 1)) / i;
		return Math.round(r);
	}
	function perm(a: number, b: number): number {
		if (b < 0 || b > a) return 0;
		let r = 1;
		for (let i = 0; i < b; i++) r *= a - i;
		return r;
	}
	type Key = 'oRep' | 'oNo' | 'uRep' | 'uNo';
	const countOf = (key: Key, nn: number, kc: number) =>
		key === 'oRep'
			? nn ** kc
			: key === 'oNo'
				? perm(nn, kc)
				: key === 'uRep'
					? comb(nn + kc - 1, kc)
					: comb(nn, kc);

	const activeKey = $derived<Key>(ordered ? (rep ? 'oRep' : 'oNo') : rep ? 'uRep' : 'uNo');
	const total = $derived(countOf(activeKey, n, kk));

	const names = $derived<Record<Key, string>>({
		oRep: L.orderedRep,
		oNo: L.orderedNoRep,
		uRep: L.unorderedRep,
		uNo: L.unorderedNoRep
	});

	const sup = (v: number) =>
		String(v)
			.split('')
			.map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])
			.join('');

	const formulaLine = $derived.by(() => {
		switch (activeKey) {
			case 'oRep':
				return `nᵏ = ${n}${sup(kk)} = ${num(total)}`;
			case 'oNo':
				return `n! / (n − k)! = ${n}! / (${n} − ${kk})! = ${num(total)}`;
			case 'uRep':
				return `C(n + k − 1, k) = C(${n + kk - 1}, ${kk}) = ${num(total)}`;
			default:
				return `C(n, k) = C(${n}, ${kk}) = ${num(total)}`;
		}
	});

	// Enumeration: stops after `limit` entries, so huge cases are never fully generated.
	function enumerate(nn: number, kc: number, isOrdered: boolean, isRep: boolean, limit: number) {
		const out: number[][] = [];
		const cur: number[] = [];
		const used = new Array<boolean>(nn).fill(false);
		function rec(start: number): void {
			if (out.length >= limit) return;
			if (cur.length === kc) {
				out.push(cur.slice());
				return;
			}
			for (let i = isOrdered ? 0 : start; i < nn; i++) {
				if (!isRep && isOrdered && used[i]) continue;
				cur.push(i);
				used[i] = true;
				rec(isRep ? i : i + 1);
				used[i] = false;
				cur.pop();
				if (out.length >= limit) return;
			}
		}
		rec(0);
		return out;
	}
	const shown = $derived(total <= FULL_LIMIT ? total : PREVIEW);
	const list = $derived(enumerate(n, kk, ordered, rep, shown));

	const LETTERS = 'ABCDEFGHIJKL';
	const color = (i: number) => `var(--series-${(i % 8) + 1})`;

	const cells = $derived<{ key: Key; o: boolean; r: boolean; formula: string }[]>([
		{ key: 'oRep', o: true, r: true, formula: 'nᵏ' },
		{ key: 'oNo', o: true, r: false, formula: 'n! / (n − k)!' },
		{ key: 'uRep', o: false, r: true, formula: 'C(n + k − 1, k)' },
		{ key: 'uNo', o: false, r: false, formula: 'C(n, k)' }
	]);
	const lineColor: Record<Key, string> = {
		oRep: 'var(--series-1)',
		oNo: 'var(--series-2)',
		uRep: 'var(--series-3)',
		uNo: 'var(--series-5)'
	};
	function choose(o: boolean, r: boolean) {
		order = o ? 'yes' : 'no';
		repeat = r ? 'yes' : 'no';
	}

	const ks = Array.from({ length: CHART_K_MAX }, (_, i) => i + 1);
	const keys: Key[] = ['oRep', 'oNo', 'uRep', 'uNo'];
	const series = $derived(
		keys.map((key) => ({
			key,
			points: ks.map((x) => ({ x, y: countOf(key, n, x) })).filter((p) => p.y > 0)
		}))
	);
	const yTop = $derived(Math.pow(10, Math.ceil(Math.log10(n ** CHART_K_MAX))));
	const yTicks = $derived(Array.from({ length: Math.log10(yTop) + 1 }, (_, i) => 10 ** i));
	const tickFmt = (v: number) => (v >= 1000 ? `10${sup(Math.round(Math.log10(v)))}` : num(v));
	const legendItems = $derived(
		cells.map((c) => ({ label: `${names[c.key]}: ${c.formula}`, color: lineColor[c.key] }))
	);

	let hoverX = $state<number | null>(null);

	const lotto = $derived(num(comb(49, 6)));
	const pin = $derived(num(10 ** 4));

	const pyCode = $derived(python({ n, k: kk, order: ordered, repeat: rep }));
</script>

{#snippet scoop(i: number)}
	<span class="scoop" class:alt={i >= 8} style:--c={color(i)} class:dark={i % 8 === 3}
		>{LETTERS[i]}</span
	>
{/snippet}

<div class="panel sim">
	<ExampleSwitch bind:example />
	<div class="controls">
		<Slider label={L.n} bind:value={n} min={2} max={12} step={1} />
		<Slider label={L.k} bind:value={k} min={1} max={kMax} step={1} />
		<div class="seg">
			<span class="seg-label">{L.order}</span>
			<SegmentedControl
				label={L.order}
				options={[
					{ value: 'yes', label: L.yes },
					{ value: 'no', label: L.no }
				]}
				bind:value={order}
			/>
		</div>
		<div class="seg">
			<span class="seg-label">{L.repeat}</span>
			<SegmentedControl
				label={L.repeat}
				options={[
					{ value: 'yes', label: L.yes },
					{ value: 'no', label: L.no }
				]}
				bind:value={repeat}
			/>
		</div>
	</div>

	<ul class="flavours" aria-hidden="true">
		{#each [...Array(n).keys()] as i (i)}
			<li>{@render scoop(i)}</li>
		{/each}
	</ul>

	<div class="result" role="status">
		<div class="big tabular">
			{num(total)} <span class="unit">{total === 1 ? L.one : L.possibilities}</span>
		</div>
		<div class="case">{names[activeKey]}</div>
		<div class="formula tabular">{formulaLine}</div>
	</div>

	<div class="enum">
		<h3>
			{total > FULL_LIMIT ? fill(L.enumPart, { shown, total: num(total) }) : L.enumTitle}
		</h3>
		<ul class="list">
			{#each list as combo, j (j)}
				<li
					class="chip"
					aria-label={combo.map((c) => fill(L.flavour, { f: LETTERS[c] })).join(', ')}
				>
					{#each combo as c, p (p)}{@render scoop(c)}{/each}
				</li>
			{/each}
		</ul>
		{#if total > shown}
			<p class="more tabular">{fill(L.more, { rest: num(total - shown) })}</p>
		{/if}
	</div>

	<div class="cmp">
		<h3>{fill(L.cmp, { n, k: kk })}</h3>
		<div class="grid tabular">
			<span></span>
			<span class="head">{L.colYes}</span>
			<span class="head">{L.colNo}</span>
			<span class="head side">{L.rowYes}</span>
			{@render cell(cells[0])}
			{@render cell(cells[1])}
			<span class="head side">{L.rowNo}</span>
			{@render cell(cells[2])}
			{@render cell(cells[3])}
		</div>
	</div>

	<div class="growth">
		<h3>{fill(L.growth, { n })}</h3>
		<Legend items={legendItems} />
		<Chart label={L.chart} height={320} margin={{ top: 14, right: 16, bottom: 44, left: 62 }}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear()
					.domain([1, CHART_K_MAX])
					.range([8, innerWidth - 8])}
				{@const y = scaleLog().domain([0.7, yTop]).range([innerHeight, 0])}
				{@const hk =
					hoverX === null ? null : Math.min(CHART_K_MAX, Math.max(1, Math.round(hoverX)))}
				<AxisY scale={y} {innerWidth} tickValues={yTicks} format={tickFmt} label={L.yAxis} />
				<AxisX scale={x} {innerHeight} tickValues={ks} label={L.xAxis} grid />
				{#each series as s (s.key)}
					<Line
						points={s.points}
						xScale={x}
						yScale={y}
						color={lineColor[s.key]}
						width={s.key === activeKey ? 3 : 2}
					/>
					{#each s.points as p (p.x)}
						<circle cx={x(p.x)} cy={y(p.y)} r={2.5} fill={lineColor[s.key]} />
					{/each}
				{/each}
				{#if total > 0}
					<circle
						cx={x(kk)}
						cy={y(total)}
						r={7}
						fill="none"
						stroke="var(--ink)"
						stroke-width="2.5"
					/>
				{/if}
				{#if hk !== null}
					<line x1={x(hk)} x2={x(hk)} y1={0} y2={innerHeight} class="crosshair" />
					<Tooltip
						x={x(hk)}
						y={innerHeight / 2 + 30}
						{innerWidth}
						lines={[
							fill(L.tipK, { k: hk }),
							...keys.map((key) => {
								const v = countOf(key, n, hk);
								return `${cells.find((c) => c.key === key)?.formula}: ${v > 0 ? num(v) : '–'}`;
							})
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
			{/snippet}
		</Chart>
	</div>

	<div class="real">
		<h3>{L.realTitle}</h3>
		<p>{fill(L.lottery, { lot: lotto })}</p>
		<p>{fill(L.pin, { pin })}</p>
	</div>
</div>

{#snippet cell(c: { key: Key; o: boolean; r: boolean; formula: string })}
	<button
		type="button"
		class="cell"
		class:active={c.key === activeKey}
		aria-pressed={c.key === activeKey}
		onclick={() => choose(c.o, c.r)}
	>
		<span class="swatch" style:background={lineColor[c.key]}></span>
		<span class="val">{num(countOf(c.key, n, kk))}</span>
		<span class="f">{c.formula}</span>
	</button>
{/snippet}

<PythonPanel code={pyCode} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1.1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.seg {
		display: grid;
		gap: 0.25rem;
		justify-items: start;
	}
	.seg-label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	h3 {
		margin: 0 0 0.4rem;
		font-size: 0.95rem;
	}
	.flavours {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.scoop {
		display: inline-grid;
		place-items: center;
		width: 24px;
		height: 24px;
		border-radius: 50%;
		background: var(--c);
		color: #fff;
		font-size: 12px;
		font-weight: 700;
		border: 2px solid var(--c);
		line-height: 1;
	}
	.scoop.dark {
		color: #1a1a1a;
	}
	.scoop.alt {
		background: var(--surface);
		color: var(--c);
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
		overflow-wrap: anywhere;
	}
	.unit {
		font-size: 1rem;
		font-weight: 500;
		color: var(--ink-2);
	}
	.case {
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.formula {
		margin-top: 0.3rem;
		font-size: 1.05rem;
		overflow-wrap: anywhere;
	}
	.list {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
		list-style: none;
		margin: 0;
		padding: 0;
		max-height: 280px;
		overflow-y: auto;
	}
	.chip {
		display: inline-flex;
		gap: 2px;
		padding: 3px 5px;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
	}
	.more {
		margin: 0.4rem 0 0;
		color: var(--ink-2);
		font-size: 0.9rem;
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(70px, 0.6fr) 1fr 1fr;
		gap: 6px;
		align-items: stretch;
	}
	.head {
		font-size: 0.8rem;
		color: var(--ink-2);
		align-self: center;
	}
	.side {
		text-align: left;
	}
	.cell {
		display: grid;
		gap: 0.1rem;
		text-align: left;
		font: inherit;
		color: var(--ink);
		background: var(--surface);
		border: 1.5px solid var(--border);
		border-radius: 8px;
		padding: 0.45rem 0.6rem;
		cursor: pointer;
		position: relative;
		min-width: 0;
	}
	.cell.active {
		border-color: var(--accent);
		background: color-mix(in srgb, var(--accent) 10%, var(--surface));
	}
	.swatch {
		position: absolute;
		top: 8px;
		right: 8px;
		width: 12px;
		height: 4px;
		border-radius: 2px;
	}
	.val {
		font-size: 1.2rem;
		font-weight: 700;
		overflow-wrap: anywhere;
	}
	.f {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.crosshair {
		stroke: var(--axis);
	}
	.real {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.9rem;
	}
	.real p {
		margin: 0.25rem 0;
		font-size: 0.92rem;
	}
	@media (max-width: 640px) {
		.grid {
			grid-template-columns: minmax(56px, 0.5fr) 1fr 1fr;
		}
	}
</style>
