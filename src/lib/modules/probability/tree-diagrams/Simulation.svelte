<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const N = 1000;
	const DEFAULT_SHARES = [50, 30, 20]; // percent
	const DEFAULT_RATES = [4, 1, 8]; // percent
	const DEFAULT_SEED = 7;

	const text = {
		en: {
			channels: ['Search', 'Social', 'Newsletter'],
			sharesTitle: 'First branch: where visitors come from',
			ratesTitle: 'Second branch: share who buy, per channel',
			shareOf: 'Share from {c}',
			rateOf: 'Purchase rate, {c}',
			shareNote: 'The three shares always add up to 100 %: changing one rescales the other two.',
			newSeed: 'New random run',
			treeTitle: 'The tree: multiply along a path',
			treeChart:
				'Tree diagram. The root splits into the three channels, each channel into buy and no buy. Branch thickness shows the probability, the leaves show the probability of the whole path.',
			buy: 'buy',
			noBuy: 'no buy',
			leafTip: '{c}, {o}',
			tipPath: 'P(path) = {a} × {b} = {p}',
			tipCount: '≈ {n} of 1,000 visitors',
			mosaicTitle: 'The same numbers as an area: add up the orange parts',
			mosaicChart:
				'Mosaic plot. Column widths show the share of visitors per channel, the orange height the purchase rate within the channel. The orange area is the overall purchase rate.',
			yAxis: 'Share within channel',
			legBuy: 'buy',
			legNo: 'no buy',
			sumTitle: 'Adding the paths that end in “buy”',
			pBuy: 'P(buy)',
			leavesCheck: 'All six leaves add up to {p}.',
			totalPct: '= {p} of all visitors buy',
			backTitle: 'Reading the tree backwards: where do the buyers come from?',
			backRow: '{c}: {a} of visitors, {b} of buyers',
			backNone: 'Nobody buys, so there are no buyers to trace back.',
			legShare: 'share of visitors, P(channel)',
			legPost: 'share of buyers, P(channel | buy)',
			simTitle: 'Natural frequencies: simulate 1,000 visitors',
			simNote:
				'Each visitor gets a channel and then a purchase, drawn with the seeded random numbers. Expected counts are in brackets.',
			colChannel: 'Channel',
			colVisitors: 'Visitors',
			colBuyers: 'Buyers',
			colBuyShare: 'Share of buyers',
			total: 'Total',
			tableCaption: 'Simulated visitors and buyers per channel',
			dash: '–'
		},
		de: {
			channels: ['Suche', 'Social Media', 'Newsletter'],
			sharesTitle: 'Erster Ast: Woher die Besucher kommen',
			ratesTitle: 'Zweiter Ast: Anteil der Käufer je Kanal',
			shareOf: 'Anteil {c}',
			rateOf: 'Kaufquote, {c}',
			shareNote:
				'Die drei Anteile ergeben immer 100 %: Ändert sich einer, werden die beiden anderen mitskaliert.',
			newSeed: 'Neuer Zufallslauf',
			treeTitle: 'Der Baum: entlang eines Pfads multiplizieren',
			treeChart:
				'Baumdiagramm. Die Wurzel verzweigt sich in die drei Kanäle, jeder Kanal in Kauf und kein Kauf. Die Astdicke zeigt die Wahrscheinlichkeit, die Blätter die Wahrscheinlichkeit des ganzen Pfads.',
			buy: 'Kauf',
			noBuy: 'kein Kauf',
			leafTip: '{c}, {o}',
			tipPath: 'P(Pfad) = {a} × {b} = {p}',
			tipCount: '≈ {n} von 1.000 Besuchern',
			mosaicTitle: 'Dieselben Zahlen als Fläche: Addiere die orangen Teile',
			mosaicChart:
				'Mosaikplot. Die Spaltenbreiten zeigen den Besucheranteil je Kanal, die orange Höhe die Kaufquote im Kanal. Die orange Fläche ist die Kaufquote insgesamt.',
			yAxis: 'Anteil innerhalb des Kanals',
			legBuy: 'Kauf',
			legNo: 'kein Kauf',
			sumTitle: 'Die Pfade addieren, die auf „Kauf“ enden',
			pBuy: 'P(Kauf)',
			leavesCheck: 'Alle sechs Blätter ergeben zusammen {p}.',
			totalPct: '= {p} aller Besucher kaufen',
			backTitle: 'Den Baum rückwärts lesen: Woher kommen die Käufer?',
			backRow: '{c}: {a} der Besucher, {b} der Käufer',
			backNone: 'Niemand kauft, es gibt also keine Käufer, die man zurückverfolgen könnte.',
			legShare: 'Anteil der Besucher, P(Kanal)',
			legPost: 'Anteil der Käufer, P(Kanal | Kauf)',
			simTitle: 'Natürliche Häufigkeiten: 1.000 Besucher simulieren',
			simNote:
				'Jeder Besucher bekommt einen Kanal und dann einen Kauf oder keinen, gezogen mit den Zufallszahlen des Seeds. Die erwarteten Anzahlen stehen in Klammern.',
			colChannel: 'Kanal',
			colVisitors: 'Besucher',
			colBuyers: 'Käufer',
			colBuyShare: 'Anteil der Käufer',
			total: 'Gesamt',
			tableCaption: 'Simulierte Besucher und Käufer je Kanal',
			dash: '–'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, d = 1) => `${fmt(lang, v * 100, d)} %`;
	const num = (v: number) => v.toLocaleString(lang);

	let shares = $state(DEFAULT_SHARES.slice()); // percent, always summing to 100
	let rates = $state(DEFAULT_RATES.slice()); // percent
	let seed = $state(DEFAULT_SEED);
	let hover = $state<number | null>(null);
	let hoverLeaf = $state<number | null>(null); // 2 * channel + (0 = buy, 1 = no buy)

	// Set one share and rescale the other two proportionally so that the sum stays 100.
	function setShare(i: number, v: number) {
		const rest = 100 - v;
		const others = [0, 1, 2].filter((j) => j !== i);
		const old = others.reduce((s, j) => s + shares[j], 0);
		const next = shares.slice();
		next[i] = v;
		for (const j of others) next[j] = old > 0 ? (shares[j] / old) * rest : rest / 2;
		shares = next;
	}

	function reset() {
		shares = DEFAULT_SHARES.slice();
		rates = DEFAULT_RATES.slice();
		seed = DEFAULT_SEED;
	}

	const p = $derived(shares.map((s) => s / 100));
	const r = $derived(rates.map((x) => x / 100));
	const pathBuy = $derived(p.map((s, i) => s * r[i]));
	const pathNo = $derived(p.map((s, i) => s * (1 - r[i])));
	const pBuy = $derived(pathBuy[0] + pathBuy[1] + pathBuy[2]);
	const leafSum = $derived(pathBuy.reduce((a, b) => a + b, 0) + pathNo.reduce((a, b) => a + b, 0));
	const post = $derived(pBuy > 0 ? pathBuy.map((x) => x / pBuy) : null);

	// Leaves in drawing order: channel 0 buy, channel 0 no buy, channel 1 buy, ...
	const leafProb = (k: number) => (k % 2 === 0 ? pathBuy[k >> 1] : pathNo[k >> 1]);
	const dim = (i: number) => hover !== null && hover !== i;

	// Simulation of 1,000 visitors
	const sim = $derived.by(() => {
		const rng = createRng(seed);
		const visitors = [0, 0, 0];
		const buyers = [0, 0, 0];
		for (let k = 0; k < N; k++) {
			const u = rng.next();
			const c = u < p[0] ? 0 : u < p[0] + p[1] ? 1 : 2;
			visitors[c]++;
			if (rng.bernoulli(r[c])) buyers[c]++;
		}
		return { visitors, buyers };
	});
	const simBuyers = $derived(sim.buyers[0] + sim.buyers[1] + sim.buyers[2]);

	// Tree geometry
	const MIDX = 0.38;
	function leafY(k: number, h: number) {
		return ((k + 0.5) * h) / 6;
	}
	function curve(x0: number, y0: number, x1: number, y1: number) {
		const mx = (x0 + x1) / 2;
		return `M${x0},${y0} C${mx},${y0} ${mx},${y1} ${x1},${y1}`;
	}
	const strokeW = (prob: number) => 1.5 + prob * 16;

	// Mosaic geometry
	const GAP = 3;
	function cols(w: number) {
		const avail = w - 2 * GAP;
		let x = 0;
		return p.map((s) => {
			const cw = s * avail;
			const c = { x, w: cw, cx: x + cw / 2 };
			x += cw + GAP;
			return c;
		});
	}

	const sumExpr = $derived(p.map((s, i) => `${pct(s)} × ${pct(r[i])}`).join(' + '));
	const sumParts = $derived(pathBuy.map((x) => pct(x, 2)).join(' + '));

	const cName = (i: number) => L.channels[i];
</script>

<div class="panel sim">
	<div class="group">
		<h3>{L.sharesTitle}</h3>
		<div class="controls">
			{#each [0, 1, 2] as i (i)}
				<div onfocusin={() => (hover = i)} onfocusout={() => (hover = null)}>
					<Slider
						label={fill(L.shareOf, { c: cName(i) })}
						bind:value={() => shares[i], (v) => setShare(i, v)}
						min={5}
						max={90}
						step={1}
						format={(v) => `${fmt(lang, v, 1)} %`}
					/>
				</div>
			{/each}
		</div>
		<p class="note">{L.shareNote}</p>
	</div>
	<div class="group">
		<h3>{L.ratesTitle}</h3>
		<div class="controls">
			{#each [0, 1, 2] as i (i)}
				<div onfocusin={() => (hover = i)} onfocusout={() => (hover = null)}>
					<Slider
						label={fill(L.rateOf, { c: cName(i) })}
						bind:value={rates[i]}
						min={0}
						max={30}
						step={0.5}
						format={(v) => `${fmt(lang, v, 1)} %`}
					/>
				</div>
			{/each}
		</div>
	</div>
	<div class="buttons">
		<Button onclick={() => (seed = randomSeed())}>{t(lang, 'controls.newSeed')}</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
	</div>

	<h3 class="sub">{L.treeTitle}</h3>
	<Legend
		items={[
			{ label: L.legBuy, color: 'var(--series-2)', kind: 'line' },
			{ label: L.legNo, color: 'var(--series-1)', kind: 'line' }
		]}
	/>
	<Chart label={L.treeChart} height={340} margin={{ top: 8, right: 118, bottom: 8, left: 8 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x1 = innerWidth * MIDX}
			{@const x2 = innerWidth}
			{@const y0 = innerHeight / 2}
			{#each [0, 1, 2] as i (i)}
				{@const yc = (leafY(2 * i, innerHeight) + leafY(2 * i + 1, innerHeight)) / 2}
				<g
					opacity={dim(i) ? 0.3 : 1}
					role="img"
					aria-label="{cName(i)}: {pct(p[i])}, {L.buy} {pct(r[i])}"
					onpointerenter={() => (hover = i)}
					onpointerleave={() => (hover = null)}
				>
					<path
						d={curve(0, y0, x1, yc)}
						fill="none"
						stroke="var(--series-1)"
						stroke-width={strokeW(p[i])}
						stroke-linecap="butt"
						opacity="0.55"
					/>
					{#each [0, 1] as o (o)}
						{@const k = 2 * i + o}
						{@const prob = o === 0 ? r[i] : 1 - r[i]}
						<path
							d={curve(x1, yc, x2, leafY(k, innerHeight))}
							fill="none"
							stroke={o === 0 ? 'var(--series-2)' : 'var(--series-1)'}
							stroke-width={strokeW(prob)}
							opacity={o === 0 ? 0.9 : 0.35}
						/>
						<text
							class="branch"
							x={x1 + (x2 - x1) * 0.55}
							y={yc + (leafY(k, innerHeight) - yc) * 0.62 + (o === 0 ? -6 : 14)}
							text-anchor="middle"
						>
							{pct(prob)}
						</text>
						<text
							class="leaf"
							class:buy={o === 0}
							x={x2 + 8}
							y={leafY(k, innerHeight) - 2}
							role="img"
							aria-label="{cName(i)}, {o === 0 ? L.buy : L.noBuy}: {pct(leafProb(k), 2)}"
							onpointerenter={() => (hoverLeaf = k)}
							onpointerleave={() => (hoverLeaf = null)}
						>
							{o === 0 ? L.buy : L.noBuy}
						</text>
						<text class="leafp" class:buy={o === 0} x={x2 + 8} y={leafY(k, innerHeight) + 12}>
							{pct(leafProb(k), 2)}
						</text>
					{/each}
					<circle cx={x1} cy={yc} r="4" fill="var(--series-1)" stroke="var(--surface)" />
					<text
						class="branch strong"
						x={x1 * 0.6}
						y={y0 + (yc - y0) * 0.5 - 12}
						text-anchor="middle"
					>
						{cName(i)}
						{pct(p[i], 0)}
					</text>
				</g>
			{/each}
			<circle cx="0" cy={y0} r="5" fill="var(--series-1)" stroke="var(--surface)" />
			{#if hoverLeaf !== null}
				{@const ci = hoverLeaf >> 1}
				{@const o = hoverLeaf % 2}
				<Tooltip
					x={x2 - 20}
					y={leafY(hoverLeaf, innerHeight) + 14}
					{innerWidth}
					lines={[
						fill(L.leafTip, { c: cName(ci), o: o === 0 ? L.buy : L.noBuy }),
						fill(L.tipPath, {
							a: pct(p[ci]),
							b: pct(o === 0 ? r[ci] : 1 - r[ci]),
							p: pct(leafProb(hoverLeaf), 2)
						}),
						fill(L.tipCount, { n: num(Math.round(leafProb(hoverLeaf) * N)) })
					]}
				/>
			{/if}
		{/snippet}
	</Chart>
	<p class="note">{fill(L.leavesCheck, { p: pct(leafSum, 0) })}</p>

	<h3 class="sub">{L.mosaicTitle}</h3>
	<Legend
		items={[
			{ label: L.legBuy, color: 'var(--series-2)', kind: 'swatch', opacity: 0.9 },
			{ label: L.legNo, color: 'var(--series-1)', kind: 'swatch', opacity: 0.4 }
		]}
	/>
	<Chart label={L.mosaicChart} height={280} margin={{ top: 40, right: 12, bottom: 12, left: 68 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
			{@const cs = cols(innerWidth)}
			<AxisY
				scale={y}
				{innerWidth}
				ticks={5}
				grid={false}
				label={L.yAxis}
				format={(v) => `${fmt(lang, v * 100, 0)} %`}
			/>
			{#each cs as c, i (i)}
				{@const hb = r[i] * innerHeight}
				<g
					opacity={dim(i) ? 0.3 : 1}
					role="img"
					aria-label="{cName(i)}: {pct(p[i])}, {L.buy} {pct(r[i])}"
					onpointerenter={() => (hover = i)}
					onpointerleave={() => (hover = null)}
				>
					<rect
						x={c.x}
						y={0}
						width={c.w}
						height={innerHeight - hb}
						fill="var(--series-1)"
						fill-opacity="0.4"
						stroke="var(--surface)"
					/>
					<rect
						x={c.x}
						y={innerHeight - hb}
						width={c.w}
						height={hb}
						fill="var(--series-2)"
						fill-opacity="0.9"
						stroke={hover === i ? 'var(--ink)' : 'var(--surface)'}
						stroke-width={hover === i ? 2 : 1}
					/>
					{#if c.w > 40}
						<text x={c.cx} y={-24} text-anchor="middle" class="colhead">{cName(i)}</text>
						<text x={c.cx} y={-9} text-anchor="middle" class="colshare">{pct(p[i], 0)}</text>
						{#if hb > 16}
							<text x={c.cx} y={innerHeight - hb - 5} text-anchor="middle" class="colshare ink">
								{pct(r[i])}
							</text>
						{/if}
					{/if}
				</g>
			{/each}
			{#if hover !== null}
				{@const c = cs[hover]}
				<Tooltip
					x={c.cx}
					y={innerHeight - (r[hover] * innerHeight) / 2 + 30}
					{innerWidth}
					lines={[
						cName(hover),
						`P(${cName(hover)}) = ${pct(p[hover])}`,
						`P(${L.buy} | ${cName(hover)}) = ${pct(r[hover])}`,
						`P(${cName(hover)}, ${L.buy}) = ${pct(pathBuy[hover], 2)}`
					]}
				/>
			{/if}
		{/snippet}
	</Chart>

	<section class="card">
		<h3>{L.sumTitle}</h3>
		<dl class="calc tabular">
			<div class="row hl">
				<dt>{L.pBuy}</dt>
				<dd>
					<span class="expr">{sumExpr}</span>
					<span class="expr">= {sumParts}</span>
					<strong>= {pct(pBuy, 2)}</strong>
				</dd>
			</div>
		</dl>
		<p class="note">{fill(L.totalPct, { p: pct(pBuy, 2) })}</p>
	</section>

	<section class="card">
		<h3>{L.backTitle}</h3>
		<Legend
			items={[
				{ label: L.legShare, color: 'var(--series-1)', kind: 'swatch', opacity: 0.45 },
				{ label: L.legPost, color: 'var(--series-2)', kind: 'swatch', opacity: 0.9 }
			]}
		/>
		{#if post}
			<ul class="back">
				{#each [0, 1, 2] as i (i)}
					<li
						class:dim={dim(i)}
						onpointerenter={() => (hover = i)}
						onpointerleave={() => (hover = null)}
					>
						<span class="bname"
							>{fill(L.backRow, { c: cName(i), a: pct(p[i]), b: pct(post[i]) })}</span
						>
						<span class="bar"><span class="fillbar a" style="width: {p[i] * 100}%"></span></span>
						<span class="bar"><span class="fillbar b" style="width: {post[i] * 100}%"></span></span>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="note">{L.backNone}</p>
		{/if}
	</section>

	<section class="card">
		<h3>{L.simTitle}</h3>
		<div class="tablewrap">
			<table class="tabular" aria-label={L.tableCaption}>
				<thead>
					<tr>
						<th scope="col">{L.colChannel}</th>
						<th scope="col">{L.colVisitors}</th>
						<th scope="col">{L.colBuyers}</th>
						<th scope="col">{L.colBuyShare}</th>
					</tr>
				</thead>
				<tbody>
					{#each [0, 1, 2] as i (i)}
						<tr class:dim={dim(i)}>
							<th scope="row">{cName(i)}</th>
							<td>{num(sim.visitors[i])} <small>({num(Math.round(p[i] * N))})</small></td>
							<td>{num(sim.buyers[i])} <small>({num(Math.round(pathBuy[i] * N))})</small></td>
							<td>{simBuyers > 0 ? pct(sim.buyers[i] / simBuyers) : L.dash}</td>
						</tr>
					{/each}
				</tbody>
				<tfoot>
					<tr>
						<th scope="row">{L.total}</th>
						<td>{num(N)}</td>
						<td>{num(simBuyers)} <small>({num(Math.round(pBuy * N))})</small></td>
						<td>{simBuyers > 0 ? pct(1) : L.dash}</td>
					</tr>
				</tfoot>
			</table>
		</div>
		<p class="note">{L.simNote}</p>
	</section>
</div>

<PythonPanel
	code={python({
		shares: p,
		rates: r,
		total: N,
		seed
	})}
/>

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.group {
		display: grid;
		gap: 0.5rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(235px, 1fr));
		gap: 0.75rem 1.5rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0 0 0.35rem;
	}
	.group h3 {
		margin: 0;
	}
	h3.sub {
		margin: 0.5rem 0 0;
	}
	.note {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.7rem 0.9rem;
	}
	.calc {
		margin: 0;
	}
	.row {
		display: grid;
		grid-template-columns: 6rem 1fr;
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
		flex-direction: column;
		gap: 0.1rem;
	}
	.expr {
		color: var(--ink-2);
		font-size: 0.85rem;
	}
	dd strong {
		font-size: 1.1rem;
	}
	.back {
		list-style: none;
		margin: 0.4rem 0 0;
		padding: 0;
		display: grid;
		gap: 0.7rem;
	}
	.back li {
		display: grid;
		gap: 0.2rem;
		transition: opacity 0.15s;
	}
	.dim {
		opacity: 0.35;
	}
	.bname {
		font-size: 0.9rem;
		font-weight: 600;
	}
	.bar {
		display: block;
		height: 0.55rem;
		background: color-mix(in srgb, var(--ink-2) 12%, transparent);
		border-radius: 3px;
		overflow: hidden;
	}
	.fillbar {
		display: block;
		height: 100%;
	}
	.fillbar.a {
		background: var(--series-1);
		opacity: 0.45;
	}
	.fillbar.b {
		background: var(--series-2);
		opacity: 0.9;
	}
	.tablewrap {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		padding: 0.4rem 0.5rem;
		text-align: right;
		border-bottom: 1px solid var(--axis);
		white-space: nowrap;
	}
	th:first-child {
		text-align: left;
	}
	thead th {
		color: var(--ink-2);
		font-weight: 600;
	}
	tfoot td,
	tfoot th {
		border-bottom: none;
		font-weight: 700;
	}
	tr {
		transition: opacity 0.15s;
	}
	small {
		color: var(--ink-2);
		font-size: 0.8rem;
	}
	:global(.branch) {
		font-size: 0.75rem;
		fill: var(--ink-2);
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 3px;
	}
	:global(.branch.strong) {
		fill: var(--ink);
		font-weight: 700;
	}
	:global(.leaf) {
		font-size: 0.75rem;
		fill: var(--ink-2);
	}
	:global(.leaf.buy),
	:global(.leafp.buy) {
		fill: var(--series-2-ink);
		font-weight: 700;
	}
	:global(.leafp) {
		font-size: 0.8rem;
		fill: var(--ink);
	}
	:global(.colhead) {
		font-size: 0.8rem;
		font-weight: 700;
		fill: var(--ink);
	}
	:global(.colshare) {
		font-size: 0.75rem;
		fill: var(--ink-2);
	}
	:global(.colshare.ink) {
		fill: var(--ink);
		font-weight: 600;
	}
	@media (max-width: 640px) {
		.row {
			grid-template-columns: 1fr;
		}
	}
</style>
