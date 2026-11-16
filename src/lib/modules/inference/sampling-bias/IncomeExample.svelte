<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { mean, sd } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import { binValues } from '#lib/viz/bins.ts';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import ExampleSwitch from './ExampleSwitch.svelte';
	import { python } from './python';
	import { GROUPS, cumulativeWeights, drawSample, population, type Method } from './population';

	let { example = $bindable() }: { example: 'income' | 'survivorship' } = $props();

	const BATCH = 200;
	const MAX_MEANS = 2000;
	const SERIES = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)'];

	const text = {
		en: {
			method: 'Sampling method',
			random: 'Random sample',
			campus: 'Campus survey',
			online: 'Online survey',
			methodNote: {
				random: 'Everyone in the city has the same chance of being picked.',
				campus:
					'You hand out questionnaires on a university campus: students are 15× as likely to be picked as everyone else.',
				online:
					'Whoever answers an online survey gets counted: students respond most, employees less, self-employed and especially retirees rarely (relative response rates 3 : 1 : 0.5 : 0.1).'
			},
			n: 'Sample size n',
			draw1: 'Draw 1 sample',
			draw200: 'Draw {k} samples',
			reset: 'Clear samples',
			groups: {
				students: 'Students',
				employees: 'Employees',
				selfEmployed: 'Self-employed',
				retirees: 'Retirees'
			},
			trueMean: 'True mean μ',
			trueMeanSub: 'average income of all {n} people',
			estimate: 'Average estimate',
			estimateSub: 'mean of {k} sample means',
			estimateNone: 'Draw some samples.',
			bias: 'Bias',
			biasSub: 'average estimate − μ',
			spread: 'Spread of estimates',
			spreadSub: 'standard deviation of the sample means',
			compTitle: 'Who ends up in the sample?',
			population: 'Population',
			lastSample: 'Last sample',
			noSample: 'no sample drawn yet',
			group: 'Group',
			meanIncome: 'Average income',
			legendTrue: 'true mean μ',
			legendAvg: 'average of the sample means',
			legendHist: 'sample means',
			xAxis: 'Sample mean: monthly net income (€)',
			yAxis: 'Number of samples',
			tipRange: '{a} to {b}',
			tipCount: '{c} samples',
			chart:
				'Histogram of collected sample means of the monthly net income with the true population mean and the average of the sample means marked',
			bars: 'Share of each group in the population and in the last sample'
		},
		de: {
			method: 'Auswahlverfahren',
			random: 'Zufallsstichprobe',
			campus: 'Umfrage auf dem Campus',
			online: 'Online-Umfrage',
			methodNote: {
				random: 'Jede Person der Stadt hat dieselbe Chance, ausgewählt zu werden.',
				campus:
					'Du verteilst Fragebögen auf einem Universitätscampus: Studierende werden 15-mal so häufig ausgewählt wie alle anderen.',
				online:
					'Gezählt wird, wer an einer Online-Umfrage teilnimmt: Studierende antworten am häufigsten, Angestellte seltener, Selbstständige und vor allem Rentner kaum (relative Antwortraten 3 : 1 : 0,5 : 0,1).'
			},
			n: 'Stichprobengröße n',
			draw1: '1 Stichprobe ziehen',
			draw200: '{k} Stichproben ziehen',
			reset: 'Stichproben löschen',
			groups: {
				students: 'Studierende',
				employees: 'Angestellte',
				selfEmployed: 'Selbstständige',
				retirees: 'Rentner'
			},
			trueMean: 'Wahrer Mittelwert μ',
			trueMeanSub: 'Durchschnittseinkommen aller {n} Personen',
			estimate: 'Durchschnittliche Schätzung',
			estimateSub: 'Mittel von {k} Stichprobenmittelwerten',
			estimateNone: 'Zieh ein paar Stichproben.',
			bias: 'Verzerrung',
			biasSub: 'durchschnittliche Schätzung − μ',
			spread: 'Streuung der Schätzungen',
			spreadSub: 'Standardabweichung der Stichprobenmittelwerte',
			compTitle: 'Wer landet in der Stichprobe?',
			population: 'Bevölkerung',
			lastSample: 'Letzte Stichprobe',
			noSample: 'noch keine Stichprobe gezogen',
			group: 'Gruppe',
			meanIncome: 'Durchschnittseinkommen',
			legendTrue: 'wahrer Mittelwert μ',
			legendAvg: 'Mittel der Stichprobenmittelwerte',
			legendHist: 'Stichprobenmittelwerte',
			xAxis: 'Stichprobenmittelwert: monatliches Nettoeinkommen (€)',
			yAxis: 'Anzahl Stichproben',
			tipRange: '{a} bis {b}',
			tipCount: '{c} Stichproben',
			chart:
				'Histogramm der gesammelten Stichprobenmittelwerte des monatlichen Nettoeinkommens, markiert sind der wahre Mittelwert der Bevölkerung und der Durchschnitt der Stichprobenmittelwerte',
			bars: 'Anteil jeder Gruppe in der Bevölkerung und in der letzten Stichprobe'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let method = $state<Method>('random');
	let n = $state(100);
	let seed = $state(42);
	let hoverX = $state<number | null>(null);

	const pop = population();
	const popCounts = GROUPS.map((_, gi) => pop.group.filter((g) => g === gi).length);
	const popMeans = GROUPS.map((_, gi) => {
		let s = 0;
		pop.group.forEach((g, i) => {
			if (g === gi) s += pop.income[i];
		});
		return s / popCounts[gi];
	});
	const mu = pop.mean;

	// Collected sample means and the composition of the last sample. Replaced as a whole.
	let means = $state.raw<number[]>([]);
	let lastCounts = $state.raw<number[] | null>(null);
	let rng: Rng | undefined;

	function clear() {
		means = [];
		lastCounts = null;
		rng = undefined;
	}
	$effect(() => {
		void [method, n];
		clear();
	});

	function draw(k: number) {
		rng ??= createRng(seed);
		const cum = cumulativeWeights(pop, method);
		const next = means.slice();
		let counts = lastCounts;
		for (let i = 0; i < k && next.length < MAX_MEANS; i++) {
			const s = drawSample(pop, cum, n, rng);
			next.push(s.mean);
			counts = s.counts;
		}
		means = next;
		lastCounts = counts;
	}
	function newRun() {
		seed = randomSeed();
		clear();
	}

	const euro = (v: number) => `${fmt(lang, v, 0)} €`;
	const signedEuro = (v: number) => {
		const r = Math.round(v);
		return `${r > 0 ? '+' : r < 0 ? '−' : '±'}${fmt(lang, Math.abs(r), 0)} €`;
	};
	const pct = (v: number) => `${fmt(lang, v * 100, 1)} %`;

	const avg = $derived(means.length ? mean(means) : null);
	const bias = $derived(avg === null ? null : avg - mu);
	const spread = $derived(means.length > 1 ? sd(means) : null);

	// Histogram over the data (and μ), bin width rounded to a "nice" value.
	const niceStep = (raw: number) => {
		const p = 10 ** Math.floor(Math.log10(raw));
		const f = raw / p;
		return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
	};
	const layout = $derived.by(() => {
		let lo = mu;
		let hi = mu;
		for (const m of means) {
			if (m < lo) lo = m;
			if (m > hi) hi = m;
		}
		const pad = Math.max((hi - lo) * 0.08, 60);
		const w = niceStep((hi - lo + 2 * pad) / 24);
		const x0 = Math.floor((lo - pad) / w) * w;
		const x1 = Math.ceil((hi + pad) / w) * w;
		const edges: number[] = [];
		for (let e = x0; e <= x1 + w / 2; e += w) edges.push(e);
		return { x0, x1, edges };
	});
	const bins = $derived(
		binValues(means, layout.edges.slice(1, -1), [layout.edges[0], layout.edges.at(-1)!])
	);
	const yMax = $derived(Math.max(4, ...bins.map((b) => b.count)) * 1.15);
	const hoverBin = $derived(
		hoverX === null ? undefined : bins.find((b) => hoverX! >= b.x0 && hoverX! < b.x1)
	);

	const methodOptions = $derived(
		(['random', 'campus', 'online'] as const).map((m) => ({ value: m, label: L[m] }))
	);
	const popShares = popCounts.map((c) => c / pop.group.length);
	const sampleShares = $derived(lastCounts ? lastCounts.map((c) => c / n) : null);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<div class="controls">
		<div class="seg">
			<span class="label">{L.method}</span>
			<SegmentedControl label={L.method} options={methodOptions} bind:value={method} />
		</div>
		<Slider
			label={L.n}
			bind:value={n}
			min={20}
			max={2000}
			step={10}
			format={(v) => v.toLocaleString(lang)}
		/>
	</div>
	<p class="note">{L.methodNote[method]}</p>

	<div class="buttons">
		<Button variant="primary" onclick={() => draw(1)} disabled={means.length >= MAX_MEANS}>
			{L.draw1}
		</Button>
		<Button onclick={() => draw(BATCH)} disabled={means.length >= MAX_MEANS}>
			{fill(L.draw200, { k: BATCH })}
		</Button>
		<Button onclick={clear} disabled={!means.length}>{L.reset}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<div class="comp">
		<h3>{L.compTitle}</h3>
		<div class="bars" role="img" aria-label={L.bars}>
			{#each [{ name: L.population, shares: popShares }, { name: L.lastSample, shares: sampleShares }] as row (row.name)}
				<span class="rowlabel">{row.name}</span>
				<div class="bar" class:empty={!row.shares}>
					{#if row.shares}
						{#each row.shares as s, gi (gi)}
							<div style="width:{s * 100}%;background:{SERIES[gi]}"></div>
						{/each}
					{:else}
						<span class="empty-text">{L.noSample}</span>
					{/if}
				</div>
			{/each}
		</div>
		<table class="tabular">
			<thead>
				<tr>
					<td></td>
					<th>{L.group}</th>
					<th>{L.population}</th>
					<th>{L.lastSample}</th>
					<th class="hide-sm">{L.meanIncome}</th>
				</tr>
			</thead>
			<tbody>
				{#each GROUPS as g, gi (g)}
					<tr>
						<td><span class="dot" style="background:{SERIES[gi]}"></span></td>
						<td>{L.groups[g]}</td>
						<td>{pct(popShares[gi])}</td>
						<td>{sampleShares ? pct(sampleShares[gi]) : '–'}</td>
						<td class="hide-sm">{euro(popMeans[gi])}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<div class="board tabular">
		<section class="card">
			<h3>{L.trueMean}</h3>
			<p class="big">{euro(mu)}</p>
			<p class="sub">{fill(L.trueMeanSub, { n: pop.group.length.toLocaleString(lang) })}</p>
		</section>
		<section class="card">
			<h3>{L.estimate}</h3>
			<p class="big">{avg === null ? '–' : euro(avg)}</p>
			<p class="sub">
				{avg === null
					? L.estimateNone
					: fill(L.estimateSub, { k: means.length.toLocaleString(lang) })}
			</p>
		</section>
		<section class="card">
			<h3>{L.bias}</h3>
			<p class="big">{bias === null ? '–' : signedEuro(bias)}</p>
			<p class="sub">{L.biasSub}</p>
		</section>
		<section class="card">
			<h3>{L.spread}</h3>
			<p class="big">{spread === null ? '–' : euro(spread)}</p>
			<p class="sub">{L.spreadSub}</p>
		</section>
	</div>

	<Legend
		items={[
			{ label: L.legendTrue, color: 'var(--ink-2)', dashed: true },
			...(means.length ? [{ label: L.legendAvg, color: 'var(--series-2)' }] : []),
			{ label: L.legendHist, color: 'var(--series-1)' }
		]}
	/>

	<Chart label={L.chart} height={300}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([layout.x0, layout.x1]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v, 0)} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => v.toLocaleString(lang)} />
			<g opacity={0.6}>
				<Histogram {bins} xScale={x} yScale={y} color="var(--series-1)" />
			</g>
			<RuleX value={mu} xScale={x} {innerHeight} />
			{#if avg !== null}
				<RuleX value={avg} xScale={x} {innerHeight} dashed={false} color="var(--series-2)" />
			{/if}
			{#if hoverBin}
				{@const hx = x((hoverBin.x0 + hoverBin.x1) / 2)}
				<Tooltip
					x={hx}
					y={y(hoverBin.count) + 20}
					{innerWidth}
					lines={[
						fill(L.tipRange, { a: euro(hoverBin.x0), b: euro(hoverBin.x1) }),
						fill(L.tipCount, { c: hoverBin.count })
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>
</div>

<PythonPanel code={python({ method, n, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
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
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.note {
		margin: 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.comp h3,
	.card h3 {
		font-size: 0.95rem;
		margin: 0 0 0.25rem;
	}
	.bars {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.4rem 0.75rem;
		align-items: center;
	}
	.rowlabel {
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.bar {
		display: flex;
		height: 24px;
		border-radius: 6px;
		overflow: hidden;
	}
	.bar.empty {
		background: var(--surface-2);
		align-items: center;
		justify-content: center;
	}
	.empty-text {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	table {
		width: 100%;
		margin-top: 0.6rem;
		font-size: 0.85rem;
		border-collapse: collapse;
	}
	th {
		text-align: left;
		font-weight: 600;
		color: var(--ink-2);
		padding: 0.15rem 0.5rem 0.15rem 0;
	}
	td {
		padding: 0.15rem 0.5rem 0.15rem 0;
	}
	.dot {
		display: inline-block;
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 50%;
	}
	.board {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
	}
	.card .big {
		margin: 0;
		font-size: 1.35rem;
		font-weight: 700;
	}
	.card .sub {
		margin: 0.2rem 0 0;
		hyphens: none;
		font-size: 0.78rem;
		line-height: 1.35;
		color: var(--ink-2);
	}
	@media (max-width: 700px) {
		.board {
			grid-template-columns: 1fr 1fr;
		}
	}
	@media (max-width: 480px) {
		.hide-sm {
			display: none;
		}
	}
</style>
