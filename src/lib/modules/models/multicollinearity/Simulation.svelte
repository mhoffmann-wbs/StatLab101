<script lang="ts">
	import { scaleLinear } from 'd3';
	import { untrack } from 'svelte';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { linearRegression } from '#lib/stats/regression.ts';
	import { correlation, mean, sd } from '#lib/stats/descriptive.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	// True model: rent = B0 + B1 · area + B2 · rooms + noise. Area and rooms are standard normals
	// scaled to m² and rooms; rooms stay continuous (e.g. 2.7) to keep the maths exact.
	const B0 = 200;
	const B1 = 8;
	const B2 = 60;
	const SIGMA = 120;
	const AREA = { mean: 70, sd: 20 };
	const ROOMS = { mean: 2.8, sd: 0.8 };
	const TYPICAL = { area: 70, rooms: 2.8 };
	const ODD = { area: 100, rooms: 2 };
	const TRUE_TYPICAL = B0 + B1 * TYPICAL.area + B2 * TYPICAL.rooms;
	const TRUE_ODD = B0 + B1 * ODD.area + B2 * ODD.rooms;

	const text = {
		en: {
			rho: 'Correlation of area and rooms ρ',
			n: 'Sample size n',
			draw1: 'Draw 1 sample',
			draw200: 'Draw 200 samples',
			samples: '{k} samples collected',
			lastSample: 'Last sample',
			scatterLabel: 'Area and number of rooms of the flats in the last sample',
			area: 'Living area (m²)',
			rooms: 'Rooms',
			coefChartLabel:
				'Estimated coefficient of the last sample with ±2 standard errors and the true value',
			coef: 'Coefficient',
			estimate: 'Estimate',
			se: 'SE',
			trueValue: 'True value',
			zero: 'zero (no effect)',
			est2se: 'estimate ± 2 SE',
			perM2: '€ per m²',
			perRoom: '€ per room',
			fit: 'Fit of the last sample',
			r2: 'R²',
			corr: 'Correlation r',
			vif: 'VIF = 1 / (1 − r²)',
			collected: 'Estimates over many samples',
			pairsLabel: 'Pairs of estimated coefficients from all collected samples',
			cloud: 'one sample',
			last: 'last sample',
			truth: 'true values',
			emptyHint: 'Press “Draw 200 samples” to see how the estimates scatter.',
			spread: 'Spread over the collected samples',
			quantity: 'Quantity',
			mean: 'Mean',
			sd: 'SD',
			sdRel: 'SD / true',
			wrongSign: 'Wrong sign',
			predTypical: 'Rent, typical flat (70 m², 2.8 rooms)',
			predOdd: 'Rent, unusual flat (100 m², 2 rooms)',
			meanR2: 'Mean R²',
			needMore: 'Collect at least 2 samples.',
			eur: '€'
		},
		de: {
			rho: 'Korrelation von Fläche und Zimmern ρ',
			n: 'Stichprobengröße n',
			draw1: '1 Stichprobe ziehen',
			draw200: '200 Stichproben ziehen',
			samples: '{k} Stichproben gesammelt',
			lastSample: 'Letzte Stichprobe',
			scatterLabel: 'Wohnfläche und Zimmerzahl der Wohnungen in der letzten Stichprobe',
			area: 'Wohnfläche (m²)',
			rooms: 'Zimmer',
			coefChartLabel:
				'Geschätzter Koeffizient der letzten Stichprobe mit ±2 Standardfehlern und wahrer Wert',
			coef: 'Koeffizient',
			estimate: 'Schätzung',
			se: 'SE',
			trueValue: 'Wahrer Wert',
			zero: 'null (kein Effekt)',
			est2se: 'Schätzung ± 2 SE',
			perM2: '€ pro m²',
			perRoom: '€ pro Zimmer',
			fit: 'Anpassung der letzten Stichprobe',
			r2: 'R²',
			corr: 'Korrelation r',
			vif: 'VIF = 1 / (1 − r²)',
			collected: 'Schätzungen über viele Stichproben',
			pairsLabel: 'Paare geschätzter Koeffizienten aus allen gesammelten Stichproben',
			cloud: 'eine Stichprobe',
			last: 'letzte Stichprobe',
			truth: 'wahre Werte',
			emptyHint: 'Drücke „200 Stichproben ziehen“, um die Streuung der Schätzungen zu sehen.',
			spread: 'Streuung über die gesammelten Stichproben',
			quantity: 'Größe',
			mean: 'Mittel',
			sd: 'SD',
			sdRel: 'SD / wahr',
			wrongSign: 'Falsches Vorzeichen',
			predTypical: 'Miete, typische Wohnung (70 m², 2,8 Zimmer)',
			predOdd: 'Miete, ungewöhnliche Wohnung (100 m², 2 Zimmer)',
			meanR2: 'Mittleres R²',
			needMore: 'Sammle mindestens 2 Stichproben.',
			eur: '€'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let rho = $state(0.5);
	let n = $state(100);
	let seed = $state(42);
	let counter = 0;

	interface Estimate {
		b1: number;
		b2: number;
		se1: number;
		se2: number;
		p1: number;
		p2: number;
		r2: number;
		typical: number;
		odd: number;
	}
	interface Sample {
		area: number[];
		rooms: number[];
		r: number;
		est: Estimate;
	}

	let last = $state.raw<Sample | null>(null);
	let collected = $state.raw<Estimate[]>([]);

	function makeSample(k: number): Sample {
		const rng = createRng((seed ^ Math.imul(k + 1, 0x9e3779b1)) >>> 0);
		const s = Math.sqrt(1 - rho * rho);
		const area: number[] = [];
		const rooms: number[] = [];
		const rent: number[] = [];
		for (let i = 0; i < n; i++) {
			const z1 = rng.normal();
			const z2 = rng.normal();
			const a = AREA.mean + AREA.sd * z1;
			const r = ROOMS.mean + ROOMS.sd * (rho * z1 + s * z2);
			area.push(a);
			rooms.push(r);
			rent.push(B0 + B1 * a + B2 * r + rng.normal(0, SIGMA));
		}
		const fit = linearRegression([area, rooms], rent);
		const [c0, c1, c2] = fit.coefficients;
		return {
			area,
			rooms,
			r: correlation(area, rooms),
			est: {
				b1: c1,
				b2: c2,
				se1: fit.standardErrors[1],
				se2: fit.standardErrors[2],
				p1: fit.pValues[1],
				p2: fit.pValues[2],
				r2: fit.rSquared,
				typical: c0 + c1 * TYPICAL.area + c2 * TYPICAL.rooms,
				odd: c0 + c1 * ODD.area + c2 * ODD.rooms
			}
		};
	}

	function draw(count: number) {
		const added: Estimate[] = [];
		let s: Sample | undefined;
		for (let i = 0; i < count; i++) {
			s = makeSample(counter++);
			added.push(s.est);
		}
		if (s) last = s;
		collected = [...collected, ...added];
	}
	function reset() {
		counter = 0;
		collected = [];
		last = null;
		draw(1);
	}
	function newRun() {
		seed = randomSeed();
	}
	// Changing ρ, n or the seed starts over: old estimates belong to a different setting.
	$effect(() => {
		void [rho, n, seed];
		untrack(reset);
	});

	const lastR2 = $derived(last ? last.r * last.r : NaN);
	const vif = $derived(last ? 1 / (1 - lastR2) : NaN);

	const count = $derived(collected.length);
	const stats = $derived.by(() => {
		if (count < 2) return null;
		const col = (f: (e: Estimate) => number) => collected.map(f);
		const b1 = col((e) => e.b1);
		const b2 = col((e) => e.b2);
		const ty = col((e) => e.typical);
		const od = col((e) => e.odd);
		return {
			b1: { m: mean(b1), sd: sd(b1), wrong: b1.filter((v) => v < 0).length / count },
			b2: { m: mean(b2), sd: sd(b2), wrong: b2.filter((v) => v < 0).length / count },
			typical: { m: mean(ty), sd: sd(ty) },
			odd: { m: mean(od), sd: sd(od) },
			r2: mean(col((e) => e.r2))
		};
	});

	// Theoretical SE of b̂ⱼ (σ / (sⱼ √n √(1 − ρ²))) fixes the axes, so they stay put while samples arrive.
	const theory = $derived.by(() => {
		const f = Math.sqrt(n) * Math.sqrt(1 - rho * rho);
		return { b1: SIGMA / (AREA.sd * f), b2: SIGMA / (ROOMS.sd * f) };
	});
	const dom1 = $derived<[number, number]>([B1 - 4.5 * theory.b1, B1 + 4.5 * theory.b1]);
	const dom2 = $derived<[number, number]>([B2 - 4.5 * theory.b2, B2 + 4.5 * theory.b2]);
	const clamp = (v: number, [lo, hi]: [number, number]) => Math.min(hi, Math.max(lo, v));
	const inDom = (v: number, [lo, hi]: [number, number]) => v >= lo && v <= hi;

	function digitsFor(scale: { ticks: (c: number) => number[] }, c = 5) {
		const t = scale.ticks(c);
		const step = t.length > 1 ? Math.abs(t[1] - t[0]) : 1;
		return step >= 1 ? 0 : step >= 0.1 ? 1 : 2;
	}

	const nOptions = [30, 100, 500].map((v) => ({ value: v, label: String(v) }));
	const fx = (v: number, d = 1) => fmt(lang, v, d);
	const eur = (v: number, d = 0) => `${fx(v, d)} ${L.eur}`;
	const pct = (v: number) => `${fx(v * 100, 0)} %`;
	const sgn = (v: number, d = 2) => `${v < 0 ? '' : '+'}${fx(v, d)}`;

	const coefRows = $derived(
		last
			? [
					{
						key: 'b1',
						name: 'b̂₁',
						unit: L.perM2,
						color: 'var(--series-1)',
						truth: B1,
						est: last.est.b1,
						se: last.est.se1,
						dom: dom1
					},
					{
						key: 'b2',
						name: 'b̂₂',
						unit: L.perRoom,
						color: 'var(--series-2)',
						truth: B2,
						est: last.est.b2,
						se: last.est.se2,
						dom: dom2
					}
				]
			: []
	);
	const coefLegend = $derived([
		{ label: L.est2se, color: 'var(--ink)', kind: 'dot' as const },
		{ label: L.trueValue, color: 'var(--ink-2)', dashed: true },
		{ label: L.zero, color: 'var(--axis)' }
	]);
	const pairLegend = $derived([
		{ label: L.cloud, color: 'var(--series-3)', kind: 'dot' as const },
		{ label: L.last, color: 'var(--ink)', kind: 'dot' as const },
		{ label: L.truth, color: 'var(--ink-2)', dashed: true }
	]);
</script>

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.rho}
			bind:value={rho}
			min={0}
			max={0.99}
			step={0.01}
			format={(v) => fx(v, 2)}
		/>
		<div class="nsel">
			<span class="label">{L.n}</span>
			<SegmentedControl label={L.n} options={nOptions} bind:value={n} />
		</div>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={() => draw(1)}>{L.draw1}</Button>
		<Button onclick={() => draw(200)}>{L.draw200}</Button>
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
		<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		<span class="count tabular">{fill(L.samples, { k: count.toLocaleString(lang) })}</span>
	</div>

	<h3>{L.lastSample}</h3>
	<div class="pair">
		<div>
			<Chart
				label={L.scatterLabel}
				height={270}
				margin={{ top: 10, right: 12, bottom: 44, left: 40 }}
			>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear().domain([0, 140]).range([0, innerWidth])}
					{@const y = scaleLinear().domain([0, 5.6]).range([innerHeight, 0])}
					<AxisY scale={y} {innerWidth} label={L.rooms} ticks={5} format={(v) => fx(v, 0)} />
					<AxisX scale={x} {innerHeight} label={L.area} ticks={7} />
					{#if last}
						{#each last.area as a, i (i)}
							{#if inDom(last.rooms[i], [0, 5.6])}
								<circle
									cx={x(a)}
									cy={y(last.rooms[i])}
									r={n > 100 ? 2.2 : 3.2}
									fill="var(--series-3)"
									opacity={n > 100 ? 0.45 : 0.7}
								/>
							{/if}
						{/each}
					{/if}
				{/snippet}
			</Chart>
			<p class="note tabular">
				{L.corr}: <strong>{last ? fx(last.r, 2) : '–'}</strong>
			</p>
		</div>

		<div class="coefs">
			<Legend items={coefLegend} />
			{#each coefRows as c (c.key)}
				{@const lo = c.est - 2 * c.se}
				{@const hi = c.est + 2 * c.se}
				<Chart
					label="{L.coefChartLabel}: {c.name}"
					height={92}
					margin={{ top: 22, right: 14, bottom: 30, left: 14 }}
				>
					{#snippet children({ innerWidth, innerHeight })}
						{@const x = scaleLinear().domain(c.dom).range([0, innerWidth])}
						{@const my = innerHeight / 2}
						<text x={0} y={-8} class="coef-title"
							>{c.name} <tspan class="unit">({c.unit})</tspan></text
						>
						<AxisX scale={x} {innerHeight} ticks={5} format={(v) => fx(v, digitsFor(x))} />
						{#if inDom(0, c.dom)}
							<RuleX value={0} xScale={x} {innerHeight} dashed={false} color="var(--axis)" />
						{/if}
						<RuleX value={c.truth} xScale={x} {innerHeight} />
						<g stroke={c.color} stroke-width="2.5" stroke-linecap="round">
							<line x1={x(clamp(lo, c.dom))} x2={x(clamp(hi, c.dom))} y1={my} y2={my} />
							<line x1={x(clamp(lo, c.dom))} x2={x(clamp(lo, c.dom))} y1={my - 5} y2={my + 5} />
							<line x1={x(clamp(hi, c.dom))} x2={x(clamp(hi, c.dom))} y1={my - 5} y2={my + 5} />
						</g>
						<circle cx={x(clamp(c.est, c.dom))} cy={my} r="5.5" fill={c.color} class="est-dot">
							<title>{c.name} = {sgn(c.est)} ± {fx(2 * c.se, 2)}</title>
						</circle>
					{/snippet}
				</Chart>
			{/each}
			{#if last}
				<table class="tabular">
					<thead>
						<tr><th></th><th>{L.trueValue}</th><th>{L.estimate}</th><th>{L.se}</th></tr>
					</thead>
					<tbody>
						{#each coefRows as c (c.key)}
							<tr>
								<th scope="row"><span class="swatch" style:background={c.color}></span>{c.name}</th>
								<td>{fx(c.truth, 0)}</td>
								<td><strong>{fx(c.est, 2)}</strong></td>
								<td>{fx(c.se, 2)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			{/if}
		</div>
	</div>

	<div class="badges tabular">
		<div class="badge">
			<span>{L.r2}</span><strong>{fx(last?.est.r2 ?? NaN, 2)}</strong>
		</div>
		<div class="badge">
			<span>{L.vif}</span><strong>{fx(vif, 1)}</strong>
		</div>
		<div class="badge">
			<span>{L.meanR2}</span><strong>{stats ? fx(stats.r2, 2) : '–'}</strong>
		</div>
	</div>

	<h3>{L.collected}</h3>
	<div class="pair">
		<div>
			<Legend items={pairLegend} />
			<Chart
				label={L.pairsLabel}
				height={310}
				margin={{ top: 12, right: 14, bottom: 44, left: 52 }}
			>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear().domain(dom1).range([0, innerWidth])}
					{@const y = scaleLinear().domain(dom2).range([innerHeight, 0])}
					<AxisY
						scale={y}
						{innerWidth}
						label="b̂₂ ({L.perRoom})"
						ticks={5}
						format={(v) => fx(v, digitsFor(y))}
					/>
					<AxisX
						scale={x}
						{innerHeight}
						label="b̂₁ ({L.perM2})"
						ticks={5}
						format={(v) => fx(v, digitsFor(x))}
					/>
					{#if inDom(0, dom2)}
						<RuleY value={0} yScale={y} {innerWidth} dashed={false} color="var(--axis)" />
					{/if}
					{#if inDom(0, dom1)}
						<RuleX value={0} xScale={x} {innerHeight} dashed={false} color="var(--axis)" />
					{/if}
					<RuleX value={B1} xScale={x} {innerHeight} />
					<RuleY value={B2} yScale={y} {innerWidth} />
					{#each collected as e, i (i)}
						{#if inDom(e.b1, dom1) && inDom(e.b2, dom2)}
							<circle cx={x(e.b1)} cy={y(e.b2)} r="2.8" fill="var(--series-3)" opacity="0.4" />
						{/if}
					{/each}
					<circle cx={x(B1)} cy={y(B2)} r="6" class="truth" />
					{#if last && inDom(last.est.b1, dom1) && inDom(last.est.b2, dom2)}
						<circle cx={x(last.est.b1)} cy={y(last.est.b2)} r="5" class="last-dot" />
					{/if}
				{/snippet}
			</Chart>
		</div>

		<div class="spread">
			<h4>{L.spread}</h4>
			{#if stats}
				<table class="tabular">
					<thead>
						<tr>
							<th>{L.quantity}</th><th>{L.mean}</th><th>{L.sd}</th><th>{L.sdRel}</th>
							<th>{L.wrongSign}</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<th scope="row"><span class="swatch" style:background="var(--series-1)"></span>b̂₁</th>
							<td>{fx(stats.b1.m, 2)}</td>
							<td><strong>{fx(stats.b1.sd, 2)}</strong></td>
							<td>{pct(stats.b1.sd / B1)}</td>
							<td>{pct(stats.b1.wrong)}</td>
						</tr>
						<tr>
							<th scope="row"><span class="swatch" style:background="var(--series-2)"></span>b̂₂</th>
							<td>{fx(stats.b2.m, 1)}</td>
							<td><strong>{fx(stats.b2.sd, 1)}</strong></td>
							<td>{pct(stats.b2.sd / B2)}</td>
							<td>{pct(stats.b2.wrong)}</td>
						</tr>
						<tr class="sep">
							<th scope="row">{L.predTypical}</th>
							<td>{eur(stats.typical.m)}</td>
							<td><strong>{eur(stats.typical.sd, 1)}</strong></td>
							<td>{pct(stats.typical.sd / TRUE_TYPICAL)}</td>
							<td>–</td>
						</tr>
						<tr>
							<th scope="row">{L.predOdd}</th>
							<td>{eur(stats.odd.m)}</td>
							<td><strong>{eur(stats.odd.sd, 1)}</strong></td>
							<td>{pct(stats.odd.sd / TRUE_ODD)}</td>
							<td>–</td>
						</tr>
					</tbody>
				</table>
			{:else}
				<p class="note">{L.needMore} {L.emptyHint}</p>
			{/if}
		</div>
	</div>
</div>

<PythonPanel code={python({ rho, n, seed })} />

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
	.nsel {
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
	.count {
		margin-left: auto;
		color: var(--ink-2);
		font-weight: 600;
	}
	h3 {
		font-size: 1rem;
		margin: 0.5rem 0 0;
	}
	h4 {
		font-size: 0.9rem;
		margin: 0 0 0.4rem;
		color: var(--ink-2);
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 1rem 1.5rem;
		align-items: start;
	}
	.coefs {
		display: grid;
		gap: 0.25rem;
	}
	.note {
		margin: 0.25rem 0 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.coef-title {
		font-size: 13px;
		font-weight: 600;
		fill: var(--ink);
	}
	.unit {
		font-weight: 400;
		fill: var(--ink-2);
	}
	.est-dot {
		stroke: var(--surface);
		stroke-width: 2;
	}
	.truth {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
	}
	.last-dot {
		fill: var(--ink);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.badges {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 0.6rem;
	}
	.badge {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.5rem 0.85rem;
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 0.75rem;
		font-size: 0.9rem;
	}
	.badge span {
		color: var(--ink-2);
	}
	.badge strong {
		font-size: 1.15rem;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.85rem;
	}
	th,
	td {
		padding: 0.3rem 0.4rem;
		text-align: right;
		border-bottom: 1px solid var(--axis);
	}
	th:first-child {
		text-align: left;
		font-weight: 600;
	}
	td {
		white-space: nowrap;
	}
	thead th {
		color: var(--ink-2);
		font-weight: 500;
		font-size: 0.8rem;
	}
	tr.sep th,
	tr.sep td {
		border-top: 2px solid var(--axis);
	}
	.swatch {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 3px;
		margin-right: 0.4rem;
	}
</style>
