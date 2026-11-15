<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { polynomialFit } from '#lib/stats/regression.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import { MAX_DEGREE, TEST_N, X_MAX, Y_MAX, Y_MIN, rmse, simulate, trueCurve } from './data.ts';

	const EXTRA_FITS = 10;

	const text = {
		en: {
			scenario: 'Website visitors per hour over a day: a smooth curve plus random noise',
			degree: 'Degree of the polynomial',
			n: 'Training points n',
			noise: 'Noise (standard deviation)',
			showTest: 'Show test data',
			showTruth: 'Show the true curve',
			showOthers: 'Show fits from 10 other training samples',
			newTrain: 'New training data',
			training: 'training data',
			test: 'test data',
			fit: 'fitted polynomial',
			truth: 'true curve',
			others: 'fits to other samples',
			trainErr: 'training RMSE',
			testErr: 'test RMSE',
			best: 'lowest test error',
			bestDegree: 'Best degree by test error',
			hourAxis: 'Hour of the day',
			visitorsAxis: 'Visitors per hour',
			degreeAxis: 'Degree of the polynomial',
			rmseAxis: 'RMSE (visitors per hour)',
			bestAt: 'lowest test error (degree {d})',
			chart:
				'Training points, test points and a fitted polynomial for the visitors per hour over a day',
			errChart: 'Training and test error against the degree of the polynomial',
			capped:
				'A polynomial of degree {d} needs at least {k} points. With {n} points the fit is limited to degree {m}, which already passes through every training point.',
			errTitle: 'Error against model complexity',
			errHint:
				'Values above the top of the chart are cut off: the test error of very flexible models can be huge.',
			visitors: '{v} visitors/h'
		},
		de: {
			scenario:
				'Website-Besucher pro Stunde über einen Tag: eine glatte Kurve plus zufälliges Rauschen',
			degree: 'Grad des Polynoms',
			n: 'Trainingspunkte n',
			noise: 'Rauschen (Standardabweichung)',
			showTest: 'Testdaten zeigen',
			showTruth: 'Wahre Kurve zeigen',
			showOthers: 'Anpassungen an 10 andere Trainingsstichproben zeigen',
			newTrain: 'Neue Trainingsdaten',
			training: 'Trainingsdaten',
			test: 'Testdaten',
			fit: 'angepasstes Polynom',
			truth: 'wahre Kurve',
			others: 'Anpassungen an andere Stichproben',
			trainErr: 'RMSE Training',
			testErr: 'RMSE Test',
			best: 'kleinster Testfehler',
			bestDegree: 'Bester Grad nach Testfehler',
			hourAxis: 'Uhrzeit',
			visitorsAxis: 'Besucher pro Stunde',
			degreeAxis: 'Grad des Polynoms',
			rmseAxis: 'RMSE (Besucher pro Stunde)',
			bestAt: 'kleinster Testfehler (Grad {d})',
			chart:
				'Trainingspunkte, Testpunkte und ein angepasstes Polynom für die Besucher pro Stunde über einen Tag',
			errChart: 'Trainings- und Testfehler in Abhängigkeit vom Grad des Polynoms',
			capped:
				'Ein Polynom vom Grad {d} braucht mindestens {k} Punkte. Bei {n} Punkten ist die Anpassung auf Grad {m} begrenzt, der schon durch jeden Trainingspunkt geht.',
			errTitle: 'Fehler und Modellkomplexität',
			errHint:
				'Werte oberhalb des Diagramms werden abgeschnitten: Der Testfehler sehr flexibler Modelle kann riesig sein.',
			visitors: '{v} Besucher/h'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const num = (v: number, d = 1) => fmt(lang, v, d);

	const uid = $props.id();

	let degree = $state(3);
	let n = $state(15);
	let noise = $state(12);
	let showTest = $state(true);
	let showTruth = $state(true);
	let showOthers = $state(false);
	let trainSeed = $state(293);
	let testSeed = $state(1001);

	const train = $derived(simulate(n, noise, createRng(trainSeed)));
	const test = $derived(simulate(TEST_N, noise, createRng(testSeed)));

	const maxDegree = $derived(Math.min(MAX_DEGREE, n - 1));
	const deg = $derived(Math.min(degree, maxDegree));

	// Fit every degree to the current training data and score it on both sets.
	const errors = $derived(
		Array.from({ length: maxDegree + 1 }, (_, d) => {
			const f = polynomialFit(train.x, train.y, d);
			return { d, train: rmse(f.predict, train), test: rmse(f.predict, test) };
		})
	);
	const current = $derived(errors[deg]);
	const bestDegree = $derived(errors.reduce((b, e) => (e.test < b.test ? e : b)).d);
	const minTest = $derived(errors[bestDegree].test);

	const fit = $derived(polynomialFit(train.x, train.y, deg));
	const others = $derived(
		showOthers
			? Array.from({ length: EXTRA_FITS }, (_, k) => {
					const s = simulate(n, noise, createRng(trainSeed * 31 + 7919 * (k + 1)));
					return polynomialFit(s.x, s.y, deg).predict;
				})
			: []
	);

	const grid = Array.from({ length: 161 }, (_, i) => (i / 160) * X_MAX);
	// Very flexible fits shoot off to huge values; clamp so the paths stay finite (the clip path hides the rest).
	const clampY = (v: number) => Math.max(-Y_MAX, Math.min(3 * Y_MAX, v));
	const curve = (f: (x: number) => number) => grid.map((x) => ({ x, y: clampY(f(x)) }));

	const yCap = $derived(Math.max(3 * minTest, 1.1 * errors[0].train));

	function newTrain() {
		trainSeed = randomSeed();
	}
	function newRun() {
		trainSeed = randomSeed();
		testSeed = randomSeed();
	}

	const M = { top: 12, right: 16, bottom: 44, left: 52 };
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>
	<div class="controls">
		<Slider label={L.degree} bind:value={degree} min={0} max={MAX_DEGREE} step={1} />
		<Slider label={L.n} bind:value={n} min={8} max={60} step={1} />
		<Slider label={L.noise} bind:value={noise} min={2} max={40} step={1} />
	</div>

	<div class="checks">
		<label class="check"
			><input type="checkbox" bind:checked={showTest} /><span>{L.showTest}</span></label
		>
		<label class="check"
			><input type="checkbox" bind:checked={showTruth} /><span>{L.showTruth}</span></label
		>
		<label class="check"
			><input type="checkbox" bind:checked={showOthers} /><span>{L.showOthers}</span></label
		>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={newTrain}>{L.newTrain}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
	</div>

	{#if degree > maxDegree}
		<p class="note" role="status">
			{fill(L.capped, { d: degree, k: degree + 1, n, m: maxDegree })}
		</p>
	{/if}

	<div class="legend">
		<Legend
			items={[
				{ label: L.training, color: 'var(--series-1)', kind: 'dot' },
				...(showTest ? [{ label: L.test, color: 'var(--series-2)', kind: 'dot' as const }] : []),
				{ label: `${L.fit} (${deg})`, color: 'var(--ink)' },
				...(showTruth ? [{ label: L.truth, color: 'var(--ink-2)', dashed: true }] : []),
				...(showOthers ? [{ label: L.others, color: 'var(--series-3)' }] : [])
			]}
		/>
	</div>

	<Chart label={L.chart} height={340} margin={M}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, X_MAX]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([Y_MIN, Y_MAX]).range([innerHeight, 0])}
			<defs>
				<clipPath id="{uid}-clip">
					<rect width={innerWidth} height={innerHeight} />
				</clipPath>
			</defs>
			<AxisY scale={y} {innerWidth} label={L.visitorsAxis} format={(v) => String(v)} />
			<AxisX scale={x} {innerHeight} label={L.hourAxis} format={(v) => String(v)} />
			<g clip-path="url(#{uid}-clip)">
				{#if showTest}
					{#each test.x as xv, i (i)}
						<circle
							cx={x(xv)}
							cy={y(test.y[i])}
							r="3.5"
							fill="none"
							stroke="var(--series-2)"
							stroke-width="1.5"
						/>
					{/each}
				{/if}
				{#each others as f, k (k)}
					<g opacity="0.45">
						<Line points={curve(f)} xScale={x} yScale={y} color="var(--series-3)" width={1.25} />
					</g>
				{/each}
				{#if showTruth}
					<Line points={curve(trueCurve)} xScale={x} yScale={y} color="var(--ink-2)" dashed />
				{/if}
				<Line points={curve(fit.predict)} xScale={x} yScale={y} color="var(--ink)" width={3} />
				{#each train.x as xv, i (i)}
					<circle
						cx={x(xv)}
						cy={y(train.y[i])}
						r="5"
						fill="var(--series-1)"
						stroke="var(--surface)"
						stroke-width="1"
					/>
				{/each}
			</g>
		{/snippet}
	</Chart>

	<div class="readouts">
		<div class="stat">
			<span class="label">{L.trainErr}</span>
			<span class="value tabular" style="color: var(--series-1-ink)">{num(current.train)}</span>
		</div>
		<div class="stat">
			<span class="label">{L.testErr}</span>
			<span class="value tabular" style="color: var(--series-2-ink)">{num(current.test)}</span>
		</div>
		<div class="stat">
			<span class="label">{L.bestDegree}</span>
			<span class="value tabular">{bestDegree}</span>
		</div>
	</div>

	<section>
		<h3>{L.errTitle}</h3>
		<div class="legend">
			<Legend
				items={[
					{ label: L.trainErr, color: 'var(--series-1)' },
					{ label: L.testErr, color: 'var(--series-2)' },
					{ label: fill(L.bestAt, { d: bestDegree }), color: 'var(--series-3)', kind: 'dot' }
				]}
			/>
		</div>
		<Chart label={L.errChart} height={260} margin={M}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([0, MAX_DEGREE]).range([0, innerWidth])}
				{@const y = scaleLinear().domain([0, yCap]).range([innerHeight, 0]).nice()}
				{@const cap = y.domain()[1]}
				<AxisY scale={y} {innerWidth} label={L.rmseAxis} format={(v) => String(v)} />
				<AxisX scale={x} {innerHeight} label={L.degreeAxis} format={(v) => String(v)} />
				<defs>
					<clipPath id="{uid}-clip2">
						<rect width={innerWidth} height={innerHeight} />
					</clipPath>
				</defs>
				<RuleX value={deg} xScale={x} {innerHeight} />
				<g clip-path="url(#{uid}-clip2)">
					<Line
						points={errors.map((e) => ({ x: e.d, y: Math.min(e.train, 3 * cap) }))}
						xScale={x}
						yScale={y}
						color="var(--series-1)"
					/>
					<Line
						points={errors.map((e) => ({ x: e.d, y: Math.min(e.test, 3 * cap) }))}
						xScale={x}
						yScale={y}
						color="var(--series-2)"
					/>
					{#each errors as e (e.d)}
						<circle cx={x(e.d)} cy={y(Math.min(e.train, 3 * cap))} r="3" fill="var(--series-1)" />
						<circle cx={x(e.d)} cy={y(Math.min(e.test, 3 * cap))} r="3" fill="var(--series-2)" />
					{/each}
				</g>
				<circle
					cx={x(bestDegree)}
					cy={y(minTest)}
					r="7"
					fill="none"
					stroke="var(--series-3)"
					stroke-width="2.5"
				/>
			{/snippet}
		</Chart>
		<p class="hint">{L.errHint}</p>
	</section>
</div>

<PythonPanel code={python({ degree: deg, n, noise, seed: trainSeed })} />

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
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.buttons,
	.checks {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.25rem;
	}
	.check {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.9rem;
	}
	.note {
		margin: 0;
		padding: 0.5rem 0.75rem;
		border-left: 3px solid var(--series-2);
		background: var(--surface-2, transparent);
		font-size: 0.9rem;
	}
	.readouts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 2rem;
	}
	.stat {
		display: grid;
	}
	.label {
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.value {
		font-size: 1.4rem;
		font-weight: 600;
	}
	section {
		display: grid;
		gap: 0.6rem;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0;
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
</style>
