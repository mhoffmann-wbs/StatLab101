<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { linearRegression } from '#lib/stats/regression.ts';
	import { randomSeed } from '#lib/stats/rng.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import DraggablePoints from '#lib/viz/DraggablePoints.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';
	import { generatePoints, X_DOMAIN, Y_DOMAIN, type Pt } from './data.ts';

	let { example = $bindable() }: { example: 'ads' | 'houses' } = $props();

	const DEFAULT_SEED = 7;
	const DEFAULT_OWN = { b0: 20, b1: 1 };
	const B0_RANGE = [-20, 60] as const;
	const B1_RANGE = [-4, 8] as const;

	const text = {
		en: {
			ownTitle: 'Your own line',
			b0: 'Intercept b₀',
			b1: 'Slope b₁',
			snap: 'Snap to best fit',
			residuals: 'Show residuals of',
			resOff: 'none',
			resBest: 'best fit',
			resOwn: 'your line',
			hint: 'Drag a point to move it. Click an empty spot to add a point, double-click a point to remove it.',
			xAxis: 'Advertising spend per week (k€)',
			yAxis: 'Sales per week (k€)',
			scatter:
				'Scatter plot of weekly advertising spend against weekly sales with a least-squares line and your own line. The points can be dragged.',
			legBest: 'least-squares line',
			legOwn: 'your line',
			legRes: 'residuals',
			point: 'spend {x} k€, sales {y} k€',
			equation: 'Least-squares line',
			sales: 'sales',
			spend: 'ad spend',
			slopeMore:
				'Each additional 1 k€ of advertising goes with about {b} k€ more sales – an association in this data, not proof that advertising causes it.',
			slopeLess:
				'Each additional 1 k€ of advertising goes with about {b} k€ less sales – an association in this data, not proof of cause and effect.',
			interceptNote:
				'At 0 k€ of advertising the line predicts {a} k€ of sales (often outside the observed range).',
			r2: 'R² – share of variance explained',
			r2Text: '{p} % of the variation in sales is explained by the line.',
			sseTitle: 'Sum of squared errors (SSE)',
			sseBest: 'Least squares',
			sseOwn: 'Your line',
			sseDiff: 'Your line is {d} above the minimum.',
			sseTie: 'Your line is the least-squares line.',
			needTwo: 'Needs at least 2 points with different x values.',
			perfect: 'Two points always lie exactly on one line, so R² = 1 says nothing here.'
		},
		de: {
			ownTitle: 'Deine eigene Gerade',
			b0: 'Achsenabschnitt b₀',
			b1: 'Steigung b₁',
			snap: 'Auf beste Anpassung setzen',
			residuals: 'Residuen zeigen für',
			resOff: 'keine',
			resBest: 'beste Anpassung',
			resOwn: 'deine Gerade',
			hint: 'Zieh einen Punkt, um ihn zu verschieben. Klick auf eine freie Stelle, um einen Punkt zu ergänzen, Doppelklick auf einen Punkt entfernt ihn.',
			xAxis: 'Werbeausgaben pro Woche (Tsd. €)',
			yAxis: 'Umsatz pro Woche (Tsd. €)',
			scatter:
				'Streudiagramm der wöchentlichen Werbeausgaben gegen den Wochenumsatz mit Kleinste-Quadrate-Gerade und deiner eigenen Geraden. Die Punkte lassen sich verschieben.',
			legBest: 'Kleinste-Quadrate-Gerade',
			legOwn: 'deine Gerade',
			legRes: 'Residuen',
			point: 'Ausgaben {x} Tsd. €, Umsatz {y} Tsd. €',
			equation: 'Kleinste-Quadrate-Gerade',
			sales: 'Umsatz',
			spend: 'Werbung',
			slopeMore:
				'Pro zusätzlichem Tausend Euro Werbung gehört in diesen Daten etwa {b} Tsd. € mehr Umsatz dazu – ein Zusammenhang, kein Beleg, dass die Werbung ihn verursacht.',
			slopeLess:
				'Pro zusätzlichem Tausend Euro Werbung gehört in diesen Daten etwa {b} Tsd. € weniger Umsatz dazu – ein Zusammenhang, kein Beleg für Ursache und Wirkung.',
			interceptNote:
				'Bei 0 Tsd. € Werbung sagt die Gerade {a} Tsd. € Umsatz voraus (oft außerhalb des beobachteten Bereichs).',
			r2: 'R² – erklärter Varianzanteil',
			r2Text: '{p} % der Schwankung des Umsatzes werden durch die Gerade erklärt.',
			sseTitle: 'Summe der quadrierten Fehler (SSE)',
			sseBest: 'Kleinste Quadrate',
			sseOwn: 'Deine Gerade',
			sseDiff: 'Deine Gerade liegt {d} über dem Minimum.',
			sseTie: 'Deine Gerade ist die Kleinste-Quadrate-Gerade.',
			needTwo: 'Braucht mindestens 2 Punkte mit verschiedenen x-Werten.',
			perfect:
				'Zwei Punkte liegen immer genau auf einer Geraden – R² = 1 sagt hier also nichts aus.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let seed = $state(DEFAULT_SEED);
	let points = $state<Pt[]>(generatePoints(DEFAULT_SEED));
	let ownB0 = $state(DEFAULT_OWN.b0);
	let ownB1 = $state(DEFAULT_OWN.b1);
	let showRes = $state<'off' | 'best' | 'own'>('best');

	function newRun() {
		seed = randomSeed();
		points = generatePoints(seed);
	}
	function reset() {
		seed = DEFAULT_SEED;
		points = generatePoints(DEFAULT_SEED);
		ownB0 = DEFAULT_OWN.b0;
		ownB1 = DEFAULT_OWN.b1;
		showRes = 'best';
	}

	const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));

	const fit = $derived.by(() => {
		if (points.length < 2) return null;
		try {
			const r = linearRegression(
				[points.map((p) => p.x)],
				points.map((p) => p.y)
			);
			const [b0, b1] = r.coefficients;
			if (!Number.isFinite(b0) || !Number.isFinite(b1)) return null;
			return { b0, b1, r2: r.rSquared, sse: r.residuals.reduce((s, e) => s + e * e, 0) };
		} catch {
			return null; // all x values identical: no unique line
		}
	});

	function snap() {
		if (!fit) return;
		ownB0 = Number(clamp(fit.b0, B0_RANGE).toFixed(2));
		ownB1 = Number(clamp(fit.b1, B1_RANGE).toFixed(2));
	}

	const ownSse = $derived(points.reduce((s, p) => s + (p.y - (ownB0 + ownB1 * p.x)) ** 2, 0));
	// The snapped values are rounded to 0.01, so allow a tiny tolerance before calling it "above the minimum".
	const diff = $derived(fit ? Math.max(0, ownSse - fit.sse) : 0);
	const tied = $derived(fit !== null && diff < 0.05);
	const sseMax = $derived(Math.max(ownSse, fit?.sse ?? 0, 1e-9));

	/** Clip y = b0 + b1·x over the x domain to the y domain so the line never leaves the plot. */
	function segment(b0: number, b1: number): Pt[] {
		const [x0, x1] = X_DOMAIN;
		const [ylo, yhi] = Y_DOMAIN;
		let a = x0;
		let b = x1;
		if (Math.abs(b1) < 1e-12)
			return b0 >= ylo && b0 <= yhi
				? [
						{ x: a, y: b0 },
						{ x: b, y: b0 }
					]
				: [];
		const xa = (ylo - b0) / b1;
		const xb = (yhi - b0) / b1;
		a = Math.max(a, Math.min(xa, xb));
		b = Math.min(b, Math.max(xa, xb));
		if (a >= b) return [];
		return [
			{ x: a, y: b0 + b1 * a },
			{ x: b, y: b0 + b1 * b }
		];
	}
	const bestSeg = $derived(fit ? segment(fit.b0, fit.b1) : []);
	const ownSeg = $derived(segment(ownB0, ownB1));

	let boxWidth = $state(0);
	const chartHeight = $derived(Math.round(Math.min(Math.max(boxWidth * 0.8, 300), 440)));

	const resOptions = $derived([
		{ value: 'off' as const, label: L.resOff },
		{ value: 'best' as const, label: L.resBest },
		{ value: 'own' as const, label: L.resOwn }
	]);
	const legendItems = $derived([
		{ label: L.legBest, color: 'var(--series-2)' },
		{ label: L.legOwn, color: 'var(--series-3)', dashed: true },
		...(showRes !== 'off' ? [{ label: L.legRes, color: 'var(--ink-2)' }] : [])
	]);
	const fmtNum = (v: number) => v.toLocaleString(lang);
	// Rounded the way it is displayed, so "− 0,0" never shows a sign for a value that displays as 0.
	const isNeg = (v: number) => Number(v.toFixed(1)) < 0;
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />
	<div class="own">
		<h3>{L.ownTitle}</h3>
		<div class="controls">
			<Slider
				label={L.b0}
				bind:value={ownB0}
				min={B0_RANGE[0]}
				max={B0_RANGE[1]}
				step={0.1}
				format={(v) => fmt(lang, v, 1)}
			/>
			<Slider
				label={L.b1}
				bind:value={ownB1}
				min={B1_RANGE[0]}
				max={B1_RANGE[1]}
				step={0.05}
				format={(v) => fmt(lang, v, 2)}
			/>
			<div class="field">
				<span class="label">{L.residuals}</span>
				<SegmentedControl label={L.residuals} options={resOptions} bind:value={showRes} />
			</div>
		</div>
		<div class="buttons">
			<Button onclick={snap} disabled={!fit}>{L.snap}</Button>
			<Button variant="primary" onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
			<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
		</div>
	</div>

	<div class="main">
		<div class="plot" bind:clientWidth={boxWidth}>
			<Chart label={L.scatter} height={chartHeight}>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear().domain(X_DOMAIN).range([0, innerWidth])}
					{@const y = scaleLinear().domain(Y_DOMAIN).range([innerHeight, 0])}
					<AxisY scale={y} {innerWidth} label={L.yAxis} grid format={fmtNum} />
					<AxisX scale={x} {innerHeight} label={L.xAxis} ticks={7} format={fmtNum} />
					{#if showRes !== 'off'}
						{@const b0 = showRes === 'best' ? fit?.b0 : ownB0}
						{@const b1 = showRes === 'best' ? fit?.b1 : ownB1}
						{#if b0 !== undefined && b1 !== undefined}
							{#each points as p, i (i)}
								{@const yh = Math.min(Y_DOMAIN[1], Math.max(Y_DOMAIN[0], b0 + b1 * p.x))}
								<line class="res" x1={x(p.x)} x2={x(p.x)} y1={y(p.y)} y2={y(yh)} />
							{/each}
						{/if}
					{/if}
					<Line points={ownSeg} xScale={x} yScale={y} color="var(--series-3)" dashed />
					<Line points={bestSeg} xScale={x} yScale={y} color="var(--series-2)" />
					<DraggablePoints
						bind:points
						xScale={x}
						yScale={y}
						{innerWidth}
						{innerHeight}
						stepX={0.1}
						stepY={0.1}
						addOnClick
						removable
						radius={6}
						describe={(p) => fill(L.point, { x: fmt(lang, p.x, 1), y: fmt(lang, p.y, 1) })}
					/>
				{/snippet}
			</Chart>
			<p class="hint">{L.hint}</p>
			<Legend items={legendItems} />
		</div>

		<div class="readout tabular" role="status">
			{#if fit}
				<div class="eq-label">{L.equation}</div>
				<div class="eq">
					{L.sales} ≈ {fmt(lang, fit.b0, 1)}
					{isNeg(fit.b1) ? '−' : '+'}
					{fmt(lang, Math.abs(fit.b1), 1)} · {L.spend}
				</div>
				<p class="note">
					{fill(fit.b1 < 0 ? L.slopeLess : L.slopeMore, { b: fmt(lang, Math.abs(fit.b1), 1) })}
				</p>
				<p class="note">{fill(L.interceptNote, { a: fmt(lang, fit.b0, 1) })}</p>

				<div class="eq-label">{L.r2}</div>
				<div class="r2">
					<span class="r2-num">{Number.isFinite(fit.r2) ? fmt(lang, fit.r2, 2) : '–'}</span>
					<div class="bar" aria-hidden="true">
						<div
							class="bar-fill"
							style:width="{Number.isFinite(fit.r2) ? Math.max(0, fit.r2) * 100 : 0}%"
						></div>
					</div>
				</div>
				{#if Number.isFinite(fit.r2)}
					<p class="note">{fill(L.r2Text, { p: fmt(lang, fit.r2 * 100, 0) })}</p>
				{/if}
				{#if points.length === 2}
					<p class="note warn">{L.perfect}</p>
				{/if}

				<div class="eq-label">{L.sseTitle}</div>
				<div class="sse">
					<div class="sse-row">
						<span>{L.sseBest}</span><strong>{fmt(lang, fit.sse, 1)}</strong>
						<div class="sbar">
							<div class="sfill best" style:width="{(fit.sse / sseMax) * 100}%"></div>
						</div>
					</div>
					<div class="sse-row">
						<span>{L.sseOwn}</span><strong>{fmt(lang, ownSse, 1)}</strong>
						<div class="sbar">
							<div class="sfill own" style:width="{(ownSse / sseMax) * 100}%"></div>
						</div>
					</div>
				</div>
				<p class="note">
					{tied ? L.sseTie : fill(L.sseDiff, { d: fmt(lang, diff, 1) })}
				</p>
			{:else}
				<p class="note">{L.needTwo}</p>
			{/if}
		</div>
	</div>
</div>

<PythonPanel code={python({ points, ownIntercept: ownB0, ownSlope: ownB1 })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.own h3 {
		font-size: 0.95rem;
		margin: 0 0 0.5rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
		margin-bottom: 0.75rem;
	}
	.field {
		display: grid;
		gap: 0.25rem;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.main {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(220px, 1fr);
		gap: 1rem 1.5rem;
		align-items: start;
	}
	.plot {
		min-width: 0;
	}
	.hint {
		margin: 0.25rem 0 0.5rem;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.res {
		stroke: var(--ink-2);
		stroke-width: 1.5;
	}
	.readout {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.8rem 1rem;
	}
	.eq-label {
		font-size: 0.85rem;
		color: var(--ink-2);
		margin-top: 0.6rem;
	}
	.eq-label:first-child {
		margin-top: 0;
	}
	.eq {
		font-size: 1.15rem;
		font-weight: 700;
	}
	.note {
		font-size: 0.85rem;
		color: var(--ink-2);
		margin: 0.25rem 0 0;
	}
	.note.warn {
		color: var(--ink);
		font-weight: 600;
	}
	.r2 {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.r2-num {
		font-size: 1.8rem;
		font-weight: 700;
		line-height: 1.1;
	}
	.bar,
	.sbar {
		flex: 1;
		height: 10px;
		border-radius: 5px;
		background: var(--grid);
		overflow: hidden;
	}
	.bar-fill {
		height: 100%;
		background: var(--series-2);
	}
	.sse {
		display: grid;
		gap: 0.3rem;
		margin-top: 0.2rem;
	}
	.sse-row {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.1rem 0.75rem;
		font-size: 0.9rem;
	}
	.sse-row .sbar {
		grid-column: 1 / -1;
		height: 6px;
	}
	.sfill {
		height: 100%;
	}
	.sfill.best {
		background: var(--series-2);
	}
	.sfill.own {
		background: var(--series-3);
	}
	@media (max-width: 720px) {
		.main {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
