<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { linearRegression } from '#lib/stats/regression.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { python } from './python';

	let { code = $bindable('') }: { code?: string } = $props();

	const N = 25; // points per group
	const DEFAULTS = { separation: 1, showGroups: true, seed: 7 };
	const COLORS = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)'];

	const text = {
		en: {
			scenario:
				'Each dot is a product: the x-axis is its price, the y-axis the units sold per week. Within a category, a pricier product tends to be a bit better and sells somewhat more. But categories differ: cheap categories sell far more units.',
			groups: ['Budget', 'Mid-range', 'Premium'],
			separation: 'How far apart the groups are',
			showGroups: 'Show lines per group',
			newRun: 'New random run',
			slopesTitle: 'Slope: units per week for each extra €1',
			within: 'Within group',
			pooled: 'Pooled (all products)',
			adjusted: 'Pooled, adjusted for group',
			pooledLine: 'Pooled fit',
			groupLine: 'Fit per group',
			reversal: 'Trend reversal: every group slopes up, but the pooled line slopes down.',
			reversalHint:
				'The category drives both price and sales. Comparing across categories mixes that difference into the price effect.',
			agree: 'No reversal: the pooled slope has the same sign as the slopes within the groups.',
			mixed: 'The group slopes do not all point the same way, so there is no clear reversal.',
			x: 'Price (€)',
			y: 'Units sold per week',
			chart:
				'Scatter plot of price against weekly units sold for three product categories, with a pooled regression line and one line per category'
		},
		de: {
			scenario:
				'Jeder Punkt ist ein Produkt: Die x-Achse zeigt den Preis, die y-Achse die pro Woche verkauften Stück. Innerhalb einer Kategorie ist ein teureres Produkt tendenziell etwas besser und verkauft sich etwas häufiger. Die Kategorien unterscheiden sich aber: Günstige Kategorien verkaufen deutlich mehr Stück.',
			groups: ['Budget', 'Mittelklasse', 'Premium'],
			separation: 'Wie weit die Gruppen auseinanderliegen',
			showGroups: 'Geraden je Gruppe zeigen',
			newRun: 'Neuer Zufallslauf',
			slopesTitle: 'Steigung: Stück pro Woche je zusätzlichem €1',
			within: 'Innerhalb der Gruppe',
			pooled: 'Gepoolt (alle Produkte)',
			adjusted: 'Gepoolt, bereinigt um die Gruppe',
			pooledLine: 'Gepoolte Gerade',
			groupLine: 'Gerade je Gruppe',
			reversal: 'Trendumkehr: Jede Gruppe steigt, aber die gepoolte Gerade fällt.',
			reversalHint:
				'Die Kategorie bestimmt sowohl den Preis als auch den Absatz. Ein Vergleich über Kategorien hinweg mischt diesen Unterschied in den Preiseffekt.',
			agree:
				'Keine Umkehr: Die gepoolte Steigung hat dasselbe Vorzeichen wie die Steigungen innerhalb der Gruppen.',
			mixed:
				'Die Gruppensteigungen zeigen nicht alle in dieselbe Richtung, es gibt also keine klare Umkehr.',
			x: 'Preis (€)',
			y: 'Verkaufte Stück pro Woche',
			chart:
				'Streudiagramm von Preis gegen wöchentlich verkaufte Stück für drei Produktkategorien, mit gepoolter Regressionsgeraden und je einer Geraden pro Kategorie'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);

	let separation = $state(DEFAULTS.separation);
	let showGroups = $state(DEFAULTS.showGroups);
	let seed = $state(DEFAULTS.seed);

	function reset() {
		({ separation, showGroups, seed } = DEFAULTS);
	}

	// Data model (mirrored in python.ts): within each group y rises by SLOPE per €1 of price.
	// Group centres move along x and (downwards) along y with the separation.
	const SLOPE = 0.8;
	const X_SD = 8;
	const Y_SD = 5;
	const centreX = (g: number, s: number) => 50 + 20 * s * (g - 1);
	const centreY = (g: number, s: number) => 60 - 24 * s * (g - 1);

	// Standard normal draws depend only on the seed, so the slider moves the same points.
	const noise = $derived.by(() => {
		const rng = createRng(seed);
		return [0, 1, 2].map(() =>
			Array.from({ length: N }, () => ({ ex: rng.normal(), ey: rng.normal() }))
		);
	});

	const groups = $derived(
		noise.map((pts, g) => {
			const cx = centreX(g, separation);
			const cy = centreY(g, separation);
			const xs = pts.map((p) => cx + X_SD * p.ex);
			const ys = pts.map((p) => cy + SLOPE * X_SD * p.ex + Y_SD * p.ey);
			return { xs, ys };
		})
	);

	const allX = $derived(groups.flatMap((g) => g.xs));
	const allY = $derived(groups.flatMap((g) => g.ys));
	const groupIdx = $derived(groups.flatMap((g, i) => g.xs.map(() => i)));

	const fits = $derived(groups.map((g) => linearRegression([g.xs], g.ys)));
	const pooledFit = $derived(linearRegression([allX], allY));
	const adjustedFit = $derived(
		linearRegression(
			[allX, groupIdx.map((g) => (g === 1 ? 1 : 0)), groupIdx.map((g) => (g === 2 ? 1 : 0))],
			allY
		)
	);
	const withinSlopes = $derived(fits.map((f) => f.coefficients[1]));
	const pooledSlope = $derived(pooledFit.coefficients[1]);
	const adjustedSlope = $derived(adjustedFit.coefficients[1]);

	const verdict = $derived.by(() => {
		if (withinSlopes.every((b) => b > 0) && pooledSlope < 0) return 'reversal' as const;
		if (withinSlopes.every((b) => Math.sign(b) === Math.sign(pooledSlope))) return 'agree' as const;
		return 'mixed' as const;
	});

	const signed = (v: number) => `${v < 0 ? '−' : '+'}${fmt(lang, Math.abs(v), 2)}`;

	const lineFor = (xs: number[], c: number[]) => {
		const lo = Math.min(...xs);
		const hi = Math.max(...xs);
		return [lo, hi].map((x) => ({ x, y: c[0] + c[1] * x }));
	};

	const legendItems = $derived([
		...L.groups.map((label, i) => ({ label, color: COLORS[i], kind: 'dot' as const })),
		{ label: L.pooledLine, color: 'var(--ink)', dashed: true }
	]);

	$effect.pre(() => {
		code = python({
			example: 'trend',
			separation,
			seed,
			n: N,
			slope: SLOPE,
			groups: ['Budget', 'Mid-range', 'Premium']
		});
	});
</script>

<p class="scenario">{L.scenario}</p>

<div class="controls">
	<Slider
		label={L.separation}
		bind:value={separation}
		min={0}
		max={1.2}
		step={0.05}
		format={(v) => `${fmt(lang, v * 100, 0)} %`}
	/>
	<label class="check"><input type="checkbox" bind:checked={showGroups} /> {L.showGroups}</label>
</div>

<div class="buttons">
	<Button variant="primary" onclick={() => (seed = randomSeed())}>{L.newRun}</Button>
	<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
</div>

<div class="note" class:alert={verdict === 'reversal'} role="status">
	{#if verdict === 'reversal'}
		<p class="headline"><span aria-hidden="true">⚠</span> {L.reversal}</p>
		<p>{L.reversalHint}</p>
	{:else if verdict === 'agree'}
		<p class="headline"><span aria-hidden="true">✓</span> {L.agree}</p>
	{:else}
		<p class="headline">{L.mixed}</p>
	{/if}
</div>

<div class="slopes">
	<p class="title">{L.slopesTitle}</p>
	<ul class="tabular">
		{#each L.groups as name, i (i)}
			<li>
				<span class="dot" style:background={COLORS[i]}></span>{name}
				<strong>{signed(withinSlopes[i])}</strong>
			</li>
		{/each}
		<li class="sum">
			<span class="line" aria-hidden="true"></span>{L.pooled}
			<strong class:neg={pooledSlope < 0}>{signed(pooledSlope)}</strong>
		</li>
		<li class="sum">
			{L.adjusted} <strong>{signed(adjustedSlope)}</strong>
		</li>
	</ul>
</div>

<Legend items={legendItems} />

<Chart label={L.chart} height={340} margin={{ top: 12, right: 12, bottom: 48, left: 52 }}>
	{#snippet children({ innerWidth, innerHeight })}
		{@const x = scaleLinear().domain([0, 100]).range([0, innerWidth])}
		{@const y = scaleLinear().domain([0, 120]).range([innerHeight, 0])}
		<AxisY scale={y} {innerWidth} label={L.y} />
		<AxisX scale={x} {innerHeight} label={L.x} />
		{#each groups as g, i (i)}
			{#each g.xs as gx, k (k)}
				<circle
					cx={x(gx)}
					cy={y(g.ys[k])}
					r={4}
					fill={COLORS[i]}
					fill-opacity={0.8}
					stroke="var(--surface)"
					stroke-width={0.8}
				/>
			{/each}
		{/each}
		{#if showGroups}
			{#each groups as g, i (i)}
				<Line
					points={lineFor(g.xs, fits[i].coefficients)}
					xScale={x}
					yScale={y}
					color={COLORS[i]}
					width={2.5}
				/>
			{/each}
		{/if}
		<Line
			points={lineFor(allX, pooledFit.coefficients)}
			xScale={x}
			yScale={y}
			color="var(--ink)"
			dashed
			width={2.5}
		/>
		{#if separation >= 0.5}
			{#each groups as g, i (i)}
				{@const mx = g.xs.reduce((a, b) => a + b, 0) / N}
				<text x={x(mx)} y={y(Math.max(...g.ys)) - 9} text-anchor="middle" class="glabel">
					{L.groups[i]}
				</text>
			{/each}
		{/if}
	{/snippet}
</Chart>

<style>
	.scenario {
		margin: 0;
		font-size: 0.92rem;
		color: var(--ink-2);
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.92rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.note {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
		border-left: 4px solid var(--border);
		font-size: 0.9rem;
	}
	.note p {
		margin: 0;
	}
	.note p + p {
		margin-top: 0.25rem;
		color: var(--ink-2);
	}
	.note .headline {
		font-weight: 700;
	}
	.note.alert {
		border-left-color: var(--critical);
	}
	.note.alert .headline {
		color: var(--critical);
	}
	.slopes .title {
		margin: 0 0 0.3rem;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.slopes ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.25rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.92rem;
	}
	.slopes .sum {
		font-weight: 400;
	}
	.dot {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		margin-right: 0.35rem;
	}
	.line {
		display: inline-block;
		width: 16px;
		border-top: 2.5px dashed var(--ink);
		margin-right: 0.35rem;
		vertical-align: middle;
	}
	.glabel {
		font-size: 12px;
		font-weight: 600;
		fill: var(--ink);
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 3px;
	}
</style>
