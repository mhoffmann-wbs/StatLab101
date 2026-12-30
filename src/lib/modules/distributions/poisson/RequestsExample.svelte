<script lang="ts">
	import { scaleLinear } from 'd3';
	import { untrack } from 'svelte';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed, type Rng } from '#lib/stats/rng.ts';
	import { poisson } from '#lib/stats/distributions.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { pythonRequests } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'coffee' | 'football' | 'requests' } = $props();

	const DAY = 86400;

	const text = {
		en: {
			lambda: 'Average requests per second λ',
			capacity: 'Server capacity C (requests per second)',
			minute: 'Simulate 1 minute',
			hour: 'Simulate 1 hour',
			setCap: 'Set capacity for ≤ 1 overloaded second per day',
			pmfTitle: 'How many requests arrive in one second?',
			ok: 'Handled (k ≤ C)',
			over: 'Overloaded (k > C)',
			capRule: 'C = {c}',
			xAxis: 'Requests in one second (k)',
			yAxis: 'Probability',
			pmfLabel:
				'Bar chart of the Poisson probabilities for requests per second, with the bars above the capacity highlighted',
			board: 'Overload in theory',
			pOver: 'P(X > C), chance that a second is overloaded',
			perDay: 'Overloaded seconds per day (86,400 · P)',
			oneIn: 'about 1 in {n} seconds',
			never: 'practically never',
			needTitle: 'Headroom grows with √λ, not with λ',
			needC: 'Capacity for ≤ 1 overloaded second per day',
			avg: 'Average load λ',
			headroom: 'Headroom C − λ',
			zInfo: '≈ {z} · √λ  (√λ = {s})',
			double: 'At 2λ the headroom grows only to about {h} – roughly √2 times, not 2 times.',
			series: 'Requests per second, simulated',
			seriesTitle: 'Simulated traffic',
			seriesHint: 'Press “Simulate 1 minute” to draw one second after another.',
			tAxis: 'Second',
			seriesLabel:
				'Bar chart of simulated requests per second over time, with overloaded seconds highlighted and a line at the capacity',
			simTitle: 'Simulated vs. theory',
			simSeconds: 'Seconds simulated',
			simOver: 'Overloaded seconds',
			simShare: 'Share, simulated',
			thShare: 'Share, theory',
			none: '–',
			shown: 'Chart shows the first 60 of {n} seconds.',
			rarePart: 'Overload is rare here, so a short run may show none at all.',
			tipTheory: 'P(X = k): {v}',
			tipSecond: 'Second {s}: {v} requests'
		},
		de: {
			lambda: 'Durchschnittliche Anfragen pro Sekunde λ',
			capacity: 'Serverkapazität C (Anfragen pro Sekunde)',
			minute: '1 Minute simulieren',
			hour: '1 Stunde simulieren',
			setCap: 'Kapazität für ≤ 1 überlastete Sekunde pro Tag setzen',
			pmfTitle: 'Wie viele Anfragen kommen in einer Sekunde an?',
			ok: 'Bewältigt (k ≤ C)',
			over: 'Überlastet (k > C)',
			capRule: 'C = {c}',
			xAxis: 'Anfragen in einer Sekunde (k)',
			yAxis: 'Wahrscheinlichkeit',
			pmfLabel:
				'Balkendiagramm der Poisson-Wahrscheinlichkeiten für Anfragen pro Sekunde, die Balken oberhalb der Kapazität sind hervorgehoben',
			board: 'Überlastung in der Theorie',
			pOver: 'P(X > C), Chance auf eine überlastete Sekunde',
			perDay: 'Überlastete Sekunden pro Tag (86.400 · P)',
			oneIn: 'etwa jede {n}. Sekunde',
			never: 'praktisch nie',
			needTitle: 'Die Reserve wächst mit √λ, nicht mit λ',
			needC: 'Kapazität für ≤ 1 überlastete Sekunde pro Tag',
			avg: 'Durchschnittliche Last λ',
			headroom: 'Reserve C − λ',
			zInfo: '≈ {z} · √λ  (√λ = {s})',
			double:
				'Bei 2λ wächst die Reserve nur auf etwa {h} – ungefähr das √2-Fache, nicht das Doppelte.',
			series: 'Anfragen pro Sekunde, simuliert',
			seriesTitle: 'Simulierter Verkehr',
			seriesHint: 'Drücke „1 Minute simulieren“, um Sekunde für Sekunde zu ziehen.',
			tAxis: 'Sekunde',
			seriesLabel:
				'Balkendiagramm der simulierten Anfragen pro Sekunde über die Zeit, überlastete Sekunden sind hervorgehoben, dazu eine Linie bei der Kapazität',
			simTitle: 'Simulation vs. Theorie',
			simSeconds: 'Simulierte Sekunden',
			simOver: 'Überlastete Sekunden',
			simShare: 'Anteil, simuliert',
			thShare: 'Anteil, Theorie',
			none: '–',
			shown: 'Das Diagramm zeigt die ersten 60 von {n} Sekunden.',
			rarePart: 'Überlastung ist hier selten, ein kurzer Lauf zeigt womöglich keine.',
			tipTheory: 'P(X = k): {v}',
			tipSecond: 'Sekunde {s}: {v} Anfragen'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let lambda = $state(20);
	let capacity = $state(30);
	let seed = $state(42);
	let hoverX = $state<number | null>(null);
	let hoverT = $state<number | null>(null);

	let series = $state.raw<number[]>([]);
	let rng: Rng = createRng(0);

	function restart() {
		rng = createRng(seed);
		series = [];
	}
	// Changing λ discards everything simulated with the old value.
	$effect(() => {
		void lambda;
		untrack(restart);
	});

	function simulate(seconds: number) {
		rng = createRng(seed);
		series = Array.from({ length: seconds }, () => rng.poisson(lambda));
		seed = randomSeed();
	}

	/** Smallest C with P(X > C) <= 1 / 86400. */
	function neededCapacity(lam: number): number {
		const d = poisson(lam);
		let c = Math.floor(lam);
		while (d.sf(c) > 1 / DAY && c < 1000) c++;
		return c;
	}

	const dist = $derived(poisson(lambda));
	const pOver = $derived(dist.sf(capacity));
	const perDay = $derived(DAY * pOver);
	const needed = $derived(neededCapacity(lambda));
	const headroomNeeded = $derived(needed - lambda);
	const sqrtL = $derived(Math.sqrt(lambda));
	const headroomDouble = $derived(neededCapacity(2 * lambda) - 2 * lambda);

	const kmax = $derived(Math.ceil(lambda + 5 * Math.sqrt(lambda) + 3));
	const xMax = $derived(Math.min(400, Math.max(kmax, capacity + 3)));
	const ks = $derived(Array.from({ length: kmax + 1 }, (_, j) => j));
	const yMax = $derived(Math.max(...ks.map((j) => dist.pmf(j))) * 1.15);
	const hoverK = $derived(
		hoverX === null ? undefined : Math.min(kmax, Math.max(0, Math.round(hoverX)))
	);

	const n = $derived(series.length);
	const simOver = $derived(series.filter((c) => c > capacity).length);
	const shown = $derived(series.slice(0, 60));
	const seriesMax = $derived(Math.max(capacity * 1.1, ...shown, lambda) * 1.1);
	const hoverS = $derived(
		hoverT === null ? undefined : Math.min(shown.length - 1, Math.max(0, Math.round(hoverT - 1)))
	);

	const pct = (v: number) => {
		const p = v * 100;
		if (v === 0) return `0 %`;
		if (p < 0.001) return `< ${fmt(lang, 0.001, 3)} %`;
		return `${fmt(lang, p, p < 0.1 ? 3 : p < 10 ? 2 : 1)} %`;
	};
	const countFmt = (v: number) => {
		if (v < 0.005) return v === 0 ? '0' : `< ${fmt(lang, 0.01, 2)}`;
		if (v < 10) return fmt(lang, v, 2);
		return Math.round(v).toLocaleString(lang);
	};

	const legendOver = $derived([
		{ label: L.ok, color: 'var(--series-1)', kind: 'swatch' as const, opacity: 0.6 },
		{ label: L.over, color: 'var(--series-2)', kind: 'swatch' as const, opacity: 0.8 },
		{ label: `λ = ${fmt(lang, lambda, 0)}`, color: 'var(--ink-2)', dashed: true }
	]);
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />

	<div class="controls">
		<Slider
			label={L.lambda}
			bind:value={lambda}
			min={1}
			max={100}
			step={1}
			format={(v) => fmt(lang, v, 0)}
		/>
		<Slider
			label={L.capacity}
			bind:value={capacity}
			min={1}
			max={200}
			step={1}
			format={(v) => fmt(lang, v, 0)}
		/>
	</div>

	<div class="buttons">
		<Button onclick={() => (capacity = Math.min(200, needed))}>{L.setCap}</Button>
	</div>

	<section>
		<h3 class="head">{L.pmfTitle}</h3>
		<Legend items={legendOver} />
		<Chart label={L.pmfLabel} height={280}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear()
					.domain([-0.5, xMax + 0.5])
					.range([0, innerWidth])}
				{@const y = scaleLinear().domain([0, yMax]).range([innerHeight, 0])}
				{@const bw = x(1) - x(0)}
				<AxisY
					scale={y}
					{innerWidth}
					label={L.yAxis}
					format={(v) => fmt(lang, v * 100, 0) + ' %'}
				/>
				<AxisX scale={x} {innerHeight} label={L.xAxis} />
				{#each ks as j (j)}
					<rect
						x={x(j - 0.5) + bw * 0.1}
						y={y(dist.pmf(j))}
						width={bw * 0.8}
						height={innerHeight - y(dist.pmf(j))}
						class={j > capacity ? 'bar over' : 'bar'}
					/>
				{/each}
				<RuleX value={lambda} xScale={x} {innerHeight} />
				<RuleX
					value={capacity + 0.5}
					xScale={x}
					{innerHeight}
					dashed={false}
					color="var(--series-2-ink)"
					label={fill(L.capRule, { c: capacity })}
				/>
				{#if hoverK !== undefined}
					<rect x={x(hoverK - 0.5)} y={0} width={bw} height={innerHeight} class="hover-band" />
					<Tooltip
						x={x(hoverK)}
						y={y(dist.pmf(hoverK))}
						{innerWidth}
						lines={[`k = ${hoverK}`, fill(L.tipTheory, { v: pct(dist.pmf(hoverK)) })]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverX} />
			{/snippet}
		</Chart>
	</section>

	<div class="board tabular">
		<section class="card">
			<h3>{L.board}</h3>
			<dl>
				<dt>{L.pOver}</dt>
				<dd class="big over-ink">
					{pct(pOver)}
				</dd>
				<dt>{L.perDay}</dt>
				<dd class="big">{countFmt(perDay)}</dd>
			</dl>
			<p class="sub">
				{#if pOver > 0 && pOver < 0.5 && 1 / pOver < 1e12}
					{fill(L.oneIn, { n: Math.round(1 / pOver).toLocaleString(lang) })}
				{:else if pOver === 0}
					{L.never}
				{/if}
			</p>
		</section>
		<section class="card">
			<h3>{L.needTitle}</h3>
			<dl>
				<dt>{L.avg}</dt>
				<dd>{fmt(lang, lambda, 0)}</dd>
				<dt>{L.needC}</dt>
				<dd class="big">{needed.toLocaleString(lang)}</dd>
				<dt>{L.headroom}</dt>
				<dd class="big">
					{fmt(lang, headroomNeeded, 0)}
					<span class="sub-inline"
						>{fill(L.zInfo, {
							z: fmt(lang, headroomNeeded / sqrtL, 1),
							s: fmt(lang, sqrtL, 1)
						})}</span
					>
				</dd>
			</dl>
			<p class="sub">{fill(L.double, { h: fmt(lang, headroomDouble, 0) })}</p>
		</section>
	</div>

	<section>
		<h3 class="head">{L.seriesTitle}</h3>
		<div class="buttons">
			<Button variant="primary" onclick={() => simulate(60)}>{L.minute}</Button>
			<Button onclick={() => simulate(3600)}>{L.hour}</Button>
			<Button onclick={restart}>{t(lang, 'controls.reset')}</Button>
		</div>
		<Chart label={L.seriesLabel} height={240}>
			{#snippet children({ innerWidth, innerHeight })}
				{@const x = scaleLinear().domain([0.5, 60.5]).range([0, innerWidth])}
				{@const y = scaleLinear().domain([0, seriesMax]).range([innerHeight, 0])}
				{@const bw = x(2) - x(1)}
				<AxisY scale={y} {innerWidth} label={L.series} />
				<AxisX scale={x} {innerHeight} label={L.tAxis} tickValues={[1, 10, 20, 30, 40, 50, 60]} />
				{#each shown as c, i (i)}
					<rect
						x={x(i + 1) - bw / 2 + bw * 0.1}
						y={y(c)}
						width={bw * 0.8}
						height={innerHeight - y(c)}
						class={c > capacity ? 'bar over' : 'bar'}
					/>
				{/each}
				<RuleY
					value={capacity}
					yScale={y}
					{innerWidth}
					dashed={false}
					color="var(--series-2-ink)"
					label={fill(L.capRule, { c: capacity })}
				/>
				{#if !n}
					<text x={innerWidth / 2} y={innerHeight / 2} class="hint" text-anchor="middle"
						>{L.seriesHint}</text
					>
				{/if}
				{#if hoverS !== undefined && n}
					<rect x={x(hoverS + 0.5)} y={0} width={bw} height={innerHeight} class="hover-band" />
					<Tooltip
						x={x(hoverS + 1)}
						y={y(shown[hoverS])}
						{innerWidth}
						lines={[fill(L.tipSecond, { s: hoverS + 1, v: shown[hoverS] })]}
					/>
				{/if}
				<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverT} />
			{/snippet}
		</Chart>
		{#if n > 60}<p class="sub">{fill(L.shown, { n: n.toLocaleString(lang) })}</p>{/if}
	</section>

	<section class="card tabular">
		<h3>{L.simTitle}</h3>
		<dl>
			<dt>{L.simSeconds}</dt>
			<dd>{n ? n.toLocaleString(lang) : L.none}</dd>
			<dt>{L.simOver}</dt>
			<dd>{n ? simOver.toLocaleString(lang) : L.none}</dd>
			<dt>{L.simShare}</dt>
			<dd class="big">{n ? pct(simOver / n) : L.none}</dd>
			<dt>{L.thShare}</dt>
			<dd class="big">{pct(pOver)}</dd>
		</dl>
		{#if pOver * (n || 60) < 1}<p class="sub">{L.rarePart}</p>{/if}
	</section>
</div>

<PythonPanel code={pythonRequests({ lambda, capacity, seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.75rem 1.5rem;
		align-items: end;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
	}
	.head {
		font-size: 0.95rem;
		margin: 0 0 0.25rem;
	}
	.board {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.6rem 0.85rem;
		display: grid;
		gap: 0.5rem;
		align-content: start;
	}
	.card h3 {
		font-size: 0.95rem;
		margin: 0;
	}
	dl {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.15rem 0.75rem;
		margin: 0;
		font-size: 0.9rem;
	}
	dt {
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		text-align: right;
		font-weight: 600;
	}
	dd.big {
		font-size: 1.1rem;
	}
	.over-ink {
		color: var(--series-2-ink);
	}
	.sub {
		margin: 0;
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.sub-inline {
		font-size: 0.8rem;
		font-weight: 400;
		color: var(--ink-2);
		white-space: nowrap;
	}
	.hint {
		font-size: 13px;
		fill: var(--ink-2);
	}
	.bar {
		fill: var(--series-1);
		fill-opacity: 0.6;
	}
	.bar.over {
		fill: var(--series-2);
		fill-opacity: 0.85;
	}
	.hover-band {
		fill: var(--ink);
		fill-opacity: 0.06;
		pointer-events: none;
	}
	@media (max-width: 640px) {
		.board,
		.controls {
			grid-template-columns: 1fr;
		}
	}
</style>
