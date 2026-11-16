<script lang="ts">
	import { currentLang, fmt, t } from '#lib/i18n/index.ts';
	import Slider from '#lib/ui/Slider.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import { pythonSpam } from './python';
	import ExampleSwitch from './ExampleSwitch.svelte';

	let { example = $bindable() }: { example: 'medical' | 'spam' } = $props();

	const N = 1000;
	const COLS = 40;
	const ROWS = 25;
	const DEFAULTS = {
		baseRate: 0.2,
		wordSpam: 0.6,
		wordHam: 0.05,
		word2Spam: 0.4,
		word2Ham: 0.1
	};

	const text = {
		en: {
			baseRate: 'Base rate (share of e-mails that are spam)',
			wordSpam: 'P(word | spam)',
			wordHam: 'P(word | not spam)',
			word2Spam: 'P(second word | spam)',
			word2Ham: 'P(second word | not spam)',
			words: 'Words',
			one: 'One word',
			two: 'Two words',
			wordsHint:
				'Two words: the second word is assumed independent of the first within each group.',
			emails: '{n} e-mails',
			legendSpam: 'spam (square)',
			legendHam: 'not spam (circle)',
			legendHit: 'contains the word (filled)',
			legendMiss: 'does not contain it (hollow)',
			groupHit: 'With the word: {n}',
			groupHitTwo: 'With both words: {n}',
			groupMiss: 'Without: {n}',
			tipSpamHit: 'Spam, contains the word',
			tipSpamMiss: 'Spam, does not contain the word',
			tipHamHit: 'Not spam, contains the word',
			tipHamMiss: 'Not spam, does not contain the word',
			gridLabel: 'Grid of 1,000 e-mails, marked by spam status and whether they contain the word',
			sentence: 'Of the {x} e-mails that contain the word, {y} are spam ({z} are not).',
			sentenceTwo: 'Of the {x} e-mails that contain both words, {y} are spam ({z} are not).',
			posterior: 'P(spam | word)',
			posteriorTwo: 'P(spam | both words)',
			steps: 'Prior {a} → after the first word {b} → after the second word {c}',
			stepsOne: 'Prior {a} → after the word {b}',
			rounding: 'Counts are rounded to whole e-mails; the percentage is exact.',
			caption: 'Made-up numbers – for illustration only.'
		},
		de: {
			baseRate: 'Grundrate (Anteil der Spam-Mails)',
			wordSpam: 'P(Wort | Spam)',
			wordHam: 'P(Wort | kein Spam)',
			word2Spam: 'P(zweites Wort | Spam)',
			word2Ham: 'P(zweites Wort | kein Spam)',
			words: 'Wörter',
			one: 'Ein Wort',
			two: 'Zwei Wörter',
			wordsHint:
				'Zwei Wörter: Das zweite Wort gilt innerhalb jeder Gruppe als unabhängig vom ersten.',
			emails: '{n} E-Mails',
			legendSpam: 'Spam (Quadrat)',
			legendHam: 'kein Spam (Kreis)',
			legendHit: 'enthält das Wort (gefüllt)',
			legendMiss: 'enthält es nicht (hohl)',
			groupHit: 'Mit dem Wort: {n}',
			groupHitTwo: 'Mit beiden Wörtern: {n}',
			groupMiss: 'Ohne: {n}',
			tipSpamHit: 'Spam, enthält das Wort',
			tipSpamMiss: 'Spam, enthält das Wort nicht',
			tipHamHit: 'Kein Spam, enthält das Wort',
			tipHamMiss: 'Kein Spam, enthält das Wort nicht',
			gridLabel:
				'Raster aus 1.000 E-Mails, markiert nach Spam-Status und danach, ob sie das Wort enthalten',
			sentence: 'Von den {x} E-Mails mit dem Wort sind {y} Spam ({z} nicht).',
			sentenceTwo: 'Von den {x} E-Mails mit beiden Wörtern sind {y} Spam ({z} nicht).',
			posterior: 'P(Spam | Wort)',
			posteriorTwo: 'P(Spam | beide Wörter)',
			steps: 'Vorher {a} → nach dem ersten Wort {b} → nach dem zweiten Wort {c}',
			stepsOne: 'Vorher {a} → nach dem Wort {b}',
			rounding: 'Die Anzahlen sind auf ganze E-Mails gerundet; der Prozentwert ist exakt.',
			caption: 'Erfundene Zahlen – nur zur Veranschaulichung.'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));

	let baseRate = $state(DEFAULTS.baseRate);
	let wordSpam = $state(DEFAULTS.wordSpam);
	let wordHam = $state(DEFAULTS.wordHam);
	let word2Spam = $state(DEFAULTS.word2Spam);
	let word2Ham = $state(DEFAULTS.word2Ham);
	let words = $state<'one' | 'two'>('one');
	let gridWidth = $state(0);

	const two = $derived(words === 'two');
	const pct = (v: number, digits = 1) => `${fmt(lang, v * 100, digits)} %`;
	const count = (n: number) => n.toLocaleString(lang === 'de' ? 'de-DE' : 'en-US');
	// Ties go down, as in the medical example.
	const roundHalfDown = (v: number) => Math.ceil(v - 0.5 - 1e-9);

	// Bayes' theorem: the posterior of one word is the prior of the next.
	const update = (prior: number, pS: number, pH: number) => {
		const pWord = pS * prior + pH * (1 - prior);
		return (pS * prior) / pWord;
	};
	const post1 = $derived(update(baseRate, wordSpam, wordHam));
	const post2 = $derived(update(post1, word2Spam, word2Ham));
	const posterior = $derived(two ? post2 : post1);

	// Natural frequencies for 1,000 e-mails. "Hit" = contains all chosen words.
	const freq = $derived.by(() => {
		const spam = roundHalfDown(N * baseRate);
		const ham = N - spam;
		const hitS = roundHalfDown(spam * wordSpam * (two ? word2Spam : 1));
		const hitH = roundHalfDown(ham * wordHam * (two ? word2Ham : 1));
		return { spam, ham, sh: hitS, sm: spam - hitS, hh: hitH, hm: ham - hitH };
	});
	const nHit = $derived(freq.sh + freq.hh);

	type Cls = 'sh' | 'sm' | 'hh' | 'hm';
	const LH = 22;
	const GAP = 10;
	const cell = $derived(gridWidth / COLS);
	const gridHeight = $derived(2 * LH + GAP + (ROWS + 1) * cell);
	const block2Top = $derived(LH + Math.ceil(nHit / COLS) * cell + GAP + LH);

	const people = $derived.by(() => {
		const order: Cls[] = ['sh', 'hh', 'sm', 'hm'];
		const size = { sh: freq.sh, hh: freq.hh, sm: freq.sm, hm: freq.hm };
		const out: { cls: Cls; x: number; y: number; focus: boolean }[] = [];
		let rank = 0;
		for (const cls of order) {
			for (let k = 0; k < size[cls]; k++, rank++) {
				const focus = rank < nHit;
				const r = focus ? rank : rank - nHit;
				out.push({
					cls,
					x: (r % COLS) * cell,
					y: (focus ? LH : block2Top) + Math.floor(r / COLS) * cell,
					focus
				});
			}
		}
		return out;
	});

	const tip = $derived({
		sh: L.tipSpamHit,
		sm: L.tipSpamMiss,
		hh: L.tipHamHit,
		hm: L.tipHamMiss
	});
	const isSpam = (c: Cls) => c === 'sh' || c === 'sm';
	const isHit = (c: Cls) => c === 'sh' || c === 'hh';
	const color = (c: Cls) => (isSpam(c) ? 'var(--series-2)' : 'var(--series-1)');

	const cardMain = $derived(
		fill(two ? L.sentenceTwo : L.sentence, {
			x: count(nHit),
			y: count(freq.sh),
			z: count(freq.hh)
		})
	);
	const cardSteps = $derived(
		two
			? fill(L.steps, { a: pct(baseRate), b: pct(post1), c: pct(post2) })
			: fill(L.stepsOne, { a: pct(baseRate), b: pct(post1) })
	);

	const wordsOptions = $derived([
		{ value: 'one' as const, label: L.one },
		{ value: 'two' as const, label: L.two }
	]);

	function reset() {
		baseRate = DEFAULTS.baseRate;
		wordSpam = DEFAULTS.wordSpam;
		wordHam = DEFAULTS.wordHam;
		word2Spam = DEFAULTS.word2Spam;
		word2Ham = DEFAULTS.word2Ham;
		words = 'one';
	}
</script>

<div class="panel sim">
	<ExampleSwitch bind:example />

	<div class="controls">
		<Slider
			label={L.baseRate}
			bind:value={baseRate}
			min={0.01}
			max={0.99}
			step={0.01}
			format={(v) => pct(v, 0)}
		/>
		<Slider
			label={L.wordSpam}
			bind:value={wordSpam}
			min={0.01}
			max={0.99}
			step={0.01}
			format={(v) => pct(v, 0)}
		/>
		<Slider
			label={L.wordHam}
			bind:value={wordHam}
			min={0.01}
			max={0.99}
			step={0.01}
			format={(v) => pct(v, 0)}
		/>
		{#if two}
			<Slider
				label={L.word2Spam}
				bind:value={word2Spam}
				min={0.01}
				max={0.99}
				step={0.01}
				format={(v) => pct(v, 0)}
			/>
			<Slider
				label={L.word2Ham}
				bind:value={word2Ham}
				min={0.01}
				max={0.99}
				step={0.01}
				format={(v) => pct(v, 0)}
			/>
		{/if}
	</div>

	<div class="buttons">
		<SegmentedControl label={L.words} options={wordsOptions} bind:value={words} />
		<Button onclick={reset}>{t(lang, 'controls.reset')}</Button>
	</div>
	{#if two}
		<p class="sub">{L.wordsHint}</p>
	{/if}

	<section class="card result" aria-live="polite">
		<p class="main">{cardMain}</p>
		<p class="formula">
			<span>{two ? L.posteriorTwo : L.posterior} =</span>
			<strong class="tabular big">{pct(posterior)}</strong>
		</p>
		<p class="sub tabular">{cardSteps}</p>
		<p class="sub">{L.rounding} {L.caption}</p>
	</section>

	<ul class="legend">
		<li>
			<svg width="16" height="14" aria-hidden="true">
				<rect x="2" y="2" width="11" height="11" rx="1.5" fill="var(--series-2)" />
			</svg>
			{L.legendSpam}
		</li>
		<li>
			<svg width="16" height="14" aria-hidden="true">
				<circle cx="8" cy="8" r="5.5" fill="var(--series-1)" />
			</svg>
			{L.legendHam}
		</li>
		<li>
			<svg width="16" height="14" aria-hidden="true">
				<circle cx="8" cy="8" r="5.5" fill="var(--ink-2)" />
			</svg>
			{L.legendHit}
		</li>
		<li>
			<svg width="16" height="14" aria-hidden="true">
				<circle cx="8" cy="8" r="4.8" fill="none" stroke="var(--ink-2)" stroke-width="1.6" />
			</svg>
			{L.legendMiss}
		</li>
	</ul>

	<div class="grid" bind:clientWidth={gridWidth} style:height="{gridHeight}px">
		{#if gridWidth > 0}
			<svg width={gridWidth} height={gridHeight} role="img" aria-label={L.gridLabel}>
				<text class="group" x={0} y={LH - 7}>
					{fill(two ? L.groupHitTwo : L.groupHit, { n: count(nHit) })}
				</text>
				<text class="group dim" x={0} y={block2Top - 7}>
					{fill(L.groupMiss, { n: count(N - nHit) })}
				</text>
				{#each people as p, i (i)}
					{@const r = cell * 0.38}
					<g
						class="person"
						style:transform="translate({p.x}px, {p.y}px)"
						opacity={p.focus ? 1 : 0.3}
					>
						<title>{tip[p.cls]}</title>
						{#if isSpam(p.cls)}
							<rect
								x={cell / 2 - r * 0.9}
								y={cell / 2 - r * 0.9}
								width={r * 1.8}
								height={r * 1.8}
								rx={r * 0.25}
								fill={isHit(p.cls) ? color(p.cls) : 'none'}
								stroke={color(p.cls)}
								stroke-width="1.4"
								pointer-events="all"
							/>
						{:else}
							<circle
								cx={cell / 2}
								cy={cell / 2}
								r={isHit(p.cls) ? r : r - 0.7}
								fill={isHit(p.cls) ? color(p.cls) : 'none'}
								stroke={color(p.cls)}
								stroke-width="1.4"
								pointer-events="all"
							/>
						{/if}
					</g>
				{/each}
			</svg>
		{/if}
	</div>
</div>

<PythonPanel
	code={pythonSpam({
		baseRate,
		wordSpam,
		wordHam,
		twoWords: two,
		word2Spam,
		word2Ham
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
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
	}
	.card {
		background: var(--surface-2);
		border-radius: 8px;
		padding: 0.7rem 0.9rem;
	}
	.main {
		margin: 0 0 0.3rem;
		font-size: 0.95rem;
	}
	.formula {
		margin: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.2rem 0.6rem;
		font-weight: 600;
	}
	.big {
		font-size: 1.6rem;
	}
	.sub {
		margin: 0.3rem 0 0;
		font-size: 0.82rem;
		color: var(--ink-2);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 0.35rem;
	}
	.grid {
		width: 100%;
	}
	svg {
		display: block;
		overflow: visible;
		font-family: var(--font);
	}
	.person {
		transition: opacity 0.3s ease;
	}
	.group {
		font-size: 13px;
		font-weight: 700;
		fill: var(--ink);
	}
	.group.dim {
		fill: var(--muted);
	}
</style>
