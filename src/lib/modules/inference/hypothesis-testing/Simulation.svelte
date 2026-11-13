<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { studentT } from '#lib/stats/distributions.ts';
	import { criticalValues, oneSampleTTest, summarize, type Alternative } from '#lib/stats/tests.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import DensityCurve from '#lib/viz/DensityCurve.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Formula from '#lib/ui/Formula.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const MU0 = 500;
	const MAX_N = 100;
	const DOT_R = 5;

	const text = {
		en: {
			trueMean: 'True mean weight',
			sd: 'Standard deviation of loaves',
			n: 'Sample size n',
			alpha: 'Significance level α',
			alternative: 'Alternative hypothesis H₁',
			twoSided: 'μ ≠ 500',
			less: 'μ < 500',
			resample: 'Weigh a new sample',
			g: 'g',
			hiddenTruth: 'You know the true mean; the test only sees the sample.',
			step1: 'Hypotheses',
			step1Text:
				'The bakery claims the loaves weigh 500 g on average. H₀ is what you assume until the data speak against it.',
			h0: 'H₀: μ = 500 g (the claim is true)',
			h1Two: 'H₁: μ ≠ 500 g (the mean weight differs)',
			h1Less: 'H₁: μ < 500 g (loaves are underweight)',
			step2: 'Data',
			step2Text: 'You weigh {n} loaves.',
			mean: 'Sample mean x̄',
			s: 'Sample SD s',
			sizeN: 'n',
			dots: 'one loaf',
			xbar: 'sample mean x̄',
			claim: 'claim 500 g',
			weightAxis: 'Weight (g)',
			tipLoaf: 'Loaf: {w} g',
			step3: 'Test statistic',
			step3Text:
				'How many standard errors is the sample mean away from the claimed 500 g? The standard error s/√n says how much a mean of {n} loaves typically wobbles.',
			step4: 'Null distribution',
			step4Text:
				'If H₀ were true, t would follow a t distribution with {df} degrees of freedom. The p-value is the shaded area at least as far out as your t.',
			curve: 't distribution under H₀',
			observed: 'observed t = {t}',
			critical: 'critical value for α',
			pArea: 'p-value area',
			rejection: 'rejection region (area α)',
			xAxis: 'Test statistic t',
			yAxis: 'Density',
			tipT: 't = {t}',
			tipDensity: 'density {v}',
			chart:
				'Density of the t distribution under H₀ with the rejection region, the p-value area and the observed t',
			step5: 'Decision',
			pValue: 'p-value',
			reject: 'Reject H₀',
			keep: 'Do not reject H₀',
			rejectWhy: 'p < α = {a}: data this extreme would be rare if the claim were true.',
			keepWhy: 'p ≥ α = {a}: the data are compatible with the claim. That does not prove it.',
			ci: '{c} % confidence interval for μ',
			ciTwo: 'The interval {in} 500 g – exactly what the two-sided test at α = {a} says.',
			ciIn: 'contains',
			ciOut: 'excludes',
			truth: 'Truth check',
			trueIs: 'The true mean is {mu} g.',
			correctReject: 'Correct decision: there is a real difference and the test found it.',
			correctKeep: 'Correct decision: the claim is true and the test did not complain.',
			type1: 'Type I error (false alarm): the claim is true, but this sample made it look false.',
			type2:
				'Type II error (missed difference): the claim is false, but this sample was not convincing enough.',
			next: 'How often each kind of error happens is the topic of the next module.'
		},
		de: {
			trueMean: 'Wahres mittleres Gewicht',
			sd: 'Standardabweichung der Brote',
			n: 'Stichprobengröße n',
			alpha: 'Signifikanzniveau α',
			alternative: 'Alternativhypothese H₁',
			twoSided: 'μ ≠ 500',
			less: 'μ < 500',
			resample: 'Neue Stichprobe wiegen',
			g: 'g',
			hiddenTruth: 'Du kennst den wahren Mittelwert; der Test sieht nur die Stichprobe.',
			step1: 'Hypothesen',
			step1Text:
				'Die Bäckerei behauptet, die Brote wiegen im Mittel 500 g. H₀ gilt so lange, bis die Daten klar dagegen sprechen.',
			h0: 'H₀: μ = 500 g (die Behauptung stimmt)',
			h1Two: 'H₁: μ ≠ 500 g (das mittlere Gewicht weicht ab)',
			h1Less: 'H₁: μ < 500 g (die Brote sind zu leicht)',
			step2: 'Daten',
			step2Text: 'Du wiegst {n} Brote.',
			mean: 'Stichprobenmittel x̄',
			s: 'Stichproben-SD s',
			sizeN: 'n',
			dots: 'ein Brot',
			xbar: 'Stichprobenmittel x̄',
			claim: 'Behauptung 500 g',
			weightAxis: 'Gewicht (g)',
			tipLoaf: 'Brot: {w} g',
			step3: 'Teststatistik',
			step3Text:
				'Wie viele Standardfehler liegt der Stichprobenmittelwert von den behaupteten 500 g entfernt? Der Standardfehler s/√n zeigt, wie stark ein Mittel aus {n} Broten typischerweise schwankt.',
			step4: 'Nullverteilung',
			step4Text:
				'Wäre H₀ wahr, würde t einer t-Verteilung mit {df} Freiheitsgraden folgen. Der p-Wert ist die schattierte Fläche, die mindestens so weit außen liegt wie dein t.',
			curve: 't-Verteilung unter H₀',
			observed: 'beobachtetes t = {t}',
			critical: 'kritischer Wert für α',
			pArea: 'p-Wert-Fläche',
			rejection: 'Ablehnungsbereich (Fläche α)',
			xAxis: 'Teststatistik t',
			yAxis: 'Dichte',
			tipT: 't = {t}',
			tipDensity: 'Dichte {v}',
			chart:
				'Dichte der t-Verteilung unter H₀ mit Ablehnungsbereich, p-Wert-Fläche und beobachtetem t',
			step5: 'Entscheidung',
			pValue: 'p-Wert',
			reject: 'H₀ ablehnen',
			keep: 'H₀ nicht ablehnen',
			rejectWhy: 'p < α = {a}: So extreme Daten wären bei einer wahren Behauptung selten.',
			keepWhy: 'p ≥ α = {a}: Die Daten passen zur Behauptung. Bewiesen ist sie damit nicht.',
			ci: '{c} %-Konfidenzintervall für μ',
			ciTwo: 'Das Intervall {in} 500 g – genau das, was der zweiseitige Test bei α = {a} sagt.',
			ciIn: 'enthält',
			ciOut: 'enthält nicht',
			truth: 'Wahrheitscheck',
			trueIs: 'Der wahre Mittelwert beträgt {mu} g.',
			correctReject:
				'Richtige Entscheidung: Es gibt einen echten Unterschied und der Test hat ihn gefunden.',
			correctKeep:
				'Richtige Entscheidung: Die Behauptung stimmt und der Test hat nicht widersprochen.',
			type1:
				'Fehler 1. Art (Fehlalarm): Die Behauptung stimmt, aber diese Stichprobe ließ sie falsch aussehen.',
			type2:
				'Fehler 2. Art (verpasster Unterschied): Die Behauptung ist falsch, aber diese Stichprobe war nicht überzeugend genug.',
			next: 'Wie oft jede Fehlerart vorkommt, untersucht das nächste Modul.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let mu = $state(496);
	let sd = $state(10);
	let n = $state(20);
	let alpha = $state(0.05);
	let alternative = $state<'two-sided' | 'less'>('two-sided');
	let seed = $state(42);
	let sampleNo = $state(0);
	let hoverT = $state<number | null>(null);
	let hoverW = $state<number | null>(null);

	const alt = $derived<Alternative>(alternative);
	const effSeed = $derived(seed + sampleNo);

	// Standard-normal draws fixed per sample, so moving the sliders rescales the same loaves smoothly.
	const zs = $derived.by(() => {
		const rng = createRng(effSeed);
		return Array.from({ length: MAX_N }, () => rng.normal());
	});
	const data = $derived(zs.slice(0, n).map((z) => mu + sd * z));

	const summary = $derived(summarize(data));
	const res = $derived(oneSampleTTest(summary, MU0, { alternative: alt, confidence: 1 - alpha }));
	const dist = $derived(studentT(n - 1));
	const crit = $derived(criticalValues(dist, alpha, alt));
	const reject = $derived(res.pValue < alpha);
	const h1True = $derived(alternative === 'two-sided' ? mu !== MU0 : mu < MU0);
	const outcome = $derived(
		reject ? (h1True ? 'correctReject' : 'type1') : h1True ? 'type2' : 'correctKeep'
	);
	const ciIncludes = $derived(res.ci[0] <= 0 && res.ci[1] >= 0);

	const num = (v: number, d = 2) => fmt(lang, v, d);
	// Numbers inside TeX: ASCII minus, braces around the decimal comma.
	const tn = (v: number, d = 2) => num(v, d).replace('−', '-').replace(',', '{,}');
	const fmtP = (p: number) =>
		p < 0.0001 ? '< 0.0001'.replace('.', lang === 'de' ? ',' : '.') : num(p, 4);
	const tex = $derived(
		String.raw`t = \frac{\bar x - 500}{s/\sqrt{n}} = \frac{${tn(summary.mean)} - 500}{${tn(summary.sd)}/\sqrt{${n}}} = ${tn(res.t)}`
	);

	const alphaOptions = $derived([0.1, 0.05, 0.01].map((a) => ({ value: a, label: num(a, 2) })));
	const altOptions = $derived([
		{ value: 'two-sided' as const, label: L.twoSided },
		{ value: 'less' as const, label: L.less }
	]);

	const SPAN = 4.5;
	const halfWidth = $derived(Math.max(SPAN, Math.abs(res.t) * 1.15 + 0.3));
	const yMax = $derived(dist.pdf(0) * 1.25);
	const pTail = $derived(
		alternative === 'less'
			? [{ from: -Infinity, to: res.t }]
			: [
					{ from: -Infinity, to: -Math.abs(res.t) },
					{ from: Math.abs(res.t), to: Infinity }
				]
	);
	const rejection = $derived(
		alternative === 'less'
			? [{ from: -Infinity, to: crit.lower }]
			: [
					{ from: -Infinity, to: crit.lower },
					{ from: crit.upper, to: Infinity }
				]
	);
	const critValues = $derived(alternative === 'less' ? [crit.lower] : [crit.lower, crit.upper]);

	// Strip plot domain: all data plus the claim, with padding.
	const dom = $derived.by(() => {
		const lo = Math.min(MU0, ...data);
		const hi = Math.max(MU0, ...data);
		const pad = Math.max((hi - lo) * 0.08, 1);
		return [lo - pad, hi + pad] as [number, number];
	});
	function stack(xs: number[], scale: (v: number) => number) {
		const placed: { px: number; level: number }[] = [];
		return xs
			.map((v) => ({ v, px: scale(v) }))
			.sort((a, b) => a.px - b.px)
			.map((d) => {
				let level = 0;
				while (placed.some((p) => p.level === level && Math.abs(p.px - d.px) < 2 * DOT_R + 1))
					level++;
				placed.push({ px: d.px, level });
				return { ...d, level };
			});
	}
	const stripH = $derived(Math.min(220, Math.max(110, 70 + 12 * Math.ceil(n / 5))));
</script>

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.trueMean}
			bind:value={mu}
			min={485}
			max={515}
			step={1}
			format={(v) => `${num(v, 0)} ${L.g}`}
		/>
		<Slider
			label={L.sd}
			bind:value={sd}
			min={2}
			max={20}
			step={1}
			format={(v) => `${num(v, 0)} ${L.g}`}
		/>
		<Slider label={L.n} bind:value={n} min={5} max={100} step={1} format={(v) => num(v, 0)} />
		<div class="seg">
			<span class="label">{L.alternative}</span>
			<SegmentedControl label={L.alternative} options={altOptions} bind:value={alternative} />
		</div>
		<div class="seg">
			<span class="label">{L.alpha}</span>
			<SegmentedControl label={L.alpha} options={alphaOptions} bind:value={alpha} />
		</div>
	</div>
	<p class="hint">{L.hiddenTruth}</p>
	<div class="buttons">
		<Button variant="primary" onclick={() => sampleNo++}>{L.resample}</Button>
		<Button
			onclick={() => {
				seed = randomSeed();
				sampleNo = 0;
			}}>{t(lang, 'controls.newSeed')}</Button
		>
	</div>

	<ol class="steps tabular">
		<li class="step">
			<span class="badge" aria-hidden="true">1</span>
			<div class="body">
				<h3>{L.step1}</h3>
				<p>{L.step1Text}</p>
				<p class="hyp"><strong>{L.h0}</strong></p>
				<p class="hyp"><strong>{alternative === 'less' ? L.h1Less : L.h1Two}</strong></p>
			</div>
		</li>

		<li class="step">
			<span class="badge" aria-hidden="true">2</span>
			<div class="body">
				<h3>{L.step2}</h3>
				<p>{fill(L.step2Text, { n })}</p>
				<p class="nums">
					<span>{L.mean} = <strong>{num(summary.mean, 1)} {L.g}</strong></span>
					<span>{L.s} = <strong>{num(summary.sd, 1)} {L.g}</strong></span>
					<span>{L.sizeN} = <strong>{n}</strong></span>
				</p>
				<Legend
					items={[
						{ label: L.dots, color: 'var(--series-1)' },
						{ label: L.xbar, color: 'var(--series-2)' },
						{ label: L.claim, color: 'var(--ink-2)', dashed: true }
					]}
				/>
				<Chart label={L.step2} height={stripH} margin={{ top: 8, right: 16, bottom: 44, left: 16 }}>
					{#snippet children({ innerWidth, innerHeight })}
						{@const x = scaleLinear().domain(dom).range([0, innerWidth]).nice()}
						{@const dots = stack(data, x)}
						<AxisX scale={x} {innerHeight} label={L.weightAxis} format={(v) => num(v, 0)} />
						<RuleX value={MU0} xScale={x} {innerHeight} />
						<RuleX
							value={summary.mean}
							xScale={x}
							{innerHeight}
							color="var(--series-2)"
							dashed={false}
						/>
						{#each dots as d, i (i)}
							<circle
								cx={d.px}
								cy={innerHeight - DOT_R - 2 - d.level * (2 * DOT_R + 1)}
								r={DOT_R}
								fill="var(--series-1)"
								fill-opacity={0.75}
								stroke="var(--surface)"
								stroke-width={0.5}
								class:hl={hoverW !== null && Math.abs(d.v - hoverW) < 0.01}
							/>
						{/each}
						{#each dots as d, i (i)}
							<circle
								cx={d.px}
								cy={innerHeight - DOT_R - 2 - d.level * (2 * DOT_R + 1)}
								r={DOT_R + 2}
								fill="transparent"
								role="presentation"
								onpointerenter={() => (hoverW = d.v)}
								onpointerleave={() => (hoverW = null)}
							/>
						{/each}
						{#if hoverW !== null}
							{@const hd = dots.find((d) => Math.abs(d.v - hoverW!) < 0.01)}
							{#if hd}
								<Tooltip
									x={hd.px}
									y={innerHeight - DOT_R - 2 - hd.level * (2 * DOT_R + 1) - DOT_R}
									{innerWidth}
									lines={[fill(L.tipLoaf, { w: num(hd.v, 1) })]}
								/>
							{/if}
						{/if}
					{/snippet}
				</Chart>
			</div>
		</li>

		<li class="step">
			<span class="badge" aria-hidden="true">3</span>
			<div class="body">
				<h3>{L.step3}</h3>
				<p>{fill(L.step3Text, { n })}</p>
				<Formula {tex} />
			</div>
		</li>

		<li class="step">
			<span class="badge" aria-hidden="true">4</span>
			<div class="body">
				<h3>{L.step4}</h3>
				<p>{fill(L.step4Text, { df: n - 1 })}</p>
				<div class="legend">
					<Legend
						items={[
							{ label: L.curve, color: 'var(--series-1)' },
							{ label: fill(L.observed, { t: num(res.t, 2) }), color: 'var(--ink)' },
							{ label: L.critical, color: 'var(--ink-2)', dashed: true }
						]}
					/>
					<ul class="swatches">
						<li>
							<svg width="18" height="12" aria-hidden="true"
								><rect
									x="1"
									y="1"
									width="16"
									height="10"
									rx="2"
									fill="var(--series-2)"
									fill-opacity="0.5"
								/></svg
							><span>{L.pArea}</span>
						</li>
						<li>
							<svg width="18" height="12" aria-hidden="true"
								><rect
									x="1"
									y="1"
									width="16"
									height="10"
									rx="2"
									fill="var(--ink-2)"
									fill-opacity="0.35"
								/></svg
							><span>{L.rejection}</span>
						</li>
					</ul>
				</div>
				<Chart label={L.chart} height={300}>
					{#snippet children({ innerWidth, innerHeight })}
						{@const x = scaleLinear().domain([-halfWidth, halfWidth]).range([0, innerWidth])}
						{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
						<AxisY scale={y} {innerWidth} label={L.yAxis} format={(v) => num(v, 1)} />
						<AxisX scale={x} {innerHeight} label={L.xAxis} format={(v) => num(v, 0)} />
						<g opacity={0.35}>
							<DensityCurve
								fn={(v) => dist.pdf(v)}
								xScale={x}
								yScale={y}
								color="none"
								shade={rejection.map((r) => ({ ...r, color: 'var(--ink-2)' }))}
							/>
						</g>
						<DensityCurve
							fn={(v) => dist.pdf(v)}
							xScale={x}
							yScale={y}
							shade={pTail.map((r) => ({ ...r, color: 'var(--series-2)' }))}
						/>
						{#each critValues as c (c)}
							<RuleX value={c} xScale={x} {innerHeight} />
						{/each}
						<RuleX value={res.t} xScale={x} {innerHeight} dashed={false} color="var(--ink)" />
						{#if hoverT !== null}
							{@const hx = x(hoverT)}
							<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
							<Tooltip
								x={hx}
								y={y(dist.pdf(hoverT)) + 30}
								{innerWidth}
								lines={[
									fill(L.tipT, { t: num(hoverT, 2) }),
									fill(L.tipDensity, { v: num(dist.pdf(hoverT), 2) })
								]}
							/>
						{/if}
						<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverT} />
					{/snippet}
				</Chart>
			</div>
		</li>

		<li class="step">
			<span class="badge" aria-hidden="true">5</span>
			<div class="body">
				<h3>{L.step5}</h3>
				<div class="decision" class:rej={reject} role="status">
					<p class="verdict">
						<span aria-hidden="true">{reject ? '✓' : '–'}</span>
						{reject ? L.reject : L.keep}
					</p>
					<p class="nums">
						<span>t = <strong>{num(res.t, 2)}</strong></span>
						<span>{L.pValue} = <strong>{fmtP(res.pValue)}</strong></span>
						<span>α = <strong>{num(alpha, 2)}</strong></span>
					</p>
					<p class="sub">{fill(reject ? L.rejectWhy : L.keepWhy, { a: num(alpha, 2) })}</p>
				</div>
				<p>
					{fill(L.ci, { c: num((1 - alpha) * 100, 0) })}:
					<strong>[{num(MU0 + res.ci[0], 1)}; {num(MU0 + res.ci[1], 1)}] {L.g}</strong>
				</p>
				{#if alternative === 'two-sided'}
					<p class="sub">
						{fill(L.ciTwo, { in: ciIncludes ? L.ciIn : L.ciOut, a: num(alpha, 2) })}
					</p>
				{/if}
				<div class="truth" class:err={outcome === 'type1' || outcome === 'type2'}>
					<p>
						<strong>{L.truth}:</strong>
						{fill(L.trueIs, { mu: num(mu, 0) })}
						<span aria-hidden="true">{outcome.startsWith('type') ? '⚠' : '✓'}</span>
						{L[outcome]}
					</p>
					<p class="sub">{L.next}</p>
				</div>
			</div>
		</li>
	</ol>
</div>

<PythonPanel code={python({ mu, sd, n, alpha, alternative, seed: effSeed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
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
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.steps {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 0.75rem;
	}
	.step {
		display: grid;
		grid-template-columns: 2rem minmax(0, 1fr);
		gap: 0.75rem;
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.75rem 0.85rem;
	}
	.badge {
		width: 1.75rem;
		height: 1.75rem;
		border-radius: 50%;
		background: var(--series-1);
		color: var(--surface);
		font-weight: 700;
		display: grid;
		place-items: center;
		font-size: 0.9rem;
	}
	.body {
		min-width: 0;
	}
	.body h3 {
		margin: 0.15rem 0 0.35rem;
		font-size: 1rem;
	}
	.body p {
		margin: 0.3rem 0;
		font-size: 0.92rem;
	}
	.hyp {
		font-size: 1rem;
	}
	.nums {
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem 1.25rem;
	}
	.sub {
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.decision {
		border: 1px solid var(--axis);
		border-radius: 8px;
		padding: 0.5rem 0.75rem;
		margin: 0.4rem 0;
	}
	.decision.rej {
		border-color: var(--good);
	}
	.verdict {
		font-weight: 700;
		font-size: 1.15rem !important;
		color: var(--ink-2);
	}
	.decision.rej .verdict {
		color: var(--good);
	}
	.truth {
		border-left: 3px solid var(--good);
		padding-left: 0.7rem;
		margin-top: 0.6rem;
	}
	.truth.err {
		border-left-color: var(--critical);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
	}
	.swatches {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.swatches li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}
	.crosshair {
		stroke: var(--axis);
	}
	circle.hl {
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	@media (max-width: 560px) {
		.step {
			grid-template-columns: 1fr;
		}
	}
</style>
