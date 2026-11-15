<script lang="ts">
	import { scaleLinear, scaleLog } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { funnelLimits } from '#lib/stats/intervals.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const N_MIN = 20;
	const N_MAX = 20000;
	const C95 = 0.95;
	const C998 = 0.998;

	const text = {
		en: {
			scenario:
				'Conversion rates of landing pages with very different traffic. Every ordinary page has the same true conversion rate.',
			rate: 'True conversion rate',
			pages: 'Number of pages',
			real: 'Pages with a real difference',
			mult: 'Their true rate is',
			xAxis: 'Visitors per page (log scale)',
			yAxis: 'Observed conversion rate',
			ordinary: 'page (circle)',
			realLegend: 'page with a real difference (diamond)',
			outside: 'outside the 99.8 % limits (red ring)',
			pooled: 'overall rate',
			lim95: '95 % limits',
			lim998: '99.8 % limits',
			chart:
				'Funnel plot: conversion rate of each landing page against its number of visitors, with 95 % and 99.8 % control limits that narrow as the visitors increase',
			caption:
				'The centre line is the pooled rate of all pages (total conversions divided by total visitors), which is what you would use with real data.',
			tipPage: 'Page {i}{real}',
			tipReal: ' (real difference)',
			tipVisitors: '{n} visitors',
			tipConv: '{k} conversions = {r}',
			statsTitle: 'Who is surprising?',
			out95: 'Outside the 95 % limits: {a} of {k} pages (about {e} expected by chance)',
			out998: 'Outside the 99.8 % limits: {a} of {k} pages (about {e} expected by chance)',
			sizes:
				'Median visitors: all pages {all}, the 10 highest rates {top}, the 10 lowest rates {bottom}',
			top: 'Top 5 by rate',
			bottom: 'Bottom 5 by rate',
			colPage: 'Page',
			colRate: 'Rate',
			colVisitors: 'Visitors',
			colFunnel: 'In the funnel?',
			inside: 'inside',
			above95: 'above 95 %',
			below95: 'below 95 %',
			above998: 'above 99.8 %',
			below998: 'below 99.8 %',
			realMark: 'real difference'
		},
		de: {
			scenario:
				'Conversion-Raten von Landingpages mit sehr unterschiedlichem Traffic. Jede gewöhnliche Seite hat dieselbe wahre Conversion-Rate.',
			rate: 'Wahre Conversion-Rate',
			pages: 'Anzahl Seiten',
			real: 'Seiten mit echtem Unterschied',
			mult: 'Ihre wahre Rate ist',
			xAxis: 'Besucher pro Seite (log. Skala)',
			yAxis: 'Beobachtete Conversion-Rate',
			ordinary: 'Seite (Kreis)',
			realLegend: 'Seite mit echtem Unterschied (Raute)',
			outside: 'außerhalb der 99,8-%-Grenzen (roter Ring)',
			pooled: 'Gesamtrate',
			lim95: '95-%-Grenzen',
			lim998: '99,8-%-Grenzen',
			chart:
				'Funnel-Plot: Conversion-Rate jeder Landingpage gegen ihre Besucherzahl, mit 95-%- und 99,8-%-Kontrollgrenzen, die mit wachsender Besucherzahl enger werden',
			caption:
				'Die Mittellinie ist die gepoolte Rate aller Seiten (alle Conversions geteilt durch alle Besucher), so würdest du es auch mit echten Daten machen.',
			tipPage: 'Seite {i}{real}',
			tipReal: ' (echter Unterschied)',
			tipVisitors: '{n} Besucher',
			tipConv: '{k} Conversions = {r}',
			statsTitle: 'Wer überrascht wirklich?',
			out95: 'Außerhalb der 95-%-Grenzen: {a} von {k} Seiten (zufällig zu erwarten: etwa {e})',
			out998: 'Außerhalb der 99,8-%-Grenzen: {a} von {k} Seiten (zufällig zu erwarten: etwa {e})',
			sizes:
				'Median der Besucher: alle Seiten {all}, die 10 höchsten Raten {top}, die 10 niedrigsten Raten {bottom}',
			top: 'Top 5 nach Rate',
			bottom: 'Letzte 5 nach Rate',
			colPage: 'Seite',
			colRate: 'Rate',
			colVisitors: 'Besucher',
			colFunnel: 'Im Trichter?',
			inside: 'innerhalb',
			above95: 'über 95 %',
			below95: 'unter 95 %',
			above998: 'über 99,8 %',
			below998: 'unter 99,8 %',
			realMark: 'echter Unterschied'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const int = (v: number) => v.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US');
	const pct = (v: number, d = 1) => `${fmt(lang, v * 100, d)} %`;

	let ratePct = $state(5);
	let pageCount = $state(80);
	let realCount = $state(0);
	let mult = $state(1.5);
	let seed = $state(7);
	let hovered = $state<number | null>(null);

	interface Page {
		id: number;
		n: number;
		conv: number;
		rate: number;
		real: boolean;
	}

	// Page sizes are log-uniform between N_MIN and N_MAX; the first `realCount` pages differ for real.
	const pages = $derived.by<Page[]>(() => {
		const rng = createRng(seed);
		const p = ratePct / 100;
		const lo = Math.log(N_MIN);
		const hi = Math.log(N_MAX);
		return Array.from({ length: pageCount }, (_, i) => {
			const n = Math.floor(Math.exp(lo + rng.next() * (hi - lo)));
			const real = i < Math.min(realCount, pageCount);
			const conv = rng.binomial(n, real ? Math.min(1, p * mult) : p);
			return { id: i + 1, n, conv, rate: conv / n, real };
		});
	});

	const p0 = $derived(pages.reduce((s, q) => s + q.conv, 0) / pages.reduce((s, q) => s + q.n, 0));

	const grid = $derived(
		Array.from({ length: 80 }, (_, i) =>
			Math.exp(Math.log(N_MIN) + (i / 79) * Math.log(N_MAX / N_MIN))
		)
	);
	const lim95 = $derived(grid.map((n) => ({ n, b: funnelLimits(p0, n, C95) })));
	const lim998 = $derived(grid.map((n) => ({ n, b: funnelLimits(p0, n, C998) })));

	type Zone = 'inside' | 'above95' | 'below95' | 'above998' | 'below998';
	const zone = (q: Page): Zone => {
		const [l998, u998] = funnelLimits(p0, q.n, C998);
		const [l95, u95] = funnelLimits(p0, q.n, C95);
		if (q.rate > u998) return 'above998';
		if (q.rate < l998) return 'below998';
		if (q.rate > u95) return 'above95';
		if (q.rate < l95) return 'below95';
		return 'inside';
	};
	const zones = $derived(pages.map(zone));
	const isOut998 = (z: Zone) => z === 'above998' || z === 'below998';
	const count95 = $derived(zones.filter((z) => z !== 'inside').length);
	const count998 = $derived(zones.filter(isOut998).length);

	// Highest rates first; ties (many zeros among small pages) put the larger page first.
	const ranked = $derived([...pages].sort((a, b) => b.rate - a.rate || b.n - a.n));
	const top = $derived(ranked.slice(0, 5));
	const bottom = $derived(ranked.slice(-5).reverse());
	const focusIds = $derived(new Set([...top, ...bottom].map((q) => q.id)));
	const median = (v: number[]) => {
		const s = [...v].sort((a, b) => a - b);
		const m = s.length >> 1;
		return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
	};
	const sizeAll = $derived(Math.round(median(pages.map((q) => q.n))));
	const sizeTop = $derived(Math.round(median(ranked.slice(0, 10).map((q) => q.n))));
	const sizeBottom = $derived(Math.round(median(ranked.slice(-10).map((q) => q.n))));

	const yMax = $derived(
		Math.max(...pages.map((q) => q.rate), funnelLimits(p0, N_MIN, C998)[1], 0.01) * 1.06
	);

	const M = { top: 12, right: 16, bottom: 44, left: 60 };
	const diamond = (cx: number, cy: number, r: number) =>
		`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`;
	const describe = (q: Page) => [
		fill(L.tipPage, { i: q.id, real: q.real ? L.tipReal : '' }),
		fill(L.tipVisitors, { n: int(q.n) }),
		fill(L.tipConv, { k: int(q.conv), r: pct(q.rate, 2) })
	];

	const hoveredPage = $derived(hovered === null ? null : (pages[hovered] ?? null));
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>
	<div class="controls">
		<Slider
			label={L.rate}
			bind:value={ratePct}
			min={1}
			max={30}
			step={1}
			format={(v) => `${v} %`}
		/>
		<Slider label={L.pages} bind:value={pageCount} min={20} max={200} step={10} />
		<Slider label={L.real} bind:value={realCount} min={0} max={10} step={1} />
		<Slider
			label={L.mult}
			bind:value={mult}
			min={0.5}
			max={2}
			step={0.1}
			format={(v) => `${fmt(lang, v, 1)}×`}
		/>
	</div>
	<div class="buttons">
		<Button variant="primary" onclick={() => (seed = randomSeed())}>
			{t(lang, 'controls.newSeed')}
		</Button>
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.ordinary, color: 'var(--series-1)', kind: 'dot' },
				...(realCount > 0
					? [{ label: L.realLegend, color: 'var(--series-2)', kind: 'dot' as const }]
					: []),
				{ label: L.outside, color: 'var(--critical)', kind: 'dot' },
				{ label: `${L.pooled}: ${pct(p0, 2)}`, color: 'var(--ink-2)', dashed: true },
				{ label: L.lim95, color: 'var(--ink-2)', dashed: true },
				{ label: L.lim998, color: 'var(--ink)' }
			]}
		/>
	</div>

	<Chart label={L.chart} height={380} margin={M}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLog().domain([N_MIN, N_MAX]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0]).nice()}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => pct(v, v < 0.1 ? 1 : 0)} />
			<AxisX
				scale={x}
				{innerHeight}
				label={L.xAxis}
				tickValues={innerWidth < 500
					? [20, 100, 1000, 20000]
					: [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]}
				format={(v) => int(v)}
			/>
			<RuleY value={p0} yScale={y} {innerWidth} />
			{#each [0, 1] as side (side)}
				<Line
					points={lim95.map((d) => ({ x: d.n, y: d.b[side] }))}
					xScale={x}
					yScale={y}
					color="var(--ink-2)"
					dashed
					width={1.5}
				/>
				<Line
					points={lim998.map((d) => ({ x: d.n, y: d.b[side] }))}
					xScale={x}
					yScale={y}
					color="var(--ink)"
					width={1.5}
				/>
			{/each}
			{#each pages as q, i (i)}
				{@const out = isOut998(zones[i])}
				{@const cx = x(q.n)}
				{@const cy = y(q.rate)}
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<g
					role="img"
					aria-label={describe(q).join(', ')}
					tabindex={focusIds.has(q.id) ? 0 : undefined}
					onpointerenter={() => (hovered = i)}
					onpointerleave={() => (hovered = null)}
					onfocus={() => (hovered = i)}
					onblur={() => (hovered = null)}
				>
					{#if q.real}
						<polygon
							points={diamond(cx, cy, 6.5)}
							fill="var(--series-2)"
							fill-opacity="0.85"
							stroke={out ? 'var(--critical)' : 'var(--surface)'}
							stroke-width={out ? 2.5 : 1}
						/>
					{:else}
						<circle
							{cx}
							{cy}
							r="4.5"
							fill="var(--series-1)"
							fill-opacity="0.65"
							stroke={out ? 'var(--critical)' : 'var(--surface)'}
							stroke-width={out ? 2.5 : 1}
						/>
					{/if}
				</g>
			{/each}
			{#if hoveredPage}
				<Tooltip
					x={x(hoveredPage.n)}
					y={y(hoveredPage.rate) - 4}
					{innerWidth}
					lines={describe(hoveredPage)}
				/>
			{/if}
		{/snippet}
	</Chart>
	<p class="hint">{L.caption}</p>

	<section>
		<h3>{L.statsTitle}</h3>
		<ul class="readout">
			<li>{fill(L.out95, { a: count95, k: pageCount, e: fmt(lang, pageCount * 0.05, 0) })}</li>
			<li>{fill(L.out998, { a: count998, k: pageCount, e: fmt(lang, pageCount * 0.002, 1) })}</li>
			<li>{fill(L.sizes, { all: int(sizeAll), top: int(sizeTop), bottom: int(sizeBottom) })}</li>
		</ul>
		<div class="tables">
			{#each [{ title: L.top, rows: top }, { title: L.bottom, rows: bottom }] as tb (tb.title)}
				<div class="table-wrap">
					<table class="tabular">
						<caption>{tb.title}</caption>
						<thead>
							<tr>
								<th>{L.colPage}</th>
								<th>{L.colRate}</th>
								<th>{L.colVisitors}</th>
								<th>{L.colFunnel}</th>
							</tr>
						</thead>
						<tbody>
							{#each tb.rows as q (q.id)}
								<tr>
									<th scope="row">{q.id}{q.real ? ' ◆' : ''}</th>
									<td>{pct(q.rate, 2)}</td>
									<td>{int(q.n)}</td>
									<td>{L[zone(q)]}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/each}
		</div>
		{#if realCount > 0}
			<p class="hint">◆ = {L.realMark}</p>
		{/if}
	</section>
</div>

<PythonPanel code={python({ rate: ratePct, pages: pageCount, real: realCount, mult, seed })} />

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
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	section {
		display: grid;
		gap: 0.6rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0;
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.readout {
		margin: 0;
		padding-left: 1.2rem;
		font-size: 0.9rem;
	}
	.tables {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 1rem;
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	caption {
		text-align: left;
		font-weight: 600;
		padding: 0.2rem 0.6rem;
	}
	th,
	td {
		text-align: left;
		padding: 0.35rem 0.6rem;
		border-bottom: 1px solid var(--border);
		white-space: nowrap;
	}
	thead th {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	tbody th {
		font-weight: 600;
	}
	g[tabindex]:focus-visible {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}
</style>
