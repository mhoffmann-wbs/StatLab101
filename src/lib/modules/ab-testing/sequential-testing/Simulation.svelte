<script lang="ts">
	import { untrack } from 'svelte';
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { twoProportionZTest } from '#lib/stats/tests.ts';
	import { sampleSizeTwoProportions } from '#lib/stats/power.ts';
	import { normal } from '#lib/stats/distributions.ts';
	import {
		boundaryCrossing,
		driftForPower,
		groupSequentialBounds,
		type BoundaryShape
	} from '#lib/stats/experiments.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Area from '#lib/viz/Area.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python, type Method } from './python';

	type Scenario = 'null' | 'lift';

	const ALPHA = 0.05;
	const STD_NORMAL = normal(0, 1);
	const Z_CRIT = STD_NORMAL.quantile(1 - ALPHA / 2);
	const MAX_EXPERIMENTS = 2000;
	const SHOWN_PATHS = 30;
	const Z_MAX = 5;
	const P_A = 0.1;
	const P_B = 0.11;
	const METHODS: Method[] = ['naive', 'pocock', 'obrien-fleming'];

	const text = {
		en: {
			looks: 'Number of looks (K)',
			method: 'Method',
			naive: 'Naive: p < 0.05 at every look',
			pocock: 'Pocock',
			obf: "O'Brien–Fleming",
			scenario: 'Scenario',
			scNull: 'No difference (A/A)',
			scLift: 'Real lift',
			run100: 'Run 100 experiments',
			run1000: 'Run 1,000',
			note: 'Baseline {a}, B = {b} in the lift scenario · up to {n} visitors per group, {k} equal batches',
			noteNull: 'Baseline {a} in both groups · up to {n} visitors per group, {k} equal batches',
			empty: 'Run some experiments to see how the three methods behave on the same data.',
			pathsTitle: 'z paths of the first {n} experiments – {m}',
			zAxis: 'z (B − A)',
			xAxis: 'Share of the maximum sample size',
			legendPath: 'z path, no stop',
			legendStop: 'crossed the boundary – stopped',
			legendBound: 'stopping boundary ±c',
			legendRef: '±1.96 (fixed test)',
			legendDot: 'stopped here',
			chartZ: 'z paths of simulated experiments with the stopping boundaries of the chosen method',
			barsTitle: 'All three methods on the same experiments',
			fp: 'False-positive rate',
			power: 'Power (share of experiments that stop and declare a winner)',
			avgN: 'Average sample size used (share of the maximum)',
			analytic: 'Theory: {v}',
			needs: 'needs about {f}× the sample for 80 % power',
			needsNone: 'needs no extra sample, but see the false-positive rate',
			chartBars: 'Simulated results for naive peeking, Pocock and O’Brien–Fleming boundaries',
			simulated: 'simulated',
			markerLegend: 'marker: value from theory',
			tableTitle: 'Boundaries per look – {m}',
			look: 'Look',
			zRow: 'z ≥',
			pRow: 'nominal p',
			tableLabel: 'Stopping boundary and equivalent p-value per look',
			ofN: '{k} of {n}',
			alphaRef: 'α = 5 %',
			approx:
				'Theory assumes z paths of a Brownian motion with drift = (p_B − p_A) / SE at the maximum sample size (unpooled SE); the simulation uses the pooled z-test on binomial counts, so small deviations are normal.'
		},
		de: {
			looks: 'Anzahl der Blicke (K)',
			method: 'Methode',
			naive: 'Naiv: p < 0,05 bei jedem Blick',
			pocock: 'Pocock',
			obf: 'O’Brien–Fleming',
			scenario: 'Szenario',
			scNull: 'Kein Unterschied (A/A)',
			scLift: 'Echter Effekt',
			run100: '100 Experimente durchführen',
			run1000: '1.000 durchführen',
			note: 'Basis {a}, B = {b} im Effekt-Szenario · bis zu {n} Besucher pro Gruppe, {k} gleich große Pakete',
			noteNull:
				'Basis {a} in beiden Gruppen · bis zu {n} Besucher pro Gruppe, {k} gleich große Pakete',
			empty:
				'Führe ein paar Experimente durch und sieh, wie sich die drei Methoden auf denselben Daten verhalten.',
			pathsTitle: 'z-Verläufe der ersten {n} Experimente – {m}',
			zAxis: 'z (B − A)',
			xAxis: 'Anteil der maximalen Stichprobe',
			legendPath: 'z-Verlauf, kein Stopp',
			legendStop: 'Grenze überschritten – gestoppt',
			legendBound: 'Stoppgrenze ±c',
			legendRef: '±1,96 (fester Test)',
			legendDot: 'hier gestoppt',
			chartZ: 'z-Verläufe simulierter Experimente mit den Stoppgrenzen der gewählten Methode',
			barsTitle: 'Alle drei Methoden auf denselben Experimenten',
			fp: 'Rate falscher Gewinner',
			power: 'Power (Anteil der Experimente, die stoppen und einen Gewinner melden)',
			avgN: 'Durchschnittlich verbrauchte Stichprobe (Anteil des Maximums)',
			analytic: 'Theorie: {v}',
			needs: 'braucht etwa {f}-mal so viele Besucher für 80 % Power',
			needsNone: 'braucht keine größere Stichprobe, aber sieh dir die Rate falscher Gewinner an',
			chartBars:
				'Simulierte Ergebnisse für naives Zwischendurch-Schauen sowie Pocock- und O’Brien–Fleming-Grenzen',
			simulated: 'simuliert',
			markerLegend: 'Markierung: Wert aus der Theorie',
			tableTitle: 'Grenzen pro Blick – {m}',
			look: 'Blick',
			zRow: 'z ≥',
			pRow: 'nominelles p',
			tableLabel: 'Stoppgrenze und äquivalenter p-Wert pro Blick',
			ofN: '{k} von {n}',
			alphaRef: 'α = 5 %',
			approx:
				'Die Theorie nimmt z-Verläufe einer Brownschen Bewegung mit Drift = (p_B − p_A) / SE bei maximaler Stichprobe an (SE ohne Pooling); die Simulation nutzt den gepoolten z-Test auf Binomialzahlen, kleine Abweichungen sind also normal.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const shortName = (m: Method) =>
		m === 'naive' ? (lang === 'en' ? 'Naive' : 'Naiv') : m === 'pocock' ? L.pocock : L.obf;
	const MAX_N = sampleSizeTwoProportions({ p1: P_A, p2: P_B });

	// Boundary computation is slow-ish (numerical integration), so memoise per (K, shape).
	// Plain (non-reactive) caches on purpose: they are filled inside $derived.
	/* eslint-disable svelte/prefer-svelte-reactivity */
	const boundsCache = new Map<string, number[]>();
	const needCache = new Map<string, number>();
	/* eslint-enable svelte/prefer-svelte-reactivity */
	const refDrift = driftForPower([Z_CRIT]);
	function boundsFor(m: Method, k: number): number[] {
		if (m === 'naive') return Array<number>(k).fill(Z_CRIT);
		const key = `${m}:${k}`;
		let b = boundsCache.get(key);
		if (!b) {
			b = groupSequentialBounds(k, m as BoundaryShape, ALPHA);
			boundsCache.set(key, b);
		}
		return b;
	}
	/** Sample-size inflation vs. a single fixed test to keep 80 % power. */
	function inflation(m: Method, k: number): number {
		const key = `${m}:${k}`;
		let f = needCache.get(key);
		if (f === undefined) {
			f = (driftForPower(boundsFor(m, k), 0.8) / refDrift) ** 2;
			needCache.set(key, f);
		}
		return f;
	}

	let K = $state(5);
	let method = $state<Method>('obrien-fleming');
	let scenario = $state<Scenario>('null');
	let seed = $state(42);

	// Every experiment is stored as its z path (index k-1 = after look k), so changing the method
	// re-evaluates exactly the same experiments.
	let paths = $state.raw<Float64Array[]>([]);
	let busy = $state(false);
	let rng: Rng = createRng(42);
	let version = 0;

	function clear() {
		version++;
		busy = false;
		paths = [];
		rng = createRng(seed);
	}
	$effect(() => {
		void [K, scenario];
		untrack(clear);
	});

	const batch = $derived(Math.ceil(MAX_N / K));
	const nMax = $derived(batch * K);
	const pBTrue = $derived(scenario === 'lift' ? P_B : P_A);

	function simulateOne(): Float64Array {
		const z = new Float64Array(K);
		let a = 0;
		let b = 0;
		for (let k = 1; k <= K; k++) {
			a += rng.binomial(batch, P_A);
			b += rng.binomial(batch, pBTrue);
			const n = k * batch;
			z[k - 1] = twoProportionZTest({ successesA: a, nA: n, successesB: b, nB: n }).z;
		}
		return z;
	}

	async function run(count: number) {
		if (busy) return;
		const v = version;
		busy = true;
		const target = Math.min(MAX_EXPERIMENTS, paths.length + count);
		while (paths.length < target && v === version) {
			const chunk: Float64Array[] = [];
			const upto = Math.min(target, paths.length + 100);
			for (let i = paths.length; i < upto; i++) chunk.push(simulateOne());
			paths = [...paths, ...chunk];
			await new Promise((r) => setTimeout(r));
		}
		if (v === version) busy = false;
	}
	function newRun() {
		seed = randomSeed();
		clear();
	}

	/** Index of the first look at which |z| reaches the boundary, or -1. */
	function firstHit(z: Float64Array, b: number[]) {
		for (let k = 0; k < z.length; k++) if (Math.abs(z[k]) >= b[k]) return k;
		return -1;
	}

	const n = $derived(paths.length);
	const allBounds = $derived({
		naive: boundsFor('naive', K),
		pocock: boundsFor('pocock', K),
		'obrien-fleming': boundsFor('obrien-fleming', K)
	});
	const drift = $derived(
		((P_B - P_A) * Math.sqrt(nMax)) / Math.sqrt(P_A * (1 - P_A) + P_B * (1 - P_B))
	);

	const results = $derived(
		METHODS.map((m) => {
			const b = allBounds[m];
			let hits = 0;
			let used = 0;
			for (const z of paths) {
				const k = firstHit(z, b);
				if (k >= 0) {
					hits++;
					used += (k + 1) / K;
				} else used += 1;
			}
			const theory = boundaryCrossing(b, scenario === 'lift' ? drift : 0);
			return {
				m,
				hits,
				rate: n ? hits / n : 0,
				used: n ? used / n : 0,
				theoryRate: theory.total,
				theoryUsed: theory.expectedFraction
			};
		})
	);

	const chosen = $derived(allBounds[method]);
	const shown = $derived(paths.slice(0, SHOWN_PATHS));
	const shownHits = $derived(shown.map((z) => firstHit(z, chosen)));

	const fpRows = $derived(results.map((r) => ({ m: r.m, v: r.rate, theory: r.theoryRate })));
	const powerRows = $derived(fpRows);
	const usedRows = $derived(results.map((r) => ({ m: r.m, v: r.used, theory: r.theoryUsed })));
	const hitsOf = (m: Method) => results.find((r) => r.m === m)!.hits;

	const methodOptions = $derived([
		{ value: 'naive' as const, label: L.naive },
		{ value: 'pocock' as const, label: L.pocock },
		{ value: 'obrien-fleming' as const, label: L.obf }
	]);
	const scenarioOptions = $derived([
		{ value: 'null' as const, label: L.scNull },
		{ value: 'lift' as const, label: L.scLift }
	]);
	const colorOf = (m: Method) =>
		m === 'naive' ? 'var(--series-2)' : m === 'pocock' ? 'var(--series-3)' : 'var(--series-1)';

	const nominalP = (z: number) => 2 * STD_NORMAL.sf(z);
	const fmtP = (p: number) => (p < 0.0001 ? `< ${fmt(lang, 0.0001, 4)}` : fmt(lang, p, 4));
	const barMaxFp = $derived(Math.max(0.12, ...fpRows.map((r) => Math.max(r.v, r.theory))) * 1.1);

	const xTicks = $derived(
		K <= 5
			? Array.from({ length: K }, (_, i) => (i + 1) / K)
			: [0.2, 0.4, 0.6, 0.8, 1].map((v) => v)
	);
</script>

<div class="panel sim">
	<div class="controls">
		<Slider label={L.looks} bind:value={K} min={1} max={20} step={1} format={(v) => String(v)} />
		<div class="seg">
			<span class="label">{L.scenario}</span>
			<SegmentedControl label={L.scenario} options={scenarioOptions} bind:value={scenario} />
		</div>
	</div>
	<div class="seg">
		<span class="label">{L.method}</span>
		<SegmentedControl label={L.method} options={methodOptions} bind:value={method} />
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={() => run(100)} disabled={busy || n >= MAX_EXPERIMENTS}>
			{L.run100}
		</Button>
		<Button onclick={() => run(1000)} disabled={busy || n >= MAX_EXPERIMENTS}>{L.run1000}</Button>
		<Button onclick={clear}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		<span class="note tabular"
			>{fill(scenario === 'lift' ? L.note : L.noteNull, {
				a: pct(P_A, 0),
				b: pct(P_B, 0),
				n: nMax.toLocaleString(lang),
				k: K
			})}</span
		>
	</div>

	<h3 class="title">
		{fill(L.pathsTitle, { n: Math.min(SHOWN_PATHS, n) || SHOWN_PATHS, m: shortName(method) })}
	</h3>
	<div class="legend-row">
		<Legend
			items={[
				{ label: L.legendPath, color: 'var(--ink-2)' },
				{ label: L.legendStop, color: 'var(--critical)' },
				{ label: L.legendBound, color: 'var(--critical)', dashed: true },
				{ label: L.legendRef, color: 'var(--axis)', dashed: true }
			]}
		/>
		<span class="dot-legend"
			><svg width="12" height="12" aria-hidden="true"
				><circle cx="6" cy="6" r="4.5" class="stop" /></svg
			>{L.legendDot}</span
		>
	</div>
	<Chart label={L.chartZ} height={290}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, 1]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([-Z_MAX, Z_MAX]).range([innerHeight, 0])}
			{@const clamp = (v: number) => Math.max(-Z_MAX, Math.min(Z_MAX, v))}
			{@const step = chosen.flatMap((b, k) => [
				{ x: k / K, y: Math.min(Z_MAX, b) },
				{ x: (k + 1) / K, y: Math.min(Z_MAX, b) }
			])}
			<AxisY
				scale={y}
				{innerWidth}
				label={L.zAxis}
				tickValues={[-4, -2, 0, 2, 4]}
				format={(v) => fmt(lang, v, 0)}
			/>
			<AxisX
				scale={x}
				{innerHeight}
				label={L.xAxis}
				tickValues={xTicks}
				format={(v) => `${fmt(lang, v * 100, 0)} %`}
			/>
			<Area
				data={step.map((p) => ({ x: p.x, y0: p.y, y1: Z_MAX }))}
				xScale={x}
				yScale={y}
				color="var(--critical)"
				opacity={0.12}
			/>
			<Area
				data={step.map((p) => ({ x: p.x, y0: -Z_MAX, y1: -p.y }))}
				xScale={x}
				yScale={y}
				color="var(--critical)"
				opacity={0.12}
			/>
			<RuleY value={Z_CRIT} yScale={y} {innerWidth} color="var(--axis)" />
			<RuleY value={-Z_CRIT} yScale={y} {innerWidth} color="var(--axis)" />
			<RuleY value={0} yScale={y} {innerWidth} dashed={false} color="var(--axis)" />
			{#each shown as z, i (i)}
				{#if shownHits[i] < 0}
					<Line
						points={[{ x: 0, y: 0 }, ...Array.from(z, (v, k) => ({ x: (k + 1) / K, y: clamp(v) }))]}
						xScale={x}
						yScale={y}
						color="var(--ink-2)"
						width={1}
					/>
				{/if}
			{/each}
			{#each shown as z, i (i)}
				{#if shownHits[i] >= 0}
					<Line
						points={[
							{ x: 0, y: 0 },
							...Array.from(z.subarray(0, shownHits[i] + 1), (v, k) => ({
								x: (k + 1) / K,
								y: clamp(v)
							}))
						]}
						xScale={x}
						yScale={y}
						color="var(--critical)"
						width={1.6}
					/>
				{/if}
			{/each}
			<Line points={step} xScale={x} yScale={y} color="var(--critical)" width={2} dashed />
			<Line
				points={step.map((p) => ({ x: p.x, y: -p.y }))}
				xScale={x}
				yScale={y}
				color="var(--critical)"
				width={2}
				dashed
			/>
			{#each shown as z, i (i)}
				{#if shownHits[i] >= 0}
					<circle
						cx={x((shownHits[i] + 1) / K)}
						cy={y(clamp(z[shownHits[i]]))}
						r={4}
						class="stop"
					/>
				{/if}
			{/each}
		{/snippet}
	</Chart>
	<h3 class="title">{L.tableTitle.replace('{m}', shortName(method))}</h3>
	<div class="table-wrap">
		<table class="tabular" aria-label={L.tableLabel}>
			<thead>
				<tr>
					<th scope="col">{L.look}</th>
					{#each chosen, k (k)}<th scope="col">{k + 1}</th>{/each}
				</tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row">{L.zRow}</th>
					{#each chosen as b, k (k)}<td>{fmt(lang, b, 2)}</td>{/each}
				</tr>
				<tr>
					<th scope="row">{L.pRow}</th>
					{#each chosen as b, k (k)}<td>{fmtP(nominalP(b))}</td>{/each}
				</tr>
			</tbody>
		</table>
	</div>

	<h3 class="title">{L.barsTitle}</h3>
	{#if n === 0}
		<p class="empty" role="status">{L.empty}</p>
	{:else}
		<div class="bars tabular" role="img" aria-label={L.chartBars}>
			{#snippet block(
				title: string,
				rows: { m: Method; v: number; theory: number }[],
				max: number,
				ref: number | null,
				withNeeds: boolean
			)}
				<div class="block">
					<div class="block-title">{title}</div>
					{#each rows as r (r.m)}
						<div class="bar-row">
							<div class="bar-head">
								<span>{shortName(r.m)}</span>
								<span class="val"
									><strong>{pct(r.v)}</strong> · {fill(L.analytic, { v: pct(r.theory) })}</span
								>
							</div>
							<div class="track">
								<div
									class="fill"
									style:width="{(r.v / max) * 100}%"
									style:background={colorOf(r.m)}
								></div>
								<div class="theory" style:left="{(r.theory / max) * 100}%"></div>
								{#if ref !== null}<div class="ref" style:left="{(ref / max) * 100}%"></div>{/if}
							</div>
							{#if withNeeds && r.m !== 'naive'}
								<div class="sub">
									{#if K === 1}{L.needsNone}{:else}{fill(L.needs, {
											f: fmt(lang, inflation(r.m, K), 2)
										})}{/if}
								</div>
							{/if}
						</div>
					{/each}
				</div>
			{/snippet}
			{#if scenario === 'null'}
				{@render block(L.fp, fpRows, barMaxFp, ALPHA, false)}
			{:else}
				{@render block(L.power, powerRows, 1, null, true)}
				{@render block(L.avgN, usedRows, 1, null, false)}
			{/if}
			<p class="sub">
				{fill(L.ofN, { k: hitsOf(method).toLocaleString(lang), n: n.toLocaleString(lang) })} ·
				{shortName(method)} · {L.markerLegend}{scenario === 'lift' ? '' : ` · ${L.alphaRef}`}
			</p>
			<p class="sub">{L.approx}</p>
		</div>
	{/if}
</div>

<PythonPanel
	code={python({
		looks: K,
		scenario,
		method,
		pA: P_A,
		pB: P_B,
		nMax,
		experiments: Math.max(n, 1000),
		seed,
		bounds: allBounds
	})}
/>

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.seg {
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
		align-items: center;
	}
	.note {
		margin-left: auto;
		color: var(--ink-2);
		font-size: 0.85rem;
	}
	.empty {
		margin: 0;
		padding: 1.2rem;
		text-align: center;
		color: var(--ink-2);
		background: var(--surface-2);
		border-radius: 8px;
	}
	.title {
		font-size: 1rem;
		margin: 0.5rem 0 0;
	}
	.legend-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		align-items: center;
	}
	.dot-legend {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.stop {
		fill: var(--critical);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		border-collapse: collapse;
		font-size: 0.85rem;
		width: 100%;
	}
	th,
	td {
		padding: 0.25rem 0.5rem;
		text-align: right;
		border-bottom: 1px solid var(--axis);
		white-space: nowrap;
	}
	th[scope='row'] {
		text-align: left;
		color: var(--ink-2);
		font-weight: 600;
	}
	thead th:first-child {
		text-align: left;
	}
	thead th {
		color: var(--ink-2);
		font-weight: 600;
	}
	.bars {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.8rem 1rem;
		display: grid;
		gap: 1rem;
	}
	.block {
		display: grid;
		gap: 0.6rem;
	}
	.block-title {
		font-weight: 600;
		font-size: 0.9rem;
	}
	.bar-head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 1rem;
		font-size: 0.9rem;
		margin-bottom: 0.2rem;
	}
	.val {
		color: var(--ink-2);
	}
	.val strong {
		color: var(--ink);
		font-size: 1.05rem;
	}
	.track {
		position: relative;
		height: 18px;
		background: var(--surface);
		border-radius: 4px;
	}
	.fill {
		height: 100%;
		border-radius: 4px;
		min-width: 2px;
	}
	.theory {
		position: absolute;
		top: -3px;
		bottom: -3px;
		width: 3px;
		margin-left: -1.5px;
		background: var(--ink);
		border-radius: 1px;
	}
	.ref {
		position: absolute;
		top: -4px;
		bottom: -4px;
		border-left: 2px dashed var(--ink-2);
	}
	.sub {
		margin: 0.2rem 0 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
</style>
