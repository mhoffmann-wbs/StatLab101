<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { linearRegression, logisticRegression } from '#lib/stats/regression.ts';
	import { randomSeed } from '#lib/stats/rng.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import DraggablePoints from '#lib/viz/DraggablePoints.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';
	import { DEFAULT_POINTS, X_DOMAIN, generatePoints, logLikelihood, type Pt } from './data.ts';

	const Y_DOMAIN: [number, number] = [-0.3, 1.3];
	const B0_RANGE = [-12, 4] as const;
	const B1_RANGE = [-0.5, 1.5] as const;
	const DEFAULT_OWN = { b0: -2, b1: 0.2 };

	const text = {
		en: {
			scenario:
				'Did a visitor buy something (top row, 1) or not (bottom row, 0), depending on the minutes spent on the site? Drag a dot sideways to change the time, drag it up or down to switch its row, click empty space to add a visitor, double-click a dot to remove it.',
			straight: 'Compare with a straight line',
			own: 'Fit it yourself',
			ownTitle: 'Your own curve',
			b0: 'Intercept b₀',
			b1: 'Slope b₁',
			best: 'Show best fit',
			newData: 'New data',
			reset: 'Reset',
			atX: 'Predict at (minutes)',
			xAxis: 'Minutes on the site',
			yAxis: 'Probability of buying',
			rowYes: 'bought (1)',
			rowNo: 'did not buy (0)',
			chart:
				'Scatter of {n} visitors: minutes on the site against whether they bought, with fitted curves. Each dot can be moved.',
			point: '{y}, {x} minutes',
			yes: 'bought',
			no: 'did not buy',
			legendFit: 'logistic fit (maximum likelihood)',
			legendOwn: 'your curve',
			legendLine: 'straight line (least squares)',
			legend50: 'p = 0.5',
			legendDots: 'visitors',
			sepTitle: 'No finite best fit',
			sepText:
				'The two classes are perfectly separated: every buyer stayed longer than every non-buyer. Then the likelihood keeps growing as the curve gets steeper, and the best "curve" is a step with b₁ → ∞. Drag a dot across the gap to bring the classes back to overlap.',
			oneClass: 'Both classes are needed for a fit: at least one buyer and one non-buyer.',
			rB0: 'Intercept b₀ (± SE)',
			rB1: 'Slope b₁ (± SE)',
			rOr: 'Odds ratio per minute, e^b₁',
			rOr5: 'Odds ratio per 5 minutes',
			rHalf: '50 % point, −b₀ / b₁',
			rPred: 'P(buy) after {x} min',
			rLl: 'Log-likelihood',
			minutes: '{v} min',
			orNote:
				'Each extra minute multiplies the odds of buying by {or}. That is a factor on the odds p / (1 − p), not on the probability.',
			orNoteNeg:
				'Each extra minute multiplies the odds of buying by {or}, so the odds shrink with time.',
			lineNote:
				'The straight line predicts {a} at 0 minutes and {b} at 20 minutes, which are not probabilities.',
			ownLl: 'Log-likelihood of your curve',
			maxLl: 'Maximum log-likelihood',
			gap: 'Gap to the maximum',
			noMax: 'none (no finite maximum)',
			ownHint: 'The closer your log-likelihood gets to the maximum, the better your curve fits.'
		},
		de: {
			scenario:
				'Hat ein Besucher etwas gekauft (obere Reihe, 1) oder nicht (untere Reihe, 0), abhängig von den Minuten auf der Seite? Zieh einen Punkt zur Seite, um die Zeit zu ändern, zieh ihn nach oben oder unten, um die Reihe zu wechseln, klick auf freie Fläche, um einen Besucher hinzuzufügen, und doppelklick auf einen Punkt, um ihn zu entfernen.',
			straight: 'Mit einer Geraden vergleichen',
			own: 'Selbst anpassen',
			ownTitle: 'Deine eigene Kurve',
			b0: 'Achsenabschnitt b₀',
			b1: 'Steigung b₁',
			best: 'Beste Anpassung zeigen',
			newData: 'Neue Daten',
			reset: 'Zurücksetzen',
			atX: 'Vorhersage bei (Minuten)',
			xAxis: 'Minuten auf der Seite',
			yAxis: 'Kaufwahrscheinlichkeit',
			rowYes: 'gekauft (1)',
			rowNo: 'nicht gekauft (0)',
			chart:
				'Streudiagramm von {n} Besuchern: Minuten auf der Seite gegen die Frage, ob sie gekauft haben, mit angepassten Kurven. Jeder Punkt lässt sich verschieben.',
			point: '{y}, {x} Minuten',
			yes: 'gekauft',
			no: 'nicht gekauft',
			legendFit: 'logistische Anpassung (Maximum Likelihood)',
			legendOwn: 'deine Kurve',
			legendLine: 'Gerade (kleinste Quadrate)',
			legend50: 'p = 0,5',
			legendDots: 'Besucher',
			sepTitle: 'Keine endliche beste Anpassung',
			sepText:
				'Die beiden Klassen sind perfekt getrennt: Jeder Käufer blieb länger als jeder Nichtkäufer. Dann wächst die Likelihood immer weiter, je steiler die Kurve wird, und die „beste Kurve“ ist eine Stufe mit b₁ → ∞. Zieh einen Punkt über die Lücke, damit sich die Klassen wieder überlappen.',
			oneClass:
				'Für eine Anpassung braucht es beide Klassen: mindestens einen Käufer und einen Nichtkäufer.',
			rB0: 'Achsenabschnitt b₀ (± SE)',
			rB1: 'Steigung b₁ (± SE)',
			rOr: 'Odds Ratio pro Minute, e^b₁',
			rOr5: 'Odds Ratio pro 5 Minuten',
			rHalf: '50-%-Punkt, −b₀ / b₁',
			rPred: 'P(Kauf) nach {x} Min.',
			rLl: 'Log-Likelihood',
			minutes: '{v} Min.',
			orNote:
				'Jede zusätzliche Minute multipliziert die Odds für einen Kauf mit {or}. Das ist ein Faktor auf die Odds p / (1 − p), nicht auf die Wahrscheinlichkeit.',
			orNoteNeg:
				'Jede zusätzliche Minute multipliziert die Odds für einen Kauf mit {or}, die Odds sinken also mit der Zeit.',
			lineNote:
				'Die Gerade sagt bei 0 Minuten {a} und bei 20 Minuten {b} vorher, und das sind keine Wahrscheinlichkeiten.',
			ownLl: 'Log-Likelihood deiner Kurve',
			maxLl: 'Maximale Log-Likelihood',
			gap: 'Abstand zum Maximum',
			noMax: 'keins (kein endliches Maximum)',
			ownHint: 'Je näher deine Log-Likelihood am Maximum liegt, desto besser passt deine Kurve.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const num = (v: number, d = 2) => fmt(lang, v, d);

	let points = $state<Pt[]>(DEFAULT_POINTS.map((p) => ({ ...p })));
	let showLine = $state(false);
	let showOwn = $state(false);
	let ownB0 = $state(DEFAULT_OWN.b0);
	let ownB1 = $state(DEFAULT_OWN.b1);
	let at = $state(8);

	const xs = $derived(points.map((p) => p.x));
	const ys = $derived(points.map((p) => p.y));
	const nYes = $derived(ys.filter((v) => v === 1).length);
	const bothClasses = $derived(nYes > 0 && nYes < points.length);

	// Perfect separation (or an unstable fit) throws: then there is no finite best curve.
	const fit = $derived.by(() => {
		if (!bothClasses) return null;
		try {
			return logisticRegression(xs, ys);
		} catch {
			return null;
		}
	});
	const lin = $derived.by(() => {
		if (points.length < 3 || new Set(xs).size < 2) return null;
		const r = linearRegression([xs], ys);
		return { a: r.coefficients[0], b: r.coefficients[1] };
	});
	const ownLl = $derived(logLikelihood(points, ownB0, ownB1));

	const sigmoid = (v: number) => 1 / (1 + Math.exp(-v));
	const grid = Array.from({ length: 101 }, (_, i) => X_DOMAIN[0] + (i / 100) * X_DOMAIN[1]);
	const curve = (b0: number, b1: number) => grid.map((x) => ({ x, y: sigmoid(b0 + b1 * x) }));
	const fitCurve = $derived(fit ? curve(fit.intercept, fit.slope) : []);
	const ownCurve = $derived(curve(ownB0, ownB1));
	// The straight line, cut off where it leaves the plotted y range.
	const lineSeg = $derived.by(() => {
		if (!lin) return [];
		const [lo, hi] = Y_DOMAIN;
		let x0 = X_DOMAIN[0];
		let x1 = X_DOMAIN[1];
		if (lin.b !== 0) {
			const xa = (lo - lin.a) / lin.b;
			const xb = (hi - lin.a) / lin.b;
			x0 = Math.max(x0, Math.min(xa, xb));
			x1 = Math.min(x1, Math.max(xa, xb));
		} else if (lin.a < lo || lin.a > hi) return [];
		if (x0 >= x1) return [];
		return [x0, x1].map((x) => ({ x, y: lin.a + lin.b * x }));
	});

	const half = $derived(fit && Math.abs(fit.slope) > 1e-9 ? -fit.intercept / fit.slope : null);
	const orPer = $derived(fit ? Math.exp(fit.slope) : null);
	const orPer5 = $derived(fit ? Math.exp(5 * fit.slope) : null);

	function showBest() {
		if (!fit) return;
		const c = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));
		ownB0 = Number(c(fit.intercept, B0_RANGE).toFixed(1));
		ownB1 = Number(c(fit.slope, B1_RANGE).toFixed(2));
	}
	function newData() {
		points = generatePoints(randomSeed());
	}
	function reset() {
		points = DEFAULT_POINTS.map((p) => ({ ...p }));
		ownB0 = DEFAULT_OWN.b0;
		ownB1 = DEFAULT_OWN.b1;
		at = 8;
	}

	const legendItems = $derived([
		{ label: L.legendDots, color: 'var(--series-1)', kind: 'dot' as const },
		...(fit ? [{ label: L.legendFit, color: 'var(--series-2)' }] : []),
		...(showOwn ? [{ label: L.legendOwn, color: 'var(--series-3)' }] : []),
		...(showLine && lin ? [{ label: L.legendLine, color: 'var(--ink-2)', dashed: true }] : []),
		{ label: L.legend50, color: 'var(--muted)', dashed: true }
	]);
	const minus = (v: number) => num(v, 2);
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>

	<div class="checks">
		<label class="check">
			<input type="checkbox" bind:checked={showLine} />
			<span>{L.straight}</span>
		</label>
		<label class="check">
			<input type="checkbox" bind:checked={showOwn} />
			<span>{L.own}</span>
		</label>
	</div>

	{#if showOwn}
		<div class="own">
			<h3>{L.ownTitle}</h3>
			<div class="controls">
				<Slider
					label={L.b0}
					bind:value={ownB0}
					min={B0_RANGE[0]}
					max={B0_RANGE[1]}
					step={0.1}
					format={(v) => num(v, 1)}
				/>
				<Slider
					label={L.b1}
					bind:value={ownB1}
					min={B1_RANGE[0]}
					max={B1_RANGE[1]}
					step={0.01}
					format={(v) => num(v, 2)}
				/>
				<div>
					<Button onclick={showBest} disabled={!fit}>{L.best}</Button>
				</div>
			</div>
			<dl class="ll tabular" role="status">
				<div>
					<dt>{L.ownLl}</dt>
					<dd class="own-ink">{num(ownLl)}</dd>
				</div>
				<div>
					<dt>{L.maxLl}</dt>
					<dd>{fit ? num(fit.logLikelihood) : L.noMax}</dd>
				</div>
				{#if fit}
					<div>
						<dt>{L.gap}</dt>
						<dd>{num(fit.logLikelihood - ownLl)}</dd>
					</div>
				{/if}
			</dl>
			<p class="note">{L.ownHint}</p>
		</div>
	{/if}

	<div class="main">
		<div class="plot">
			<Chart label={fill(L.chart, { n: points.length })} height={320}>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear().domain(X_DOMAIN).range([0, innerWidth])}
					{@const y = scaleLinear().domain(Y_DOMAIN).range([innerHeight, 0])}
					<AxisY
						scale={y}
						{innerWidth}
						label={L.yAxis}
						tickValues={[0, 0.25, 0.5, 0.75, 1]}
						format={(v) => num(v, 2)}
					/>
					<AxisX scale={x} {innerHeight} label={L.xAxis} ticks={10} format={(v) => String(v)} />
					<text class="row-label" x={6} y={y(1.17)}>{L.rowYes}</text>
					<text class="row-label" x={6} y={y(-0.17)}>{L.rowNo}</text>
					<RuleY value={0.5} yScale={y} {innerWidth} color="var(--muted)" />
					{#if fit && half !== null && half >= X_DOMAIN[0] && half <= X_DOMAIN[1]}
						<RuleX value={half} xScale={x} {innerHeight} color="var(--series-2-ink)" />
					{/if}
					{#if showLine}
						<Line points={lineSeg} xScale={x} yScale={y} color="var(--ink-2)" dashed />
					{/if}
					{#if fit}
						<Line points={fitCurve} xScale={x} yScale={y} color="var(--series-2)" width={3} />
						<circle
							class="pred"
							cx={x(at)}
							cy={y(fit.predict(at))}
							r={5}
							fill="var(--surface)"
							stroke="var(--series-2-ink)"
							stroke-width="2.5"
						/>
					{/if}
					{#if showOwn}
						<Line points={ownCurve} xScale={x} yScale={y} color="var(--series-3)" width={2.5} />
					{/if}
					<DraggablePoints
						bind:points
						xScale={x}
						yScale={scaleLinear().domain(Y_DOMAIN).range([innerHeight, 0])}
						{innerWidth}
						{innerHeight}
						stepX={0.5}
						stepY={1}
						addOnClick
						removable
						radius={6}
						describe={(p) => fill(L.point, { y: p.y ? L.yes : L.no, x: num(p.x, 1) })}
					/>
				{/snippet}
			</Chart>
			<Legend items={legendItems} />
			<div class="predict">
				<Slider
					label={L.atX}
					bind:value={at}
					min={X_DOMAIN[0]}
					max={X_DOMAIN[1]}
					step={0.5}
					format={(v) => num(v, 1)}
				/>
			</div>
			<div class="buttons">
				<Button variant="primary" onclick={newData}>{L.newData}</Button>
				<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
			</div>
		</div>

		<div class="readout tabular" role="status">
			{#if fit && orPer !== null && orPer5 !== null}
				<dl>
					<div>
						<dt>{L.rB0}</dt>
						<dd>{minus(fit.intercept)} ± {num(fit.standardErrors[0])}</dd>
					</div>
					<div>
						<dt>{L.rB1}</dt>
						<dd>{minus(fit.slope)} ± {num(fit.standardErrors[1])}</dd>
					</div>
					<div>
						<dt>{L.rOr}</dt>
						<dd>{num(orPer)}</dd>
					</div>
					<div>
						<dt>{L.rOr5}</dt>
						<dd>{num(orPer5)}</dd>
					</div>
					<div>
						<dt>{L.rHalf}</dt>
						<dd>{half === null ? '–' : fill(L.minutes, { v: num(half, 1) })}</dd>
					</div>
					<div>
						<dt>{fill(L.rPred, { x: num(at, 1) })}</dt>
						<dd>{num(fit.predict(at) * 100, 1)} %</dd>
					</div>
					<div>
						<dt>{L.rLl}</dt>
						<dd>{num(fit.logLikelihood)}</dd>
					</div>
				</dl>
				<p class="note">
					{fill(fit.slope >= 0 ? L.orNote : L.orNoteNeg, { or: num(orPer) })}
				</p>
			{:else if !bothClasses}
				<p class="note warn">{L.oneClass}</p>
			{:else}
				<p class="warn-title">{L.sepTitle}</p>
				<p class="note">{L.sepText}</p>
			{/if}
			{#if showLine && lin}
				<p class="note">
					{fill(L.lineNote, { a: num(lin.a), b: num(lin.a + lin.b * 20) })}
				</p>
			{/if}
		</div>
	</div>
</div>

<PythonPanel code={python({ points, at })} />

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
	.own {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.8rem 1rem;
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
	.ll {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.5rem;
	}
	.ll dt {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.ll dd {
		margin: 0;
		font-weight: 600;
		font-size: 1.05rem;
	}
	.own-ink {
		color: var(--ink);
		border-bottom: 3px solid var(--series-3);
	}
	.main {
		display: grid;
		grid-template-columns: minmax(0, 1.6fr) minmax(220px, 1fr);
		gap: 1rem 1.5rem;
		align-items: start;
	}
	.plot {
		min-width: 0;
		display: grid;
		gap: 0.6rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.row-label {
		font-size: 0.8rem;
		font-weight: 600;
		fill: var(--ink-2);
	}
	.readout {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.8rem 1rem;
	}
	.readout dl {
		margin: 0;
		display: grid;
		gap: 0.5rem;
	}
	.readout dt {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.readout dd {
		margin: 0;
		font-size: 1.1rem;
		font-weight: 600;
	}
	.note {
		font-size: 0.85rem;
		color: var(--ink-2);
		margin: 0.6rem 0 0;
	}
	.note.warn,
	.warn-title {
		color: var(--ink);
		font-weight: 600;
	}
	.warn-title {
		margin: 0;
	}
	@media (max-width: 720px) {
		.main {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
