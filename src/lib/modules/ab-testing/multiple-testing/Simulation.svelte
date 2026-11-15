<script lang="ts">
	import { curveLinear, curveStep, line, scaleLinear, scaleLog } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { twoProportionZTest } from '#lib/stats/tests.ts';
	import { benjaminiHochberg, bonferroni, holm } from '#lib/stats/multiple.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Histogram from '#lib/viz/Histogram.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python, type Correction } from './python';

	const BASE = 0.1; // baseline conversion of every metric
	const P_FLOOR = 1e-6; // smaller p-values are drawn at the bottom edge
	const RUNS = 500;
	const CHUNK_MS = 120; // the long run computes in chunks of about this length, then lets the UI breathe
	const BINS = 20;
	const METHODS: Correction[] = ['none', 'bonferroni', 'holm', 'bh'];

	const text = {
		en: {
			scenario:
				'An A/B test is evaluated on many metrics at once. Every metric has a 10 % baseline conversion. Some metrics have a real lift in B, all others have no effect at all.',
			m: 'Number of metrics m',
			real: 'Metrics with a real effect',
			n: 'Visitors per group',
			lift: 'Real effect (relative lift)',
			correction: 'Correction',
			none: 'None',
			bonferroni: 'Bonferroni',
			holm: 'Holm',
			bh: 'Benjamini–Hochberg',
			newExp: 'New experiment',
			run: 'Run {k} experiments',
			running: 'Running … {done} of {k}',
			alpha: 'α = {a}',
			winners: '{w} winners: {r} real, {f} false',
			noWinners: 'No winners',
			chance: 'Chance of at least one false winner with no correction: {p}',
			yAxis: 'p-value (log scale)',
			xAxis: 'Metrics, sorted from smallest to largest p-value',
			chartExp:
				'Sorted p-values of all metrics in one experiment with the rejection threshold of the selected correction',
			legNull: 'no effect',
			legReal: 'real effect',
			legWinner: 'winner (real)',
			legFalse: 'false winner',
			legLoser: 'not a winner',
			thrNone: 'threshold α',
			thrBonferroni: 'threshold α/m',
			thrHolm: 'threshold α/(m − k + 1)',
			thrBh: 'line k·α/m',
			hint: {
				none: 'Without a correction, every metric with p ≤ α is a winner.',
				bonferroni:
					'Bonferroni uses one strict threshold α/m for every metric. A metric wins when its p-value is on or below the line.',
				holm: 'Holm steps down: the smallest p-value faces α/m, the next α/(m − 1) and so on. You stop at the first miss, so every metric after it loses.',
				bh: 'Benjamini–Hochberg finds the last dot on or below the rising line and declares it and all smaller p-values winners, even those above the line.'
			},
			tip: 'Metric {i}: {kind}, p = {p}',
			tipReal: 'real effect',
			tipNull: 'no effect',
			tipWin: 'winner',
			longTitle: 'Long run',
			longNote:
				'The table counts over {k} experiments with the current settings. A share of 0/0 (no winners at all) counts as 0 in the false-share column, which is the usual convention.',
			stale: 'The settings have changed since this run. Run the experiments again.',
			empty:
				'Run {k} experiments to see how often each correction produces false winners and how many real effects it finds.',
			colMethod: 'Correction',
			colFwer: 'At least one false winner (FWER)',
			colFdr: 'False share among winners (FDR)',
			colPower: 'Real effects found (power)',
			theory: 'Theory for no correction: 1 − (1 − α)^(m − real) = {p}',
			histTitle: 'All p-values of the long run',
			histCaption:
				'Metrics without an effect give p-values that are spread evenly from 0 to 1. Real effects pile up near 0. Under the left-most bars, real effects and false alarms mix.',
			histX: 'p-value',
			histY: 'Number of p-values',
			chartHist:
				'Histogram of all p-values of the long run, split into metrics with and without a real effect'
		},
		de: {
			scenario:
				'Ein A/B-Test wird gleichzeitig an vielen Metriken ausgewertet. Jede Metrik hat 10 % Basis-Conversion. Bei einigen Metriken hat B einen echten Zuwachs, bei allen anderen gibt es gar keinen Effekt.',
			m: 'Anzahl der Metriken m',
			real: 'Metriken mit echtem Effekt',
			n: 'Besucher pro Gruppe',
			lift: 'Echter Effekt (relativer Zuwachs)',
			correction: 'Korrektur',
			none: 'Keine',
			bonferroni: 'Bonferroni',
			holm: 'Holm',
			bh: 'Benjamini–Hochberg',
			newExp: 'Neues Experiment',
			run: '{k} Experimente durchführen',
			running: 'Läuft … {done} von {k}',
			alpha: 'α = {a}',
			winners: '{w} Gewinner: {r} echte, {f} falsche',
			noWinners: 'Keine Gewinner',
			chance: 'Chance auf mindestens einen falschen Gewinner ohne Korrektur: {p}',
			yAxis: 'p-Wert (log. Skala)',
			xAxis: 'Metriken, sortiert vom kleinsten zum größten p-Wert',
			chartExp:
				'Sortierte p-Werte aller Metriken in einem Experiment mit der Ablehnungsschwelle der gewählten Korrektur',
			legNull: 'kein Effekt',
			legReal: 'echter Effekt',
			legWinner: 'Gewinner (echt)',
			legFalse: 'falscher Gewinner',
			legLoser: 'kein Gewinner',
			thrNone: 'Schwelle α',
			thrBonferroni: 'Schwelle α/m',
			thrHolm: 'Schwelle α/(m − k + 1)',
			thrBh: 'Linie k·α/m',
			hint: {
				none: 'Ohne Korrektur ist jede Metrik mit p ≤ α ein Gewinner.',
				bonferroni:
					'Bonferroni nutzt für jede Metrik dieselbe strenge Schwelle α/m. Eine Metrik gewinnt, wenn ihr p-Wert auf oder unter der Linie liegt.',
				holm: 'Holm geht schrittweise vor: Der kleinste p-Wert muss α/m erreichen, der nächste α/(m − 1) und so weiter. Beim ersten Fehlschlag ist Schluss, alle danach verlieren.',
				bh: 'Benjamini–Hochberg sucht den letzten Punkt auf oder unter der ansteigenden Linie und erklärt ihn und alle kleineren p-Werte zu Gewinnern, auch solche über der Linie.'
			},
			tip: 'Metrik {i}: {kind}, p = {p}',
			tipReal: 'echter Effekt',
			tipNull: 'kein Effekt',
			tipWin: 'Gewinner',
			longTitle: 'Langer Lauf',
			longNote:
				'Die Tabelle zählt über {k} Experimente mit den aktuellen Einstellungen. Ein Anteil 0/0 (gar keine Gewinner) zählt in der Spalte der falschen Anteile als 0, so ist es üblich.',
			stale:
				'Die Einstellungen haben sich seit diesem Lauf geändert. Führe die Experimente erneut durch.',
			empty:
				'Führe {k} Experimente durch, um zu sehen, wie oft jede Korrektur falsche Gewinner liefert und wie viele echte Effekte sie findet.',
			colMethod: 'Korrektur',
			colFwer: 'Mindestens ein falscher Gewinner (FWER)',
			colFdr: 'Falscher Anteil unter den Gewinnern (FDR)',
			colPower: 'Echte Effekte gefunden (Power)',
			theory: 'Theorie ohne Korrektur: 1 − (1 − α)^(m − echt) = {p}',
			histTitle: 'Alle p-Werte des langen Laufs',
			histCaption:
				'Metriken ohne Effekt liefern p-Werte, die gleichmäßig von 0 bis 1 verteilt sind. Echte Effekte häufen sich nahe 0. Unter den linken Balken mischen sich echte Effekte und Fehlalarme.',
			histX: 'p-Wert',
			histY: 'Anzahl der p-Werte',
			chartHist:
				'Histogramm aller p-Werte des langen Laufs, getrennt nach Metriken mit und ohne echten Effekt'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, d = 1) => `${fmt(lang, v * 100, d)} %`;
	const sup = (k: number) => String(k).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);

	let m = $state(20);
	let real = $state(3);
	let n = $state(5000);
	let lift = $state(15);
	let correction = $state<Correction>('none');
	let alphaStr = $state('0.05');
	const alpha = $derived(Number(alphaStr));
	let seed = $state(1);

	$effect(() => {
		if (real > m) real = m;
	});

	const realCount = $derived(Math.min(real, m));
	const alphaOptions = [0.01, 0.05, 0.1].map((a) => ({ value: String(a), label: String(a) }));
	const corrOptions = $derived(METHODS.map((c) => ({ value: c, label: L[c] })));

	/** One experiment: p-values of m two-sided two-proportion tests; the first `k` metrics have a real lift. */
	function experiment(rng: Rng, m: number, k: number, n: number, lift: number): number[] {
		const rateB = BASE * (1 + lift);
		return Array.from(
			{ length: m },
			(_, i) =>
				twoProportionZTest({
					successesA: rng.binomial(n, BASE),
					nA: n,
					successesB: rng.binomial(n, i < k ? rateB : BASE),
					nB: n
				}).pValue
		);
	}

	/** Which metrics are winners (adjusted p ≤ α) under the given correction. */
	function winners(c: Correction, p: number[], a: number): boolean[] {
		const adj =
			c === 'none'
				? p
				: c === 'bonferroni'
					? bonferroni(p)
					: c === 'holm'
						? holm(p)
						: benjaminiHochberg(p);
		return adj.map((v) => v <= a);
	}

	// One experiment, shown in the chart.
	const ps = $derived(experiment(createRng(seed), m, realCount, n, lift / 100));
	const win = $derived(winners(correction, ps, alpha));
	const order = $derived(ps.map((_, i) => i).sort((i, j) => ps[i] - ps[j]));
	const dots = $derived(
		order.map((i, r) => ({ i, rank: r + 1, p: ps[i], real: i < realCount, win: win[i] }))
	);
	const nWin = $derived(win.filter(Boolean).length);
	const nWinReal = $derived(win.filter((w, i) => w && i < realCount).length);
	const noEffect = $derived(m - realCount);
	const theory = $derived(1 - (1 - alpha) ** noEffect);

	const threshold = (c: Correction, k: number) =>
		c === 'none'
			? alpha
			: c === 'bonferroni'
				? alpha / m
				: c === 'holm'
					? alpha / (m - k + 1)
					: (k * alpha) / m;
	const thrLabel = $derived(
		{ none: L.thrNone, bonferroni: L.thrBonferroni, holm: L.thrHolm, bh: L.thrBh }[correction]
	);

	// Long run.
	interface Stat {
		anyFalse: number;
		fdrSum: number;
		found: number;
	}
	interface LongRun {
		key: string;
		done: number;
		stats: Record<Correction, Stat>;
		realTotal: number;
		histNull: number[];
		histReal: number[];
	}
	const paramKey = $derived(`${m}|${realCount}|${n}|${lift}|${alpha}`);
	let long = $state<LongRun | null>(null);
	let running = $state(false);
	let token = 0;

	async function runLong() {
		const my = ++token;
		const k = realCount;
		const rng = createRng(randomSeed());
		const cur: LongRun = {
			key: paramKey,
			done: 0,
			stats: Object.fromEntries(
				METHODS.map((c) => [c, { anyFalse: 0, fdrSum: 0, found: 0 }])
			) as Record<Correction, Stat>,
			realTotal: 0,
			histNull: new Array<number>(BINS).fill(0),
			histReal: new Array<number>(BINS).fill(0)
		};
		running = true;
		long = { ...cur };
		while (cur.done < RUNS && my === token) {
			const t0 = performance.now();
			while (cur.done < RUNS && performance.now() - t0 < CHUNK_MS) {
				const p = experiment(rng, m, k, n, lift / 100);
				p.forEach((v, i) => {
					const b = Math.min(BINS - 1, Math.floor(v * BINS));
					if (i < k) cur.histReal[b]++;
					else cur.histNull[b]++;
				});
				for (const c of METHODS) {
					const w = winners(c, p, alpha);
					let fw = 0;
					let rw = 0;
					w.forEach((x, i) => {
						if (x) {
							if (i < k) rw++;
							else fw++;
						}
					});
					const s = cur.stats[c];
					if (fw > 0) s.anyFalse++;
					s.fdrSum += fw + rw > 0 ? fw / (fw + rw) : 0; // 0/0 counts as 0
					s.found += rw;
				}
				cur.realTotal += k;
				cur.done++;
			}
			long = {
				...cur,
				stats: { ...cur.stats },
				histNull: [...cur.histNull],
				histReal: [...cur.histReal]
			};
			await new Promise((r) => setTimeout(r, 0));
		}
		if (my === token) running = false;
	}

	const stale = $derived(long !== null && long.key !== paramKey);
	const rows = $derived(
		long && long.done > 0
			? METHODS.map((c) => ({
					c,
					fwer: long!.stats[c].anyFalse / long!.done,
					fdr: long!.stats[c].fdrSum / long!.done,
					power: long!.realTotal > 0 ? long!.stats[c].found / long!.realTotal : null
				}))
			: []
	);
	const histBins = $derived.by(() => {
		if (!long) return null;
		const mk = (counts: number[]) =>
			counts.map((c, i) => ({ x0: i / BINS, x1: (i + 1) / BINS, count: c }));
		const total = long.histNull.map((c, i) => c + long!.histReal[i]);
		return { all: mk(total), nul: mk(long.histNull), max: Math.max(1, ...total) };
	});

	function newExperiment() {
		seed = randomSeed();
	}
	const M = { top: 12, right: 16, bottom: 48, left: 60 };
	const rankTicks = $derived.by(() => {
		const step = m > 30 ? 5 : m > 12 ? 2 : 1;
		const ticks = [1];
		for (let k = step; k <= m; k += step) if (k > 1) ticks.push(k);
		return ticks;
	});
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>
	<div class="controls">
		<Slider label={L.m} bind:value={m} min={1} max={50} step={1} />
		<Slider label={L.real} bind:value={real} min={0} max={m} step={1} />
		<Slider
			label={L.n}
			bind:value={n}
			min={1000}
			max={20000}
			step={500}
			format={(v) => v.toLocaleString(lang)}
		/>
		<Slider label={L.lift} bind:value={lift} min={5} max={30} step={1} format={(v) => `${v} %`} />
		<div class="seg">
			<span class="label">{L.correction}</span>
			<SegmentedControl label={L.correction} options={corrOptions} bind:value={correction} />
		</div>
		<div class="seg">
			<span class="label">α</span>
			<SegmentedControl label="α" options={alphaOptions} bind:value={alphaStr} />
		</div>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={newExperiment}>{L.newExp}</Button>
		<Button onclick={runLong} disabled={running}>{fill(L.run, { k: RUNS })}</Button>
		{#if running && long}
			<span class="hint" aria-live="polite">{fill(L.running, { done: long.done, k: RUNS })}</span>
		{/if}
	</div>

	<p class="readout">
		<strong>
			{#if nWin === 0}{L.noWinners}{:else}{fill(L.winners, {
					w: nWin,
					r: nWinReal,
					f: nWin - nWinReal
				})}{/if}
		</strong>
		<span class="hint">
			· {fill(L.alpha, { a: fmt(lang, alpha, 2) })} · {fill(L.chance, { p: pct(theory) })}
		</span>
	</p>

	<div class="legend">
		<ul class="key">
			<li>
				<svg width="18" height="14" aria-hidden="true"
					><circle
						cx="9"
						cy="7"
						r="4.5"
						fill="var(--series-1)"
						stroke="var(--series-1)"
						stroke-width="2"
					/></svg
				><span>{L.legReal}</span>
			</li>
			<li>
				<svg width="18" height="14" aria-hidden="true"
					><circle
						cx="9"
						cy="7"
						r="4.5"
						fill="var(--surface)"
						stroke="var(--series-1)"
						stroke-width="2"
					/></svg
				><span>{L.legNull}</span>
			</li>
			<li>
				<svg width="18" height="14" aria-hidden="true"
					><circle
						cx="9"
						cy="7"
						r="5.5"
						fill="var(--series-2)"
						stroke="var(--series-2)"
						stroke-width="2"
					/></svg
				><span>{L.legWinner}</span>
			</li>
			<li>
				<svg width="18" height="14" aria-hidden="true"
					><circle
						cx="9"
						cy="7"
						r="5.5"
						fill="var(--surface)"
						stroke="var(--critical)"
						stroke-width="2.5"
					/></svg
				><span>{L.legFalse}</span>
			</li>
		</ul>
		<Legend items={[{ label: thrLabel, color: 'var(--ink)', dashed: true }]} />
	</div>

	<Chart label={L.chartExp} height={300} margin={M}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear()
				.domain([0.5, m + 0.5])
				.range([0, innerWidth])}
			{@const y = scaleLog().domain([P_FLOOR, 1]).range([innerHeight, 0])}
			{@const thr = Array.from({ length: m }, (_, k) => ({
				k: k + 1,
				v: threshold(correction, k + 1)
			}))}
			<AxisY
				scale={y}
				{innerWidth}
				label={L.yAxis}
				tickValues={[1, 1e-2, 1e-4, 1e-6]}
				format={(v) =>
					v === 1 ? '1' : `10${v === 0.01 ? '⁻²' : v === 0.0001 ? '⁻⁴' : '⁻' + sup(6)}`}
			/>
			<AxisX scale={x} {innerHeight} label={L.xAxis} tickValues={rankTicks} />
			<path
				d={line<{ k: number; v: number }>()
					.x((d) => x(d.k))
					.y((d) => y(d.v))
					.curve(correction === 'holm' ? curveStep : curveLinear)(thr) ?? ''}
				fill="none"
				stroke="var(--ink)"
				stroke-width="2"
				stroke-dasharray="5 4"
			/>
			{#each dots as d (d.i)}
				{@const col = d.win ? (d.real ? 'var(--series-2)' : 'var(--critical)') : 'var(--series-1)'}
				<circle
					cx={x(d.rank)}
					cy={y(Math.max(d.p, P_FLOOR))}
					r={d.win ? 6 : 4.5}
					fill={d.real ? col : 'var(--surface)'}
					stroke={col}
					stroke-width={d.win && !d.real ? 3 : 2}
				>
					<title
						>{fill(L.tip, {
							i: d.i + 1,
							kind: d.real ? L.tipReal : L.tipNull,
							p: d.p < 0.0001 ? '< 0.0001' : fmt(lang, d.p, 4)
						}) + (d.win ? ` – ${L.tipWin}` : '')}</title
					>
				</circle>
			{/each}
		{/snippet}
	</Chart>
	<p class="hint">{L.hint[correction]}</p>

	<section>
		<h3>{L.longTitle}</h3>
		{#if rows.length}
			<div class="table-wrap" class:stale>
				<table class="tabular">
					<thead>
						<tr>
							<th>{L.colMethod}</th>
							<th>{L.colFwer}</th>
							<th>{L.colFdr}</th>
							<th>{L.colPower}</th>
						</tr>
					</thead>
					<tbody>
						{#each rows as r (r.c)}
							<tr class:current={r.c === correction}>
								<th scope="row">{L[r.c]}</th>
								<td>{pct(r.fwer)}</td>
								<td>{pct(r.fdr)}</td>
								<td>{r.power === null ? '–' : pct(r.power)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			<p class="hint">
				{fill(L.theory, { p: pct(theory) })}<br />
				{fill(L.longNote, { k: long?.done ?? 0 })}
			</p>
			{#if stale}<p class="hint warn">{L.stale}</p>{/if}

			{#if histBins}
				<h3>{L.histTitle}</h3>
				<div class="legend">
					<Legend
						items={[
							{ label: L.legNull, color: 'var(--series-1)', kind: 'swatch' },
							...(realCount > 0
								? [{ label: L.legReal, color: 'var(--series-2)', kind: 'swatch' as const }]
								: [])
						]}
					/>
				</div>
				<Chart label={L.chartHist} height={220} margin={{ ...M, left: 86 }}>
					{#snippet children({ innerWidth, innerHeight })}
						{@const x = scaleLinear().domain([0, 1]).range([0, innerWidth])}
						{@const y = scaleLinear()
							.domain([0, histBins.max * 1.05])
							.range([innerHeight, 0])}
						<AxisY scale={y} {innerWidth} label={L.histY} format={(v) => v.toLocaleString(lang)} />
						<AxisX scale={x} {innerHeight} label={L.histX} format={(v) => fmt(lang, v, 1)} />
						<Histogram bins={histBins.all} xScale={x} yScale={y} color="var(--series-2)" />
						<Histogram bins={histBins.nul} xScale={x} yScale={y} color="var(--series-1)" />
					{/snippet}
				</Chart>
				<p class="hint">{L.histCaption}</p>
			{/if}
		{:else}
			<p class="hint">{fill(L.empty, { k: RUNS })}</p>
		{/if}
	</section>
</div>

<PythonPanel code={python({ m, real: realCount, n, lift, alpha, correction, seed })} />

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
	.seg {
		display: grid;
		gap: 0.25rem;
		justify-items: start;
	}
	.label {
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 0.75rem;
	}
	.readout {
		margin: 0;
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.25rem;
	}
	.key {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.key li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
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
	.table-wrap {
		overflow-x: auto;
	}
	.table-wrap.stale {
		opacity: 0.6;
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
	}
	thead th {
		font-size: 0.8rem;
		color: var(--ink-2);
		vertical-align: bottom;
	}
	tbody th {
		font-weight: 600;
		white-space: nowrap;
	}
	tr.current th {
		text-decoration: underline;
	}
</style>
