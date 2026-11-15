<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { normal } from '#lib/stats/distributions.ts';
	import {
		cohenD,
		cohenU3,
		overlapCoefficient,
		probabilityOfSuperiority
	} from '#lib/stats/effectsize.ts';
	import { summarize, twoSampleTTest } from '#lib/stats/tests.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import Area from '#lib/viz/Area.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import DraggableDots from '#lib/viz/DraggableDots.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const MEAN_A = 60;
	const SD = 20;
	const X_MIN = -10;
	const X_MAX = 140;
	const N_STEPS = [10, 20, 30, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
	const TABLE_N = [20, 200, 2000, 20000];

	const text = {
		en: {
			scenario:
				'Minutes per day spent in an app, version A against version B. Both versions have a standard deviation of 20 minutes, version A averages 60 minutes.',
			d: 'True effect d',
			n: 'Users per version n',
			drag: 'Mean of B',
			chart:
				'Two normal density curves for the minutes per day in version A and version B, with the shared area shaded. The mean of B can be dragged.',
			xAxis: 'Minutes per day',
			legA: 'Version A',
			legB: 'Version B',
			legOverlap: 'shared area (overlap)',
			dragDescribe: 'Mean of version B: {v} minutes per day',
			readTitle: 'What this d means (two normal curves, equal sd)',
			rD: "Cohen's d",
			rMin: 'Difference of the means',
			rOverlap: 'Overlap of the curves',
			rSup: 'P(random B beats random A)',
			rU3: 'Share of B above the mean of A (U3)',
			rLabel: 'Cohen’s rough label',
			min: '{v} min',
			negligible: 'below small',
			small: 'small',
			medium: 'medium',
			large: 'large',
			veryLarge: 'very large',
			caveat:
				'The labels 0.2 / 0.5 / 0.8 are conventions, not laws: whether a difference matters depends on the product.',
			sampleTitle: 'One simulated experiment',
			draw: 'Draw samples',
			sampleInfo:
				'{n} users per version drawn with the true d = {d}. The sample changes when you change d or n.',
			oD: 'Observed d',
			oDiff: 'Observed difference of the means',
			oCi: '95 % confidence interval',
			oP: 'Welch p-value',
			sig: 'significant at 5 %',
			notSig: 'not significant at 5 %',
			tableTitle: 'Same effect, different n',
			tableInfo:
				'One simulated experiment per row, with the true d from above. The observed d stays near the true one while the p-value collapses.',
			colN: 'Users per version',
			colD: 'Observed d',
			colDiff: 'Difference (min)',
			colP: 'p-value',
			colSig: 'At 5 %'
		},
		de: {
			scenario:
				'Minuten pro Tag in einer App, Version A gegen Version B. Beide Versionen haben eine Standardabweichung von 20 Minuten, Version A liegt im Schnitt bei 60 Minuten.',
			d: 'Wahrer Effekt d',
			n: 'Nutzer pro Version n',
			drag: 'Mittelwert von B',
			chart:
				'Zwei Normalverteilungs-Dichtekurven für die Minuten pro Tag in Version A und Version B, die gemeinsame Fläche ist schattiert. Der Mittelwert von B lässt sich ziehen.',
			xAxis: 'Minuten pro Tag',
			legA: 'Version A',
			legB: 'Version B',
			legOverlap: 'gemeinsame Fläche (Überlappung)',
			dragDescribe: 'Mittelwert von Version B: {v} Minuten pro Tag',
			readTitle: 'Was dieses d bedeutet (zwei Normalkurven, gleiche sd)',
			rD: 'Cohens d',
			rMin: 'Unterschied der Mittelwerte',
			rOverlap: 'Überlappung der Kurven',
			rSup: 'P(zufälliges B schlägt zufälliges A)',
			rU3: 'Anteil von B über dem Mittelwert von A (U3)',
			rLabel: 'Cohens grobe Einordnung',
			min: '{v} Min.',
			negligible: 'unter klein',
			small: 'klein',
			medium: 'mittel',
			large: 'groß',
			veryLarge: 'sehr groß',
			caveat:
				'Die Marken 0,2 / 0,5 / 0,8 sind Konventionen, keine Gesetze: Ob ein Unterschied zählt, hängt vom Produkt ab.',
			sampleTitle: 'Ein simuliertes Experiment',
			draw: 'Stichproben ziehen',
			sampleInfo:
				'{n} Nutzer pro Version, gezogen mit dem wahren d = {d}. Die Stichprobe ändert sich, wenn du d oder n änderst.',
			oD: 'Beobachtetes d',
			oDiff: 'Beobachteter Unterschied der Mittelwerte',
			oCi: '95-%-Konfidenzintervall',
			oP: 'Welch-p-Wert',
			sig: 'signifikant bei 5 %',
			notSig: 'nicht signifikant bei 5 %',
			tableTitle: 'Gleicher Effekt, anderes n',
			tableInfo:
				'Pro Zeile ein simuliertes Experiment mit dem wahren d von oben. Das beobachtete d bleibt nahe am wahren, der p-Wert bricht ein.',
			colN: 'Nutzer pro Version',
			colD: 'Beobachtetes d',
			colDiff: 'Unterschied (Min.)',
			colP: 'p-Wert',
			colSig: 'Bei 5 %'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const num = (v: number, d = 0) => fmt(lang, v, d);
	const pct = (v: number) => `${fmt(lang, v * 100, v > 0.9995 || v < 0.0005 ? 2 : 1)} %`;
	const fmtP = (p: number) =>
		p < 0.001 ? '< 0.001'.replace('.', lang === 'de' ? ',' : '.') : fmt(lang, p, 3);

	const normalDist = normal();
	const pdf = (mu: number) => (v: number) => normalDist.pdf((v - mu) / SD) / SD;

	let d = $state(0.5);
	let nIdx = $state(3);
	let seed = $state(11);

	const n = $derived(N_STEPS[nIdx]);
	const meanB = $derived(MEAN_A + d * SD);
	const dragged = {
		get: () => [MEAN_A + d * SD],
		set: (v: number[]) => (d = Math.round(((v[0] - MEAN_A) / SD) * 20) / 20)
	};

	const overlap = $derived(overlapCoefficient(d));
	const sup = $derived(probabilityOfSuperiority(d));
	const u3 = $derived(cohenU3(d));
	const label = $derived.by(() => {
		const a = Math.abs(d);
		if (a < 0.2) return L.negligible;
		if (a < 0.5) return L.small;
		if (a < 0.8) return L.medium;
		if (a < 1.2) return L.large;
		return L.veryLarge;
	});

	const yMax = pdf(0)(0) * 1.15;
	const shared = Array.from({ length: 301 }, (_, i) => {
		const x = X_MIN + ((X_MAX - X_MIN) * i) / 300;
		return x;
	});
	const sharedData = $derived(
		shared.map((x) => ({ x, y0: 0, y1: Math.min(pdf(MEAN_A)(x), pdf(meanB)(x)) }))
	);

	function experiment(size: number, trueD: number, s: number) {
		const rng = createRng(s);
		const a = Array.from({ length: size }, () => rng.normal(MEAN_A, SD));
		const b = Array.from({ length: size }, () => rng.normal(MEAN_A + trueD * SD, SD));
		const test = twoSampleTTest(summarize(a), summarize(b));
		return { d: cohenD(a, b), diff: test.diff, p: test.pValue, ci: test.ci };
	}
	const obs = $derived(experiment(n, d, seed));
	const rows = $derived(
		TABLE_N.map((size, i) => ({ size, ...experiment(size, d, seed + 101 * (i + 1)) }))
	);

	const M = { top: 12, right: 16, bottom: 44, left: 16 };
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>
	<div class="controls">
		<Slider label={L.d} bind:value={d} min={-1} max={3} step={0.05} format={(v) => num(v, 2)} />
		<Slider
			label={L.n}
			bind:value={nIdx}
			min={0}
			max={N_STEPS.length - 1}
			step={1}
			format={() => n.toLocaleString(lang)}
		/>
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.legA, color: 'var(--series-1)' },
				{ label: L.legB, color: 'var(--series-2)' },
				{ label: L.legOverlap, color: 'var(--ink-2)', kind: 'swatch', opacity: 0.4 }
			]}
		/>
	</div>

	<Chart label={L.chart} height={300} margin={M}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear().domain([X_MIN, X_MAX]).range([0, innerWidth])}
			{@const y = scaleLinear()
				.domain([0, yMax])
				.range([innerHeight - 26, 0])}
			<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => String(v)} />
			<Area data={sharedData} xScale={x} yScale={y} color="var(--ink-2)" opacity={0.4} />
			<DensityCurve fn={pdf(MEAN_A)} xScale={x} yScale={y} color="var(--series-1)" />
			<DensityCurve fn={pdf(meanB)} xScale={x} yScale={y} color="var(--series-2)" />
			<RuleX value={MEAN_A} xScale={x} innerHeight={innerHeight - 26} />
			<g transform="translate(0,{innerHeight - 34})">
				<DraggableDots
					bind:values={dragged.get, dragged.set}
					xScale={x}
					{innerWidth}
					innerHeight={30}
					min={X_MIN + 10}
					max={X_MAX - 10}
					step={1}
					color="var(--series-2)"
					describe={(v) => fill(L.dragDescribe, { v: num(v, 0) })}
				/>
			</g>
		{/snippet}
	</Chart>

	<section>
		<h3>{L.readTitle}</h3>
		<dl class="read tabular">
			<div>
				<dt>{L.rD}</dt>
				<dd>{num(d, 2)}</dd>
			</div>
			<div>
				<dt>{L.rMin}</dt>
				<dd>{fill(L.min, { v: num(d * SD, 0) })}</dd>
			</div>
			<div>
				<dt>{L.rOverlap}</dt>
				<dd>{pct(overlap)}</dd>
			</div>
			<div>
				<dt>{L.rSup}</dt>
				<dd>{pct(sup)}</dd>
			</div>
			<div>
				<dt>{L.rU3}</dt>
				<dd>{pct(u3)}</dd>
			</div>
			<div>
				<dt>{L.rLabel}</dt>
				<dd>{label}</dd>
			</div>
		</dl>
		<p class="hint">{L.caveat}</p>
	</section>

	<section>
		<h3>{L.sampleTitle}</h3>
		<div class="buttons">
			<Button variant="primary" onclick={() => (seed = randomSeed())}>{L.draw}</Button>
		</div>
		<p class="hint">{fill(L.sampleInfo, { n: n.toLocaleString(lang), d: num(d, 2) })}</p>
		<dl class="read tabular" aria-live="polite">
			<div>
				<dt>{L.oD}</dt>
				<dd>{num(obs.d, 2)}</dd>
			</div>
			<div>
				<dt>{L.oDiff}</dt>
				<dd>{fill(L.min, { v: num(obs.diff, 2) })}</dd>
			</div>
			<div>
				<dt>{L.oCi}</dt>
				<dd>{num(obs.ci[0], 2)} … {num(obs.ci[1], 2)} {fill(L.min, { v: '' }).trim()}</dd>
			</div>
			<div>
				<dt>{L.oP}</dt>
				<dd>{fmtP(obs.p)} <span class="verdict">({obs.p < 0.05 ? L.sig : L.notSig})</span></dd>
			</div>
			<div>
				<dt>{L.rOverlap}</dt>
				<dd>{pct(overlap)}</dd>
			</div>
		</dl>
	</section>

	<section>
		<h3>{L.tableTitle}</h3>
		<p class="hint">{L.tableInfo}</p>
		<div class="table-wrap">
			<table class="tabular">
				<thead>
					<tr>
						<th scope="col">{L.colN}</th>
						<th scope="col">{L.colD}</th>
						<th scope="col">{L.colDiff}</th>
						<th scope="col">{L.colP}</th>
						<th scope="col">{L.colSig}</th>
					</tr>
				</thead>
				<tbody>
					{#each rows as r (r.size)}
						<tr>
							<th scope="row">{r.size.toLocaleString(lang)}</th>
							<td>{num(r.d, 2)}</td>
							<td>{num(r.diff, 2)}</td>
							<td>{fmtP(r.p)}</td>
							<td>{r.p < 0.05 ? '✓' : '–'}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
</div>

<PythonPanel code={python({ d, n, seed })} />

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
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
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
	.read {
		margin: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
		gap: 0.5rem 1.5rem;
	}
	.read div {
		display: grid;
		gap: 0.1rem;
	}
	dt {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		font-size: 1.1rem;
		font-weight: 600;
	}
	.verdict {
		font-size: 0.85rem;
		font-weight: 400;
		color: var(--ink-2);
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
