<script lang="ts">
	import { scaleLinear, scaleLog, line, area } from 'd3';
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import { createRng, randomSeed } from '#lib/stats/rng.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { python } from './python';

	const MAX_FLIPS = 5000;

	const text = {
		en: {
			p: 'Probability of heads p',
			flips: 'Flips',
			heads: 'Heads',
			share: 'Share of heads',
			deviation: 'Distance to p',
			recent: 'Latest flips',
			H: 'H',
			T: 'T',
			add: 'Flip +{k}',
			logScale: 'Logarithmic x-axis',
			xLabel: 'Number of flips',
			band: '95 % range',
			chart: 'Running share of heads compared with the true probability p'
		},
		de: {
			p: 'Wahrscheinlichkeit für Kopf p',
			flips: 'Würfe',
			heads: 'Kopf',
			share: 'Anteil Kopf',
			deviation: 'Abstand zu p',
			recent: 'Letzte Würfe',
			H: 'K',
			T: 'Z',
			add: '+{k} Würfe',
			logScale: 'Logarithmische x-Achse',
			xLabel: 'Anzahl Würfe',
			band: '95-%-Bereich',
			chart: 'Laufender Anteil von Kopf im Vergleich zur wahren Wahrscheinlichkeit p'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);

	let p = $state(0.5);
	let seed = $state(42);
	let n = $state(0);
	let logScale = $state(true);
	let playing = $state(false);

	// The uniform draws are fixed by the seed; whether a draw counts as heads depends on p.
	// So moving the p slider re-evaluates the *same* random experiment.
	const draws = $derived.by(() => {
		const rng = createRng(seed);
		return Float64Array.from({ length: MAX_FLIPS }, () => rng.next());
	});

	const cumHeads = $derived.by(() => {
		const out = new Int32Array(n);
		let h = 0;
		for (let i = 0; i < n; i++) {
			if (draws[i] < p) h++;
			out[i] = h;
		}
		return out;
	});

	const heads = $derived(n ? cumHeads[n - 1] : 0);
	const share = $derived(n ? heads / n : NaN);
	const recent = $derived(Array.from({ length: Math.min(n, 24) }, (_, i) => draws[n - 1 - i] < p));

	function add(k: number) {
		n = Math.min(MAX_FLIPS, n + k);
		if (n === MAX_FLIPS) playing = false;
	}

	let frame = 0;
	function tick() {
		add(Math.max(1, Math.floor(n / 40)));
		if (playing) frame = requestAnimationFrame(tick);
	}
	function togglePlay() {
		playing = !playing;
		if (playing) {
			if (n === MAX_FLIPS) n = 0;
			frame = requestAnimationFrame(tick);
		} else cancelAnimationFrame(frame);
	}
	function reset() {
		playing = false;
		cancelAnimationFrame(frame);
		n = 0;
	}
	function newRun() {
		reset();
		seed = randomSeed();
	}
	// Effects only run in the browser, so this cleanup is safe during prerendering.
	$effect(() => () => cancelAnimationFrame(frame));

	const xMax = $derived(Math.max(n, 10));

	/** Every point up to ~600, thinned evenly after that to keep the path light. */
	function samplePoints(count: number): number[] {
		const stride = Math.max(1, Math.floor(count / 600));
		const idx: number[] = [];
		for (let i = 1; i <= count; i += stride) idx.push(i);
		if (idx.at(-1) !== count) idx.push(count);
		return idx;
	}

	let hoverN = $state<number | null>(null);
</script>

<div class="panel sim">
	<div class="controls">
		<Slider
			label={L.p}
			bind:value={p}
			min={0.05}
			max={0.95}
			step={0.05}
			format={(v) => fmt(lang, v, 2)}
		/>
		<div class="buttons">
			<Button variant="primary" onclick={togglePlay}>
				{playing ? t(lang, 'controls.pause') : t(lang, 'controls.play')}
			</Button>
			{#each [1, 10, 100] as k (k)}
				<Button onclick={() => add(k)} disabled={n >= MAX_FLIPS}
					>{L.add.replace('{k}', String(k))}</Button
				>
			{/each}
			<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
			<Button onclick={newRun}>{t(lang, 'controls.newSeed')}</Button>
		</div>
	</div>

	<dl class="stats tabular">
		<div>
			<dt>{L.flips}</dt>
			<dd>{n}</dd>
		</div>
		<div>
			<dt>{L.heads}</dt>
			<dd>{heads}</dd>
		</div>
		<div>
			<dt>{L.share}</dt>
			<dd>{n ? fmt(lang, share, 3) : '–'}</dd>
		</div>
		<div>
			<dt>{L.deviation}</dt>
			<dd>{n ? fmt(lang, Math.abs(share - p), 3) : '–'}</dd>
		</div>
	</dl>

	<Chart label={L.chart} height={340}>
		{#snippet children({ innerWidth, innerHeight })}
			{@const x = (logScale ? scaleLog() : scaleLinear()).domain([1, xMax]).range([0, innerWidth])}
			{@const y = scaleLinear().domain([0, 1]).range([innerHeight, 0])}
			{@const idx = samplePoints(xMax)}
			{@const se = (k: number) => 1.96 * Math.sqrt((p * (1 - p)) / k)}
			{@const bandPath = area<number>()
				.x((k) => x(k))
				.y0((k) => y(Math.max(0, p - se(k))))
				.y1((k) => y(Math.min(1, p + se(k))))(idx)}
			{@const sharePath = n
				? line<number>()
						.x((k) => x(k))
						.y((k) => y(cumHeads[k - 1] / k))(samplePoints(n))
				: null}
			{@const logTicks = [1, 10, 100, 1000, 10000].filter((v) => v <= xMax)}

			<AxisY scale={y} {innerWidth} label={L.share} format={(v) => fmt(lang, v, 1)} />
			<AxisX
				scale={x}
				{innerHeight}
				label={L.xLabel}
				tickValues={logScale ? logTicks : undefined}
				format={(v) => v.toLocaleString(lang)}
			/>

			<path d={bandPath} class="band" />
			<text
				class="band-label"
				x={innerWidth - 4}
				y={y(Math.min(1, p + se(xMax))) - 6}
				text-anchor="end">{L.band}</text
			>
			<line x1={0} x2={innerWidth} y1={y(p)} y2={y(p)} class="truth" />
			<text class="truth-label" x={4} y={y(p) - 6}>p = {fmt(lang, p, 2)}</text>
			{#if sharePath}<path d={sharePath} class="share" />{/if}

			{#if hoverN !== null && hoverN <= n}
				{@const hx = x(hoverN)}
				{@const hy = y(cumHeads[hoverN - 1] / hoverN)}
				<line x1={hx} x2={hx} y1={0} y2={innerHeight} class="crosshair" />
				<circle cx={hx} cy={hy} r={4.5} class="dot" />
				<g transform="translate({Math.min(hx + 10, innerWidth - 130)},{Math.max(hy - 44, 0)})">
					<rect width={124} height={38} rx={6} class="tip" />
					<text x={8} y={16} class="tip-text">{L.flips}: {hoverN.toLocaleString(lang)}</text>
					<text x={8} y={31} class="tip-text"
						>{L.share}: {fmt(lang, cumHeads[hoverN - 1] / hoverN, 3)}</text
					>
				</g>
			{/if}

			<rect
				width={innerWidth}
				height={innerHeight}
				fill="transparent"
				role="presentation"
				onpointermove={(e) => {
					const box = e.currentTarget.getBoundingClientRect();
					const k = Math.round(x.invert(((e.clientX - box.left) / box.width) * innerWidth));
					hoverN = n && k >= 1 ? Math.min(k, n) : null;
				}}
				onpointerleave={() => (hoverN = null)}
			/>
		{/snippet}
	</Chart>

	<div class="below">
		<label class="check"><input type="checkbox" bind:checked={logScale} /> {L.logScale}</label>
		<div class="recent" aria-label={L.recent}>
			<span>{L.recent}:</span>
			{#each recent as h, i (i)}
				<span class="coin" class:heads={h}>{h ? L.H : L.T}</span>
			{/each}
		</div>
	</div>
</div>

<PythonPanel code={python({ p, n: Math.max(n, 1000), seed })} />

<style>
	.sim {
		margin: 1.5rem 0;
		display: grid;
		gap: 1rem;
	}
	.controls {
		display: grid;
		grid-template-columns: minmax(200px, 1fr) auto;
		gap: 1rem 1.5rem;
		align-items: end;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.stats {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.5rem;
		margin: 0;
	}
	.stats div {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.4rem 0.75rem;
	}
	dt {
		font-size: 0.8rem;
		color: var(--ink-2);
	}
	dd {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 600;
	}
	.band {
		fill: var(--series-1);
		opacity: 0.13;
	}
	.band-label,
	.truth-label {
		font-size: 12px;
		fill: var(--ink-2);
	}
	.truth {
		stroke: var(--ink-2);
		stroke-dasharray: 5 4;
	}
	.share {
		fill: none;
		stroke: var(--series-1);
		stroke-width: 2;
		stroke-linejoin: round;
	}
	.crosshair {
		stroke: var(--axis);
	}
	.dot {
		fill: var(--series-1);
		stroke: var(--surface);
		stroke-width: 2;
	}
	.tip {
		fill: var(--surface);
		stroke: var(--border);
	}
	.tip-text {
		font-size: 12px;
		fill: var(--ink);
	}
	.below {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.75rem;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.check {
		display: flex;
		gap: 0.4rem;
		align-items: center;
	}
	.recent {
		display: flex;
		flex-wrap: wrap;
		gap: 3px;
		align-items: center;
	}
	.coin {
		display: inline-grid;
		place-items: center;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		font-size: 11px;
		font-weight: 700;
		border: 1.5px solid var(--series-1);
		color: var(--series-1);
	}
	.coin.heads {
		background: var(--series-1);
		color: #fff;
	}
	@media (max-width: 640px) {
		.controls {
			grid-template-columns: 1fr;
		}
		.stats {
			grid-template-columns: repeat(2, 1fr);
		}
	}
</style>
