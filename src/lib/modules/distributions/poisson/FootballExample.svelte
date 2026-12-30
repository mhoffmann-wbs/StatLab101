<script lang="ts">
	import { scaleLinear } from 'd3';
	import { untrack } from 'svelte';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { poisson } from '#lib/stats/distributions.ts';
	import { mean, variance } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { pythonFootball } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'coffee' | 'football' | 'requests' } = $props();

	const MATCH = 90; // minutes
	const HIGH = 5; // "high-scoring" threshold

	const text = {
		en: {
			lambda: 'Average goals per match λ',
			matches: 'Matches in the season',
			one: 'Play 1 match',
			season: 'Play a season ({n} matches)',
			timeline: 'Goals in the last match',
			timelineHint: 'Press “Play 1 match” to see when the goals fall within 90 minutes.',
			minute: 'min',
			goalsIn: '{k} goals',
			board: 'Simulated goals vs. theory',
			played: 'Matches played',
			simMean: 'Simulated mean',
			simVar: 'Simulated variance',
			theory: 'Theory (λ)',
			meanEqVar: 'For a Poisson distribution, mean and variance are both λ.',
			rates: 'Goalless and high-scoring matches',
			p0: 'No goals, P(X = 0) = e^(−λ)',
			p5: '5 or more goals, P(X ≥ 5)',
			theoryShort: 'Theory',
			simShort: 'Simulated',
			noSim: 'no matches played yet',
			ofMatches: '{c} of {n} matches',
			oneIn: 'about 1 in {n} matches',
			barSim: 'Simulated relative frequency',
			dotTheory: 'Poisson pmf',
			xAxis: 'Goals per match (k)',
			yAxis: 'Share of matches',
			chartLabel:
				'Bar chart of simulated goals per match compared with the theoretical Poisson probabilities',
			timelineLabel: 'Timeline of the last match from minute 0 to 90 with the goals as markers',
			tipTheory: 'Theory: {v}',
			tipSim: 'Simulated: {v}'
		},
		de: {
			lambda: 'Durchschnittliche Tore pro Spiel λ',
			matches: 'Spiele in der Saison',
			one: '1 Spiel spielen',
			season: 'Saison spielen ({n} Spiele)',
			timeline: 'Tore im letzten Spiel',
			timelineHint:
				'Drücke „1 Spiel spielen“, um zu sehen, wann die Tore innerhalb von 90 Minuten fallen.',
			minute: 'Min.',
			goalsIn: '{k} Tore',
			board: 'Simulierte Tore vs. Theorie',
			played: 'Gespielte Spiele',
			simMean: 'Simulierter Mittelwert',
			simVar: 'Simulierte Varianz',
			theory: 'Theorie (λ)',
			meanEqVar: 'Bei einer Poisson-Verteilung sind Mittelwert und Varianz beide gleich λ.',
			rates: 'Torlose und torreiche Spiele',
			p0: 'Keine Tore, P(X = 0) = e^(−λ)',
			p5: '5 oder mehr Tore, P(X ≥ 5)',
			theoryShort: 'Theorie',
			simShort: 'Simuliert',
			noSim: 'noch keine Spiele gespielt',
			ofMatches: '{c} von {n} Spielen',
			oneIn: 'etwa jedes {n}. Spiel',
			barSim: 'Simulierte relative Häufigkeit',
			dotTheory: 'Poisson-Wahrscheinlichkeit',
			xAxis: 'Tore pro Spiel (k)',
			yAxis: 'Anteil der Spiele',
			chartLabel:
				'Balkendiagramm der simulierten Tore pro Spiel im Vergleich zu den theoretischen Poisson-Wahrscheinlichkeiten',
			timelineLabel:
				'Zeitleiste des letzten Spiels von Minute 0 bis 90 mit den Toren als Markierungen',
			tipTheory: 'Theorie: {v}',
			tipSim: 'Simuliert: {v}'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let lambda = $state(2.8);
	let matches = $state(306);
	let seed = $state(42);
	let hoverX = $state<number | null>(null);

	let counts = $state.raw<number[]>([]);
	let lastGoals = $state.raw<number[] | null>(null);
	let rng: Rng = createRng(0);

	function restart() {
		rng = createRng(seed);
		counts = [];
		lastGoals = null;
	}
	// Changing λ discards everything simulated with the old value.
	$effect(() => {
		void lambda;
		untrack(restart);
	});

	function playMatch() {
		// Goals fall at random moments: exponential gaps with rate λ / 90 per minute.
		const times: number[] = [];
		let t0 = rng.exponential(lambda / MATCH);
		while (t0 < MATCH) {
			times.push(t0);
			t0 += rng.exponential(lambda / MATCH);
		}
		lastGoals = times;
		counts = [...counts, times.length];
	}
	function playSeason() {
		counts = [...counts, ...Array.from({ length: matches }, () => rng.poisson(lambda))];
	}
	function newRun() {
		seed = randomSeed();
		restart();
	}

	const n = $derived(counts.length);
	const dist = $derived(poisson(lambda));
	const kmax = $derived(Math.ceil(lambda + 4 * Math.sqrt(lambda) + 3));
	const freq = $derived.by(() => {
		const f = new Array<number>(kmax + 1).fill(0);
		for (const c of counts) if (c <= kmax) f[c]++;
		return f;
	});
	const simMean = $derived(n >= 1 ? mean(counts) : undefined);
	const simVar = $derived(n >= 2 ? variance(counts) : undefined);

	const p0 = $derived(dist.pmf(0));
	const p5 = $derived(dist.sf(HIGH - 1));
	const sim0 = $derived(counts.filter((c) => c === 0).length);
	const sim5 = $derived(counts.filter((c) => c >= HIGH).length);

	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const pctSmall = (v: number) =>
		v > 0.9995 && v < 1
			? `> ${fmt(lang, 99.9, 1)} %`
			: v < 0.0001
				? `< ${fmt(lang, 0.01, 2)} %`
				: pct(v, v < 0.01 ? 2 : 1);

	const ks = $derived(Array.from({ length: kmax + 1 }, (_, j) => j));
	const yMax = $derived.by(() => {
		let m = 0;
		for (let j = 0; j <= kmax; j++) m = Math.max(m, dist.pmf(j));
		let s = 0;
		if (n) for (const c of freq) s = Math.max(s, c / n);
		return Math.min(1, Math.max(m * 1.2, s * 1.08));
	});
	const xTicks = $derived(Array.from({ length: kmax + 1 }, (_, i) => i));
	const hoverK = $derived(
		hoverX === null ? undefined : Math.min(kmax, Math.max(0, Math.round(hoverX)))
	);
	const legendItems = $derived([
		{ label: `λ = ${fmt(lang, lambda, 1)}`, color: 'var(--ink-2)', dashed: true }
	]);
	const minuteTicks = [0, 15, 30, 45, 60, 75, 90];
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />

	<div class="controls">
		<Slider
			label={L.lambda}
			bind:value={lambda}
			min={0.5}
			max={6}
			step={0.1}
			format={(v) => fmt(lang, v, 1)}
		/>
		<Slider label={L.matches} bind:value={matches} min={10} max={1000} step={1} />
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={playMatch}>{L.one}</Button>
		<Button onclick={playSeason}>{fill(L.season, { n: matches.toLocaleString(lang) })}</Button>
		<Button onclick={restart}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<section>
		<h3 class="head">
			{L.timeline}
			{#if lastGoals}<span class="sub-inline">({fill(L.goalsIn, { k: lastGoals.length })})</span
				>{/if}
		</h3>
		<Chart label={L.timelineLabel} height={92} margin={{ top: 6, right: 14, bottom: 6, left: 14 }}>
			{#snippet children({ innerWidth })}
				{@const x = scaleLinear().domain([0, MATCH]).range([0, innerWidth])}
				<rect x={0} y={20} width={innerWidth} height={30} rx={4} class="pitch" />
				<line x1={x(45)} x2={x(45)} y1={20} y2={50} class="half" />
				{#each minuteTicks as m (m)}
					<text
						x={x(m)}
						y={72}
						class="minute-label"
						text-anchor={m === 0 ? 'start' : m === MATCH ? 'end' : 'middle'}>{m}</text
					>
				{/each}
				{#if lastGoals}
					{#each lastGoals as g (g)}
						<circle cx={x(g)} cy={35} r={7} class="goal" />
					{/each}
				{:else}
					<text x={innerWidth / 2} y={40} class="hint" text-anchor="middle">{L.timelineHint}</text>
				{/if}
			{/snippet}
		</Chart>
	</section>

	<div class="board tabular">
		<section class="card">
			<h3>{L.board}</h3>
			<dl>
				<dt>{L.played}</dt>
				<dd>{n.toLocaleString(lang)}</dd>
				<dt>{L.simMean}</dt>
				<dd class="big">{simMean === undefined ? '–' : fmt(lang, simMean, 2)}</dd>
				<dt>{L.simVar}</dt>
				<dd class="big">{simVar === undefined ? '–' : fmt(lang, simVar, 2)}</dd>
				<dt>{L.theory}</dt>
				<dd class="big">{fmt(lang, lambda, 2)}</dd>
			</dl>
			<p class="sub">{L.meanEqVar}</p>
		</section>
		<section class="card">
			<h3>{L.rates}</h3>
			{#each [{ label: L.p0, theory: p0, hits: sim0 }, { label: L.p5, theory: p5, hits: sim5 }] as r (r.label)}
				<p class="q">{r.label}</p>
				<dl>
					<dt>{L.theoryShort}</dt>
					<dd class="big">
						{pctSmall(r.theory)}
						{#if r.theory > 0 && r.theory < 0.5}
							<span class="sub-inline"
								>({fill(L.oneIn, { n: Math.round(1 / r.theory).toLocaleString(lang) })})</span
							>{/if}
					</dd>
					<dt>{L.simShort}</dt>
					<dd>
						{#if n}
							{pctSmall(r.hits / n)}
							<span class="sub-inline"
								>({fill(L.ofMatches, {
									c: r.hits.toLocaleString(lang),
									n: n.toLocaleString(lang)
								})})</span
							>
						{:else}
							<span class="sub-inline">{L.noSim}</span>
						{/if}
					</dd>
				</dl>
			{/each}
		</section>
	</div>

	<div class="chart-head">
		<Legend items={legendItems} />
		<ul class="swatches">
			<li>
				<svg width="18" height="12" aria-hidden="true"
					><rect
						x="1"
						y="1"
						width="16"
						height="10"
						rx="2"
						fill="var(--series-1)"
						fill-opacity="0.6"
					/></svg
				><span>{L.barSim}</span>
			</li>
			<li>
				<svg width="18" height="12" aria-hidden="true"
					><circle
						cx="9"
						cy="6"
						r="4.5"
						fill="var(--series-2)"
						stroke="var(--surface)"
						stroke-width="1.5"
					/></svg
				><span>{L.dotTheory}</span>
			</li>
		</ul>
	</div>

	<Chart label={L.chartLabel} height={300}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear()
				.domain([-0.5, kmax + 0.5])
				.range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			{@const bw = x(1) - x(0)}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v * 100, 0) + ' %'} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} tickValues={xTicks} />
			{#each freq as c, j (j)}
				{#if n && c > 0}
					<rect
						x={x(j - 0.5) + bw * 0.12}
						y={y(c / n)}
						width={bw * 0.76}
						height={innerHeight - y(c / n)}
						class="bar"
					/>
				{/if}
			{/each}
			<RuleX value={lambda} xScale={x} {innerHeight} />
			{#each ks as j (j)}
				<circle cx={x(j)} cy={y(dist.pmf(j))} r={bw > 14 ? 4.5 : 3.5} class="dot" />
			{/each}
			{#if hoverK !== undefined}
				{@const top = Math.max(dist.pmf(hoverK), n ? freq[hoverK] / n : 0)}
				<rect x={x(hoverK - 0.5)} y={0} width={bw} height={innerHeight} class="hover-band" />
				<Tooltip
					x={x(hoverK)}
					y={y(top)}
					{innerWidth}
					lines={[
						`k = ${hoverK}`,
						fill(L.tipTheory, { v: pctSmall(dist.pmf(hoverK)) }),
						...(n ? [fill(L.tipSim, { v: pctSmall(freq[hoverK] / n) })] : [])
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>
</div>

<PythonPanel code={pythonFootball({ lambda, matches: n || matches, seed })} />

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
		align-items: end;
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
	.pitch {
		fill: var(--surface-2);
	}
	.half {
		stroke: var(--axis);
		stroke-width: 1.5;
	}
	.goal {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 2;
		animation: drop 0.45s ease-out;
	}
	@keyframes drop {
		from {
			transform: translateY(-14px);
			opacity: 0;
		}
		to {
			transform: translateY(0);
			opacity: 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.goal {
			animation: none;
		}
	}
	.minute-label {
		font-size: 11px;
		fill: var(--ink-2);
	}
	.hint {
		font-size: 13px;
		fill: var(--ink-2);
	}
	.board {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
		display: grid;
		gap: 0.5rem;
		align-content: start;
	}
	.card h3 {
		font-size: 0.95rem;
		margin: 0;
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
	.sub-inline {
		font-size: 0.8rem;
		font-weight: 400;
		color: var(--ink-2);
	}
	.q {
		margin: 0;
		font-size: 0.9rem;
	}
	.chart-head {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
	}
	.swatches {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.swatches li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.bar {
		fill: var(--series-1);
		fill-opacity: 0.6;
	}
	.dot {
		fill: var(--series-2);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.hover-band {
		fill: var(--ink);
		fill-opacity: 0.06;
		pointer-events: none;
	}
	@media (max-width: 640px) {
		.board,
		.controls {
			grid-template-columns: 1fr;
		}
	}
</style>
