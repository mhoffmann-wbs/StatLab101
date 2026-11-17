<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { correlation } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python, type Trick } from './python.ts';
	import {
		LEFT_MAX,
		MONTHS,
		RATE_A,
		RATE_B,
		RATE_TOP,
		RIGHT_MAX,
		RIGHT_MIN,
		SPAN_MONTHS,
		extremeWindow,
		indexed,
		overlapRange,
		simulateDual,
		simulateRevenue,
		slope
	} from './data.ts';

	const text = {
		en: {
			trick: 'Trick',
			axis: 'Cut-off axis',
			window: 'Cherry-picked window',
			dual: 'Two y-axes',
			fictional: 'All data on this page are made up.',
			honest: 'Honest',
			misleading: 'Misleading',
			newSeed: 'New random data',
			// trick 1
			axisScenario:
				'Conversion rates of two fictional checkout pages: A converts {a} % of visitors, B converts {b} %.',
			axisStart: 'Where the y-axis starts',
			axisHonest: 'Axis from 0',
			axisMisleading: 'Axis from {s} %',
			rate: 'Conversion rate (%)',
			pageA: 'Page A',
			pageB: 'Page B',
			axisChartH: 'Bar chart of the two conversion rates with the y-axis starting at 0',
			axisChartM: 'Bar chart of the two conversion rates with the y-axis starting at {s} percent',
			axisEye: 'What the eye sees: bar B is {r} times as high as bar A.',
			axisTrue: 'What is true: the rate of B is {p} higher than that of A.',
			axisLie: 'Lie factor = {shown} / {true} = {lf}',
			axisNone: 'With the axis from 0 the bars are honest: the lie factor is 1.',
			// trick 2
			windowScenario:
				'Monthly revenue of a fictional shop over five years, in thousand €. Pick any stretch of months.',
			winLen: 'Window length',
			winStart: 'First month of the window',
			worst: 'Find the steepest drop',
			best: 'Find the steepest rise',
			months: '{n} months',
			month: 'Month',
			revenue: 'Revenue (thousand €)',
			windowH: 'Whole series, axis from 0, window marked',
			windowM: 'Only months {a} to {b}, axis fitted to the window',
			windowChartH: 'Line chart of monthly revenue over five years with the selected window shaded',
			windowChartM: 'Line chart of monthly revenue in the selected window only',
			winEye:
				'What the eye sees: in months {a}–{b}, revenue changes by {c} from the first to the last month.',
			winTrue:
				'What is true: the trend inside the window is {w} per year, but over all five years it is {all} per year.',
			perYear: '{v} thousand €',
			// trick 3
			dualScenario:
				'Monthly ice cream sales (fictional shop) and sign-ups on a fictional website, four years. They have nothing to do with each other.',
			rightMin: 'Right axis: minimum',
			rightMax: 'Right axis: maximum',
			overlap: 'Make the lines overlap',
			index: 'Index (first three months = 100)',
			dualH: 'Both series as an index on one axis',
			dualM: 'Two y-axes',
			ice: 'Ice cream sales',
			iceLeft: 'Ice cream sales (left axis)',
			signups: 'Sign-ups',
			signupsRight: 'Sign-ups (right axis)',
			iceAxis: 'Ice cream sales (scoops, thousands)',
			dualChartH: 'Line chart of both series as an index on one axis',
			dualChartM: 'Line chart of both series with separate left and right y-axes',
			dualEye: 'What the eye sees: two lines that move together, so one must cause the other.',
			dualTrue:
				'What is true: the correlation is r = {r}, but both series simply grow over time. The overlap comes from the axis ranges you chose, and the two have no connection.'
		},
		de: {
			trick: 'Trick',
			axis: 'Abgeschnittene Achse',
			window: 'Herausgepicktes Zeitfenster',
			dual: 'Zwei y-Achsen',
			fictional: 'Alle Daten auf dieser Seite sind erfunden.',
			honest: 'Ehrlich',
			misleading: 'Irreführend',
			newSeed: 'Neue Zufallsdaten',
			axisScenario:
				'Konversionsraten zweier erfundener Bestellseiten: Seite A überzeugt {a} % der Besuchenden, Seite B {b} %.',
			axisStart: 'Wo die y-Achse beginnt',
			axisHonest: 'Achse ab 0',
			axisMisleading: 'Achse ab {s} %',
			rate: 'Konversionsrate (%)',
			pageA: 'Seite A',
			pageB: 'Seite B',
			axisChartH: 'Balkendiagramm der beiden Konversionsraten mit y-Achse ab 0',
			axisChartM: 'Balkendiagramm der beiden Konversionsraten mit y-Achse ab {s} Prozent',
			axisEye: 'Was das Auge sieht: Balken B ist {r}-mal so hoch wie Balken A.',
			axisTrue: 'Was stimmt: Die Rate von B ist {p} höher als die von A.',
			axisLie: 'Lie-Faktor = {shown} / {true} = {lf}',
			axisNone: 'Mit der Achse ab 0 sind die Balken ehrlich: Der Lie-Faktor ist 1.',
			windowScenario:
				'Monatsumsatz eines erfundenen Ladens über fünf Jahre, in Tausend €. Wähle einen beliebigen Abschnitt.',
			winLen: 'Länge des Fensters',
			winStart: 'Erster Monat des Fensters',
			worst: 'Steilsten Einbruch finden',
			best: 'Steilsten Anstieg finden',
			months: '{n} Monate',
			month: 'Monat',
			revenue: 'Umsatz (Tsd. €)',
			windowH: 'Ganze Reihe, Achse ab 0, Fenster markiert',
			windowM: 'Nur Monate {a} bis {b}, Achse ans Fenster angepasst',
			windowChartH: 'Liniendiagramm des Monatsumsatzes über fünf Jahre mit markiertem Fenster',
			windowChartM: 'Liniendiagramm des Monatsumsatzes nur im gewählten Fenster',
			winEye:
				'Was das Auge sieht: In den Monaten {a}–{b} ändert sich der Umsatz vom ersten zum letzten Monat um {c}.',
			winTrue:
				'Was stimmt: Der Trend im Fenster beträgt {w} pro Jahr, über alle fünf Jahre aber {all} pro Jahr.',
			perYear: '{v} Tsd. €',
			dualScenario:
				'Monatlicher Eisverkauf (erfundener Laden) und Anmeldungen auf einer erfundenen Website, vier Jahre. Die beiden haben nichts miteinander zu tun.',
			rightMin: 'Rechte Achse: Minimum',
			rightMax: 'Rechte Achse: Maximum',
			overlap: 'Linien zur Deckung bringen',
			index: 'Index (erste drei Monate = 100)',
			dualH: 'Beide Reihen als Index auf einer Achse',
			dualM: 'Zwei y-Achsen',
			ice: 'Eisverkauf',
			iceLeft: 'Eisverkauf (linke Achse)',
			signups: 'Anmeldungen',
			signupsRight: 'Anmeldungen (rechte Achse)',
			iceAxis: 'Eisverkauf (Kugeln, Tausend)',
			dualChartH: 'Liniendiagramm beider Reihen als Index auf einer Achse',
			dualChartM: 'Liniendiagramm beider Reihen mit getrennter linker und rechter y-Achse',
			dualEye:
				'Was das Auge sieht: zwei Linien, die sich gemeinsam bewegen, also muss eine die andere verursachen.',
			dualTrue:
				'Was stimmt: Die Korrelation beträgt r = {r}, aber beide Reihen wachsen einfach mit der Zeit. Die Deckung entsteht durch die gewählten Achsenbereiche, die beiden haben keinen Zusammenhang.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const num = (v: number, d = 1) => fmt(lang, v, d);
	const signed = (v: number, d = 1) => (v > 0 ? '+' : '') + num(v, d);

	const uid = $props.id();

	let trick = $state<Trick>('axis');
	let seed = $state(7);
	const data = $derived({
		rev: simulateRevenue(createRng(seed)),
		...simulateDual(createRng(seed + 1))
	});

	// Trick 1
	let axisStart = $state(10);

	// Trick 2: the default window is the steepest 6-month drop of the starting data
	let winLen = $state(6);
	let winStart = $state(extremeWindow(simulateRevenue(createRng(7)), 6, -1));

	// Trick 3: the default right axis makes the lines overlap for the starting data
	const d0 = simulateDual(createRng(8));
	const o0 = overlapRange(d0.ice, d0.signups);
	let rightMin = $state(o0.min);
	let rightMax = $state(o0.max);

	function newData() {
		seed = randomSeed();
		const d = simulateDual(createRng(seed + 1));
		const o = overlapRange(d.ice, d.signups);
		rightMin = o.min;
		rightMax = o.max;
		winStart = extremeWindow(simulateRevenue(createRng(seed)), winLen, -1);
	}

	const trickOptions = $derived(
		(['axis', 'window', 'dual'] as Trick[]).map((v) => ({ value: v, label: L[v] }))
	);

	// ---- Trick 1
	const lie = $derived.by(() => {
		const hA = (RATE_A - axisStart) / (RATE_TOP - axisStart);
		const hB = (RATE_B - axisStart) / (RATE_TOP - axisStart);
		const shown = hB / hA - 1;
		const real = RATE_B / RATE_A - 1;
		return { ratio: hB / hA, shown, real, factor: shown / real };
	});
	const bars = [
		{ key: 'A', value: RATE_A, color: 'var(--series-1)', ink: 'var(--series-1-ink)' },
		{ key: 'B', value: RATE_B, color: 'var(--series-2)', ink: 'var(--series-2-ink)' }
	];

	// ---- Trick 2
	const winMax = $derived(MONTHS - winLen);
	const start2 = $derived(Math.min(winStart, winMax));
	const win = $derived(data.rev.slice(start2, start2 + winLen));
	const winPts = $derived(win.map((y, i) => ({ x: start2 + i + 1, y })));
	const allPts = $derived(data.rev.map((y, i) => ({ x: i + 1, y })));
	const winY = $derived.by(() => {
		const lo = Math.min(...win);
		const hi = Math.max(...win);
		const pad = (hi - lo) * 0.12 || 1;
		return [lo - pad, hi + pad];
	});
	const winStats = $derived({
		change: (win[win.length - 1] / win[0] - 1) * 100,
		perYear: slope(win) * 12,
		allPerYear: slope(data.rev) * 12
	});

	// ---- Trick 3
	const rMaxEff = $derived(Math.max(rightMax, rightMin + 10));
	const r = $derived(correlation(data.ice, data.signups));
	const idxIce = $derived(indexed(data.ice));
	const idxSign = $derived(indexed(data.signups));
	const idxMax = $derived(Math.ceil(Math.max(...idxIce, ...idxSign) / 50) * 50);
	const pts = (ys: number[]) => ys.map((y, i) => ({ x: i + 1, y }));

	function worstBest(dir: 1 | -1) {
		winStart = extremeWindow(data.rev, winLen, dir);
	}
	function overlap() {
		const o = overlapRange(data.ice, data.signups);
		rightMin = o.min;
		rightMax = o.max;
	}

	const M = { top: 12, right: 16, bottom: 44, left: 56 };
	const MD = { top: 12, right: 52, bottom: 44, left: 56 };
</script>

<div class="panel sim">
	<div class="seg">
		<span class="label">{L.trick}</span>
		<SegmentedControl label={L.trick} options={trickOptions} bind:value={trick} />
	</div>
	<p class="scenario">
		{#if trick === 'axis'}{fill(L.axisScenario, {
				a: num(RATE_A),
				b: num(RATE_B)
			})}{:else if trick === 'window'}{L.windowScenario}{:else}{L.dualScenario}{/if}
		<span class="note">{L.fictional}</span>
	</p>

	{#if trick === 'axis'}
		<div class="controls">
			<Slider
				label={L.axisStart}
				bind:value={axisStart}
				min={0}
				max={10}
				step={0.5}
				format={(v) => `${num(v)} %`}
			/>
		</div>
		<div class="pair">
			{#each [{ start: 0, title: L.axisHonest, tag: L.honest, label: L.axisChartH }, { start: axisStart, title: fill( L.axisMisleading, { s: num(axisStart) } ), tag: L.misleading, label: fill( L.axisChartM, { s: num(axisStart) } ) }] as v, k (k)}
				<figure>
					<figcaption>
						<strong>{k === 0 ? L.honest : L.misleading}:</strong>
						{v.title}
					</figcaption>
					<Chart label={v.label} height={260} margin={M}>
						{#snippet children({ innerWidth, innerHeight })}
							{@const y = scaleLinear().domain([v.start, RATE_TOP]).range([innerHeight, 0])}
							{@const bw = innerWidth / 2}
							<AxisY scale={y} {innerWidth} label={L.rate} format={(x) => num(x)} ticks={5} />
							{#each bars as b, i (b.key)}
								{@const top = y(b.value)}
								<rect
									x={i * bw + bw * 0.2}
									y={top}
									width={bw * 0.6}
									height={Math.max(0, innerHeight - top)}
									fill={b.color}
									rx="2"
								/>
								<text x={i * bw + bw / 2} y={top - 6} class="bar-val" fill={b.ink}
									>{num(b.value)} %</text
								>
								<text x={i * bw + bw / 2} y={innerHeight + 18} class="bar-name"
									>{i === 0 ? L.pageA : L.pageB}</text
								>
							{/each}
						{/snippet}
					</Chart>
				</figure>
			{/each}
		</div>
		<div class="readout">
			<p>{fill(L.axisEye, { r: num(lie.ratio) })}</p>
			<p>{fill(L.axisTrue, { p: `${num(lie.real * 100)} %` })}</p>
			<p class="lie">
				{#if axisStart === 0}{L.axisNone}{:else}{fill(L.axisLie, {
						shown: num(lie.shown, 2),
						true: num(lie.real, 3),
						lf: num(lie.factor)
					})}{/if}
			</p>
		</div>
	{:else if trick === 'window'}
		<div class="controls">
			<Slider
				label={L.winLen}
				bind:value={winLen}
				min={3}
				max={24}
				step={1}
				format={(v) => fill(L.months, { n: v })}
			/>
			<Slider
				label={L.winStart}
				bind:value={winStart}
				min={0}
				max={winMax}
				step={1}
				format={(v) => String(v + 1)}
			/>
		</div>
		<div class="buttons">
			<Button variant="primary" onclick={() => worstBest(-1)}>{L.worst}</Button>
			<Button variant="primary" onclick={() => worstBest(1)}>{L.best}</Button>
			<Button onclick={newData}>{L.newSeed}</Button>
		</div>
		<div class="pair">
			<figure>
				<figcaption><strong>{L.honest}:</strong> {L.windowH}</figcaption>
				<Chart label={L.windowChartH} height={260} margin={M}>
					{#snippet children({ innerWidth, innerHeight })}
						{@const x = scaleLinear().domain([1, MONTHS]).range([0, innerWidth])}
						{@const y = scaleLinear().domain([0, 140]).range([innerHeight, 0])}
						<AxisY scale={y} {innerWidth} label={L.revenue} format={(v) => String(v)} />
						<AxisX
							scale={x}
							{innerHeight}
							label={L.month}
							tickValues={[1, 12, 24, 36, 48, 60]}
							format={(v) => String(v)}
						/>
						<rect
							x={x(start2 + 1)}
							y={0}
							width={Math.max(2, x(start2 + winLen) - x(start2 + 1))}
							height={innerHeight}
							fill="var(--series-2)"
							fill-opacity="0.22"
						/>
						<Line points={allPts} xScale={x} yScale={y} color="var(--series-1)" />
						<Line points={winPts} xScale={x} yScale={y} color="var(--series-2)" width={3} />
					{/snippet}
				</Chart>
			</figure>
			<figure>
				<figcaption>
					<strong>{L.misleading}:</strong>
					{fill(L.windowM, { a: start2 + 1, b: start2 + winLen })}
				</figcaption>
				<Chart label={L.windowChartM} height={260} margin={M}>
					{#snippet children({ innerWidth, innerHeight })}
						{@const x = scaleLinear()
							.domain([start2 + 1, start2 + winLen])
							.range([0, innerWidth])}
						{@const y = scaleLinear().domain(winY).range([innerHeight, 0])}
						<AxisY scale={y} {innerWidth} label={L.revenue} format={(v) => String(v)} />
						<AxisX scale={x} {innerHeight} label={L.month} ticks={6} format={(v) => String(v)} />
						<Line points={winPts} xScale={x} yScale={y} color="var(--series-2)" width={3} />
					{/snippet}
				</Chart>
			</figure>
		</div>
		<div class="readout">
			<p>
				{fill(L.winEye, {
					a: start2 + 1,
					b: start2 + winLen,
					c: `${signed(winStats.change)} %`
				})}
			</p>
			<p>
				{fill(L.winTrue, {
					w: fill(L.perYear, { v: signed(winStats.perYear) }),
					all: fill(L.perYear, { v: signed(winStats.allPerYear) })
				})}
			</p>
		</div>
	{:else}
		<div class="controls">
			<Slider
				label={L.rightMin}
				bind:value={rightMin}
				min={RIGHT_MIN.lo}
				max={RIGHT_MIN.hi}
				step={RIGHT_MIN.step}
				format={(v) => String(v)}
			/>
			<Slider
				label={L.rightMax}
				bind:value={rightMax}
				min={RIGHT_MAX.lo}
				max={RIGHT_MAX.hi}
				step={RIGHT_MAX.step}
				format={(v) => String(v)}
			/>
		</div>
		<div class="buttons">
			<Button variant="primary" onclick={overlap}>{L.overlap}</Button>
			<Button onclick={newData}>{L.newSeed}</Button>
		</div>
		<div class="pair">
			<figure>
				<figcaption><strong>{L.honest}:</strong> {L.dualH}</figcaption>
				<Legend
					items={[
						{ label: L.ice, color: 'var(--series-1)' },
						{ label: L.signups, color: 'var(--series-2)' }
					]}
				/>
				<Chart label={L.dualChartH} height={260} margin={M}>
					{#snippet children({ innerWidth, innerHeight })}
						{@const x = scaleLinear().domain([1, SPAN_MONTHS]).range([0, innerWidth])}
						{@const y = scaleLinear().domain([0, idxMax]).range([innerHeight, 0])}
						<AxisY scale={y} {innerWidth} label={L.index} format={(v) => String(v)} />
						<AxisX
							scale={x}
							{innerHeight}
							label={L.month}
							tickValues={[1, 12, 24, 36, 48]}
							format={(v) => String(v)}
						/>
						<Line points={pts(idxIce)} xScale={x} yScale={y} color="var(--series-1)" />
						<Line points={pts(idxSign)} xScale={x} yScale={y} color="var(--series-2)" />
					{/snippet}
				</Chart>
			</figure>
			<figure>
				<figcaption><strong>{L.misleading}:</strong> {L.dualM}</figcaption>
				<Legend
					items={[
						{ label: L.iceLeft, color: 'var(--series-1)' },
						{ label: L.signupsRight, color: 'var(--series-2)' }
					]}
				/>
				<Chart label={L.dualChartM} height={260} margin={MD}>
					{#snippet children({ innerWidth, innerHeight })}
						{@const x = scaleLinear().domain([1, SPAN_MONTHS]).range([0, innerWidth])}
						{@const yl = scaleLinear().domain([0, LEFT_MAX]).range([innerHeight, 0])}
						{@const yr = scaleLinear().domain([rightMin, rMaxEff]).range([innerHeight, 0])}
						<defs>
							<clipPath id="{uid}-clip"
								><rect x="0" y="0" width={innerWidth} height={innerHeight} /></clipPath
							>
						</defs>
						<AxisY scale={yl} {innerWidth} label={L.iceAxis} format={(v) => String(v)} />
						<AxisX
							scale={x}
							{innerHeight}
							label={L.month}
							tickValues={[1, 12, 24, 36, 48]}
							format={(v) => String(v)}
						/>
						{#each yr.ticks(5) as v (v)}
							<text x={innerWidth + 8} y={yr(v)} dy="0.32em" class="rtick">{v}</text>
						{/each}
						<text
							class="rlabel"
							transform="translate({innerWidth + 44},{innerHeight / 2}) rotate(90)"
							text-anchor="middle">{L.signups}</text
						>
						<g clip-path="url(#{uid}-clip)">
							<Line points={pts(data.ice)} xScale={x} yScale={yl} color="var(--series-1)" />
							<Line points={pts(data.signups)} xScale={x} yScale={yr} color="var(--series-2)" />
						</g>
					{/snippet}
				</Chart>
			</figure>
		</div>
		<div class="readout">
			<p>{L.dualEye}</p>
			<p>{fill(L.dualTrue, { r: num(r, 2) })}</p>
		</div>
	{/if}
</div>

<PythonPanel
	code={python({
		trick,
		axisStart,
		winStart: start2,
		winLen,
		rightMin,
		rightMax: rMaxEff,
		seed
	})}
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
	.note {
		font-weight: 400;
		color: var(--ink-2);
		font-size: 0.9rem;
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
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 0.75rem;
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 1rem 1.5rem;
	}
	figure {
		margin: 0;
		display: grid;
		gap: 0.4rem;
		min-width: 0;
		align-content: start;
	}
	figcaption {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	figcaption strong {
		color: var(--ink);
	}
	.readout {
		display: grid;
		gap: 0.35rem;
		padding: 0.6rem 0.9rem;
		border-left: 3px solid var(--border);
	}
	.readout p {
		margin: 0;
		font-size: 0.95rem;
	}
	.lie {
		font-weight: 600;
	}
	.bar-val,
	.bar-name {
		text-anchor: middle;
		font-size: 13px;
		font-variant-numeric: tabular-nums;
	}
	.bar-val {
		font-weight: 600;
	}
	.bar-name {
		fill: var(--ink-2);
	}
	.rtick {
		fill: var(--muted);
		font-size: 12px;
		font-variant-numeric: tabular-nums;
	}
	.rlabel {
		fill: var(--ink-2);
		font-size: 13px;
	}
</style>
