<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { chiSquareGoodnessOfFit, twoProportionZTest } from '#lib/stats/tests.ts';
	import { chiSquare } from '#lib/stats/distributions.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python, type Loss } from './python';

	const RATE = 0.1; // true conversion rate in both variants
	const SRM_ALPHA = 0.001;
	const ALPHA = 0.05;
	const RUNS = 1000;
	const CHUNK_MS = 120;
	const SIZES = [1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000];
	const CRIT = chiSquare(1).quantile(1 - SRM_ALPHA);

	const text = {
		en: {
			scenario:
				'Both variants convert at 10 %, so there is no real effect. You planned a split, but some of B’s visitors may go missing before they are counted.',
			split: 'Planned split (A / B)',
			total: 'Visitors',
			lossLabel: 'B loses visitors',
			who: 'Who goes missing',
			impatient: 'Impatient (non-converters)',
			random: 'Random',
			newRun: 'New run',
			run: 'Run {k} tests',
			running: 'Running … {done} of {k}',
			chartSplit: 'Observed split of visitors in A and B with the planned share marked',
			planned: 'planned {p}',
			a: 'A',
			b: 'B',
			counts: 'Observed A: {a} · B: {b}',
			expected: 'Expected A: {a} · B: {b}',
			share: 'Share in A: {p}',
			stat: 'χ² = {s}, df = 1',
			pSrm: 'SRM p-value: {p}',
			srm: 'Alarm: sample ratio mismatch (p < {t}). Do not trust this test.',
			ok: 'No mismatch detected (p ≥ {t}). The split looks fine.',
			chartChi:
				'Density of the chi-square distribution with 1 degree of freedom, with the observed statistic and the 0.001 threshold marked',
			legNull: 'χ² distribution if the split is fair',
			legThr: 'threshold p = 0.001 (χ² = {c})',
			legObs: 'observed χ²',
			beyond: 'χ² = {s} (off the chart)',
			chiX: 'χ² statistic',
			consTitle: 'The consequence: comparing conversion',
			consTable: 'Conversion rates after the loss',
			colVariant: 'Variant',
			colVisitors: 'Visitors counted',
			colConv: 'Conversions',
			colRate: 'Conversion rate',
			diff: 'B − A: {d} points, z-test p = {p}',
			winner: 'B looks like a winner, but there is no real effect.',
			loser: 'B looks like a loser, but there is no real effect.',
			neutral: 'No significant difference, which is correct here.',
			longTitle: 'Long run',
			longNote: 'Counted over {k} tests with the current settings.',
			empty: 'Run {k} tests to see how often the SRM check fires and how often B wins by mistake.',
			stale: 'The settings have changed since this run. Run the tests again.',
			colMeasure: 'Over all tests',
			colShare: 'Share',
			flagged: 'Flagged as SRM (p < 0.001)',
			falseWin: 'B declared a winner (z-test, α = 0.05, no real effect)',
			falseAny: 'Any significant difference, either direction'
		},
		de: {
			scenario:
				'Beide Varianten konvertieren mit 10 %, es gibt also keinen echten Effekt. Du hast eine Aufteilung geplant, aber manche Besucher von B gehen verloren, bevor sie gezählt werden.',
			split: 'Geplante Aufteilung (A / B)',
			total: 'Besucher',
			lossLabel: 'B verliert Besucher',
			who: 'Wer geht verloren',
			impatient: 'Ungeduldige (Nicht-Käufer)',
			random: 'Zufällige',
			newRun: 'Neuer Lauf',
			run: '{k} Tests durchführen',
			running: 'Läuft … {done} von {k}',
			chartSplit: 'Beobachtete Aufteilung der Besucher auf A und B mit markiertem geplantem Anteil',
			planned: 'geplant {p}',
			a: 'A',
			b: 'B',
			counts: 'Beobachtet A: {a} · B: {b}',
			expected: 'Erwartet A: {a} · B: {b}',
			share: 'Anteil in A: {p}',
			stat: 'χ² = {s}, df = 1',
			pSrm: 'SRM-p-Wert: {p}',
			srm: 'Alarm: Sample Ratio Mismatch (p < {t}). Vertraue diesem Test nicht.',
			ok: 'Kein Mismatch erkannt (p ≥ {t}). Die Aufteilung sieht in Ordnung aus.',
			chartChi:
				'Dichte der Chi-Quadrat-Verteilung mit 1 Freiheitsgrad, mit der beobachteten Statistik und der Schwelle 0,001',
			legNull: 'χ²-Verteilung bei fairer Aufteilung',
			legThr: 'Schwelle p = 0,001 (χ² = {c})',
			legObs: 'beobachtetes χ²',
			beyond: 'χ² = {s} (außerhalb des Diagramms)',
			chiX: 'χ²-Statistik',
			consTitle: 'Die Folge: der Vergleich der Conversion',
			consTable: 'Conversion-Raten nach dem Verlust',
			colVariant: 'Variante',
			colVisitors: 'Gezählte Besucher',
			colConv: 'Conversions',
			colRate: 'Conversion-Rate',
			diff: 'B − A: {d} Punkte, z-Test p = {p}',
			winner: 'B sieht wie ein Gewinner aus, dabei gibt es keinen echten Effekt.',
			loser: 'B sieht wie ein Verlierer aus, dabei gibt es keinen echten Effekt.',
			neutral: 'Kein signifikanter Unterschied, und das ist hier richtig.',
			longTitle: 'Langer Lauf',
			longNote: 'Gezählt über {k} Tests mit den aktuellen Einstellungen.',
			empty:
				'Führe {k} Tests durch, um zu sehen, wie oft der SRM-Check anschlägt und wie oft B fälschlich gewinnt.',
			stale:
				'Die Einstellungen haben sich seit diesem Lauf geändert. Führe die Tests erneut durch.',
			colMeasure: 'Über alle Tests',
			colShare: 'Anteil',
			flagged: 'Als SRM markiert (p < 0,001)',
			falseWin: 'B als Gewinner erklärt (z-Test, α = 0,05, kein echter Effekt)',
			falseAny: 'Irgendein signifikanter Unterschied, in beide Richtungen'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const int = (v: number) => Math.round(v).toLocaleString(lang === 'de' ? 'de-DE' : 'en-US');
	const pct = (v: number, d = 1) => `${fmt(lang, v * 100, d)} %`;
	const pfmt = (p: number) =>
		p < 0.0001 ? (lang === 'de' ? '< 0,0001' : '< 0.0001') : fmt(lang, p, 4);

	let splitStr = $state('0.5');
	let sizeIdx = $state(6);
	let lossPct = $state(3);
	let loss = $state<Loss>('impatient');
	let seed = $state(1);

	const share = $derived(Number(splitStr));
	const total = $derived(SIZES[sizeIdx]);
	const splitOptions = [
		{ value: '0.5', label: '50 / 50' },
		{ value: '0.6', label: '60 / 40' },
		{ value: '0.9', label: '90 / 10' }
	];
	const lossOptions = $derived([
		{ value: 'impatient' as Loss, label: L.impatient },
		{ value: 'random' as Loss, label: L.random }
	]);

	interface Result {
		seenA: number;
		seenB: number;
		convA: number;
		convB: number;
		srm: ReturnType<typeof chiSquareGoodnessOfFit>;
		z: number;
		pZ: number;
		diff: number;
	}

	/** One test: random assignment, B loses some visitors, then SRM check and conversion z-test. */
	function oneTest(rng: Rng, total: number, share: number, lossPct: number, loss: Loss): Result {
		const nA = rng.binomial(total, share);
		const nB = total - nA;
		const convA = rng.binomial(nA, RATE);
		let convB = rng.binomial(nB, RATE);
		let lost = Math.round((lossPct / 100) * nB);
		if (loss === 'impatient') {
			lost = Math.min(lost, nB - convB); // only non-converters leave
		} else {
			// random subset: lost converters ~ share of converters among B (binomial approximation of hypergeometric)
			convB -= rng.binomial(lost, nB > 0 ? convB / nB : 0);
		}
		const seenB = nB - lost;
		const srm = chiSquareGoodnessOfFit([nA, seenB], [share, 1 - share]);
		const zt = twoProportionZTest({ successesA: convA, nA, successesB: convB, nB: seenB });
		return { seenA: nA, seenB, convA, convB, srm, z: zt.z, pZ: zt.pValue, diff: zt.diff };
	}

	const res = $derived(oneTest(createRng(seed), total, share, lossPct, loss));
	const flagged = $derived(res.srm.pValue < SRM_ALPHA);
	const seenTotal = $derived(res.seenA + res.seenB);
	const rateA = $derived(res.convA / res.seenA);
	const rateB = $derived(res.convB / res.seenB);
	const verdict = $derived(res.pZ < ALPHA ? (res.z > 0 ? L.winner : L.loser) : L.neutral);

	// Long run.
	interface LongRun {
		key: string;
		done: number;
		srm: number;
		win: number;
		any: number;
	}
	const paramKey = $derived(`${share}|${total}|${lossPct}|${loss}`);
	let long = $state<LongRun | null>(null);
	let running = $state(false);
	let token = 0;

	async function runLong() {
		const my = ++token;
		const rng = createRng(randomSeed());
		const cur: LongRun = { key: paramKey, done: 0, srm: 0, win: 0, any: 0 };
		running = true;
		long = { ...cur };
		while (cur.done < RUNS && my === token) {
			const t0 = performance.now();
			while (cur.done < RUNS && performance.now() - t0 < CHUNK_MS) {
				const r = oneTest(rng, total, share, lossPct, loss);
				if (r.srm.pValue < SRM_ALPHA) cur.srm++;
				if (r.pZ < ALPHA) {
					cur.any++;
					if (r.z > 0) cur.win++;
				}
				cur.done++;
			}
			long = { ...cur };
			await new Promise((r) => setTimeout(r, 0));
		}
		if (my === token) running = false;
	}
	const stale = $derived(long !== null && long.key !== paramKey);

	function newRun() {
		seed = randomSeed();
	}

	// Chi-square chart.
	const XMAX = 16;
	const dist = chiSquare(1);
	const M = { top: 12, right: 16, bottom: 44, left: 16 };
	const SPLIT_M = { top: 8, right: 16, bottom: 8, left: 16 };
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>
	<div class="controls">
		<div class="seg">
			<span class="label">{L.split}</span>
			<SegmentedControl label={L.split} options={splitOptions} bind:value={splitStr} />
		</div>
		<Slider
			label={L.total}
			bind:value={sizeIdx}
			min={0}
			max={SIZES.length - 1}
			step={1}
			format={(v) => int(SIZES[v])}
		/>
		<Slider
			label={L.lossLabel}
			bind:value={lossPct}
			min={0}
			max={5}
			step={0.1}
			format={(v) => `${fmt(lang, v, 1)} %`}
		/>
		<div class="seg">
			<span class="label">{L.who}</span>
			<SegmentedControl label={L.who} options={lossOptions} bind:value={loss} />
		</div>
	</div>

	<div class="buttons">
		<Button variant="primary" onclick={newRun}>{L.newRun}</Button>
		<Button onclick={runLong} disabled={running}>{fill(L.run, { k: int(RUNS) })}</Button>
		{#if running && long}
			<span class="hint" aria-live="polite"
				>{fill(L.running, { done: int(long.done), k: int(RUNS) })}</span
			>
		{/if}
	</div>

	<Legend
		items={[
			{ label: L.a, color: 'var(--series-1)', kind: 'swatch' },
			{ label: L.b, color: 'var(--series-2)', kind: 'swatch' },
			{
				label: fill(L.planned, { p: `${Math.round(share * 100)} %` }),
				color: 'var(--ink)',
				dashed: true
			}
		]}
	/>
	<Chart label={L.chartSplit} height={64} margin={SPLIT_M}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, 1]).range([0, innerWidth])}
			{@const fa = res.seenA / seenTotal}
			<rect x={0} y={8} width={x(fa)} height={innerHeight - 16} fill="var(--series-1)" />
			<rect
				x={x(fa)}
				y={8}
				width={innerWidth - x(fa)}
				height={innerHeight - 16}
				fill="var(--series-2)"
			/>
			<line
				x1={x(share)}
				x2={x(share)}
				y1={0}
				y2={innerHeight}
				stroke="var(--ink)"
				stroke-width="2"
				stroke-dasharray="5 4"
			/>
		{/snippet}
	</Chart>

	<div class="readout">
		<p>
			{fill(L.counts, { a: int(res.seenA), b: int(res.seenB) })}<br />
			<span class="hint"
				>{fill(L.expected, {
					a: int(res.srm.expected[0]),
					b: int(res.srm.expected[1])
				})}
				· {fill(L.share, { p: pct(res.seenA / seenTotal, 2) })}</span
			>
		</p>
		<p>
			{fill(L.stat, { s: fmt(lang, res.srm.statistic, 2) })} ·
			<strong>{fill(L.pSrm, { p: pfmt(res.srm.pValue) })}</strong>
		</p>
		<p class="verdict" class:alarm={flagged} role="status">
			<span aria-hidden="true">{flagged ? '⚠' : '✓'}</span>
			{fill(flagged ? L.srm : L.ok, { t: fmt(lang, SRM_ALPHA, 3) })}
		</p>
	</div>

	<Legend
		items={[
			{ label: L.legNull, color: 'var(--series-1)' },
			{ label: fill(L.legThr, { c: fmt(lang, CRIT, 2) }), color: 'var(--ink-2)', dashed: true },
			{ label: L.legObs, color: 'var(--critical)' }
		]}
	/>
	<Chart label={L.chartChi} height={170} margin={M}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([0, XMAX]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, 0.75]).range([innerHeight, 0])}
			<AxisX scale={x} {innerHeight} label={L.chiX} />
			<DensityCurve
				fn={dist.pdf}
				xScale={x}
				yScale={y}
				from={0.3}
				to={XMAX}
				shade={[{ from: CRIT, to: XMAX, color: 'var(--series-1)' }]}
			/>
			<RuleX value={CRIT} xScale={x} {innerHeight} />
			<RuleX
				value={Math.min(res.srm.statistic, XMAX - 0.05)}
				xScale={x}
				{innerHeight}
				color="var(--critical)"
				dashed={false}
				label={res.srm.statistic > XMAX
					? fill(L.beyond, { s: fmt(lang, res.srm.statistic, 1) })
					: `χ² = ${fmt(lang, res.srm.statistic, 2)}`}
			/>
		{/snippet}
	</Chart>

	<section>
		<h3>{L.consTitle}</h3>
		<div class="table-wrap">
			<table class="tabular">
				<caption class="sr">{L.consTable}</caption>
				<thead>
					<tr>
						<th>{L.colVariant}</th>
						<th>{L.colVisitors}</th>
						<th>{L.colConv}</th>
						<th>{L.colRate}</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<th scope="row" class="a">{L.a}</th>
						<td>{int(res.seenA)}</td>
						<td>{int(res.convA)}</td>
						<td>{pct(rateA, 2)}</td>
					</tr>
					<tr>
						<th scope="row" class="b">{L.b}</th>
						<td>{int(res.seenB)}</td>
						<td>{int(res.convB)}</td>
						<td>{pct(rateB, 2)}</td>
					</tr>
				</tbody>
			</table>
		</div>
		<p>
			{fill(L.diff, { d: fmt(lang, res.diff * 100, 2), p: pfmt(res.pZ) })}<br />
			<strong>{verdict}</strong>
		</p>
	</section>

	<section>
		<h3>{L.longTitle}</h3>
		{#if long && long.done > 0}
			<div class="table-wrap" class:stale>
				<table class="tabular">
					<thead>
						<tr><th>{L.colMeasure}</th><th>{L.colShare}</th></tr>
					</thead>
					<tbody>
						<tr><th scope="row">{L.flagged}</th><td>{pct(long.srm / long.done)}</td></tr>
						<tr><th scope="row">{L.falseWin}</th><td>{pct(long.win / long.done)}</td></tr>
						<tr><th scope="row">{L.falseAny}</th><td>{pct(long.any / long.done)}</td></tr>
					</tbody>
				</table>
			</div>
			<p class="hint">{fill(L.longNote, { k: int(long.done) })}</p>
			{#if stale}<p class="hint warn">{L.stale}</p>{/if}
		{:else}
			<p class="hint">{fill(L.empty, { k: int(RUNS) })}</p>
		{/if}
	</section>
</div>

<PythonPanel code={python({ share, total, lossPct, loss, seed })} />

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
		display: grid;
		gap: 0.4rem;
	}
	.readout p {
		margin: 0;
	}
	.verdict {
		font-weight: 600;
		padding: 0.5rem 0.75rem;
		border: 1px solid var(--border);
		border-radius: 6px;
	}
	.verdict.alarm {
		border: 2px solid var(--critical);
		color: var(--ink);
		background: color-mix(in srgb, var(--critical) 12%, transparent);
	}
	section {
		display: grid;
		gap: 0.6rem;
	}
	section p {
		margin: 0;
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
	}
	th.a {
		color: var(--series-1-ink);
	}
	th.b {
		color: var(--series-2-ink);
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
</style>
