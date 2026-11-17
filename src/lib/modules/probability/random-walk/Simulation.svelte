<script lang="ts">
	import { untrack } from 'svelte';
	import { scaleLinear, scaleLog } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { gamblersRuin } from '#lib/stats/probability.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const MAX_ROUNDS = 100_000;
	const MAX_TARGET = 200;
	const KEEP = 30;
	const ROULETTE = 18 / 37;

	const text = {
		en: {
			scenario:
				'You bet €1 per round and win €1 with probability p, otherwise you lose it. You start with some money and stop when you are broke (ruin) or reach your target. Each line is one game: your balance after every round.',
			start: 'Starting money',
			target: 'Target',
			p: 'Probability to win a round p',
			roulette: 'Roulette (red)',
			fair: 'Fair coin',
			play1: 'Play 1 game',
			play1000: 'Play 1,000 games',
			games: 'Games played',
			reached: 'Reached the target',
			ruined: 'Ruined',
			avgRounds: 'Average rounds',
			capNote:
				'{n} game(s) hit the cap of {cap} rounds and are left out of the shares and averages. This only happens when p is very close to ½ and the target is far away.',
			chart: 'Balance after each round for the latest games, between ruin at 0 and the target',
			xRounds: 'Round',
			yBalance: 'Balance (€)',
			legendWon: 'Reached the target',
			legendRuined: 'Ruined',
			legendCap: 'Cap reached',
			legendNow: 'Current game',
			rules: 'Latest {k} games',
			empty: 'Press “Play 1 game” or “Play 1,000 games”.',
			resultsTitle: 'Simulation versus theory',
			simulated: 'Simulated',
			theory: 'Exact',
			shareLabel: 'Share of games that reach the target',
			roundsLabel: 'Average number of rounds per game',
			curveTitle: 'How the chance of reaching the target depends on the target',
			curveChart:
				'Probability of reaching the target against the target size, for your p and for a fair game',
			xTarget: 'Target (€)',
			legendP: 'Your p',
			legendFair: 'Fair game: start / target',
			logY: 'Logarithmic y-axis',
			markTarget: 'target'
		},
		de: {
			scenario:
				'Du setzt pro Runde 1 € und gewinnst mit Wahrscheinlichkeit p einen Euro, sonst ist der Einsatz weg. Du startest mit etwas Geld und hörst auf, wenn du pleite bist (Ruin) oder dein Ziel erreichst. Jede Linie ist ein Spiel: dein Kontostand nach jeder Runde.',
			start: 'Startkapital',
			target: 'Ziel',
			p: 'Gewinnwahrscheinlichkeit pro Runde p',
			roulette: 'Roulette (Rot)',
			fair: 'Faire Münze',
			play1: '1 Spiel spielen',
			play1000: '1.000 Spiele spielen',
			games: 'Gespielte Spiele',
			reached: 'Ziel erreicht',
			ruined: 'Ruiniert',
			avgRounds: 'Runden im Schnitt',
			capNote:
				'{n} Spiel(e) haben die Obergrenze von {cap} Runden erreicht und fehlen in Anteilen und Mittelwerten. Das passiert nur, wenn p sehr nahe bei ½ liegt und das Ziel weit weg ist.',
			chart:
				'Kontostand nach jeder Runde für die letzten Spiele, zwischen dem Ruin bei 0 und dem Ziel',
			xRounds: 'Runde',
			yBalance: 'Kontostand (€)',
			legendWon: 'Ziel erreicht',
			legendRuined: 'Ruiniert',
			legendCap: 'Obergrenze erreicht',
			legendNow: 'Aktuelles Spiel',
			rules: 'Letzte {k} Spiele',
			empty: 'Drücke „1 Spiel spielen“ oder „1.000 Spiele spielen“.',
			resultsTitle: 'Simulation und Theorie',
			simulated: 'Simuliert',
			theory: 'Exakt',
			shareLabel: 'Anteil der Spiele, die das Ziel erreichen',
			roundsLabel: 'Durchschnittliche Rundenzahl pro Spiel',
			curveTitle: 'Wie die Chance auf das Ziel von der Zielhöhe abhängt',
			curveChart:
				'Wahrscheinlichkeit, das Ziel zu erreichen, abhängig von der Zielhöhe, für dein p und für ein faires Spiel',
			xTarget: 'Ziel (€)',
			legendP: 'Dein p',
			legendFair: 'Faires Spiel: Start / Ziel',
			logY: 'Logarithmische y-Achse',
			markTarget: 'Ziel'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);

	let start = $state(10);
	let target = $state(20);
	let p = $state(ROULETTE);
	let seed = $state(42);
	let logY = $state(false);

	// Keep the target above the starting money.
	$effect(() => {
		if (target <= start) target = start + 1;
	});

	interface Game {
		pts: [number, number][];
		won: boolean;
		capped: boolean;
		rounds: number;
	}

	let rng: Rng = createRng(42);
	let played = $state(0);
	let wins = $state(0);
	let capped = $state(0);
	let sumRounds = $state(0);
	let recent = $state.raw<Game[]>([]);
	let current = $state.raw<{ balances: Int32Array; shown: number; won: boolean } | null>(null);
	let frame = 0;

	/** Plays one game; keeps the whole path only when asked to. */
	function simulate(record: boolean) {
		let b = start;
		let rounds = 0;
		const balances = record ? [b] : null;
		while (b > 0 && b < target && rounds < MAX_ROUNDS) {
			b += rng.bernoulli(p) ? 1 : -1;
			rounds++;
			balances?.push(b);
		}
		return { balances, rounds, won: b >= target, capped: b > 0 && b < target };
	}

	/** At most ~600 points per path, always including the last one. */
	function thin(balances: ArrayLike<number>): [number, number][] {
		const n = balances.length;
		const stride = Math.max(1, Math.floor(n / 600));
		const pts: [number, number][] = [];
		for (let i = 0; i < n; i += stride) pts.push([i, balances[i]]);
		if (pts[pts.length - 1][0] !== n - 1) pts.push([n - 1, balances[n - 1]]);
		return pts;
	}

	function tally(g: { rounds: number; won: boolean; capped: boolean }) {
		if (g.capped) {
			capped++;
			return;
		}
		played++;
		if (g.won) wins++;
		sumRounds += g.rounds;
	}

	function cancel() {
		cancelAnimationFrame(frame);
		current = null;
	}

	function reset() {
		cancel();
		rng = createRng(seed);
		played = 0;
		wins = 0;
		capped = 0;
		sumRounds = 0;
		recent = [];
	}

	function newRun() {
		seed = randomSeed();
		reset();
	}

	function finishCurrent() {
		if (!current) return;
		const g = simulateFromBalances(current.balances);
		tally(g);
		recent = [...recent, { ...g, pts: thin(current.balances) }].slice(-KEEP);
		current = null;
	}

	function simulateFromBalances(balances: Int32Array) {
		const rounds = balances.length - 1;
		const last = balances[rounds];
		return { rounds, won: last >= target, capped: last > 0 && last < target };
	}

	function tick() {
		if (!current) return;
		const total = current.balances.length;
		const step = Math.max(1, Math.ceil(total / 150));
		const shown = Math.min(total, current.shown + step);
		current = { ...current, shown };
		if (shown >= total) finishCurrent();
		else frame = requestAnimationFrame(tick);
	}

	function playOne() {
		if (current) finishCurrent();
		cancelAnimationFrame(frame);
		const g = simulate(true);
		current = { balances: Int32Array.from(g.balances!), shown: 1, won: g.won };
		frame = requestAnimationFrame(tick);
	}

	function playMany(count: number) {
		if (current) finishCurrent();
		cancelAnimationFrame(frame);
		const keep: Game[] = [];
		for (let i = 0; i < count; i++) {
			const g = simulate(i >= count - KEEP);
			tally(g);
			if (g.balances)
				keep.push({ pts: thin(g.balances), won: g.won, capped: g.capped, rounds: g.rounds });
		}
		recent = [...recent, ...keep].slice(-KEEP);
	}

	// New parameters mean a new experiment: start from scratch.
	$effect(() => {
		void [start, target, p];
		untrack(reset);
	});
	// Effects only run in the browser, so this cleanup is safe during prerendering.
	$effect(() => () => cancelAnimationFrame(frame));

	const theory = $derived(gamblersRuin(start, target, p));
	const simShare = $derived(played ? wins / played : NaN);
	const simRounds = $derived(played ? sumRounds / played : NaN);
	const pct = (v: number, d = 1) => `${fmt(lang, v * 100, d)} %`;
	const euro = (v: number) => (lang === 'de' ? `${fmt(lang, v, 0)} €` : `€${fmt(lang, v, 0)}`);
	const pctP = $derived(`${fmt(lang, p * 100, 2)} %`);

	const xMax = $derived(
		Math.max(10, ...recent.map((g) => g.rounds), current ? current.balances.length - 1 : 0)
	);

	const curve = $derived.by(() => {
		const pts: { x: number; y: number }[] = [];
		const fair: { x: number; y: number }[] = [];
		for (let N = start + 1; N <= MAX_TARGET; N++) {
			pts.push({ x: N, y: Math.max(1e-6, gamblersRuin(start, N, p).winProbability) });
			fair.push({ x: N, y: start / N });
		}
		return { pts, fair };
	});

	const roundsScale = $derived(Math.max(theory.expectedRounds, simRounds || 0, 1) * 1.1);

	const caps = $derived(
		L.capNote.replace('{n}', String(capped)).replace('{cap}', MAX_ROUNDS.toLocaleString(lang))
	);
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>

	<div class="controls">
		<Slider label={L.start} bind:value={start} min={1} max={50} format={euro} />
		<Slider label={L.target} bind:value={target} min={start + 1} max={MAX_TARGET} format={euro} />
		<Slider
			label={L.p}
			bind:value={p}
			min={0.4}
			max={0.6}
			step={0.0001}
			format={(v) => `${fmt(lang, v * 100, 2)} %`}
		/>
	</div>

	<div class="buttons">
		<Button onclick={() => (p = ROULETTE)}>{L.roulette}</Button>
		<Button onclick={() => (p = 0.5)}>{L.fair}</Button>
		<span class="gap"></span>
		<Button variant="primary" onclick={playOne}>{L.play1}</Button>
		<Button variant="primary" onclick={() => playMany(1000)}>{L.play1000}</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<dl class="stats tabular">
		<div>
			<dt>{L.games}</dt>
			<dd>{played.toLocaleString(lang)}</dd>
		</div>
		<div>
			<dt>{L.reached}</dt>
			<dd>{played ? pct(simShare) : '–'}</dd>
		</div>
		<div>
			<dt>{L.ruined}</dt>
			<dd>{played ? pct(1 - simShare) : '–'}</dd>
		</div>
		<div>
			<dt>{L.avgRounds}</dt>
			<dd>{played ? fmt(lang, simRounds, 1) : '–'}</dd>
		</div>
	</dl>
	{#if capped > 0}<p class="note">{caps}</p>{/if}

	<Chart label={L.chart} height={340}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, xMax]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, target]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.yBalance} format={(v) => fmt(lang, v, 0)} />
			<AxisX scale={x} {innerHeight} label={L.xRounds} format={(v) => v.toLocaleString(lang)} />
			<RuleY value={0} yScale={y} {innerWidth} />
			<RuleY
				value={target}
				yScale={y}
				{innerWidth}
				labelAnchor="end"
				label={`${L.target}: ${euro(target)}`}
			/>
			<g opacity="0.55">
				{#each recent as g, i (i)}
					<Line
						points={g.pts.map(([k, v]) => ({ x: k, y: v }))}
						xScale={x}
						yScale={y}
						color={g.won ? 'var(--series-1)' : 'var(--series-2)'}
						width={1.5}
					/>
				{/each}
			</g>
			{#each recent as g, i (i)}
				{@const [lx, ly] = g.pts[g.pts.length - 1]}
				<circle
					cx={x(lx)}
					cy={y(ly)}
					r="3.5"
					class="end"
					fill={g.won ? 'var(--series-1)' : 'var(--series-2)'}
				/>
			{/each}
			{#if current}
				{@const sh = thin(current.balances.subarray(0, current.shown))}
				<Line
					points={sh.map(([k, v]) => ({ x: k, y: v }))}
					xScale={x}
					yScale={y}
					color="var(--ink)"
					width={2.5}
				/>
				<circle
					cx={x(sh[sh.length - 1][0])}
					cy={y(sh[sh.length - 1][1])}
					r="4.5"
					fill="var(--ink)"
					class="end"
				/>
			{/if}
			{#if !recent.length && !current}
				<text class="empty" x={innerWidth / 2} y={innerHeight / 2} text-anchor="middle"
					>{L.empty}</text
				>
			{/if}
		{/snippet}
	</Chart>
	<Legend
		items={[
			{ label: L.legendWon, color: 'var(--series-1)', kind: 'dot' },
			{ label: L.legendRuined, color: 'var(--series-2)', kind: 'dot' },
			{ label: L.legendNow, color: 'var(--ink)' },
			{
				label: L.rules.replace('{k}', String(KEEP)),
				color: 'var(--ink-2)',
				kind: 'swatch',
				opacity: 0.2
			}
		]}
	/>

	<h3>{L.resultsTitle}</h3>
	<div class="bars">
		<div class="bar-row">
			<div class="bar-label">{L.shareLabel}</div>
			<div
				class="track"
				role="img"
				aria-label={`${L.simulated}: ${played ? pct(simShare, 2) : '–'}; ${L.theory}: ${pct(theory.winProbability, 2)}`}
			>
				<div class="fill s1" style="width: {played ? simShare * 100 : 0}%"></div>
				<div class="mark" style="left: {theory.winProbability * 100}%"></div>
			</div>
			<div class="vals tabular">
				<span class="v1">{L.simulated}: {played ? pct(simShare, 2) : '–'}</span>
				<span class="v2">{L.theory}: {pct(theory.winProbability, 2)}</span>
			</div>
		</div>
		<div class="bar-row">
			<div class="bar-label">{L.roundsLabel}</div>
			<div
				class="track"
				role="img"
				aria-label={`${L.simulated}: ${played ? fmt(lang, simRounds, 1) : '–'}; ${L.theory}: ${fmt(lang, theory.expectedRounds, 1)}`}
			>
				<div class="fill s1" style="width: {played ? (simRounds / roundsScale) * 100 : 0}%"></div>
				<div class="mark" style="left: {(theory.expectedRounds / roundsScale) * 100}%"></div>
			</div>
			<div class="vals tabular">
				<span class="v1">{L.simulated}: {played ? fmt(lang, simRounds, 1) : '–'}</span>
				<span class="v2">{L.theory}: {fmt(lang, theory.expectedRounds, 1)}</span>
			</div>
		</div>
	</div>

	<h3>{L.curveTitle}</h3>
	<Chart label={L.curveChart} height={300} margin={{ top: 16, right: 16, bottom: 44, left: 60 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear()
				.domain([start + 1, MAX_TARGET])
				.range([0, innerWidth])}
			{@const y = (
				logY ? scaleLog().domain([1e-6, 1]).clamp(true) : scaleLinear().domain([0, 1])
			).range([innerHeight, 0])}
			{@const here = Math.max(1e-6, theory.winProbability)}
			<AxisY
				scale={y}
				{innerWidth}
				tickValues={logY ? [1e-6, 1e-5, 1e-4, 1e-3, 1e-2, 1e-1, 1] : undefined}
				format={(v) => (logY ? v.toLocaleString(lang, { maximumSignificantDigits: 1 }) : pct(v, 0))}
			/>
			<AxisX scale={x} {innerHeight} label={L.xTarget} format={(v) => fmt(lang, v, 0)} />
			<RuleX value={target} xScale={x} {innerHeight} label={`${L.markTarget}: ${euro(target)}`} />
			<Line points={curve.fair} xScale={x} yScale={y} color="var(--ink-2)" dashed width={2} />
			<Line points={curve.pts} xScale={x} yScale={y} />
			<circle cx={x(target)} cy={y(here)} r="5" class="here" />
		{/snippet}
	</Chart>
	<div class="below">
		<Legend
			items={[
				{ label: `${L.legendP} (${pctP})`, color: 'var(--series-1)' },
				{ label: L.legendFair, color: 'var(--ink-2)', dashed: true }
			]}
		/>
		<label class="check"><input type="checkbox" bind:checked={logY} /> {L.logY}</label>
	</div>
</div>

<PythonPanel
	code={python({
		start,
		target,
		p,
		seed,
		games: Math.max(played + capped, 1000),
		maxRounds: MAX_ROUNDS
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
		font-size: 0.95rem;
		color: var(--ink-2);
	}
	.note {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	h3 {
		margin: 0.5rem 0 0;
		font-size: 1.05rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1rem 1.5rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
	}
	.gap {
		width: 0.6rem;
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
	.end {
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.here {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.empty {
		font-size: 14px;
		fill: var(--ink-2);
	}
	.bars {
		display: grid;
		gap: 1rem;
	}
	.bar-label {
		font-size: 0.9rem;
		color: var(--ink-2);
		margin-bottom: 0.3rem;
	}
	.track {
		position: relative;
		height: 18px;
		background: var(--surface-2);
		border-radius: 4px;
	}
	.fill {
		height: 100%;
		border-radius: 4px;
		background: var(--series-1);
		min-width: 0;
	}
	.mark {
		position: absolute;
		top: -4px;
		bottom: -4px;
		width: 3px;
		margin-left: -1.5px;
		background: var(--ink);
		border-radius: 2px;
	}
	.vals {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.5rem;
		font-size: 0.9rem;
		margin-top: 0.3rem;
	}
	.v1 {
		color: var(--series-1-ink);
	}
	.v2 {
		color: var(--ink);
	}
	.v2::before {
		content: '';
		display: inline-block;
		width: 3px;
		height: 0.9em;
		margin-right: 0.4rem;
		vertical-align: -0.1em;
		background: var(--ink);
		border-radius: 2px;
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
	@media (max-width: 640px) {
		.controls {
			grid-template-columns: 1fr;
		}
		.stats {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
