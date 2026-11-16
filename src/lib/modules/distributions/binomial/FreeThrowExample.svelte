<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { binomial } from '#lib/stats/distributions.ts';
	import { mean, sd } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python, type Mode } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'freethrow' | 'galton' | 'guess' } = $props();

	const BATCH = 1000;
	const MAX_SESSIONS = 20000;

	const text = {
		en: {
			n: 'Shots per session n',
			p: 'Hit probability p',
			one: 'Run 1 session',
			many: 'Run {k} sessions',
			maxReached: 'Maximum of {k} sessions reached',
			lastSession: 'Last session',
			hit: 'hit',
			miss: 'miss',
			hitsOf: '{k} hits in {n} shots',
			noSession: 'Press “Run 1 session” to take the first {n} shots.',
			sessions: 'Sessions',
			theory: 'Theory',
			simulated: 'Simulated',
			meanLabel: 'Mean',
			sdLabel: 'Standard deviation',
			calc: 'Probability calculator',
			calcType: 'Type of probability',
			le: 'at most k',
			ge: 'at least k',
			eq: 'exactly k',
			k: 'Number of hits k',
			exact: 'Exact (binomial)',
			simShare: 'Simulated: {x} of {n} sessions ({s})',
			simNone: 'Run some sessions to compare.',
			legendSim: 'simulated share of sessions',
			legendPmf: 'theory P(X = k)',
			legendBand: 'mean ± sd',
			legendMean: 'mean n·p',
			legendSel: 'selected for the calculator',
			xAxis: 'Number of hits k',
			yAxis: 'Probability',
			meanTag: 'n·p = {m}',
			tipK: 'k = {k}',
			tipSim: 'simulated: {v}',
			tipTheory: 'theory: {v}',
			chart:
				'Probability of each number of hits k from 0 to n, theoretical binomial probabilities as dots and simulated shares of sessions as bars, with the mean and one standard deviation around it'
		},
		de: {
			n: 'Würfe pro Durchgang n',
			p: 'Trefferwahrscheinlichkeit p',
			one: '1 Durchgang',
			many: '{k} Durchgänge',
			maxReached: 'Maximum von {k} Durchgängen erreicht',
			lastSession: 'Letzter Durchgang',
			hit: 'Treffer',
			miss: 'Fehlwurf',
			hitsOf: '{k} Treffer bei {n} Würfen',
			noSession: 'Drücke „1 Durchgang“, um die ersten {n} Würfe auszuführen.',
			sessions: 'Durchgänge',
			theory: 'Theorie',
			simulated: 'Simuliert',
			meanLabel: 'Mittelwert',
			sdLabel: 'Standardabweichung',
			calc: 'Wahrscheinlichkeitsrechner',
			calcType: 'Art der Wahrscheinlichkeit',
			le: 'höchstens k',
			ge: 'mindestens k',
			eq: 'genau k',
			k: 'Anzahl Treffer k',
			exact: 'Exakt (Binomialverteilung)',
			simShare: 'Simuliert: {x} von {n} Durchgängen ({s})',
			simNone: 'Führe einige Durchgänge aus, um zu vergleichen.',
			legendSim: 'simulierter Anteil der Durchgänge',
			legendPmf: 'Theorie P(X = k)',
			legendBand: 'Mittelwert ± Std.-Abw.',
			legendMean: 'Mittelwert n·p',
			legendSel: 'für den Rechner ausgewählt',
			xAxis: 'Anzahl Treffer k',
			yAxis: 'Wahrscheinlichkeit',
			meanTag: 'n·p = {m}',
			tipK: 'k = {k}',
			tipSim: 'simuliert: {v}',
			tipTheory: 'Theorie: {v}',
			chart:
				'Wahrscheinlichkeit jeder Trefferzahl k von 0 bis n: theoretische Binomialwahrscheinlichkeiten als Punkte, simulierte Anteile der Durchgänge als Balken, dazu der Mittelwert und eine Standardabweichung um ihn herum'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, key) => String(vars[key]));

	let n = $state(20);
	let p = $state(0.3);
	let k = $state(8);
	let mode = $state<Mode>('ge');
	let seed = $state(42);
	let hoverX = $state<number | null>(null);

	// Simulation results belong to one (n, p). They are replaced as a whole and ignored once n or p change.
	type Sim = { n: number; p: number; values: number[]; last: boolean[] };
	let sim = $state.raw<Sim | null>(null);
	let rng: Rng | undefined;

	const cur = $derived(sim && sim.n === n && sim.p === p ? sim : null);
	const values = $derived(cur?.values ?? []);
	const total = $derived(values.length);

	function start(): Sim {
		return cur ?? { n, p, values: [], last: [] };
	}
	function runOne() {
		rng ??= createRng(seed);
		const s = start();
		const last = Array.from({ length: n }, () => rng!.bernoulli(p));
		sim = { ...s, values: [...s.values, last.filter(Boolean).length], last };
	}
	function runMany() {
		rng ??= createRng(seed);
		const s = start();
		const add = Math.min(BATCH, MAX_SESSIONS - s.values.length);
		const next = s.values.slice();
		for (let i = 0; i < add; i++) next.push(rng.binomial(n, p));
		sim = { ...s, values: next };
	}
	function reset() {
		sim = null;
		rng = undefined;
	}
	function newRun() {
		seed = randomSeed();
		reset();
	}

	const dist = $derived(binomial(n, p));
	const ks = $derived(Array.from({ length: n + 1 }, (_, i) => i));
	const pmf = $derived(ks.map((i) => dist.pmf(i)));
	const counts = $derived.by(() => {
		const c = new Array<number>(n + 1).fill(0);
		for (const v of values) c[v]++;
		return c;
	});
	const freq = $derived(counts.map((c) => (total ? c / total : 0)));
	const bins = $derived(ks.map((i) => ({ x0: i - 0.5, x1: i + 0.5, count: freq[i] })));

	const kk = $derived(Math.min(k, n));
	const inSel = (i: number) => (mode === 'le' ? i <= kk : mode === 'ge' ? i >= kk : i === kk);
	const selRange = $derived<[number, number]>(
		mode === 'le' ? [0, kk] : mode === 'ge' ? [kk, n] : [kk, kk]
	);
	const probExact = $derived(
		mode === 'le' ? dist.cdf(kk) : mode === 'ge' ? dist.sf(kk - 1) : dist.pmf(kk)
	);
	const selCount = $derived(values.filter(inSel).length);
	const probLabel = $derived(`P(X ${mode === 'le' ? '≤' : mode === 'ge' ? '≥' : '='} ${kk})`);

	const simMean = $derived(total >= 2 ? mean(values) : NaN);
	const simSd = $derived(total >= 2 ? sd(values) : NaN);

	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const pctP = (v: number) => pct(v, v > 0 && v < 0.001 ? 3 : v < 0.01 ? 2 : 1);

	const modeOptions = $derived([
		{ value: 'le' as Mode, label: L.le },
		{ value: 'ge' as Mode, label: L.ge },
		{ value: 'eq' as Mode, label: L.eq }
	]);

	const tickStep = $derived(n <= 10 ? 1 : n <= 20 ? 2 : n <= 50 ? 5 : 10);
	const tickValues = $derived(ks.filter((i) => i % tickStep === 0));
	const yMax = $derived(Math.max(...pmf, ...freq) * 1.2);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<div class="controls">
		<Slider label={L.n} bind:value={n} min={1} max={100} step={1} />
		<Slider
			label={L.p}
			bind:value={p}
			min={0.01}
			max={0.99}
			step={0.01}
			format={(v) => fmt(lang, v, 2)}
		/>
		<div class="buttons">
			<Button variant="primary" onclick={runOne}>{L.one}</Button>
			<Button
				variant="primary"
				onclick={runMany}
				disabled={total >= MAX_SESSIONS}
				title={total >= MAX_SESSIONS
					? fill(L.maxReached, { k: MAX_SESSIONS.toLocaleString(lang) })
					: undefined}
			>
				{fill(L.many, { k: BATCH.toLocaleString(lang) })}
			</Button>
			<Button onclick={reset} disabled={!cur}>{t(lang, 'controls.reset')}</Button>
			<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		</div>
	</div>

	<div class="last">
		<div class="last-head">
			<span class="label">{L.lastSession}</span>
			{#if cur?.last.length}
				<strong class="tabular" role="status"
					>{fill(L.hitsOf, { k: cur.last.filter(Boolean).length, n: cur.last.length })}</strong
				>
			{/if}
		</div>
		{#if cur?.last.length}
			<ul class="row" aria-label={L.lastSession}>
				{#each cur.last as h, i (i)}
					<li class="shot" class:hit={h} title={h ? L.hit : L.miss}>
						<span aria-hidden="true">{h ? '✓' : '✗'}</span><span class="sr"
							>{h ? L.hit : L.miss}</span
						>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">{fill(L.noSession, { n })}</p>
		{/if}
	</div>

	<dl class="stats tabular">
		<div>
			<dt>{L.meanLabel} · {L.theory}</dt>
			<dd>{fmt(lang, dist.mean, 2)}</dd>
		</div>
		<div>
			<dt>{L.sdLabel} · {L.theory}</dt>
			<dd>{fmt(lang, dist.sd, 2)}</dd>
		</div>
		<div>
			<dt>{L.meanLabel} · {L.simulated}</dt>
			<dd>{total >= 2 ? fmt(lang, simMean, 2) : '–'}</dd>
		</div>
		<div>
			<dt>{L.sdLabel} · {L.simulated}</dt>
			<dd>{total >= 2 ? fmt(lang, simSd, 2) : '–'}</dd>
		</div>
	</dl>
	<p class="count">{L.sessions}: <strong class="tabular">{total.toLocaleString(lang)}</strong></p>

	<ul class="legend">
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><rect
					x="1"
					y="1"
					width="16"
					height="10"
					rx="2"
					fill="var(--series-1)"
					fill-opacity="0.55"
				/></svg
			><span>{L.legendSim}</span>
		</li>
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><circle cx="9" cy="6" r="3.5" fill="var(--ink)" stroke="var(--surface)" /></svg
			><span>{L.legendPmf}</span>
		</li>
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><line x1="9" x2="9" y1="0" y2="12" stroke="var(--ink-2)" stroke-dasharray="3 2" /></svg
			><span>{L.legendMean}</span>
		</li>
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><rect
					x="1"
					y="1"
					width="16"
					height="10"
					rx="2"
					fill="var(--ink-2)"
					fill-opacity="0.22"
				/></svg
			><span>{L.legendBand}</span>
		</li>
		<li>
			<svg width="18" height="12" aria-hidden="true"
				><rect
					x="1"
					y="1"
					width="16"
					height="10"
					rx="2"
					fill="var(--series-2)"
					fill-opacity="0.4"
				/></svg
			><span>{L.legendSel}</span>
		</li>
	</ul>

	<Chart label={L.chart} height={340}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear()
				.domain([-0.5, n + 0.5])
				.range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
			{@const bandLo = Math.max(-0.5, dist.mean - dist.sd)}
			{@const bandHi = Math.min(n + 0.5, dist.mean + dist.sd)}
			{@const hk = hoverX === null ? null : Math.min(n, Math.max(0, Math.round(hoverX)))}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => fmt(lang, v, 2)} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} {tickValues} format={(v) => String(v)} />

			<rect
				x={x(selRange[0] - 0.5)}
				width={x(selRange[1] + 0.5) - x(selRange[0] - 0.5)}
				y={0}
				height={innerHeight}
				fill="var(--series-2)"
				fill-opacity="0.2"
			/>
			<rect
				x={x(bandLo)}
				width={Math.max(0, x(bandHi) - x(bandLo))}
				y={0}
				height={innerHeight}
				fill="var(--ink-2)"
				fill-opacity="0.14"
			/>
			<g opacity="0.7">
				<Histogram {bins} xScale={x} yScale={y} color="var(--series-1)" />
			</g>
			{#each ks as i (i)}
				<circle
					cx={x(i)}
					cy={y(pmf[i])}
					r={n > 60 ? 2.5 : 3.5}
					fill="var(--ink)"
					stroke="var(--surface)"
					stroke-width="1"
				/>
			{/each}
			<RuleX
				value={dist.mean}
				xScale={x}
				{innerHeight}
				label={fill(L.meanTag, { m: fmt(lang, dist.mean, 1) })}
			/>

			{#if hk !== null}
				{@const hx = x(hk)}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<Tooltip
					x={hx}
					y={y(Math.max(pmf[hk], freq[hk])) + 70}
					{innerWidth}
					lines={[
						fill(L.tipK, { k: hk }),
						total ? fill(L.tipSim, { v: pct(freq[hk], 2) }) : '',
						fill(L.tipTheory, { v: pct(pmf[hk], 2) })
					].filter(Boolean)}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>

	<div class="calc">
		<h3>{L.calc}</h3>
		<div class="calc-controls">
			<SegmentedControl label={L.calcType} options={modeOptions} bind:value={mode} />
			<Slider label={L.k} bind:value={k} min={0} max={n} step={1} />
		</div>
		<div class="calc-result tabular">
			<p class="big" role="status">{probLabel} = {pctP(probExact)}</p>
			<p class="sub">
				{L.exact}: {fmt(lang, probExact, 4)}
			</p>
			<p class="sub">
				{total
					? fill(L.simShare, {
							x: selCount.toLocaleString(lang),
							n: total.toLocaleString(lang),
							s: pct(selCount / total, 1)
						})
					: L.simNone}
			</p>
		</div>
	</div>
</div>

<PythonPanel code={python({ n, p, k: kk, mode, seed, example: 'freethrow' })} />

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
		align-items: end;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		grid-column: 1 / -1;
	}
	.last {
		display: grid;
		gap: 0.4rem;
	}
	.last-head {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		align-items: baseline;
		font-size: 0.9rem;
	}
	.label {
		color: var(--ink-2);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 3px;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.shot {
		display: inline-grid;
		place-items: center;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		font-size: 12px;
		font-weight: 700;
		border: 1.5px solid var(--series-1);
		color: var(--series-1-ink);
	}
	.shot.hit {
		background: var(--series-1);
		color: #fff;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.hint {
		margin: 0;
		font-size: 0.9rem;
		color: var(--ink-2);
		min-height: 22px;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.5rem;
		margin: 0;
	}
	.stats div {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.4rem 0.75rem;
	}
	dt {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 600;
	}
	.count {
		margin: -0.5rem 0 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.crosshair {
		stroke: var(--axis);
	}
	.calc {
		display: grid;
		gap: 0.6rem;
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.75rem 0.9rem;
	}
	.calc h3 {
		margin: 0;
		font-size: 0.95rem;
	}
	.calc-controls {
		display: grid;
		grid-template-columns: auto minmax(200px, 1fr);
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.big {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 700;
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	@media (max-width: 640px) {
		.stats {
			grid-template-columns: repeat(2, 1fr);
		}
		.calc-controls {
			grid-template-columns: 1fr;
		}
	}
</style>
