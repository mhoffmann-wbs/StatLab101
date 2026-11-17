<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import { twoProportionZTest } from '#lib/stats/tests.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Area from '#lib/viz/Area.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import HoverLayer from '#lib/viz/HoverLayer.svelte';
	import Tooltip from '#lib/viz/Tooltip.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const MAX_DAYS = 42;
	// Visitors per day and group, and baseline conversion rate (day 1 is a Monday).
	const N_WEEKDAY = 5000;
	const N_WEEKEND = 8000;
	const BASE_WEEKDAY = 0.1;
	const BASE_WEEKEND = 0.08;
	const ALPHA = 0.05;
	const QUICK = [3, 7, 10, 14, 28];

	type WeekendEffect = 'same' | 'half' | 'none';
	const FACTOR: Record<WeekendEffect, number> = { same: 1, half: 0.5, none: 0 };

	const text = {
		en: {
			example: 'Weekend effect',
			longRun: 'Long-run lift',
			novelty: 'Novelty boost on day 1',
			halfLife: 'Half-life of the boost',
			daysUnit: '{d} days',
			length: 'Test length',
			quick: 'Quick picks',
			same: 'same as weekdays',
			half: 'half as big',
			none: 'none',
			weekendEffect: 'Long-run effect on weekends',
			model:
				'Per day and group: {a} visitors on weekdays ({ra} baseline), {b} on weekends ({rb}). Day 1 is a Monday.',
			dailyTitle: 'Daily lift of B over A',
			cumTitle: 'Cumulative estimate if you stop after day {d}',
			dayAxis: 'Day (1 = Monday)',
			liftAxis: 'Relative lift',
			cumAxis: 'Cumulative relative lift',
			legObs: 'observed daily lift (95 % CI)',
			legTrue: 'true daily lift',
			legLong: 'true long-run lift',
			legWeekend: 'weekend',
			legEst: 'cumulative estimate',
			legBand: '95 % CI',
			legStop: 'stop day',
			stopLabel: 'stop',
			notRun: 'not run',
			weekendMix:
				'This test covers {k} weekend days of {d}, that is {s} of the traffic. In a full week it is {f}, so the mix is off.',
			wholeWeeks:
				'Whole weeks: the weekday/weekend mix matches a normal week ({f} of the traffic on weekends).',
			resultTitle: 'Result when you stop after day {d}',
			estimate: 'Estimated lift',
			ci: '95 % CI',
			pValue: 'p-value',
			truth: 'True long-run lift',
			over: 'Overstatement',
			points: '{v} points',
			significant: 'significant at α = 0.05',
			notSignificant: 'not significant',
			bias: 'The estimate is {v} points above the long-run lift – and it is {s}.',
			biasLow: 'The estimate is {v} points below the long-run lift – and it is {s}.',
			biasOk: 'The estimate is close to the long-run lift ({v} points off).',
			day: 'Day {d} ({wd})',
			weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
			tipObs: 'observed {v}',
			tipTrue: 'true {v}',
			tipCum: 'cumulative {v}',
			chartDaily:
				'Observed daily relative lift with confidence intervals, the true daily lift and the true long-run lift over six weeks',
			chartCum:
				'Cumulative relative lift estimate with confidence band against the true long-run lift and the chosen stop day'
		},
		de: {
			example: 'Wochenend-Effekt',
			longRun: 'Langfristiger Zuwachs',
			novelty: 'Neuheits-Bonus an Tag 1',
			halfLife: 'Halbwertszeit des Bonus',
			daysUnit: '{d} Tage',
			length: 'Testdauer',
			quick: 'Schnellwahl',
			same: 'wie unter der Woche',
			half: 'halb so groß',
			none: 'keiner',
			weekendEffect: 'Langfristiger Effekt am Wochenende',
			model:
				'Pro Tag und Gruppe: {a} Besucher an Werktagen ({ra} Basisrate), {b} am Wochenende ({rb}). Tag 1 ist ein Montag.',
			dailyTitle: 'Täglicher Zuwachs von B gegenüber A',
			cumTitle: 'Kumulierte Schätzung, wenn du nach Tag {d} stoppst',
			dayAxis: 'Tag (1 = Montag)',
			liftAxis: 'Relativer Zuwachs',
			cumAxis: 'Kumulierter relativer Zuwachs',
			legObs: 'beobachteter Tageszuwachs (95-%-KI)',
			legTrue: 'wahrer Tageszuwachs',
			legLong: 'wahrer langfristiger Zuwachs',
			legWeekend: 'Wochenende',
			legEst: 'kumulierte Schätzung',
			legBand: '95-%-KI',
			legStop: 'Stopptag',
			stopLabel: 'Stopp',
			notRun: 'nicht gelaufen',
			weekendMix:
				'Dieser Test umfasst {k} Wochenendtage von {d}, also {s} des Traffics. In einer vollen Woche sind es {f} – die Mischung stimmt nicht.',
			wholeWeeks:
				'Ganze Wochen: Die Mischung aus Werk- und Wochenendtagen entspricht einer normalen Woche ({f} des Traffics am Wochenende).',
			resultTitle: 'Ergebnis, wenn du nach Tag {d} stoppst',
			estimate: 'Geschätzter Zuwachs',
			ci: '95-%-KI',
			pValue: 'p-Wert',
			truth: 'Wahrer langfristiger Zuwachs',
			over: 'Überschätzung',
			points: '{v} Prozentpunkte',
			significant: 'signifikant bei α = 0,05',
			notSignificant: 'nicht signifikant',
			bias: 'Die Schätzung liegt {v} Prozentpunkte über dem langfristigen Zuwachs – und ist {s}.',
			biasLow:
				'Die Schätzung liegt {v} Prozentpunkte unter dem langfristigen Zuwachs – und ist {s}.',
			biasOk: 'Die Schätzung liegt nahe am langfristigen Zuwachs ({v} Prozentpunkte Abweichung).',
			day: 'Tag {d} ({wd})',
			weekdays: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
			tipObs: 'beobachtet {v}',
			tipTrue: 'wahr {v}',
			tipCum: 'kumuliert {v}',
			chartDaily:
				'Beobachteter relativer Tageszuwachs mit Konfidenzintervallen, wahrer Tageszuwachs und wahrer langfristiger Zuwachs über sechs Wochen',
			chartCum:
				'Kumulierte Schätzung des relativen Zuwachses mit Konfidenzband, wahrer langfristiger Zuwachs und gewählter Stopptag'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const spct = (v: number, digits = 1) =>
		`${v > 0 ? '+' : v < 0 ? '−' : ''}${pct(Math.abs(v), digits)}`;
	/** Percentage points with sign handled by the caller. */
	const pp = (v: number) => fmt(lang, Math.abs(v) * 100, 1);

	let longRun = $state(0.02);
	let novelty = $state(0.08);
	let halfLife = $state(3);
	let weekendEffect = $state<WeekendEffect>('same');
	let stopDay = $state(28);
	let seed = $state(7);
	let hoverDaily = $state<number | null>(null);
	let hoverCum = $state<number | null>(null);

	const isWeekend = (d: number) => (d - 1) % 7 >= 5;
	const dayName = (d: number) => L.weekdays[(d - 1) % 7];

	interface Day {
		d: number;
		weekend: boolean;
		n: number;
		trueLift: number;
		a: number;
		b: number;
		lift: number;
		lo: number;
		hi: number;
	}
	interface Cum {
		d: number;
		lift: number;
		lo: number;
		hi: number;
		p: number;
	}

	// All six weeks are simulated once per setup and seed; the test length only truncates them.
	const sim = $derived.by(() => {
		const rng = createRng(seed);
		const tau = halfLife / Math.LN2;
		const factor = FACTOR[weekendEffect];
		const days: Day[] = [];
		const cum: Cum[] = [];
		let sa = 0;
		let sb = 0;
		let sn = 0;
		for (let d = 1; d <= MAX_DAYS; d++) {
			const we = isWeekend(d);
			const n = we ? N_WEEKEND : N_WEEKDAY;
			const pA = we ? BASE_WEEKEND : BASE_WEEKDAY;
			const trueLift = longRun * (we ? factor : 1) + novelty * Math.exp(-(d - 1) / tau);
			const a = rng.binomial(n, pA);
			const b = rng.binomial(n, pA * (1 + trueLift));
			const r = twoProportionZTest({ successesA: a, nA: n, successesB: b, nB: n });
			days.push({
				d,
				weekend: we,
				n,
				trueLift,
				a,
				b,
				lift: r.relativeLift,
				lo: r.ci[0] / r.pA,
				hi: r.ci[1] / r.pA
			});
			sa += a;
			sb += b;
			sn += n;
			const c = twoProportionZTest({ successesA: sa, nA: sn, successesB: sb, nB: sn });
			cum.push({
				d,
				lift: c.relativeLift,
				lo: c.ci[0] / c.pA,
				hi: c.ci[1] / c.pA,
				p: c.pValue
			});
		}
		return { days, cum };
	});

	/** True long-run lift: traffic- and baseline-weighted average over a full week (novelty gone). */
	const longRunTrue = $derived.by(() => {
		let num = 0;
		let den = 0;
		for (let d = 1; d <= 7; d++) {
			const we = isWeekend(d);
			const w = (we ? N_WEEKEND : N_WEEKDAY) * (we ? BASE_WEEKEND : BASE_WEEKDAY);
			num += w * longRun * (we ? FACTOR[weekendEffect] : 1);
			den += w;
		}
		return num / den;
	});

	const shownDays = $derived(sim.days.slice(0, stopDay));
	const shownCum = $derived(sim.cum.slice(0, stopDay));
	const result = $derived(sim.cum[stopDay - 1]);
	const over = $derived(result.lift - longRunTrue);
	const significant = $derived(result.p < ALPHA);

	const weekendDaysInTest = $derived(shownDays.filter((x) => x.weekend).length);
	const trafficShare = (ds: Day[]) =>
		ds.filter((x) => x.weekend).reduce((s, x) => s + x.n, 0) / ds.reduce((s, x) => s + x.n, 0);
	const testShare = $derived(trafficShare(shownDays));
	const weekShare = $derived(trafficShare(sim.days.slice(0, 7)));

	// Fixed y-domains (over all six weeks) so moving the length slider does not rescale the charts.
	const dailyDomain = $derived.by((): [number, number] => {
		const lo = Math.min(0, ...sim.days.map((x) => x.lo), ...sim.days.map((x) => x.trueLift));
		const hi = Math.max(0, ...sim.days.map((x) => x.hi), ...sim.days.map((x) => x.trueLift));
		const clamp = (v: number) => Math.max(-0.6, Math.min(0.8, v));
		return [Math.floor(clamp(lo) * 20) / 20, Math.ceil(clamp(hi) * 20) / 20];
	});
	const cumDomain = $derived.by((): [number, number] => {
		const rel = sim.cum.slice(6);
		const lo = Math.min(longRunTrue, 0, ...rel.map((c) => c.lo));
		const hi = Math.max(longRunTrue, 0, ...rel.map((c) => c.hi), novelty * 0.6);
		const clamp = (v: number) => Math.max(-0.6, Math.min(0.8, v));
		return [Math.floor(clamp(lo) * 20) / 20, Math.ceil(clamp(hi) * 20) / 20];
	});

	const dayTicks = [1, 7, 14, 21, 28, 35, 42];
	const hoverDay = $derived(
		hoverDaily === null ? null : Math.min(stopDay, Math.max(1, Math.round(hoverDaily)))
	);
	const hoverCumDay = $derived(
		hoverCum === null ? null : Math.min(stopDay, Math.max(1, Math.round(hoverCum)))
	);

	const weekendOptions = $derived([
		{ value: 'same' as const, label: L.same },
		{ value: 'half' as const, label: L.half },
		{ value: 'none' as const, label: L.none }
	]);

	const biasText = $derived(
		Math.abs(over) < 0.005
			? fill(L.biasOk, { v: pp(over) })
			: fill(over > 0 ? L.bias : L.biasLow, {
					v: pp(over),
					s: significant ? L.significant : L.notSignificant
				})
	);
</script>

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.longRun}
			bind:value={longRun}
			min={-0.05}
			max={0.1}
			step={0.005}
			format={(v) => spct(v)}
		/>
		<Slider
			label={L.novelty}
			bind:value={novelty}
			min={-0.08}
			max={0.15}
			step={0.01}
			format={(v) => spct(v, 0)}
		/>
		<Slider
			label={L.halfLife}
			bind:value={halfLife}
			min={0.5}
			max={10}
			step={0.5}
			format={(v) => fill(L.daysUnit, { d: fmt(lang, v, 1) })}
		/>
		<div class="seg">
			<span class="label">{L.weekendEffect}</span>
			<SegmentedControl
				label={L.weekendEffect}
				options={weekendOptions}
				bind:value={weekendEffect}
			/>
		</div>
		<Slider
			label={L.length}
			bind:value={stopDay}
			min={1}
			max={MAX_DAYS}
			step={1}
			format={(v) => fill(L.daysUnit, { d: v })}
		/>
		<div class="seg">
			<span class="label">{L.quick}</span>
			<div class="quick">
				{#each QUICK as q (q)}
					<Button
						variant={stopDay === q ? 'primary' : 'secondary'}
						onclick={() => (stopDay = q)}
						aria-pressed={stopDay === q}>{q}</Button
					>
				{/each}
			</div>
		</div>
	</div>

	<div class="buttons">
		<Button onclick={() => (seed = randomSeed())}>{t(lang, 'controls.newSeed')}</Button>
		<span class="note tabular"
			>{fill(L.model, {
				a: N_WEEKDAY.toLocaleString(lang),
				ra: pct(BASE_WEEKDAY, 0),
				b: N_WEEKEND.toLocaleString(lang),
				rb: pct(BASE_WEEKEND, 0)
			})}</span
		>
	</div>

	<h3 class="title">{L.dailyTitle}</h3>
	<Legend
		items={[
			{ label: L.legObs, color: 'var(--series-1)', kind: 'dot' },
			{ label: L.legTrue, color: 'var(--series-2)' },
			{ label: L.legLong, color: 'var(--ink-2)', dashed: true },
			{ label: L.legWeekend, color: 'var(--ink-2)', kind: 'swatch', opacity: 0.18 }
		]}
	/>
	<Chart label={L.chartDaily} height={270}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear()
				.domain([0.5, MAX_DAYS + 0.5])
				.range([0, innerWidth])}
			{@const y = scaleLinear().domain(dailyDomain).range([innerHeight, 0])}
			{@const cl = (v: number) => Math.max(dailyDomain[0], Math.min(dailyDomain[1], v))}
			{#each sim.days as dd (dd.d)}
				{#if dd.weekend}
					<rect
						x={x(dd.d - 0.5)}
						y={0}
						width={x(dd.d + 0.5) - x(dd.d - 0.5)}
						height={innerHeight}
						class="we"
					/>
				{/if}
			{/each}
			<AxisY scale={y} {innerWidth} label={L.liftAxis} format={(v) => spct(v, 0)} />
			<AxisX scale={x} {innerHeight} label={L.dayAxis} tickValues={dayTicks} />
			<RuleY value={0} yScale={y} {innerWidth} dashed={false} color="var(--axis)" />
			<Line
				points={sim.days.map((dd) => ({ x: dd.d, y: dd.trueLift }))}
				xScale={x}
				yScale={y}
				color="var(--series-2)"
			/>
			<RuleY value={longRunTrue} yScale={y} {innerWidth} />
			{#each shownDays as dd (dd.d)}
				<line x1={x(dd.d)} x2={x(dd.d)} y1={y(cl(dd.lo))} y2={y(cl(dd.hi))} class="whisker" />
				<circle cx={x(dd.d)} cy={y(cl(dd.lift))} r={3.5} class="pt" />
			{/each}
			{#if stopDay < MAX_DAYS}
				<rect
					x={x(stopDay + 0.5)}
					y={0}
					width={innerWidth - x(stopDay + 0.5)}
					height={innerHeight}
					class="veil"
				/>
				<text x={x(stopDay + 0.5) + 6} y={14} class="veil-label">{L.notRun}</text>
			{/if}
			{#if hoverDay !== null}
				{@const dd = sim.days[hoverDay - 1]}
				<line x1={x(hoverDay)} x2={x(hoverDay)} y1={0} y2={innerHeight} class="crosshair" />
				<Tooltip
					x={x(hoverDay)}
					y={y(cl(dd.lift)) + 40}
					{innerWidth}
					lines={[
						fill(L.day, { d: hoverDay, wd: dayName(hoverDay) }),
						fill(L.tipObs, { v: spct(dd.lift) }),
						fill(L.tipTrue, { v: spct(dd.trueLift) })
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverDaily} />
		{/snippet}
	</Chart>

	<h3 class="title">{fill(L.cumTitle, { d: stopDay })}</h3>
	<Legend
		items={[
			{ label: L.legEst, color: 'var(--series-1)' },
			{ label: L.legBand, color: 'var(--series-1)', kind: 'swatch', opacity: 0.25 },
			{ label: L.legLong, color: 'var(--ink-2)', dashed: true },
			{ label: L.legStop, color: 'var(--series-2)', dashed: true }
		]}
	/>
	<Chart label={L.chartCum} height={270}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = scaleLinear()
				.domain([0.5, MAX_DAYS + 0.5])
				.range([0, innerWidth])}
			{@const y = scaleLinear().domain(cumDomain).range([innerHeight, 0])}
			{@const cl = (v: number) => Math.max(cumDomain[0], Math.min(cumDomain[1], v))}
			{#each sim.days as dd (dd.d)}
				{#if dd.weekend}
					<rect
						x={x(dd.d - 0.5)}
						y={0}
						width={x(dd.d + 0.5) - x(dd.d - 0.5)}
						height={innerHeight}
						class="we"
					/>
				{/if}
			{/each}
			<AxisY scale={y} {innerWidth} label={L.cumAxis} format={(v) => spct(v, 0)} />
			<AxisX scale={x} {innerHeight} label={L.dayAxis} tickValues={dayTicks} />
			<RuleY value={0} yScale={y} {innerWidth} dashed={false} color="var(--axis)" />
			<Area
				data={shownCum.map((c) => ({ x: c.d, y0: cl(c.lo), y1: cl(c.hi) }))}
				xScale={x}
				yScale={y}
				opacity={0.25}
			/>
			<RuleY value={longRunTrue} yScale={y} {innerWidth} />
			<Line
				points={shownCum.map((c) => ({ x: c.d, y: cl(c.lift) }))}
				xScale={x}
				yScale={y}
				color="var(--series-1)"
			/>
			<RuleX value={stopDay} xScale={x} {innerHeight} color="var(--series-2)" label={L.stopLabel} />
			<circle cx={x(stopDay)} cy={y(cl(result.lift))} r={4.5} class="pt" />
			{#if stopDay < MAX_DAYS}
				<rect
					x={x(stopDay + 0.5)}
					y={0}
					width={innerWidth - x(stopDay + 0.5)}
					height={innerHeight}
					class="veil"
				/>
			{/if}
			{#if hoverCumDay !== null}
				{@const c = sim.cum[hoverCumDay - 1]}
				<line x1={x(hoverCumDay)} x2={x(hoverCumDay)} y1={0} y2={innerHeight} class="crosshair" />
				<Tooltip
					x={x(hoverCumDay)}
					y={y(cl(c.lift)) + 40}
					{innerWidth}
					lines={[
						fill(L.day, { d: hoverCumDay, wd: dayName(hoverCumDay) }),
						fill(L.tipCum, { v: spct(c.lift) }),
						`${L.ci}: ${spct(c.lo)} … ${spct(c.hi)}`
					]}
				/>
			{/if}
			<HoverLayer xScale={x} {innerWidth} {innerHeight} bind:x={hoverCum} />
		{/snippet}
	</Chart>

	<div class="readout tabular" role="status">
		<h3 class="title">{fill(L.resultTitle, { d: stopDay })}</h3>
		<dl>
			<div>
				<dt>{L.estimate}</dt>
				<dd>{spct(result.lift)}</dd>
			</div>
			<div>
				<dt>{L.ci}</dt>
				<dd>{spct(result.lo)} … {spct(result.hi)}</dd>
			</div>
			<div>
				<dt>{L.pValue}</dt>
				<dd>{result.p < 0.001 ? '< ' + fmt(lang, 0.001, 3) : fmt(lang, result.p, 3)}</dd>
			</div>
			<div>
				<dt>{L.truth}</dt>
				<dd>{spct(longRunTrue)}</dd>
			</div>
			<div>
				<dt>{L.over}</dt>
				<dd>
					{over > 0 ? '+' : over < 0 ? '−' : ''}{fill(L.points, { v: pp(over) })}
				</dd>
			</div>
		</dl>
		<p class="sub">{biasText}</p>
		<p class="sub" class:warn={stopDay % 7 !== 0}>
			{#if stopDay % 7 === 0}
				{fill(L.wholeWeeks, { f: pct(weekShare, 0) })}
			{:else}
				{fill(L.weekendMix, {
					k: weekendDaysInTest,
					d: stopDay,
					s: pct(testShare, 0),
					f: pct(weekShare, 0)
				})}
			{/if}
		</p>
	</div>
</div>

<PythonPanel
	code={python({
		longRun,
		novelty,
		halfLife,
		weekendEffect,
		days: stopDay,
		seed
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
	.quick {
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1rem;
		align-items: center;
	}
	.note {
		color: var(--ink-2);
		font-size: 0.85rem;
	}
	.title {
		font-size: 1rem;
		margin: 0.5rem 0 0;
	}
	.we {
		fill: var(--ink-2);
		opacity: 0.12;
	}
	.veil {
		fill: var(--surface);
		opacity: 0.75;
		pointer-events: none;
	}
	.veil-label {
		font-size: 12px;
		fill: var(--ink-2);
		pointer-events: none;
	}
	.whisker {
		stroke: var(--series-1);
		stroke-width: 1.5;
		opacity: 0.6;
	}
	.pt {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.crosshair {
		stroke: var(--axis);
	}
	.readout {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.8rem 1rem;
	}
	.readout .title {
		margin-top: 0;
	}
	dl {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.5rem;
		margin: 0.5rem 0 0;
	}
	dt {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 600;
	}
	.sub {
		margin: 0.5rem 0 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.sub.warn {
		color: var(--ink);
	}
</style>
