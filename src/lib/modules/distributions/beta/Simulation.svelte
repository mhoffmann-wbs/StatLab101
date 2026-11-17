<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { beta } from '#lib/stats/distributions.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const text = {
		en: {
			alpha: 'Shape α',
			beta: 'Shape β',
			presets: 'Shapes',
			flat: 'Flat 1 / 1',
			u: 'U-shaped 0.5 / 0.5',
			bell: 'Bell 10 / 10',
			skew: 'Skewed 2 / 8',
			j: 'J-shaped 1 / 4',
			sharp: 'Sharp 50 / 50',
			learn: 'Learn from data',
			rate: 'True rate',
			observe10: 'Observe 10 visitors',
			observe100: 'Observe 100 visitors',
			reset: 'Reset data',
			prior: 'prior Beta({a}, {b})',
			posterior: 'posterior Beta({a}, {b})',
			belief: 'current belief Beta({a}, {b})',
			interval: '95 % interval',
			trueRate: 'true rate',
			density: 'Density',
			rateAxis: 'Rate',
			meanCard: 'Mean',
			meanSub: 'α / (α + β)',
			modeCard: 'Mode',
			modeSub: 'most plausible rate',
			modeBoth: '0 and 1',
			modeNone: 'none (flat)',
			sdCard: 'Standard deviation',
			ciCard: '95 % interval',
			ciSub: 'central, 2.5 % in each tail',
			nCard: 'Strength α + β',
			nSub: 'in (pseudo-)observations',
			dataCard: 'Data so far',
			dataSub: 'successes: {s}, failures: {f}',
			dataNone: 'Nothing observed yet.',
			priorLabel: 'Prior',
			postLabel: 'Posterior',
			tipRate: 'Rate {x}',
			tipD: 'Density {v}',
			tipP: 'P(rate ≤ x) {v}',
			chart:
				'Density of the Beta distribution over a rate between 0 and 1, with its 95 % interval shaded. After observing data, the prior is a dashed curve, the posterior a solid curve and the true rate a vertical line.'
		},
		de: {
			alpha: 'Form α',
			beta: 'Form β',
			presets: 'Formen',
			flat: 'Flach 1 / 1',
			u: 'U-förmig 0,5 / 0,5',
			bell: 'Glocke 10 / 10',
			skew: 'Schief 2 / 8',
			j: 'J-förmig 1 / 4',
			sharp: 'Scharf 50 / 50',
			learn: 'Aus Daten lernen',
			rate: 'Wahre Rate',
			observe10: '10 Besucher beobachten',
			observe100: '100 Besucher beobachten',
			reset: 'Daten zurücksetzen',
			prior: 'Prior Beta({a}, {b})',
			posterior: 'Posterior Beta({a}, {b})',
			belief: 'aktueller Stand Beta({a}, {b})',
			interval: '95-%-Intervall',
			trueRate: 'wahre Rate',
			density: 'Dichte',
			rateAxis: 'Rate',
			meanCard: 'Mittelwert',
			meanSub: 'α / (α + β)',
			modeCard: 'Modus',
			modeSub: 'plausibelste Rate',
			modeBoth: '0 und 1',
			modeNone: 'keiner (flach)',
			sdCard: 'Standardabweichung',
			ciCard: '95-%-Intervall',
			ciSub: 'zentral, je 2,5 % in den Enden',
			nCard: 'Stärke α + β',
			nSub: 'in (Pseudo-)Beobachtungen',
			dataCard: 'Bisherige Daten',
			dataSub: 'Erfolge: {s}, Misserfolge: {f}',
			dataNone: 'Noch nichts beobachtet.',
			priorLabel: 'Prior',
			postLabel: 'Posterior',
			tipRate: 'Rate {x}',
			tipD: 'Dichte {v}',
			tipP: 'P(Rate ≤ x) {v}',
			chart:
				'Dichte der Beta-Verteilung über einer Rate zwischen 0 und 1, ihr 95-%-Intervall schattiert. Nach dem Beobachten von Daten ist der Prior eine gestrichelte Kurve, der Posterior eine durchgezogene Kurve und die wahre Rate eine senkrechte Linie.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;

	let alpha = $state(2);
	let betaP = $state(8);
	let rate = $state(0.12);
	let seed = $state(11);
	let successes = $state(0);
	let failures = $state(0);
	let hoverX = $state<number | null>(null);

	const n = $derived(successes + failures);
	const prior = $derived(beta(alpha, betaP));
	const postA = $derived(alpha + successes);
	const postB = $derived(betaP + failures);
	const post = $derived(beta(postA, postB));

	const lo = $derived(post.quantile(0.025));
	const hi = $derived(post.quantile(0.975));

	function modeOf(a: number, b: number): number | 'both' | 'none' {
		if (a > 1 && b > 1) return (a - 1) / (a + b - 2);
		if (a < 1 && b < 1) return 'both';
		if (a === 1 && b === 1) return 'none';
		return a <= 1 && b >= 1 ? 0 : 1;
	}
	const mode = $derived(modeOf(postA, postB));
	const modeText = $derived(
		mode === 'both' ? L.modeBoth : mode === 'none' ? L.modeNone : pct(mode)
	);

	// Show only as much of the rate axis as the curves need.
	const xMax = $derived(
		Math.min(
			1,
			Math.max(
				0.2,
				Math.ceil(Math.max(prior.quantile(0.9995), post.quantile(0.9995), rate + 0.05) * 10) / 10
			)
		)
	);
	const grid = $derived(Array.from({ length: 201 }, (_, i) => 0.0025 + ((xMax - 0.005) * i) / 200));
	const yMax = $derived.by(() => {
		let m = 0;
		for (const x of grid) m = Math.max(m, post.pdf(x), n ? prior.pdf(x) : 0);
		return Math.min(60, Math.max(1.5, m * 1.1));
	});
	const clip = (v: number) => Math.min(v, yMax * 2);

	let rng: Rng | undefined;
	function observe(k: number) {
		rng ??= createRng(seed);
		const r = rng;
		let s = 0;
		for (let i = 0; i < k; i++) if (r.bernoulli(rate)) s++;
		successes += s;
		failures += k - s;
	}
	function reset() {
		rng = undefined;
		successes = 0;
		failures = 0;
	}
	function newSeed() {
		seed = randomSeed();
		reset();
	}

	const presets = $derived([
		{ label: L.flat, a: 1, b: 1 },
		{ label: L.u, a: 0.5, b: 0.5 },
		{ label: L.bell, a: 10, b: 10 },
		{ label: L.skew, a: 2, b: 8 },
		{ label: L.j, a: 1, b: 4 },
		{ label: L.sharp, a: 50, b: 50 }
	]);
	const num = (v: number) => fmt(lang, v, Number.isInteger(v) ? 0 : 1);
	const ab = (a: number, b: number) => ({ a: num(a), b: num(b) });
</script>

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.alpha}
			bind:value={alpha}
			min={0.5}
			max={50}
			step={0.5}
			format={(v) => fmt(lang, v, 1)}
		/>
		<Slider
			label={L.beta}
			bind:value={betaP}
			min={0.5}
			max={50}
			step={0.5}
			format={(v) => fmt(lang, v, 1)}
		/>
	</div>
	<div class="presets" role="group" aria-label={L.presets}>
		{#each presets as p (p.label)}
			<Button onclick={() => ((alpha = p.a), (betaP = p.b))}>{p.label}</Button>
		{/each}
	</div>

	<h3 class="part">{L.learn}</h3>
	<div class="controls">
		<Slider
			label={L.rate}
			bind:value={rate}
			min={0.01}
			max={0.5}
			step={0.01}
			format={(v) => pct(v, 0)}
		/>
	</div>
	<div class="buttons">
		<Button variant="primary" onclick={() => observe(10)}>{L.observe10}</Button>
		<Button variant="primary" onclick={() => observe(100)}>{L.observe100}</Button>
		<Button onclick={reset} disabled={!n}>{L.reset}</Button>
		<Button onclick={newSeed}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	<Legend
		items={[
			{
				label: fill(n ? L.posterior : L.belief, ab(postA, postB)),
				color: 'var(--series-1)'
			},
			...(n
				? [{ label: fill(L.prior, ab(alpha, betaP)), color: 'var(--ink-2)', dashed: true }]
				: []),
			{ label: L.interval, color: 'var(--series-1)', kind: 'swatch' as const, opacity: 0.45 },
			...(n ? [{ label: L.trueRate, color: 'var(--ink-2)', dashed: true }] : [])
		]}
	/>

	<Chart label={L.chart} height={320}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, xMax]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0]).clamp(true)}
			<AxisY scale={y} {innerWidth} label={L.density} format={(v) => fmt(lang, v, 1)} />
			<AxisX scale={x} {innerHeight} label={L.rateAxis} format={(v) => pct(v, 0)} />
			{#if n}
				<path
					d={grid.map((g, i) => `${i ? 'L' : 'M'}${x(g)},${y(clip(prior.pdf(g)))}`).join('')}
					fill="none"
					stroke="var(--ink-2)"
					stroke-width="2"
					stroke-dasharray="5 4"
				/>
				<RuleX value={rate} xScale={x} {innerHeight} label={L.trueRate} />
			{/if}
			<DensityCurve
				fn={(v) => clip(post.pdf(v))}
				xScale={x}
				yScale={y}
				color="var(--series-1)"
				shade={[{ from: lo, to: hi, color: 'var(--series-1)' }]}
			/>
			{#if hoverX !== null && hoverX >= 0 && hoverX <= xMax}
				{@const hx = x(hoverX)}
				{@const d = post.pdf(hoverX)}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<circle cx={hx} cy={y(clip(d))} r={4} fill="var(--series-1)" />
				<Tooltip
					x={hx}
					y={y(clip(d)) + 40}
					{innerWidth}
					lines={[
						fill(L.tipRate, { x: pct(hoverX) }),
						fill(L.tipD, { v: fmt(lang, d, 2) }),
						fill(L.tipP, { v: pct(post.cdf(hoverX)) })
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
		{/snippet}
	</Chart>

	<div class="board tabular">
		<section class="card">
			<h3>{L.meanCard}</h3>
			<p class="big">{pct(post.mean, 1)}</p>
			<p class="sub">{L.meanSub}</p>
		</section>
		<section class="card">
			<h3>{L.modeCard}</h3>
			<p class="big">{modeText}</p>
			<p class="sub">{L.modeSub}</p>
		</section>
		<section class="card">
			<h3>{L.sdCard}</h3>
			<p class="big">{pct(post.sd, 1)}</p>
		</section>
		<section class="card">
			<h3>{L.ciCard}</h3>
			<p class="big">{pct(lo, 1)} – {pct(hi, 1)}</p>
			<p class="sub">{L.ciSub}</p>
		</section>
		<section class="card">
			<h3>{L.nCard}</h3>
			<p class="big">{num(postA + postB)}</p>
			<p class="sub">{L.nSub}</p>
		</section>
		<section class="card">
			<h3>{L.dataCard}</h3>
			{#if n}
				<p class="big">{pct(successes / n, 1)}</p>
				<p class="sub">{fill(L.dataSub, { s: successes, f: failures })}</p>
			{:else}
				<p class="sub">{L.dataNone}</p>
			{/if}
		</section>
	</div>
</div>

<PythonPanel code={python({ alpha, beta: betaP, rate, successes, failures, seed })} />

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
	.presets,
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.part {
		font-size: 1rem;
		margin: 0.5rem 0 0;
	}
	.board {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
	}
	.card h3 {
		font-size: 0.85rem;
		margin: 0 0 0.25rem;
		color: var(--ink-2);
	}
	.big {
		margin: 0;
		font-size: 1.15rem;
		font-weight: 700;
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.crosshair {
		stroke: var(--axis);
	}
</style>
