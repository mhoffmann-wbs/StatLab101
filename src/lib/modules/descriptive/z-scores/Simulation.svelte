<script lang="ts">
	import { scaleLinear } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import { mean, sd } from '#lib/stats/descriptive.ts';
	import { normal } from '#lib/stats/distributions.ts';
	import { createRng } from '#lib/stats/rng.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import DraggableDots from '#lib/viz/DraggableDots.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const X_MIN = 30;
	const X_MAX = 100;
	const Z_MAX = 3.5;
	const N = 30;
	const SEED = 101;
	const MARGIN = { top: 22, right: 16, bottom: 40, left: 16 };

	// A class of N students: normal data, shifted and scaled to the exact target mean and sd, rounded to whole points.
	function makeClass(seed: number, mu: number, sigma: number): number[] {
		const rng = createRng(seed);
		const raw = Array.from({ length: N }, () => rng.normal());
		const m = mean(raw);
		const s = sd(raw);
		return raw.map((r) => Math.min(X_MAX, Math.max(X_MIN, Math.round(mu + (sigma * (r - m)) / s))));
	}
	const DEFAULT_STATS = makeClass(SEED, 60, 8);
	const DEFAULT_LANG = makeClass(SEED + 1, 75, 12);

	const text = {
		en: {
			scenario:
				'You scored 68 points in a statistics exam and 81 in a language exam. Which result is better, compared with the class?',
			hint: 'Drag the class dots to change a class; move the sliders to change your scores.',
			reset: 'Reset',
			exams: ['Statistics', 'Language'],
			myScore: 'Your score',
			points: 'Points',
			dotLabel: '{v} points',
			you: 'you',
			mean: 'mean',
			oneSd: '±1 SD',
			twoSd: '±2 SD',
			rawTitle: 'Raw scores: different scales',
			zTitle: 'Standardised: one common scale',
			zAxis: 'z-score (standard deviations from the class mean)',
			rawChart:
				'Dot plot of the class points in {exam} with the class mean, bands of one and two standard deviations, and your score marked',
			zChart:
				'Both classes on one z-axis from −3 to +3, one row each, with your two z-scores marked by vertical lines',
			tMean: 'Class mean',
			tSd: 'Class SD s',
			tZ: 'Your z',
			tPct: 'Share of class at or below you',
			tNormal: 'If normal: Φ(z)',
			degenerate: 'This class has no spread (all values equal), so z is undefined.',
			better: 'Relative to their class, your {a} result is better (z = {za} against {zb}).',
			same: 'Relative to their class, both results are equally good.',
			na: 'z-scores need a class with some spread.',
			table: 'Readouts for {exam}'
		},
		de: {
			scenario:
				'Du hast 68 Punkte in der Statistikprüfung und 81 in der Sprachprüfung. Welches Ergebnis ist im Vergleich zur Klasse besser?',
			hint: 'Ziehe die Klassenpunkte, um eine Klasse zu verändern; verschiebe die Regler, um deine Punktzahlen zu ändern.',
			reset: 'Zurücksetzen',
			exams: ['Statistik', 'Sprache'],
			myScore: 'Deine Punktzahl',
			points: 'Punkte',
			dotLabel: '{v} Punkte',
			you: 'du',
			mean: 'Mittelwert',
			oneSd: '±1 SD',
			twoSd: '±2 SD',
			rawTitle: 'Rohwerte: unterschiedliche Skalen',
			zTitle: 'Standardisiert: eine gemeinsame Skala',
			zAxis: 'z-Wert (Standardabweichungen vom Klassenmittel)',
			rawChart:
				'Punktdiagramm der Klassenpunkte in {exam} mit Klassenmittel, Bändern von einer und zwei Standardabweichungen und deiner markierten Punktzahl',
			zChart:
				'Beide Klassen auf einer z-Achse von −3 bis +3, je eine Zeile, mit deinen beiden z-Werten als senkrechten Linien',
			tMean: 'Klassenmittel',
			tSd: 'Klassen-SD s',
			tZ: 'Dein z',
			tPct: 'Anteil der Klasse bis zu dir',
			tNormal: 'Bei Normalverteilung: Φ(z)',
			degenerate:
				'Diese Klasse hat keine Streuung (alle Werte gleich), daher ist z nicht definiert.',
			better: 'Relativ zur Klasse ist dein Ergebnis in {a} besser (z = {za} gegenüber {zb}).',
			same: 'Relativ zur Klasse sind beide Ergebnisse gleich gut.',
			na: 'z-Werte brauchen eine Klasse mit etwas Streuung.',
			table: 'Kennzahlen für {exam}'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const num = (v: number, d = 2) => fmt(lang, Math.abs(v) < 1e-9 ? 0 : v, d);
	const signed = (v: number) => (v > 1e-9 ? '+' : '') + num(v);
	const pct = (p: number) => fmt(lang, 100 * p, 0) + ' %';

	const COLORS = ['var(--series-1)', 'var(--series-2)'];
	const INKS = ['var(--series-1-ink)', 'var(--series-2-ink)'];
	let classes = $state([
		{ values: [...DEFAULT_STATS], mine: 68 },
		{ values: [...DEFAULT_LANG], mine: 81 }
	]);
	const info = $derived(
		classes.map((c) => {
			const m = mean(c.values);
			const s = sd(c.values);
			const ok = Number.isFinite(s) && s > 0;
			const z = ok ? (c.mine - m) / s : NaN;
			const share = c.values.filter((v) => v <= c.mine).length / c.values.length;
			return {
				m,
				s,
				ok,
				z,
				share,
				phi: ok ? normal().cdf(z) : NaN,
				zs: ok ? c.values.map((v) => (v - m) / s) : []
			};
		})
	);

	const verdict = $derived.by(() => {
		const [a, b] = info;
		if (!a.ok || !b.ok) return L.na;
		if (Math.abs(a.z - b.z) < 0.005) return L.same;
		const first = a.z > b.z;
		return fill(L.better, {
			a: L.exams[first ? 0 : 1],
			za: signed(first ? a.z : b.z),
			zb: signed(first ? b.z : a.z)
		});
	});

	// Stack the z-dots of one row into columns so they never overlap.
	function stack(zs: number[], zx: (z: number) => number, rowH: number) {
		const r = 5;
		const cols: Record<number, number> = {};
		const pos = zs.map((z) => {
			const x = zx(Math.max(-Z_MAX, Math.min(Z_MAX, z)));
			const key = Math.round(x / (2 * r));
			const k = cols[key] ?? 0;
			cols[key] = k + 1;
			return { x, k };
		});
		const tallest = Math.max(1, ...Object.values(cols));
		const dy = Math.min(2 * r, (rowH - 32) / tallest);
		return pos.map((p) => ({ x: p.x, y: -r - 2 - p.k * dy }));
	}

	function reset() {
		classes = [
			{ values: [...DEFAULT_STATS], mine: 68 },
			{ values: [...DEFAULT_LANG], mine: 81 }
		];
	}
</script>

<div class="panel sim">
	<p class="scenario">{L.scenario}</p>

	<div class="buttons">
		<Button onclick={reset}>{L.reset}</Button>
	</div>

	<div class="legend">
		<Legend
			items={[
				{ label: L.exams[0], color: 'var(--series-1)', kind: 'dot' },
				{ label: L.exams[1], color: 'var(--series-2)', kind: 'dot' },
				{ label: L.you, color: 'var(--ink)', dashed: false },
				{ label: L.mean, color: 'var(--ink-2)', dashed: true }
			]}
		/>
	</div>

	<h3>{L.rawTitle}</h3>
	{#each classes as c, i (i)}
		{@const inf = info[i]}
		<div class="exam">
			<Slider
				label="{L.myScore}: {L.exams[i]}"
				min={X_MIN}
				max={X_MAX}
				step={1}
				bind:value={classes[i].mine}
			/>
			<Chart label={fill(L.rawChart, { exam: L.exams[i] })} height={140} margin={MARGIN}>
				{#snippet children({ innerWidth, innerHeight })}
					{@const x = scaleLinear().domain([X_MIN, X_MAX]).range([0, innerWidth])}
					{#if inf.ok}
						{@const k = innerWidth / (X_MAX - X_MIN)}
						<rect
							x={x(inf.m - 2 * inf.s)}
							width={4 * inf.s * k}
							y={0}
							height={innerHeight}
							fill={COLORS[i]}
							fill-opacity={0.08}
						/>
						<rect
							x={x(inf.m - inf.s)}
							width={2 * inf.s * k}
							y={0}
							height={innerHeight}
							fill={COLORS[i]}
							fill-opacity={0.16}
						/>
					{/if}
					<AxisX scale={x} {innerHeight} label={L.points} ticks={8} />
					<RuleX value={inf.m} xScale={x} {innerHeight} color="var(--ink-2)" />
					<RuleX
						value={c.mine}
						xScale={x}
						{innerHeight}
						dashed={false}
						color="var(--ink)"
						label={L.you}
					/>
					<DraggableDots
						bind:values={classes[i].values}
						xScale={x}
						{innerWidth}
						{innerHeight}
						color={COLORS[i]}
						radius={5}
						step={1}
						min={X_MIN}
						max={X_MAX}
						describe={(d) => fill(L.dotLabel, { v: d })}
					/>
				{/snippet}
			</Chart>
		</div>
	{/each}
	<p class="hint">{L.hint}</p>

	<h3>{L.zTitle}</h3>
	<Chart label={L.zChart} height={230} margin={{ ...MARGIN, bottom: 48 }}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const zx = scaleLinear().domain([-Z_MAX, Z_MAX]).range([0, innerWidth])}
			{@const rowH = innerHeight / 2}
			<rect
				x={zx(-2)}
				width={zx(2) - zx(-2)}
				y={0}
				height={innerHeight}
				fill="var(--ink-2)"
				fill-opacity={0.07}
			/>
			<rect
				x={zx(-1)}
				width={zx(1) - zx(-1)}
				y={0}
				height={innerHeight}
				fill="var(--ink-2)"
				fill-opacity={0.1}
			/>
			<AxisX
				scale={zx}
				{innerHeight}
				label={L.zAxis}
				tickValues={[-3, -2, -1, 0, 1, 2, 3]}
				format={(v) => (v > 0 ? '+' : '') + fmt(lang, v, 0)}
			/>
			<RuleX value={0} xScale={zx} {innerHeight} color="var(--ink-2)" />
			{#each info as inf, i (i)}
				{@const base = rowH * (i + 1) - 4}
				<line
					x1={0}
					x2={innerWidth}
					y1={base + 2}
					y2={base + 2}
					stroke="var(--border)"
					stroke-width={i === 0 ? 1 : 0}
				/>
				{#if inf.ok}
					{#each stack(inf.zs, zx, rowH) as p, j (j)}
						<circle cx={p.x} cy={base + p.y} r={5} fill={COLORS[i]} fill-opacity={0.75} />
					{/each}
					{@const zc = Math.max(-Z_MAX, Math.min(Z_MAX, inf.z))}
					<line
						x1={zx(zc)}
						x2={zx(zc)}
						y1={rowH * i + 2}
						y2={base + 2}
						stroke="var(--ink)"
						stroke-width={2}
					/>
					<text
						class="zlabel"
						x={zx(zc) + (zc > 0 ? -5 : 5)}
						y={rowH * i + 14}
						text-anchor={zc > 0 ? 'end' : 'start'}
					>
						{L.you}: z = {signed(inf.z)}
					</text>
				{:else}
					<text class="zlabel" x={innerWidth / 2} y={base - rowH / 2} text-anchor="middle">
						{L.degenerate}
					</text>
				{/if}
				<text class="rowlabel" x={4} y={rowH * i + 14} fill={INKS[i]}>{L.exams[i]}</text>
			{/each}
		{/snippet}
	</Chart>
	<p class="verdict" role="status">{verdict}</p>

	<div class="tables">
		{#each info as inf, i (i)}
			<section aria-label={fill(L.table, { exam: L.exams[i] })}>
				<h3 style:color={INKS[i]}>{L.exams[i]}</h3>
				<div class="tiles">
					<div class="tile">
						<span class="tl">{L.tMean}</span>
						<span class="tv tabular">{num(inf.m, 1)}</span>
					</div>
					<div class="tile">
						<span class="tl">{L.tSd}</span>
						<span class="tv tabular">{inf.ok ? num(inf.s, 1) : '–'}</span>
					</div>
					<div class="tile">
						<span class="tl">{L.tZ}</span>
						<span class="tv tabular">{inf.ok ? signed(inf.z) : '–'}</span>
						{#if inf.ok}
							<span class="ts tabular">({classes[i].mine} − {num(inf.m, 1)}) ÷ {num(inf.s, 1)}</span
							>
						{/if}
					</div>
					<div class="tile">
						<span class="tl">{L.tPct}</span>
						<span class="tv tabular">{pct(inf.share)}</span>
					</div>
					<div class="tile">
						<span class="tl">{L.tNormal}</span>
						<span class="tv tabular">{inf.ok ? pct(inf.phi) : '–'}</span>
					</div>
				</div>
			</section>
		{/each}
	</div>
</div>

<PythonPanel
	code={python({
		stats: classes[0].values,
		lang: classes[1].values,
		myStats: classes[0].mine,
		myLang: classes[1].mine
	})}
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
	.buttons,
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1rem;
		align-items: center;
	}
	.exam {
		display: grid;
		gap: 0.3rem;
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	h3 {
		font-size: 0.95rem;
		margin: 0;
	}
	.verdict {
		margin: 0;
		font-weight: 600;
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.5rem 0.75rem;
	}
	.tables {
		display: grid;
		gap: 1rem;
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(88px, 1fr));
		gap: 0.5rem;
		margin-top: 0.4rem;
	}
	.tile {
		display: grid;
		gap: 0.1rem;
		align-content: start;
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.5rem 0.75rem;
	}
	.tl {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	.tv {
		font-size: 1.3rem;
		font-weight: 700;
	}
	.ts {
		font-size: 0.78rem;
		color: var(--ink-2);
	}
	.zlabel {
		font-size: 12px;
		fill: var(--ink);
	}
	.rowlabel {
		font-size: 12px;
		font-weight: 600;
	}
</style>
