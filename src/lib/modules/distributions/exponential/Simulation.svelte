<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t as tr } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { exponential } from '#lib/stats/distributions.ts';
	import { mean, median, sd } from '#lib/stats/descriptive.ts';
	import { binValues } from '#lib/viz/bins.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const SHOWN = 30; // arrivals on the timeline
	const BINS = 24;
	const SPAN = 6; // histogram covers 0 … SPAN / λ

	const text = {
		en: {
			lambda: 'Average arrivals per minute λ',
			n: 'Number of arrivals n',
			tLabel: 'Wait longer than t minutes',
			sLabel: 'Already waited s minutes',
			timeline: 'The first 30 arrivals and the gaps between them',
			timelineLabel:
				'Timeline of the first 30 arrivals as dots, with the gaps between them shaded alternately',
			minutes: 'Minutes',
			gapN: 'Gap {i}',
			gapLen: '{v} min',
			histTitle: 'All {n} gaps',
			histLabel:
				'Histogram of the waiting times between arrivals compared with the exponential density curve',
			gaps: 'Simulated gaps',
			pdf: 'Exponential density',
			meanRule: 'Sample mean',
			medianRule: 'Sample median',
			xAxis: 'Waiting time (minutes)',
			yAxis: 'Density',
			board: 'Simulated vs. theory',
			simulated: 'Simulated',
			theory: 'Theory',
			rMean: 'Mean gap',
			rSd: 'Standard deviation',
			rMedian: 'Median gap',
			rShare: 'Share of gaps longer than {t} min',
			skew: 'The median is smaller than the mean: most gaps are short, a few very long ones pull the mean up.',
			memTitle: 'Memorylessness',
			memText:
				'Keep only the gaps that lasted longer than s minutes and cut off the first s minutes. What is left is the remaining wait.',
			memLabel:
				'Histogram of the remaining waiting times after s minutes compared with the exponential density curve',
			remaining: 'Remaining wait after s',
			memCount: 'Gaps longer than s',
			memMean: 'Average remaining wait',
			memFresh: 'A fresh wait (1/λ)',
			memNone: 'Too few gaps are this long – lower s or raise n.',
			tipTheory: 'Density: {v}',
			tipSim: 'Simulated: {v}',
			tipRange: '{a} – {b} min'
		},
		de: {
			lambda: 'Durchschnittliche Ankünfte pro Minute λ',
			n: 'Anzahl der Ankünfte n',
			tLabel: 'Wartezeit länger als t Minuten',
			sLabel: 'Schon s Minuten gewartet',
			timeline: 'Die ersten 30 Ankünfte und die Abstände dazwischen',
			timelineLabel:
				'Zeitleiste der ersten 30 Ankünfte als Punkte, die Abstände dazwischen abwechselnd schattiert',
			minutes: 'Minuten',
			gapN: 'Abstand {i}',
			gapLen: '{v} Min.',
			histTitle: 'Alle {n} Abstände',
			histLabel:
				'Histogramm der Wartezeiten zwischen Ankünften im Vergleich mit der Dichtekurve der Exponentialverteilung',
			gaps: 'Simulierte Abstände',
			pdf: 'Exponentialdichte',
			meanRule: 'Stichprobenmittel',
			medianRule: 'Stichprobenmedian',
			xAxis: 'Wartezeit (Minuten)',
			yAxis: 'Dichte',
			board: 'Simuliert vs. Theorie',
			simulated: 'Simuliert',
			theory: 'Theorie',
			rMean: 'Mittlerer Abstand',
			rSd: 'Standardabweichung',
			rMedian: 'Median der Abstände',
			rShare: 'Anteil der Abstände über {t} Min.',
			skew: 'Der Median liegt unter dem Mittelwert: Die meisten Abstände sind kurz, wenige sehr lange ziehen den Mittelwert nach oben.',
			memTitle: 'Gedächtnislosigkeit',
			memText:
				'Behalte nur die Abstände, die länger als s Minuten dauerten, und schneide die ersten s Minuten ab. Was übrig bleibt, ist die restliche Wartezeit.',
			memLabel:
				'Histogramm der restlichen Wartezeiten nach s Minuten im Vergleich mit der Dichtekurve der Exponentialverteilung',
			remaining: 'Restliche Wartezeit nach s',
			memCount: 'Abstände länger als s',
			memMean: 'Mittlere restliche Wartezeit',
			memFresh: 'Eine frische Wartezeit (1/λ)',
			memNone: 'Zu wenige Abstände sind so lang – verkleinere s oder erhöhe n.',
			tipTheory: 'Dichte: {v}',
			tipSim: 'Simuliert: {v}',
			tipRange: '{a} – {b} Min.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let lambda = $state(2);
	let n = $state(300);
	let seed = $state(42);
	let t = $state(0.5);
	let s = $state(0.5);
	let hoverT = $state<number | null>(null);
	let hoverX = $state<number | null>(null);

	const dist = $derived(exponential(lambda));
	const gaps = $derived.by(() => {
		const rng = createRng(seed);
		return Array.from({ length: n }, () => rng.exponential(lambda));
	});
	const arrivals = $derived.by(() => {
		let acc = 0;
		return gaps.slice(0, SHOWN).map((g) => (acc += g));
	});

	// t and s share a slider range of 0 … 3 mean gaps.
	const maxWait = $derived(Math.max(0.5, Math.ceil(30 / lambda) / 10));
	$effect(() => {
		if (t > maxWait) t = maxWait;
		if (s > maxWait) s = maxWait;
	});

	const sampleMean = $derived(mean(gaps));
	const sampleSd = $derived(sd(gaps));
	const sampleMedian = $derived(median(gaps));
	const shareLonger = $derived(gaps.filter((g) => g > t).length / n);
	const remaining = $derived(gaps.filter((g) => g > s).map((g) => g - s));
	const remMean = $derived(remaining.length >= 2 ? mean(remaining) : undefined);

	// Histograms on a density scale (bin.count holds the density).
	const xMax = $derived(SPAN / lambda);
	const edges = $derived(Array.from({ length: BINS - 1 }, (_, i) => ((i + 1) * xMax) / BINS));
	function densityBins(values: number[]) {
		const total = values.length;
		return binValues(
			values.filter((v) => v < xMax),
			edges,
			[0, xMax]
		).map((b) => ({ ...b, n: b.count, count: total ? b.count / (total * (b.x1 - b.x0)) : 0 }));
	}
	const binsAll = $derived(densityBins(gaps));
	const binsRem = $derived(densityBins(remaining));
	const yMax = $derived(
		Math.max(
			lambda * 1.08,
			...binsAll.map((b) => b.count * 1.08),
			...binsRem.map((b) => b.count * 1.08)
		)
	);

	const hoverGap = $derived.by(() => {
		if (hoverT === null) return null;
		const i = arrivals.findIndex((a) => a >= hoverT!);
		return i < 0 ? arrivals.length - 1 : i;
	});
	const hoverBin = $derived(hoverX === null ? null : binAt(hoverX));
	const min = (v: number) => fmt(lang, v, 2);
	const pct = (v: number) => `${fmt(lang, v * 100, 1)} %`;

	function binAt(x: number) {
		return Math.min(BINS - 1, Math.max(0, Math.floor((x / xMax) * BINS)));
	}
	const legendItems = $derived([
		{ label: L.gaps, color: 'var(--series-1)', kind: 'swatch' as const, opacity: 0.85 },
		{ label: L.pdf, color: 'var(--ink)' },
		{ label: L.meanRule, color: 'var(--series-2)', dashed: true },
		{ label: L.medianRule, color: 'var(--ink-2)', dashed: true }
	]);
	const legendRem = $derived([
		{ label: L.remaining, color: 'var(--series-2)', kind: 'swatch' as const, opacity: 0.85 },
		{ label: L.pdf, color: 'var(--ink)' }
	]);
</script>

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.lambda}
			bind:value={lambda}
			min={0.2}
			max={5}
			step={0.1}
			format={(v) => fmt(lang, v, 1)}
		/>
		<Slider
			label={L.n}
			bind:value={n}
			min={20}
			max={2000}
			step={10}
			format={(v) => v.toLocaleString(lang)}
		/>
	</div>
	<div class="buttons">
		<Button onclick={() => (seed = randomSeed())}>{tr(lang, 'controls.newSeed')}</Button>
	</div>

	<section>
		<h3 class="head">{L.timeline}</h3>
		<Chart label={L.timelineLabel} height={96} margin={{ top: 6, right: 12, bottom: 26, left: 12 }}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const end = arrivals[arrivals.length - 1]}
				{@const x = scaleLinear().domain([0, end]).range([0, innerWidth])}
				{#each arrivals as a, i (i)}
					{@const prev = i === 0 ? 0 : arrivals[i - 1]}
					<rect
						x={x(prev)}
						y={0}
						width={x(a) - x(prev)}
						height={innerHeight}
						class="band"
						class:alt={i % 2 === 1}
						class:hot={hoverGap === i}
					/>
				{/each}
				<line x1={0} x2={innerWidth} y1={innerHeight / 2} y2={innerHeight / 2} class="axis-line" />
				<line x1={0} x2={0} y1={innerHeight / 2 - 8} y2={innerHeight / 2 + 8} class="axis-line" />
				{#each arrivals as a, i (i)}
					<circle cx={x(a)} cy={innerHeight / 2} r={5} class="arrival" />
				{/each}
				<AxisX
					scale={x}
					{innerHeight}
					ticks={8}
					label={L.minutes}
					format={(v) => fmt(lang, v, 1)}
				/>
				{#if hoverGap !== null}
					{@const a = arrivals[hoverGap]}
					{@const prev = hoverGap === 0 ? 0 : arrivals[hoverGap - 1]}
					<Tooltip
						x={x((a + prev) / 2)}
						y={innerHeight / 2 - 8}
						{innerWidth}
						lines={[
							fill(L.gapN, { i: hoverGap + 1 }),
							fill(L.gapLen, { v: fmt(lang, a - prev, 2) })
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverT} />
			{/snippet}
		</Chart>
	</section>

	<section>
		<h3 class="head">{fill(L.histTitle, { n: n.toLocaleString(lang) })}</h3>
		<Legend items={legendItems} />
		<Chart label={L.histLabel} height={280}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([0, xMax]).range([0, innerWidth])}
				{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
				<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v, 1)} />
				<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => fmt(lang, v, 1)} />
				<Histogram bins={binsAll} xScale={x} yScale={y} />
				<DensityCurve fn={dist.pdf} xScale={x} yScale={y} color="var(--ink)" />
				<RuleX value={sampleMedian} xScale={x} {innerHeight} />
				<RuleX value={sampleMean} xScale={x} {innerHeight} color="var(--series-2)" />
				{#if hoverBin !== null}
					{@const b = binsAll[hoverBin]}
					<rect
						x={x(b.x0)}
						y={0}
						width={x(b.x1) - x(b.x0)}
						height={innerHeight}
						class="hover-band"
					/>
					<Tooltip
						x={x((b.x0 + b.x1) / 2)}
						y={y(Math.max(b.count, dist.pdf((b.x0 + b.x1) / 2)))}
						{innerWidth}
						lines={[
							fill(L.tipRange, { a: fmt(lang, b.x0, 2), b: fmt(lang, b.x1, 2) }),
							fill(L.tipSim, { v: fmt(lang, b.count, 2) }),
							fill(L.tipTheory, { v: fmt(lang, dist.pdf((b.x0 + b.x1) / 2), 2) })
						]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
			{/snippet}
		</Chart>
	</section>

	<section class="card tabular">
		<h3>{L.board}</h3>
		<Slider
			label={L.tLabel}
			bind:value={t}
			min={0}
			max={maxWait}
			step={0.05}
			format={(v) => fmt(lang, v, 2)}
		/>
		<table>
			<thead>
				<tr><td></td><th>{L.simulated}</th><th>{L.theory}</th></tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row">{L.rMean}</th>
					<td>{min(sampleMean)}</td>
					<td>{min(dist.mean)}</td>
				</tr>
				<tr>
					<th scope="row">{L.rSd}</th>
					<td>{min(sampleSd)}</td>
					<td>{min(dist.sd)}</td>
				</tr>
				<tr>
					<th scope="row">{L.rMedian}</th>
					<td>{min(sampleMedian)}</td>
					<td>{min(dist.quantile(0.5))}</td>
				</tr>
				<tr>
					<th scope="row">{fill(L.rShare, { t: fmt(lang, t, 2) })}</th>
					<td>{pct(shareLonger)}</td>
					<td>{pct(dist.sf(t))}</td>
				</tr>
			</tbody>
		</table>
		<p class="sub">{L.skew}</p>
	</section>

	<section class="card">
		<h3>{L.memTitle}</h3>
		<p class="sub">{L.memText}</p>
		<Slider
			label={L.sLabel}
			bind:value={s}
			min={0}
			max={maxWait}
			step={0.05}
			format={(v) => fmt(lang, v, 2)}
		/>
		<Legend items={legendRem} />
		<Chart label={L.memLabel} height={240}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([0, xMax]).range([0, innerWidth])}
				{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
				<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v, 1)} />
				<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => fmt(lang, v, 1)} />
				<Histogram bins={binsRem} xScale={x} yScale={y} color="var(--series-2)" />
				<DensityCurve fn={dist.pdf} xScale={x} yScale={y} color="var(--ink)" />
				{#if remMean !== undefined}
					<RuleX value={remMean} xScale={x} {innerHeight} color="var(--series-2)" />
				{/if}
			{/snippet}
		</Chart>
		<dl class="tabular">
			<dt>{L.memCount}</dt>
			<dd>{remaining.length.toLocaleString(lang)} / {n.toLocaleString(lang)}</dd>
			<dt>{L.memMean}</dt>
			<dd class="big">{remMean === undefined ? '–' : min(remMean)}</dd>
			<dt>{L.memFresh}</dt>
			<dd class="big">{min(dist.mean)}</dd>
		</dl>
		{#if remMean === undefined}<p class="sub">{L.memNone}</p>{/if}
	</section>
</div>

<PythonPanel code={python({ lambda, n, t, s, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.75rem 1.5rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.head {
		font-size: 0.95rem;
		margin: 0 0 0.25rem;
	}
	.band {
		fill: var(--surface-2);
		opacity: 0.5;
	}
	.band.alt {
		opacity: 1;
	}
	.band.hot {
		fill: var(--series-1);
		opacity: 0.18;
	}
	.axis-line {
		stroke: var(--axis);
		stroke-width: 1.5;
	}
	.arrival {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.hover-band {
		fill: var(--ink);
		fill-opacity: 0.06;
		pointer-events: none;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.75rem 0.85rem;
		display: grid;
		gap: 0.6rem;
		align-content: start;
	}
	.card h3 {
		font-size: 0.95rem;
		margin: 0;
	}
	table {
		border-collapse: collapse;
		font-size: 0.9rem;
		width: 100%;
	}
	th,
	td {
		padding: 0.25rem 0.5rem;
		text-align: right;
		font-weight: 600;
	}
	th:first-child {
		text-align: left;
		font-weight: 400;
		color: var(--ink-2);
	}
	thead th {
		font-weight: 400;
		color: var(--ink-2);
		font-size: 0.8rem;
	}
	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.15rem 0.75rem;
		margin: 0;
		font-size: 0.9rem;
	}
	dt {
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		text-align: right;
		font-weight: 600;
	}
	dd.big {
		font-size: 1.1rem;
	}
	.sub {
		margin: 0;
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	@media (max-width: 640px) {
		.controls {
			grid-template-columns: 1fr;
		}
	}
</style>
