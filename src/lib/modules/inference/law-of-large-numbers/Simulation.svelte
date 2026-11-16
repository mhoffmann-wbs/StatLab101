<script lang="ts">
	import { untrack } from 'svelte';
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
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const MAX_FLIPS = 5000;

	const text = {
		en: {
			p: 'Probability of heads p',
			flips: 'Flips',
			heads: 'Heads',
			share: 'Share of heads',
			deviation: 'Distance to p',
			recent: 'Latest flips',
			H: 'H',
			T: 'T',
			add: 'Flip +{k}',
			logScale: 'Logarithmic x-axis',
			xLabel: 'Number of flips',
			band: '95 % range',
			chart: 'Running share of heads compared with the true probability p',
			example: 'Example',
			coin: 'Coin',
			die: 'Die',
			rolls: 'Rolls',
			sum: 'Sum of pips',
			mean: 'Running mean',
			distMean: 'Distance to 3.5',
			recentRolls: 'Latest rolls',
			addRoll: 'Roll +{k}',
			xLabelRoll: 'Number of rolls',
			bandDie: '95 % range (3.5 ± 1.96 · σ/√n)',
			chartDie: 'Running mean of the pips of a fair die compared with the expected value 3.5',
			scenarioCoin:
				'A coin lands heads with probability p. The line shows the running share of heads.',
			scenarioDie:
				'A fair die is rolled again and again. The line shows the running mean of the pips; the expected value is 3.5.',
			roulette: 'Roulette',
			scenarioRoulette:
				'European roulette has 37 pockets: 18 red, 18 black and the green 0. You bet €1 on red every spin: you win €1 with probability 18/37, otherwise you lose it. The line shows the average winnings per bet.',
			spins: 'Spins',
			redShare: 'Share of red (18/37 ≈ 0.486)',
			totalWin: 'Total winnings',
			avgWin: 'Average per bet',
			evAvg: 'Expected average: −1/37 ≈ −€0.027 per bet',
			evTotal: 'Expected total after {n} spins: {v} – it keeps growing, about n/37.',
			recentSpins: 'Latest spins',
			addSpin: 'Spin +{k}',
			xLabelSpin: 'Number of spins',
			bandRoulette: '95 % range (−1/37 ± 1.96 · σ/√n)',
			chartRoulette:
				'Running average winnings per €1 bet on red in European roulette compared with the expected value −1/37',
			red: 'red',
			black: 'black',
			green: 'green'
		},
		de: {
			p: 'Wahrscheinlichkeit für Kopf p',
			flips: 'Würfe',
			heads: 'Kopf',
			share: 'Anteil Kopf',
			deviation: 'Abstand zu p',
			recent: 'Letzte Würfe',
			H: 'K',
			T: 'Z',
			add: '+{k} Würfe',
			logScale: 'Logarithmische x-Achse',
			xLabel: 'Anzahl Würfe',
			band: '95-%-Bereich',
			chart: 'Laufender Anteil von Kopf im Vergleich zur wahren Wahrscheinlichkeit p',
			example: 'Beispiel',
			coin: 'Münze',
			die: 'Würfel',
			rolls: 'Würfe',
			sum: 'Augensumme',
			mean: 'Laufender Mittelwert',
			distMean: 'Abstand zu 3,5',
			recentRolls: 'Letzte Würfe',
			addRoll: '+{k} Würfe',
			xLabelRoll: 'Anzahl Würfe',
			bandDie: '95-%-Bereich (3,5 ± 1,96 · σ/√n)',
			chartDie:
				'Laufender Mittelwert der Augenzahlen eines fairen Würfels im Vergleich zum Erwartungswert 3,5',
			scenarioCoin:
				'Eine Münze zeigt mit der Wahrscheinlichkeit p Kopf. Die Linie zeigt den laufenden Anteil von Kopf.',
			scenarioDie:
				'Ein fairer Würfel wird immer wieder geworfen. Die Linie zeigt den laufenden Mittelwert der Augenzahlen; der Erwartungswert ist 3,5.',
			roulette: 'Roulette',
			scenarioRoulette:
				'Europäisches Roulette hat 37 Fächer: 18 rote, 18 schwarze und die grüne 0. Du setzt bei jedem Spiel 1 € auf Rot: Mit Wahrscheinlichkeit 18/37 gewinnst du 1 €, sonst ist der Einsatz weg. Die Linie zeigt den durchschnittlichen Gewinn pro Einsatz.',
			spins: 'Spiele',
			redShare: 'Anteil Rot (18/37 ≈ 0,486)',
			totalWin: 'Gesamtgewinn',
			avgWin: 'Durchschnitt pro Einsatz',
			evAvg: 'Erwarteter Durchschnitt: −1/37 ≈ −0,027 € pro Einsatz',
			evTotal: 'Erwartete Summe nach {n} Spielen: {v} – sie wächst weiter, etwa um n/37.',
			recentSpins: 'Letzte Spiele',
			addSpin: '+{k} Spiele',
			xLabelSpin: 'Anzahl Spiele',
			bandRoulette: '95-%-Bereich (−1/37 ± 1,96 · σ/√n)',
			chartRoulette:
				'Laufender Durchschnittsgewinn pro 1 € Einsatz auf Rot beim europäischen Roulette im Vergleich zum Erwartungswert −1/37',
			red: 'rot',
			black: 'schwarz',
			green: 'grün'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);

	const SIGMA = Math.sqrt(35 / 12); // standard deviation of one roll of a fair die

	const EV_ROUL = -1 / 37; // expected winnings per €1 bet on red
	const SIGMA_ROUL = Math.sqrt(1 - EV_ROUL ** 2); // sd of one bet: ±1 with p = 18/37
	const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

	let example = $state<'coin' | 'die' | 'roulette'>('coin');
	const die = $derived(example === 'die');
	const roul = $derived(example === 'roulette');
	let p = $state(0.5);
	let seed = $state(42);
	let n = $state(0);
	let logScale = $state(true);
	let playing = $state(false);

	// The uniform draws are fixed by the seed; whether a draw counts as heads depends on p.
	// So moving the p slider re-evaluates the *same* random experiment.
	const draws = $derived.by(() => {
		const rng = createRng(seed);
		return Float64Array.from({ length: MAX_FLIPS }, () => rng.next());
	});

	const pips = (u: number) => Math.floor(6 * u) + 1;
	const pocket = (u: number) => Math.floor(37 * u);
	const colorOf = (u: number) => {
		const k = pocket(u);
		return k === 0 ? 'green' : RED.has(k) ? 'red' : 'black';
	};
	const money = (v: number) => {
		const a = fmt(lang, Math.abs(v), 2);
		const sign = v < 0 ? '−' : v > 0 ? '+' : '';
		return lang === 'de' ? `${sign}${a} €` : `${sign}€${a}`;
	};

	// Running total: number of heads (coin) or sum of pips (die).
	const cumHeads = $derived.by(() => {
		const out = new Int32Array(n);
		let h = 0;
		for (let i = 0; i < n; i++) {
			h += roul
				? colorOf(draws[i]) === 'red'
					? 1
					: -1
				: die
					? pips(draws[i])
					: draws[i] < p
						? 1
						: 0;
			out[i] = h;
		}
		return out;
	});

	const heads = $derived(n ? cumHeads[n - 1] : 0);
	const share = $derived(n ? heads / n : NaN);
	const center = $derived(roul ? EV_ROUL : die ? 3.5 : p);
	const sigma = $derived(roul ? SIGMA_ROUL : die ? SIGMA : Math.sqrt(p * (1 - p)));
	const redCount = $derived((n + heads) / 2);
	const recent = $derived(Array.from({ length: Math.min(n, 24) }, (_, i) => draws[n - 1 - i]));

	function add(k: number) {
		n = Math.min(MAX_FLIPS, n + k);
		if (n === MAX_FLIPS) playing = false;
	}

	let frame = 0;
	function tick() {
		add(Math.max(1, Math.floor(n / 40)));
		if (playing) frame = requestAnimationFrame(tick);
	}
	function togglePlay() {
		playing = !playing;
		if (playing) {
			if (n === MAX_FLIPS) n = 0;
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
	// Effects only run in the browser, so this cleanup is safe during prerendering.
	$effect(() => () => cancelAnimationFrame(frame));

	// Switching examples starts a fresh run, so no stale state carries over.
	$effect(() => {
		void example;
		untrack(reset);
	});

	const xMax = $derived(Math.max(n, 10));

	/** Every point up to ~600, thinned evenly after that to keep the path light. */
	function samplePoints(count: number): number[] {
		const stride = Math.max(1, Math.floor(count / 600));
		const idx: number[] = [];
		for (let i = 1; i <= count; i += stride) idx.push(i);
		if (idx.at(-1) !== count) idx.push(count);
		return idx;
	}

	let hoverX = $state<number | null>(null);
</script>

<div class="panel sim">
	<div class="example">
		<span>{L.example}</span>
		<SegmentedControl
			label={L.example}
			bind:value={example}
			options={[
				{ value: 'coin', label: L.coin },
				{ value: 'die', label: L.die },
				{ value: 'roulette', label: L.roulette }
			]}
		/>
	</div>
	<p class="scenario">{roul ? L.scenarioRoulette : die ? L.scenarioDie : L.scenarioCoin}</p>

	<div class="controls" class:single={die || roul}>
		{#if !die && !roul}<Slider
				label={L.p}
				bind:value={p}
				min={0.05}
				max={0.95}
				step={0.05}
				format={(v) => fmt(lang, v, 2)}
			/>{/if}
		<div class="buttons">
			<Button variant="primary" onclick={togglePlay}>
				{playing ? t(lang, 'controls.pause') : t(lang, 'controls.play')}
			</Button>
			{#each [1, 10, 100] as k (k)}
				<Button onclick={() => add(k)} disabled={n >= MAX_FLIPS}
					>{(roul ? L.addSpin : die ? L.addRoll : L.add).replace('{k}', String(k))}</Button
				>
			{/each}
			<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
			<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		</div>
	</div>

	<dl class="stats tabular">
		{#if roul}
			<div>
				<dt>{L.spins}</dt>
				<dd>{n}</dd>
			</div>
			<div>
				<dt>{L.redShare}</dt>
				<dd>{n ? fmt(lang, redCount / n, 3) : '–'}</dd>
			</div>
			<div>
				<dt>{L.totalWin}</dt>
				<dd>{n ? money(heads) : '–'}</dd>
			</div>
			<div>
				<dt>{L.avgWin} (−0{lang === 'de' ? ',' : '.'}027)</dt>
				<dd>{n ? fmt(lang, share, 3) : '–'}</dd>
			</div>
		{:else}
			<div>
				<dt>{die ? L.rolls : L.flips}</dt>
				<dd>{n}</dd>
			</div>
			<div>
				<dt>{die ? L.sum : L.heads}</dt>
				<dd>{heads}</dd>
			</div>
			<div>
				<dt>{die ? L.mean : L.share}</dt>
				<dd>{n ? fmt(lang, share, 3) : '–'}</dd>
			</div>
			<div>
				<dt>{die ? L.distMean : L.deviation}</dt>
				<dd>{n ? fmt(lang, Math.abs(share - center), 3) : '–'}</dd>
			</div>
		{/if}
	</dl>
	{#if roul}
		<p class="scenario ev">
			{L.evAvg}. {L.evTotal
				.replace('{n}', n.toLocaleString(lang))
				.replace('{v}', n ? money(EV_ROUL * n) : money(0))}
		</p>
	{/if}

	<Chart label={roul ? L.chartRoulette : die ? L.chartDie : L.chart} height={340}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = (logScale ? scaleLog() : scaleLinear()).domain([1, xMax]).range([0, innerWidth])}
			{@const y = scaleLinear()
				.domain(roul ? [-1, 1] : die ? [1, 6] : [0, 1])
				.range([innerHeight, 0])}
			{@const idx = samplePoints(xMax)}
			{@const lo = roul ? -1 : die ? 1 : 0}
			{@const hi = die ? 6 : 1}
			{@const se = (k: number) => (1.96 * sigma) / Math.sqrt(k)}
			{@const band = idx.map((k) => ({
				x: k,
				y0: Math.max(lo, center - se(k)),
				y1: Math.min(hi, center + se(k))
			}))}
			{@const sharePoints = n ? samplePoints(n).map((k) => ({ x: k, y: cumHeads[k - 1] / k })) : []}
			{@const k = hoverX === null ? 0 : Math.round(hoverX)}
			{@const hoverN = n && k >= 1 ? Math.min(k, n) : null}
			{@const logTicks = [1, 10, 100, 1000, 10000].filter((v) => v <= xMax)}

			<AxisY
				scale={y}
				{innerWidth}
				label={roul ? `${L.avgWin} (€)` : die ? L.mean : L.share}
				tickValues={die ? [1, 2, 3, 4, 5, 6] : undefined}
				format={(v) => fmt(lang, v, die ? 0 : 1)}
			/>
			<AxisX
				scale={x}
				{innerHeight}
				label={roul ? L.xLabelSpin : die ? L.xLabelRoll : L.xLabel}
				tickValues={logScale ? logTicks : undefined}
				format={(v) => v.toLocaleString(lang)}
			/>

			<Area data={band} xScale={x} yScale={y} />
			<text
				class="band-label"
				x={innerWidth - 4}
				y={y(Math.min(hi, center + se(xMax))) - 6}
				text-anchor="end">{roul ? L.bandRoulette : die ? L.bandDie : L.band}</text
			>
			<RuleY
				value={center}
				yScale={y}
				{innerWidth}
				label={roul ? fmt(lang, EV_ROUL, 3) : die ? fmt(lang, 3.5, 1) : `p = ${fmt(lang, p, 2)}`}
			/>
			<Line points={sharePoints} xScale={x} yScale={y} />

			{#if hoverN !== null}
				{@const hx = x(hoverN)}
				{@const hy = y(cumHeads[hoverN - 1] / hoverN)}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<circle cx={hx} cy={hy} r={4.5} class="dot" />
				<Tooltip
					x={hx}
					y={hy}
					{innerWidth}
					lines={[
						`${roul ? L.spins : die ? L.rolls : L.flips}: ${hoverN.toLocaleString(lang)}`,
						`${roul ? L.avgWin : die ? L.mean : L.share}: ${fmt(lang, cumHeads[hoverN - 1] / hoverN, 3)}`
					]}
				/>
			{/if}

			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>

	<div class="below">
		<label class="check"><input type="checkbox" bind:checked={logScale} /> {L.logScale}</label>
		<div class="recent" aria-label={roul ? L.recentSpins : die ? L.recentRolls : L.recent}>
			<span>{roul ? L.recentSpins : die ? L.recentRolls : L.recent}:</span>
			{#each recent as u, i (i)}
				{#if roul}
					{@const c = colorOf(u)}
					<span class="pocket {c}" title={L[c]}>{pocket(u)}</span>
				{:else if die}
					<span class="face">{pips(u)}</span>
				{:else}
					{@const h = u < p}
					<span class="coin" class:heads={h}>{h ? L.H : L.T}</span>
				{/if}
			{/each}
		</div>
	</div>
</div>

<PythonPanel code={python({ p, n: Math.max(n, 1000), seed, example })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.example {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.scenario {
		margin: 0;
		font-size: 0.95rem;
		color: var(--ink-2);
	}
	.controls.single {
		grid-template-columns: 1fr;
	}
	.controls {
		display: grid;
		grid-template-columns: minmax(200px, 1fr) auto;
		gap: 1rem 1.5rem;
		align-items: end;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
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
	.band-label {
		font-size: 12px;
		fill: var(--ink-2);
	}
	.crosshair {
		stroke: var(--axis);
	}
	.dot {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.below {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.75rem;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.check {
		display: flex;
		gap: 0.4rem;
		align-items: center;
	}
	.recent {
		display: flex;
		flex-wrap: wrap;
		gap: 3px;
		align-items: center;
	}
	.coin {
		display: inline-grid;
		place-items: center;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		font-size: 11px;
		font-weight: 700;
		border: 1.5px solid var(--series-1);
		color: var(--series-1-ink);
	}
	.face {
		display: inline-grid;
		place-items: center;
		width: 20px;
		height: 20px;
		border-radius: 5px;
		font-size: 12px;
		font-weight: 700;
		border: 1.5px solid var(--series-1);
		color: var(--series-1-ink);
	}
	.pocket {
		display: inline-grid;
		place-items: center;
		min-width: 22px;
		height: 20px;
		padding: 0 2px;
		border-radius: 5px;
		font-size: 11px;
		font-weight: 700;
		color: var(--surface);
	}
	.pocket.red {
		background: var(--series-2-ink);
	}
	.pocket.black {
		background: var(--ink);
	}
	.pocket.green {
		background: var(--good);
	}
	.coin.heads {
		background: var(--series-1);
		color: #fff;
	}
	@media (max-width: 640px) {
		.controls {
			grid-template-columns: 1fr;
		}
		.stats {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
