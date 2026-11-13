<script lang="ts">
	import { scaleLinear, scaleLog } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Area from '#lib/viz/Area.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python, type EventKey } from './python';

	const MAX_ROLLS = 10000;
	const FACES = [1, 2, 3, 4, 5, 6];

	const text = {
		en: {
			event: 'Event',
			sum7: 'sum is 7',
			six: 'at least one six',
			doubles: 'doubles',
			sum10: 'sum ≥ 10',
			roll: 'Roll once',
			rollK: 'Roll {k}',
			grid: 'All 36 outcomes',
			die1: 'Die 1',
			die2: 'Die 2',
			favourable: 'favourable outcome',
			lastRoll: 'last roll',
			gridNote: 'favourable / possible = {f}/36',
			cellTip: 'Die 1 = {a}, die 2 = {b} (sum {s}): rolled {c}×',
			last: 'Last roll',
			sum: 'Sum',
			noRoll: 'No roll yet',
			inEvent: 'in the event',
			notInEvent: 'not in the event',
			occurred: 'Event occurred',
			timesIn: '{x} times in {n} rolls',
			theory: 'theory',
			noData: 'Roll the dice to start counting.',
			xLabel: 'Number of rolls',
			yLabel: 'Relative frequency',
			band: '95 % range',
			legendFreq: 'relative frequency of the event',
			legendTheory: 'probability {f}/36',
			rolls: 'Rolls',
			tipRolls: 'Rolls: {n}',
			tipFreq: 'Relative frequency: {v}',
			chart:
				'Running relative frequency of the chosen event over the number of rolls, compared with its theoretical probability',
			sumTitle: 'Distribution of the sum',
			sumX: 'Sum of the two dice',
			sumY: 'Relative frequency',
			obs: 'observed',
			exact: 'theory (number of outcomes / 36)',
			tipSum: 'Sum {s}',
			tipObs: 'observed: {v}',
			tipTheory: 'theory: {a}/36 = {v}',
			sumChart:
				'Relative frequency of each sum from 2 to 12: observed as bars, theoretical probabilities as dots forming a triangle with its peak at 7',
			logScale: 'Logarithmic x-axis',
			select: 'Choose an event'
		},
		de: {
			event: 'Ereignis',
			sum7: 'Summe ist 7',
			six: 'mindestens eine Sechs',
			doubles: 'Pasch',
			sum10: 'Summe ≥ 10',
			roll: 'Einmal würfeln',
			rollK: '{k}× würfeln',
			grid: 'Alle 36 Ergebnisse',
			die1: 'Würfel 1',
			die2: 'Würfel 2',
			favourable: 'günstiges Ergebnis',
			lastRoll: 'letzter Wurf',
			gridNote: 'günstige / mögliche = {f}/36',
			cellTip: 'Würfel 1 = {a}, Würfel 2 = {b} (Summe {s}): {c}× gewürfelt',
			last: 'Letzter Wurf',
			sum: 'Summe',
			noRoll: 'Noch kein Wurf',
			inEvent: 'günstig',
			notInEvent: 'nicht günstig',
			occurred: 'Ereignis trat ein',
			timesIn: '{x}× bei {n} Würfen',
			theory: 'Theorie',
			noData: 'Wirf die Würfel, um mit dem Zählen zu beginnen.',
			xLabel: 'Anzahl Würfe',
			yLabel: 'Relative Häufigkeit',
			band: '95-%-Bereich',
			legendFreq: 'relative Häufigkeit des Ereignisses',
			legendTheory: 'Wahrscheinlichkeit {f}/36',
			rolls: 'Würfe',
			tipRolls: 'Würfe: {n}',
			tipFreq: 'Relative Häufigkeit: {v}',
			chart:
				'Laufende relative Häufigkeit des gewählten Ereignisses über die Anzahl der Würfe, im Vergleich zur theoretischen Wahrscheinlichkeit',
			sumTitle: 'Verteilung der Summe',
			sumX: 'Summe der beiden Würfel',
			sumY: 'Relative Häufigkeit',
			obs: 'beobachtet',
			exact: 'Theorie (Anzahl Ergebnisse / 36)',
			tipSum: 'Summe {s}',
			tipObs: 'beobachtet: {v}',
			tipTheory: 'Theorie: {a}/36 = {v}',
			sumChart:
				'Relative Häufigkeit jeder Summe von 2 bis 12: beobachtet als Balken, theoretische Wahrscheinlichkeiten als Punkte in Dreiecksform mit der Spitze bei 7',
			logScale: 'Logarithmische x-Achse',
			select: 'Ereignis wählen'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, key) => String(vars[key]));

	const EVENTS: Record<EventKey, (a: number, b: number) => boolean> = {
		sum7: (a, b) => a + b === 7,
		six: (a, b) => a === 6 || b === 6,
		doubles: (a, b) => a === b,
		sum10: (a, b) => a + b >= 10
	};
	const eventKeys = Object.keys(EVENTS) as EventKey[];

	let event = $state<EventKey>('sum7');
	let seed = $state(42);
	let n = $state(0);
	let logScale = $state(true);
	let playing = $state(false);

	// The dice are fixed by the seed; switching the event re-evaluates the *same* rolls.
	const rolls = $derived.by(() => {
		const rng = createRng(seed);
		const d1 = new Uint8Array(MAX_ROLLS);
		const d2 = new Uint8Array(MAX_ROLLS);
		for (let i = 0; i < MAX_ROLLS; i++) {
			d1[i] = 1 + Math.floor(rng.next() * 6);
			d2[i] = 1 + Math.floor(rng.next() * 6);
		}
		return { d1, d2 };
	});

	const isFav = $derived(EVENTS[event]);
	const favCount = $derived(
		FACES.flatMap((a) => FACES.map((b) => isFav(a, b))).filter(Boolean).length
	);
	const prob = $derived(favCount / 36);

	const cum = $derived.by(() => {
		const out = new Int32Array(n);
		let h = 0;
		for (let i = 0; i < n; i++) {
			if (isFav(rolls.d1[i], rolls.d2[i])) h++;
			out[i] = h;
		}
		return out;
	});
	const hits = $derived(n ? cum[n - 1] : 0);

	const cellCounts = $derived.by(() => {
		const c = new Int32Array(36);
		for (let i = 0; i < n; i++) c[(rolls.d1[i] - 1) * 6 + (rolls.d2[i] - 1)]++;
		return c;
	});
	const sumCounts = $derived.by(() => {
		const c = new Array<number>(13).fill(0);
		for (let a = 1; a <= 6; a++)
			for (let b = 1; b <= 6; b++) c[a + b] += cellCounts[(a - 1) * 6 + b - 1];
		return c;
	});

	const lastA = $derived(n ? rolls.d1[n - 1] : 0);
	const lastB = $derived(n ? rolls.d2[n - 1] : 0);

	function add(k: number) {
		n = Math.min(MAX_ROLLS, n + k);
		if (n === MAX_ROLLS) playing = false;
	}

	let frame = 0;
	function tick() {
		add(Math.max(1, Math.floor(n / 40)));
		if (playing) frame = requestAnimationFrame(tick);
	}
	function togglePlay() {
		playing = !playing;
		if (playing) {
			if (n === MAX_ROLLS) n = 0;
			frame = requestAnimationFrame(tick);
		} else cancelAnimationFrame(frame);
	}
	function reset() {
		playing = false;
		cancelAnimationFrame(frame);
		n = 0;
	}
	function newRun() {
		reset();
		seed = randomSeed();
	}
	$effect(() => () => cancelAnimationFrame(frame));

	const pct = (v: number) => `${fmt(lang, v * 100, 1)} %`;

	const xMax = $derived(Math.max(n, 10));
	function samplePoints(count: number): number[] {
		const stride = Math.max(1, Math.floor(count / 600));
		const idx: number[] = [];
		for (let i = 1; i <= count; i += stride) idx.push(i);
		if (idx.at(-1) !== count) idx.push(count);
		return idx;
	}

	let hoverX = $state<number | null>(null);
	let sumHover = $state<number | null>(null);

	// Pip positions (in a 3 x 3 grid) for each die face.
	const PIPS: Record<number, [number, number][]> = {
		1: [[1, 1]],
		2: [
			[0, 0],
			[2, 2]
		],
		3: [
			[0, 0],
			[1, 1],
			[2, 2]
		],
		4: [
			[0, 0],
			[2, 0],
			[0, 2],
			[2, 2]
		],
		5: [
			[0, 0],
			[2, 0],
			[1, 1],
			[0, 2],
			[2, 2]
		],
		6: [
			[0, 0],
			[2, 0],
			[0, 1],
			[2, 1],
			[0, 2],
			[2, 2]
		]
	};

	// Grid geometry (SVG user units)
	const CELL = 48;
	const HEAD = 30;
	const GRID_W = HEAD + 6 * CELL;
</script>

<div class="panel sim">
	<div class="controls">
		<label class="select">
			<span>{L.event}</span>
			<select bind:value={event} aria-label={L.select}>
				{#each eventKeys as k (k)}
					<option value={k}>{L[k]}</option>
				{/each}
			</select>
		</label>
		<div class="buttons">
			<Button variant="primary" onclick={() => add(1)} disabled={n >= MAX_ROLLS}>{L.roll}</Button>
			{#each [10, 100, 1000] as k (k)}
				<Button onclick={() => add(k)} disabled={n >= MAX_ROLLS}
					>{fill(L.rollK, { k: k.toLocaleString(lang) })}</Button
				>
			{/each}
			<Button onclick={togglePlay}>
				{playing ? t(lang, 'controls.pause') : t(lang, 'controls.play')}
			</Button>
			<Button onclick={reset} disabled={n === 0}>{t(lang, 'controls.reset')}</Button>
			<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		</div>
	</div>

	<div class="top">
		<figure class="gridbox">
			<figcaption>
				{L.grid} · <strong class="tabular">{fill(L.gridNote, { f: favCount })}</strong>
			</figcaption>
			<svg viewBox="0 0 {GRID_W} {GRID_W}" role="group" aria-label={L.grid}>
				<text class="axis-title" x={HEAD + 3 * CELL} y={10} text-anchor="middle">{L.die2}</text>
				<text
					class="axis-title"
					transform="translate(9,{HEAD + 3 * CELL}) rotate(-90)"
					text-anchor="middle">{L.die1}</text
				>
				{#each FACES as f (f)}
					<text class="head" x={HEAD + (f - 0.5) * CELL} y={HEAD - 6} text-anchor="middle">{f}</text
					>
					<text class="head" x={HEAD - 7} y={HEAD + (f - 0.5) * CELL + 5} text-anchor="middle"
						>{f}</text
					>
				{/each}
				{#each FACES as a (a)}
					{#each FACES as b (b)}
						{@const fav = isFav(a, b)}
						{@const c = cellCounts[(a - 1) * 6 + b - 1]}
						{@const cx = HEAD + 1 + (b - 1) * CELL}
						{@const cy = HEAD + 1 + (a - 1) * CELL}
						<g>
							<title
								>{fill(L.cellTip, { a, b, s: a + b, c })}{fav ? ` · ${L.favourable}` : ''}</title
							>
							<rect
								class="cell"
								class:fav
								x={cx}
								y={cy}
								width={CELL - 3}
								height={CELL - 3}
								rx="5"
							/>
							{#if fav}
								<circle class="mark" cx={cx + 8} cy={cy + 8} r="3.5" />
							{/if}
							{#if n > 0}
								<text
									class="count tabular"
									x={cx + (CELL - 3) / 2}
									y={cy + (CELL - 3) / 2 + 5}
									text-anchor="middle">{c}</text
								>
							{/if}
							{#if n > 0 && a === lastA && b === lastB}
								<rect
									class="last-outline"
									x={cx + 2}
									y={cy + 2}
									width={CELL - 7}
									height={CELL - 7}
									rx="4"
								/>
							{/if}
						</g>
					{/each}
				{/each}
			</svg>
			<Legend
				items={[
					{ label: L.favourable, color: 'var(--series-1)', kind: 'swatch', opacity: 0.35 },
					{ label: L.lastRoll, color: 'var(--ink)', kind: 'line' }
				]}
			/>
		</figure>

		<div class="side">
			<div class="dice-card">
				<span class="label">{L.last}</span>
				<div class="dice" role="status">
					{#each [lastA, lastB] as v, i (i)}
						<svg viewBox="0 0 60 60" width="64" height="64" aria-label={v ? String(v) : undefined}>
							<rect x="2" y="2" width="56" height="56" rx="11" class="die" />
							{#if v}
								{#each PIPS[v] as [px, py], j (j)}
									<circle cx={14 + px * 16} cy={14 + py * 16} r="5" class="pip" />
								{/each}
							{/if}
						</svg>
					{/each}
					<div class="sumbox tabular">
						{#if n}
							<span class="label">{L.sum}</span>
							<strong>{lastA} + {lastB} = {lastA + lastB}</strong>
							<span class="verdict" class:yes={isFav(lastA, lastB)}
								>{isFav(lastA, lastB) ? `✓ ${L.inEvent}` : `✗ ${L.notInEvent}`}</span
							>
						{:else}
							<span class="label">{L.noRoll}</span>
						{/if}
					</div>
				</div>
			</div>

			<div class="readout tabular" role="status">
				<span class="label">{L.occurred}: {L[event]}</span>
				{#if n}
					<p class="big">
						{fill(L.timesIn, { x: hits.toLocaleString(lang), n: n.toLocaleString(lang) })}
						= {pct(hits / n)}
					</p>
				{:else}
					<p class="big muted">{L.noData}</p>
				{/if}
				<p class="sub">{L.theory}: {favCount}/36 = {pct(prob)}</p>
			</div>
		</div>
	</div>

	<Legend
		items={[
			{ label: L.legendFreq, color: 'var(--series-1)' },
			{ label: fill(L.legendTheory, { f: favCount }), color: 'var(--ink-2)', dashed: true },
			{ label: L.band, color: 'var(--series-1)', kind: 'swatch', opacity: 0.2 }
		]}
	/>
	<Chart label={L.chart} height={300}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = (logScale ? scaleLog() : scaleLinear()).domain([1, xMax]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
			{@const se = (k: number) => 1.96 * Math.sqrt((prob * (1 - prob)) / k)}
			{@const band = samplePoints(xMax).map((k) => ({
				x: k,
				y0: Math.max(0, prob - se(k)),
				y1: Math.min(1, prob + se(k))
			}))}
			{@const pts = n ? samplePoints(n).map((k) => ({ x: k, y: cum[k - 1] / k })) : []}
			{@const k = hoverX === null ? 0 : Math.round(hoverX)}
			{@const hoverN = n && k >= 1 ? Math.min(k, n) : null}
			{@const logTicks = [1, 10, 100, 1000, 10000].filter((v) => v <= xMax)}

			<AxisY scale={y} {innerWidth} label={L.yLabel} format={(v) => fmt(lang, v, 1)} />
			<AxisX
				scale={x}
				{innerHeight}
				label={L.xLabel}
				tickValues={logScale ? logTicks : undefined}
				format={(v) => v.toLocaleString(lang)}
			/>
			<Area data={band} xScale={x} yScale={y} />
			<RuleY value={prob} yScale={y} {innerWidth} label="" />
			<Line points={pts} xScale={x} yScale={y} />

			{#if hoverN !== null}
				{@const hx = x(hoverN)}
				{@const hy = y(cum[hoverN - 1] / hoverN)}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<circle cx={hx} cy={hy} r={4.5} class="dot" />
				<Tooltip
					x={hx}
					y={hy}
					{innerWidth}
					lines={[
						fill(L.tipRolls, { n: hoverN.toLocaleString(lang) }),
						fill(L.tipFreq, { v: pct(cum[hoverN - 1] / hoverN) })
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>
	<label class="check"><input type="checkbox" bind:checked={logScale} /> {L.logScale}</label>

	<h3>{L.sumTitle}</h3>
	<Legend
		items={[
			{ label: L.obs, color: 'var(--series-1)', kind: 'swatch', opacity: 0.6 },
			{ label: L.exact, color: 'var(--ink)', kind: 'dot' }
		]}
	/>
	<Chart label={L.sumChart} height={240}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([1.5, 12.5]).range([0, innerWidth])}
			{@const yTop = Math.max(0.2, ...sumCounts.map((c) => (n ? (c / n) * 1.1 : 0)))}
			{@const y = scaleLinear().domain([0, yTop]).range([innerHeight, 0])}
			{@const sums = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]}
			{@const hs = sumHover === null ? null : Math.min(12, Math.max(2, Math.round(sumHover)))}
			{@const bw = x(1.5 + 1) - x(1.5) - 4}
			<AxisY scale={y} {innerWidth} label={L.sumY} format={(v) => fmt(lang, v, 2)} />
			<AxisX scale={x} {innerHeight} label={L.sumX} tickValues={sums} format={(v) => String(v)} />
			{#each sums as s (s)}
				{@const f = n ? sumCounts[s] / n : 0}
				<rect
					x={x(s) - bw / 2}
					y={y(f)}
					width={bw}
					height={y(0) - y(f)}
					rx="2"
					fill="var(--series-1)"
					fill-opacity="0.6"
				/>
			{/each}
			{#each sums as s (s)}
				<circle
					cx={x(s)}
					cy={y((6 - Math.abs(s - 7)) / 36)}
					r="4"
					fill="var(--ink)"
					stroke="var(--surface)"
					stroke-width="1"
				/>
			{/each}
			{#if hs !== null}
				{@const th = (6 - Math.abs(hs - 7)) / 36}
				<line x1={x(hs)} x2={x(hs)} y1={0} y2={innerHeight} class="crosshair" />
				<Tooltip
					x={x(hs)}
					y={y(th) + 62}
					{innerWidth}
					lines={[
						fill(L.tipSum, { s: hs }),
						n ? fill(L.tipObs, { v: pct(sumCounts[hs] / n) }) : '',
						fill(L.tipTheory, { a: 6 - Math.abs(hs - 7), v: pct(th) })
					].filter(Boolean)}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={sumHover} />
		{/snippet}
	</Chart>
</div>

<PythonPanel code={python({ event, n: Math.max(n, 1000), seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.select {
		display: grid;
		gap: 0.2rem;
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	select {
		font: inherit;
		font-size: 0.9rem;
		color: var(--ink);
		background: var(--surface-2);
		border: 1px solid var(--border);
		border-radius: 8px;
		padding: 0.35rem 0.6rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.top {
		display: grid;
		grid-template-columns: minmax(0, 340px) minmax(0, 1fr);
		gap: 1rem 1.5rem;
		align-items: start;
	}
	.gridbox {
		margin: 0;
		display: grid;
		gap: 0.5rem;
	}
	figcaption {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	figcaption strong {
		color: var(--ink);
	}
	.axis-title {
		font-size: 11px;
		fill: var(--ink-2);
	}
	.head {
		font-size: 13px;
		font-weight: 600;
		fill: var(--ink-2);
	}
	.cell {
		fill: var(--surface-2);
	}
	.cell.fav {
		fill: color-mix(in srgb, var(--series-1) 35%, var(--surface-2));
		stroke: var(--series-1);
		stroke-width: 1.5;
	}
	.mark {
		fill: var(--series-1);
	}
	.count {
		font-size: 13px;
		fill: var(--ink);
	}
	.last-outline {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2.5;
		pointer-events: none;
	}
	.side {
		display: grid;
		gap: 1rem;
	}
	.label {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.dice {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem;
		margin-top: 0.3rem;
	}
	.die {
		fill: var(--surface);
		stroke: var(--ink-2);
		stroke-width: 2;
	}
	.pip {
		fill: var(--ink);
	}
	.sumbox {
		display: grid;
		font-size: 1.1rem;
	}
	.verdict {
		font-weight: 700;
		color: var(--ink-2);
	}
	.verdict.yes {
		color: var(--series-1-ink);
	}
	.readout {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.9rem;
	}
	.readout p {
		margin: 0.15rem 0 0;
	}
	.big {
		font-size: 1.15rem;
		font-weight: 600;
	}
	.sub {
		color: var(--ink-2);
		font-size: 0.95rem;
	}
	.muted {
		color: var(--ink-2);
		font-weight: 400;
		font-size: 1rem;
	}
	h3 {
		margin: 0.5rem 0 0;
		font-size: 1rem;
	}
	.crosshair {
		stroke: var(--axis);
	}
	.dot {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.check {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	@media (max-width: 720px) {
		.top {
			grid-template-columns: 1fr;
		}
		.gridbox {
			max-width: 340px;
		}
	}
</style>
