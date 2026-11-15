<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { correlation, mean } from '#lib/stats/descriptive.ts';
	import { linearRegression } from '#lib/stats/regression.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const N = 200;
	const TOTAL_SD = 15;
	const LO = 40;
	const HI = 160;

	type View = 'top' | 'bottom' | 'both';
	type Role = 'top' | 'bottom' | 'treated' | 'control' | null;

	const text = {
		en: {
			scenario:
				'Weekly sales of 200 sales reps. Every rep has a stable skill; on top of that, luck is drawn fresh each week. Nothing about the reps changes between the two weeks.',
			luck: 'Share of luck',
			group: 'Selected group (top / bottom)',
			look: 'Look at',
			top: 'Top performers',
			bottom: 'Bottom performers',
			both: 'Both',
			intervention: 'Intervention for the bottom group',
			effect: 'True effect of the intervention',
			control: 'Show a randomised control group',
			controlOff: 'Show a randomised control group (needs the intervention)',
			xAxis: 'Sales in week 1',
			yAxis: 'Sales in week 2',
			others: 'other reps (small circle)',
			topLegend: 'top group (diamond)',
			bottomLegend: 'bottom group (triangle)',
			bottomTreated: 'bottom group, with intervention (triangle)',
			controlLegend: 'bottom group, control (square)',
			same: 'y = x: no change',
			fit: 'least-squares line',
			arrow: 'arrow: group mean, week 1 to week 2',
			chart:
				'Scatter plot of week-2 sales against week-1 sales for 200 reps, with the line y = x, the least-squares line and arrows from the week-1 mean to the week-2 mean of each selected group',
			resultTitle: 'What happened',
			corr: 'Correlation r between the weeks: {r} (from the luck share: {th})',
			slope: 'Slope of the least-squares line: {s}',
			overall: 'Mean of all 200 reps: week 1 {a}, week 2 {b}',
			colGroup: 'Group',
			colW1: 'Week 1',
			colW2: 'Week 2',
			colChange: 'Change',
			all: 'All reps',
			topRow: 'Top {k}',
			bottomRow: 'Bottom {k}',
			treatedRow: 'Bottom, intervention ({k})',
			controlRow: 'Bottom, control ({k})',
			naive: 'Naive before/after change of the intervention group: {d} (true effect: {e})',
			compare: 'Comparison with the control group in week 2: {d} (true effect: {e})',
			compareHint:
				'The control half also "improves" without any intervention. Only the difference between the halves is the effect of the intervention.',
			naiveHint:
				'Looks like the intervention works – but the bottom group would have improved anyway. Tick the control group to see how much.'
		},
		de: {
			scenario:
				'Wochenumsätze von 200 Vertriebsmitarbeitenden. Jede Person hat ein stabiles Können; dazu kommt in jeder Woche neu gezogenes Glück. An den Personen selbst ändert sich zwischen den beiden Wochen nichts.',
			luck: 'Glücksanteil',
			group: 'Ausgewählte Gruppe (oben / unten)',
			look: 'Betrachte',
			top: 'Beste',
			bottom: 'Schlechteste',
			both: 'Beide',
			intervention: 'Maßnahme für die untere Gruppe',
			effect: 'Wahrer Effekt der Maßnahme',
			control: 'Zufällige Kontrollgruppe zeigen',
			controlOff: 'Zufällige Kontrollgruppe zeigen (braucht die Maßnahme)',
			xAxis: 'Umsatz in Woche 1',
			yAxis: 'Umsatz in Woche 2',
			others: 'übrige Personen (kleiner Kreis)',
			topLegend: 'obere Gruppe (Raute)',
			bottomLegend: 'untere Gruppe (Dreieck)',
			bottomTreated: 'untere Gruppe, mit Maßnahme (Dreieck)',
			controlLegend: 'untere Gruppe, Kontrolle (Quadrat)',
			same: 'y = x: keine Veränderung',
			fit: 'Kleinste-Quadrate-Gerade',
			arrow: 'Pfeil: Gruppenmittel, Woche 1 zu Woche 2',
			chart:
				'Streudiagramm der Umsätze in Woche 2 gegen Woche 1 für 200 Personen, mit der Geraden y = x, der Kleinste-Quadrate-Geraden und Pfeilen vom Mittelwert in Woche 1 zum Mittelwert in Woche 2 für jede ausgewählte Gruppe',
			resultTitle: 'Was passiert ist',
			corr: 'Korrelation r zwischen den Wochen: {r} (aus dem Glücksanteil: {th})',
			slope: 'Steigung der Kleinste-Quadrate-Geraden: {s}',
			overall: 'Mittelwert aller 200 Personen: Woche 1 {a}, Woche 2 {b}',
			colGroup: 'Gruppe',
			colW1: 'Woche 1',
			colW2: 'Woche 2',
			colChange: 'Veränderung',
			all: 'Alle',
			topRow: 'Beste {k}',
			bottomRow: 'Schlechteste {k}',
			treatedRow: 'Untere, Maßnahme ({k})',
			controlRow: 'Untere, Kontrolle ({k})',
			naive: 'Naive Vorher-nachher-Veränderung der Maßnahmengruppe: {d} (wahrer Effekt: {e})',
			compare: 'Vergleich mit der Kontrollgruppe in Woche 2: {d} (wahrer Effekt: {e})',
			compareHint:
				'Auch die Kontrollhälfte „verbessert“ sich ohne jede Maßnahme. Nur der Unterschied zwischen den Hälften ist der Effekt der Maßnahme.',
			naiveHint:
				'Das sieht aus, als wirke die Maßnahme – aber die untere Gruppe hätte sich auch so verbessert. Schalte die Kontrollgruppe ein, um zu sehen, wie stark.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const num = (v: number, d = 1) => fmt(lang, v, d);
	const signed = (v: number, d = 1) => {
		const r = Math.round(Math.abs(v) * 10 ** d) / 10 ** d;
		return `${r === 0 ? '' : v > 0 ? '+' : '−'}${fmt(lang, r, d)}`;
	};

	let shareLuck = $state(50);
	let groupPct = $state(10);
	let view = $state<View>('both');
	let intervention = $state(false);
	let effect = $state(0);
	let control = $state(false);
	let seed = $state(11);

	const viewOptions = $derived(
		(['top', 'bottom', 'both'] as View[]).map((v) => ({ value: v, label: L[v] }))
	);
	const useControl = $derived(intervention && control);

	// Standard normal draws per seed, so the sliders rescale the same cloud instead of redrawing it.
	const draws = $derived.by(() => {
		const rng = createRng(seed);
		const col = (f: () => number) => Array.from({ length: N }, f);
		return {
			skill: col(() => rng.normal()),
			luck1: col(() => rng.normal()),
			luck2: col(() => rng.normal()),
			order: col(() => rng.next())
		};
	});

	const sim = $derived.by(() => {
		const sdSkill = TOTAL_SD * Math.sqrt(1 - shareLuck / 100);
		const sdLuck = TOTAL_SD * Math.sqrt(shareLuck / 100);
		const w1 = draws.skill.map((z, i) => 100 + sdSkill * z + sdLuck * draws.luck1[i]);
		const w2 = draws.skill.map((z, i) => 100 + sdSkill * z + sdLuck * draws.luck2[i]);
		const k = Math.round((N * groupPct) / 100);
		const idx = w1.map((_, i) => i).sort((a, b) => w1[a] - w1[b]);
		const bottom = idx.slice(0, k);
		const top = idx.slice(N - k);
		const shuffled = [...bottom].sort((a, b) => draws.order[a] - draws.order[b]);
		const treated = useControl ? shuffled.slice(0, k >> 1) : bottom;
		const controls = useControl ? shuffled.slice(k >> 1) : [];
		if (intervention) for (const i of treated) w2[i] += effect;
		const role: Role[] = w1.map(() => null);
		for (const i of top) role[i] = 'top';
		for (const i of bottom) role[i] = 'bottom';
		if (intervention) {
			for (const i of treated) role[i] = 'treated';
			for (const i of controls) role[i] = 'control';
		}
		const avg = (ids: number[], w: number[]) => mean(ids.map((i) => w[i]));
		const fit = linearRegression([w1], w2);
		const row = (ids: number[]) => ({ n: ids.length, a: avg(ids, w1), b: avg(ids, w2) });
		return {
			w1,
			w2,
			role,
			k,
			r: correlation(w1, w2),
			intercept: fit.coefficients[0],
			slope: fit.coefficients[1],
			all: { a: mean(w1), b: mean(w2) },
			top: row(top),
			bottom: row(bottom),
			treated: row(treated),
			controls: controls.length ? row(controls) : null
		};
	});

	const showTop = $derived(view !== 'bottom');
	const showBottom = $derived(view !== 'top' || intervention);

	interface Group {
		key: string;
		name: string;
		m: { n: number; a: number; b: number };
		color: string;
	}
	const groups = $derived.by<Group[]>(() => {
		const out: Group[] = [];
		if (showTop)
			out.push({
				key: 'top',
				name: fill(L.topRow, { k: sim.k }),
				m: sim.top,
				color: 'var(--series-1)'
			});
		if (showBottom) {
			if (intervention) {
				out.push({
					key: 'treated',
					name: fill(L.treatedRow, { k: sim.treated.n }),
					m: sim.treated,
					color: 'var(--series-2)'
				});
				if (sim.controls)
					out.push({
						key: 'control',
						name: fill(L.controlRow, { k: sim.controls.n }),
						m: sim.controls,
						color: 'var(--series-3)'
					});
			} else
				out.push({
					key: 'bottom',
					name: fill(L.bottomRow, { k: sim.k }),
					m: sim.bottom,
					color: 'var(--series-2)'
				});
		}
		return out;
	});

	const legendItems = $derived([
		{ label: L.others, color: 'var(--muted)', kind: 'dot' as const },
		...(showTop ? [{ label: L.topLegend, color: 'var(--series-1)', kind: 'dot' as const }] : []),
		...(showBottom
			? [
					{
						label: intervention ? L.bottomTreated : L.bottomLegend,
						color: 'var(--series-2)',
						kind: 'dot' as const
					}
				]
			: []),
		...(showBottom && sim.controls
			? [{ label: L.controlLegend, color: 'var(--series-3)', kind: 'dot' as const }]
			: []),
		{ label: L.same, color: 'var(--ink-2)', dashed: true },
		{ label: L.fit, color: 'var(--ink)' }
	]);

	const naive = $derived(sim.treated.b - sim.treated.a);
	const diff = $derived(sim.controls ? sim.treated.b - sim.controls.b : 0);

	const M = { top: 12, right: 16, bottom: 44, left: 60 };
	const diamond = (cx: number, cy: number, r: number) =>
		`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`;
	const triangle = (cx: number, cy: number, r: number) =>
		`${cx},${cy - r} ${cx + r},${cy + r * 0.8} ${cx - r},${cy + r * 0.8}`;
	const order: Role[] = ['top', 'bottom', 'treated', 'control'];
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>
	<div class="controls">
		<Slider
			label={L.luck}
			bind:value={shareLuck}
			min={0}
			max={100}
			step={5}
			format={(v) => `${v} %`}
		/>
		<Slider
			label={L.group}
			bind:value={groupPct}
			min={5}
			max={30}
			step={5}
			format={(v) => `${v} %`}
		/>
		<div class="seg">
			<span class="label">{L.look}</span>
			<SegmentedControl label={L.look} options={viewOptions} bind:value={view} />
		</div>
	</div>
	<div class="controls">
		<div class="stack">
			<label class="check">
				<input type="checkbox" bind:checked={intervention} />
				<span>{L.intervention}</span>
			</label>
			{#if intervention}
				<Slider
					label={L.effect}
					bind:value={effect}
					min={-10}
					max={10}
					step={1}
					format={(v) => signed(v, 0)}
				/>
			{/if}
		</div>
		<label class="check" class:disabled={!intervention}>
			<input type="checkbox" bind:checked={control} disabled={!intervention} />
			<span>{intervention ? L.control : L.controlOff}</span>
		</label>
	</div>
	<div class="buttons">
		<Button variant="primary" onclick={() => (seed = randomSeed())}>
			{t(lang, 'controls.newSeed')}
		</Button>
	</div>

	<div class="legend"><Legend items={legendItems} /></div>

	<Chart label={L.chart} height={420} margin={M}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([LO, HI]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([LO, HI]).range([innerHeight, 0])}
			<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => String(v)} />
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => String(v)} />
			<Line
				points={[
					{ x: LO, y: LO },
					{ x: HI, y: HI }
				]}
				xScale={x}
				yScale={y}
				color="var(--ink-2)"
				dashed
				width={1.5}
			/>
			{#each sim.w1 as v, i (i)}
				{#if sim.role[i] === null || (sim.role[i] === 'top' && !showTop) || (sim.role[i] === 'bottom' && !showBottom)}
					<circle
						cx={x(v)}
						cy={y(sim.w2[i])}
						r="3"
						fill="var(--muted)"
						fill-opacity="0.55"
						stroke="none"
					/>
				{/if}
			{/each}
			<Line
				points={[
					{ x: LO, y: sim.intercept + sim.slope * LO },
					{ x: HI, y: sim.intercept + sim.slope * HI }
				]}
				xScale={x}
				yScale={y}
				color="var(--ink)"
				width={2}
			/>
			{#each order as r (r)}
				{#each sim.w1 as v, i (i)}
					{#if sim.role[i] === r && (r === 'top' ? showTop : showBottom)}
						{@const cx = x(v)}
						{@const cy = y(sim.w2[i])}
						{#if r === 'top'}
							<polygon
								points={diamond(cx, cy, 6)}
								fill="var(--series-1)"
								fill-opacity="0.85"
								stroke="var(--surface)"
								stroke-width="1"
							/>
						{:else if r === 'control'}
							<rect
								x={cx - 4.5}
								y={cy - 4.5}
								width="9"
								height="9"
								fill="var(--series-3)"
								fill-opacity="0.85"
								stroke="var(--surface)"
								stroke-width="1"
							/>
						{:else}
							<polygon
								points={triangle(cx, cy, 6)}
								fill="var(--series-2)"
								fill-opacity="0.85"
								stroke="var(--surface)"
								stroke-width="1"
							/>
						{/if}
					{/if}
				{/each}
			{/each}
			{#each groups as g (g.key)}
				{@const gx = x(g.m.a)}
				{@const y0 = y(g.m.a)}
				{@const y1 = y(g.m.b)}
				{@const dir = Math.sign(y1 - y0)}
				{#if Math.abs(y1 - y0) > 12}
					<line
						x1={gx}
						x2={gx}
						y1={y0}
						y2={y1 - dir * 9}
						stroke={g.color}
						stroke-width="3"
						stroke-linecap="round"
					/>
					<polygon
						points="{gx},{y1} {gx - 6},{y1 - dir * 11} {gx + 6},{y1 - dir * 11}"
						fill={g.color}
					/>
				{/if}
				<circle cx={gx} cy={y0} r="5" fill="var(--surface)" stroke={g.color} stroke-width="2.5" />
				<circle cx={gx} cy={y1} r="5" fill={g.color} stroke="var(--ink)" stroke-width="1.5" />
			{/each}
		{/snippet}
	</Chart>
	<p class="hint">{L.arrow}</p>

	<section>
		<h3>{L.resultTitle}</h3>
		<ul class="readout">
			<li>{fill(L.corr, { r: num(sim.r, 2), th: num(1 - shareLuck / 100, 2) })}</li>
			<li>{fill(L.slope, { s: num(sim.slope, 2) })}</li>
			<li>{fill(L.overall, { a: num(sim.all.a), b: num(sim.all.b) })}</li>
		</ul>
		<div class="table-wrap">
			<table class="tabular">
				<thead>
					<tr>
						<th>{L.colGroup}</th><th>{L.colW1}</th><th>{L.colW2}</th><th>{L.colChange}</th>
					</tr>
				</thead>
				<tbody>
					{#each groups as g (g.key)}
						<tr>
							<th scope="row">{g.name}</th>
							<td>{num(g.m.a)}</td>
							<td>{num(g.m.b)}</td>
							<td>{signed(g.m.b - g.m.a)}</td>
						</tr>
					{/each}
					<tr>
						<th scope="row">{L.all}</th>
						<td>{num(sim.all.a)}</td>
						<td>{num(sim.all.b)}</td>
						<td>{signed(sim.all.b - sim.all.a)}</td>
					</tr>
				</tbody>
			</table>
		</div>
		{#if intervention}
			<ul class="readout">
				<li>{fill(L.naive, { d: signed(naive), e: signed(effect) })}</li>
				{#if sim.controls}
					<li>{fill(L.compare, { d: signed(diff), e: signed(effect) })}</li>
				{/if}
			</ul>
			<p class="hint">{sim.controls ? L.compareHint : L.naiveHint}</p>
		{/if}
	</section>
</div>

<PythonPanel
	code={python({ shareLuck, groupPct, intervention, effect, control: useControl, seed })}
/>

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
	.seg,
	.stack {
		display: grid;
		gap: 0.5rem;
		justify-items: start;
	}
	.stack {
		justify-items: stretch;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.buttons {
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
	.check.disabled {
		color: var(--ink-2);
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
	.readout {
		margin: 0;
		padding-left: 1.2rem;
		font-size: 0.9rem;
		display: grid;
		gap: 0.2rem;
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		text-align: left;
		padding: 0.35rem 0.6rem;
		border-bottom: 1px solid var(--border);
		white-space: nowrap;
	}
	thead th {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	tbody th {
		font-weight: 600;
	}
</style>
