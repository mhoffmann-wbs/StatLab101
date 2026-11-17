<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { correlation } from '#lib/stats/descriptive.ts';
	import { pairedTTest, summarize, twoSampleTTest } from '#lib/stats/tests.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const N = 12;
	const NOISE = 2; // measurement noise of one reading (bpm)
	const R_DOT = 5;

	const text = {
		en: {
			scenario:
				'Resting heart rate (bpm) of 12 people, measured before and after 8 weeks of training. Each person is one row of the data.',
			effect: 'True effect of training',
			between: 'How different people are (SD)',
			showPairs: 'Show pairs',
			on: 'on',
			off: 'off',
			before: 'Before',
			after: 'After',
			yAxis: 'Resting heart rate (bpm)',
			down: 'heart rate went down',
			up: 'heart rate went up',
			meanMark: 'mean',
			chartSlope: 'Slope chart: heart rate of 12 people before and after training',
			chartDiff:
				'Individual differences after minus before as dots, with the mean and the confidence intervals of the paired and the unpaired analysis',
			unpaired: 'Unpaired (Welch t-test)',
			paired: 'Paired t-test',
			unpairedNote: 'Treats the two columns as two independent groups.',
			pairedNote: 'Looks at each person’s change.',
			diff: 'Mean difference (after − before)',
			ci: '95 % confidence interval',
			se: 'Standard error',
			tStat: 't-statistic',
			df: 'Degrees of freedom',
			p: 'p-value',
			dDots: 'Differences',
			dPaired: 'Paired CI',
			dUnpaired: 'Unpaired CI',
			xDiff: 'Change in heart rate, after − before (bpm)',
			legendDiff: 'one person’s change',
			legendPaired: 'paired',
			legendUnpaired: 'unpaired',
			rCorr: 'Correlation before/after',
			rSeUn: 'SE, unpaired',
			rSePa: 'SE, paired',
			rRatio: 'SE ratio (unpaired / paired)'
		},
		de: {
			scenario:
				'Ruhepuls (Schläge pro Minute) von 12 Personen, gemessen vor und nach 8 Wochen Training. Jede Person ist eine Zeile der Daten.',
			effect: 'Wahrer Effekt des Trainings',
			between: 'Wie verschieden die Personen sind (SD)',
			showPairs: 'Paare zeigen',
			on: 'an',
			off: 'aus',
			before: 'Vorher',
			after: 'Nachher',
			yAxis: 'Ruhepuls (Schläge/min)',
			down: 'Puls ist gesunken',
			up: 'Puls ist gestiegen',
			meanMark: 'Mittelwert',
			chartSlope: 'Steigungsdiagramm: Ruhepuls von 12 Personen vor und nach dem Training',
			chartDiff:
				'Individuelle Differenzen nachher minus vorher als Punkte, mit Mittelwert und Konfidenzintervallen der gepaarten und der ungepaarten Analyse',
			unpaired: 'Ungepaart (Welch-t-Test)',
			paired: 'Gepaarter t-Test',
			unpairedNote: 'Behandelt die beiden Spalten als zwei unabhängige Gruppen.',
			pairedNote: 'Betrachtet die Veränderung jeder einzelnen Person.',
			diff: 'Mittlere Differenz (nachher − vorher)',
			ci: '95-%-Konfidenzintervall',
			se: 'Standardfehler',
			tStat: 't-Statistik',
			df: 'Freiheitsgrade',
			p: 'p-Wert',
			dDots: 'Differenzen',
			dPaired: 'KI gepaart',
			dUnpaired: 'KI ungepaart',
			xDiff: 'Veränderung des Pulses, nachher − vorher (Schläge/min)',
			legendDiff: 'Veränderung einer Person',
			legendPaired: 'gepaart',
			legendUnpaired: 'ungepaart',
			rCorr: 'Korrelation vorher/nachher',
			rSeUn: 'SE, ungepaart',
			rSePa: 'SE, gepaart',
			rRatio: 'SE-Verhältnis (ungepaart / gepaart)'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const num = (v: number, d = 1) => fmt(lang, v, d);
	const pFmt = (p: number) =>
		p < 0.001 ? (lang === 'de' ? '< 0,001' : '< 0.001') : fmt(lang, p, 3);
	const ciFmt = (ci: [number, number]) => `[${num(ci[0])}; ${num(ci[1])}]`;

	let effect = $state(-4);
	let between = $state(10);
	let seed = $state(11);
	let showPairs = $state<'on' | 'off'>('on');

	// Per person: standard normals for the person's own level and the two readings. The sliders only rescale them,
	// so the same people morph smoothly instead of being redrawn.
	const people = $derived.by(() => {
		const rng = createRng(seed);
		return Array.from({ length: N }, () => ({
			z: rng.normal(),
			e1: rng.normal(),
			e2: rng.normal(),
			jitter: rng.next() - 0.5
		}));
	});
	const round1 = (v: number) => Math.round(v * 10) / 10;
	const before = $derived(people.map((p) => round1(70 + between * p.z + NOISE * p.e1)));
	const after = $derived(people.map((p) => round1(70 + between * p.z + effect + NOISE * p.e2)));
	const diffs = $derived(after.map((v, i) => v - before[i]));

	const unpaired = $derived(twoSampleTTest(summarize(before), summarize(after)));
	const paired = $derived(pairedTTest(before, after));
	const corr = $derived(correlation(before, after));

	const Y_MIN = 30;
	const Y_MAX = 110;
	const D_MAX = 25;
	const clampY = (v: number) => Math.min(Y_MAX, Math.max(Y_MIN, v));
	const clampD = (v: number) => Math.min(D_MAX, Math.max(-D_MAX, v));

	// Stacked dots for the differences (same stacking rule as DraggableDots).
	function stackRows(values: number[], x: (v: number) => number) {
		const order = values.map((v, i) => ({ px: x(v), i })).sort((p, q) => p.px - q.px);
		const last: number[] = [];
		const row = new Array<number>(values.length);
		for (const { px, i } of order) {
			let r = 0;
			while (last[r] !== undefined && px - last[r] < R_DOT * 2 + 1) r++;
			last[r] = px;
			row[i] = r;
		}
		return row;
	}

	const pairOptions = $derived([
		{ value: 'on', label: L.on },
		{ value: 'off', label: L.off }
	]);
	const results = $derived([
		{
			key: 'unpaired',
			title: L.unpaired,
			note: L.unpairedNote,
			color: 'var(--series-2-ink)',
			r: unpaired
		},
		{
			key: 'paired',
			title: L.paired,
			note: L.pairedNote,
			color: 'var(--series-1-ink)',
			r: paired
		}
	]);
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>

	<div class="controls">
		<Slider
			label={L.effect}
			bind:value={effect}
			min={-10}
			max={5}
			step={0.5}
			format={(v) => `${num(v)} bpm`}
		/>
		<Slider
			label={L.between}
			bind:value={between}
			min={0}
			max={15}
			step={0.5}
			format={(v) => `${num(v)} bpm`}
		/>
		<div class="actions">
			<div class="seg">
				<span class="label">{L.showPairs}</span>
				<SegmentedControl label={L.showPairs} options={pairOptions} bind:value={showPairs} />
			</div>
			<Button onclick={() => (seed = randomSeed())}>{t(lang, 'controls.newSeed')}</Button>
		</div>
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.before, color: 'var(--series-1)', kind: 'dot' },
				{ label: L.after, color: 'var(--series-2)', kind: 'dot' },
				...(showPairs === 'on'
					? [
							{ label: L.down, color: 'var(--series-3)' },
							{ label: L.up, color: 'var(--series-4)' }
						]
					: [])
			]}
		/>
	</div>
	<Chart label={L.chartSlope} height={340} margin={{ top: 28, right: 16, bottom: 12, left: 52 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const y = scaleLinear().domain([Y_MIN, Y_MAX]).range([innerHeight, 0])}
			{@const x0 = innerWidth * 0.3}
			{@const x1 = innerWidth * 0.7}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => String(v)} />
			<text x={x0} y={-12} class="col-label" fill="var(--series-1-ink)">{L.before}</text>
			<text x={x1} y={-12} class="col-label" fill="var(--series-2-ink)">{L.after}</text>
			{#each people as p, i (i)}
				{@const jx = p.jitter * 22}
				{#if showPairs === 'on'}
					<line
						x1={x0 + jx}
						y1={y(clampY(before[i]))}
						x2={x1 + jx}
						y2={y(clampY(after[i]))}
						stroke={after[i] < before[i] ? 'var(--series-3)' : 'var(--series-4)'}
						stroke-width="2"
						stroke-opacity="0.85"
					/>
				{/if}
				<circle
					cx={x0 + jx}
					cy={y(clampY(before[i]))}
					r={R_DOT}
					fill="var(--series-1)"
					stroke="var(--surface)"
				/>
				<circle
					cx={x1 + jx}
					cy={y(clampY(after[i]))}
					r={R_DOT}
					fill="var(--series-2)"
					stroke="var(--surface)"
				/>
			{/each}
			<line
				x1={x0 - 34}
				x2={x0 + 34}
				y1={y(summarize(before).mean)}
				y2={y(summarize(before).mean)}
				stroke="var(--ink)"
				stroke-width="2.5"
			/>
			<line
				x1={x1 - 34}
				x2={x1 + 34}
				y1={y(summarize(after).mean)}
				y2={y(summarize(after).mean)}
				stroke="var(--ink)"
				stroke-width="2.5"
			/>
			<text x={x1 + 40} y={y(summarize(after).mean)} class="mean-label" fill="var(--ink-2)"
				>{L.meanMark}</text
			>
		{/snippet}
	</Chart>

	<div class="results">
		{#each results as c (c.key)}
			<section class="card" aria-label={c.title}>
				<p class="card-title" style:color={c.color}>{c.title}</p>
				<p class="note">{c.note}</p>
				<dl>
					<div>
						<dt>{L.diff}</dt>
						<dd>{num(c.r.diff, 2)} bpm</dd>
					</div>
					<div>
						<dt>{L.ci}</dt>
						<dd>{ciFmt(c.r.ci)}</dd>
					</div>
					<div>
						<dt>{L.se}</dt>
						<dd>{num(c.r.se, 2)} bpm</dd>
					</div>
					<div>
						<dt>{L.tStat} (df = {num(c.r.df, c.key === 'paired' ? 0 : 1)})</dt>
						<dd>{num(c.r.t, 2)}</dd>
					</div>
					<div>
						<dt>{L.p}</dt>
						<dd>{pFmt(c.r.pValue)}</dd>
					</div>
				</dl>
			</section>
		{/each}
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.legendDiff, color: 'var(--series-3)', kind: 'dot' },
				{ label: L.legendPaired, color: 'var(--series-1-ink)' },
				{ label: L.legendUnpaired, color: 'var(--series-2-ink)' }
			]}
		/>
	</div>
	<Chart label={L.chartDiff} height={228} margin={{ top: 6, right: 16, bottom: 40, left: 112 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([-D_MAX, D_MAX]).range([0, innerWidth])}
			{@const rows = stackRows(diffs.map(clampD), x)}
			{@const yDots = 84}
			{@const yPaired = 132}
			{@const yUn = 168}
			<AxisX scale={x} {innerHeight} label={L.xDiff} format={(v) => String(v)} />
			<RuleX value={0} xScale={x} {innerHeight} dashed={false} color="var(--ink-2)" />
			<text x={-10} y={yDots - 8} class="row-label" fill="var(--ink-2)">{L.dDots}</text>
			{#each diffs as d, i (i)}
				<circle
					cx={x(clampD(d))}
					cy={yDots - R_DOT - rows[i] * (R_DOT * 2 + 1)}
					r={R_DOT}
					fill="var(--series-3)"
					stroke="var(--surface)"
				/>
			{/each}
			{#each [{ y: yPaired, r: paired, color: 'var(--series-1)', ink: 'var(--series-1-ink)', label: L.dPaired }, { y: yUn, r: unpaired, color: 'var(--series-2)', ink: 'var(--series-2-ink)', label: L.dUnpaired }] as c (c.label)}
				<text x={-10} y={c.y} class="row-label" fill={c.ink}>{c.label}</text>
				<line
					x1={x(clampD(c.r.ci[0]))}
					x2={x(clampD(c.r.ci[1]))}
					y1={c.y}
					y2={c.y}
					stroke={c.color}
					stroke-width="4"
					stroke-linecap="round"
				/>
				<circle
					cx={x(clampD(c.r.diff))}
					cy={c.y}
					r="6"
					fill={c.color}
					stroke="var(--surface)"
					stroke-width="1.5"
				/>
			{/each}
		{/snippet}
	</Chart>

	<dl class="readouts">
		<div>
			<dt>{L.rCorr}</dt>
			<dd>{num(corr, 2)}</dd>
		</div>
		<div>
			<dt>{L.rSeUn}</dt>
			<dd>{num(unpaired.se, 2)} bpm</dd>
		</div>
		<div>
			<dt>{L.rSePa}</dt>
			<dd>{num(paired.se, 2)} bpm</dd>
		</div>
		<div>
			<dt>{L.rRatio}</dt>
			<dd>{num(unpaired.se / paired.se, 1)}×</dd>
		</div>
	</dl>
</div>

<PythonPanel code={python({ before, after, effect, between, seed })} />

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
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1rem;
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
	.col-label {
		font-size: 0.9rem;
		font-weight: 600;
		text-anchor: middle;
	}
	.mean-label {
		font-size: 0.75rem;
		dominant-baseline: middle;
	}
	.row-label {
		font-size: 0.8rem;
		font-weight: 600;
		text-anchor: end;
		dominant-baseline: middle;
	}
	.results {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 1rem;
	}
	.card {
		border: 1px solid var(--border, var(--muted));
		border-radius: 0.5rem;
		padding: 0.75rem 1rem;
	}
	.card-title {
		font-weight: 600;
		margin: 0;
		font-size: 1rem;
	}
	.note {
		margin: 0.15rem 0 0.5rem;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.card dl {
		margin: 0;
		display: grid;
		gap: 0.35rem;
	}
	.card dl > div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		align-items: baseline;
	}
	.card dt {
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.card dd {
		margin: 0;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		text-align: right;
	}
	.readouts {
		margin: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 0.75rem 1rem;
	}
	.readouts dt {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.readouts dd {
		margin: 0;
		font-size: 1.15rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
</style>
