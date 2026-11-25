<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';

	let {
		groups,
		correction,
		alpha,
		n,
		nTwo,
		visitorsPerDay
	}: {
		groups: number;
		correction: 'bonferroni' | 'none';
		alpha: number;
		/** Users per group with all versions and the chosen correction. */
		n: number;
		/** Users per group for a plain A/B test with the same inputs. */
		nTwo: number;
		visitorsPerDay: number;
	} = $props();

	const text = {
		en: {
			bonferroni:
				'{m} comparisons with A. Bonferroni tests each at α/{m} = {a}, which raises the users per group from {n2} to {n} (×{f}). Splitting the traffic over {k} groups instead of 2 adds ×{s}.',
			none: '{m} comparisons with A, each at α = {a}: the users per group stay the same, only the traffic is split over {k} groups instead of 2 (×{s}). But the chance of at least one false alarm grows to about {fwer}.',
			duration: 'Duration: {d2} with only A/B → {d} with {k} versions (×{t}).',
			days: '{d} days',
			day: '1 day'
		},
		de: {
			bonferroni:
				'{m} Vergleiche mit A. Bonferroni testet jeden bei α/{m} = {a}; das hebt die Nutzer pro Gruppe von {n2} auf {n} (×{f}). Den Traffic auf {k} statt 2 Gruppen zu verteilen, kommt mit ×{s} dazu.',
			none: '{m} Vergleiche mit A, jeder bei α = {a}: Die Nutzer pro Gruppe bleiben gleich, nur der Traffic verteilt sich auf {k} statt 2 Gruppen (×{s}). Dafür steigt die Chance auf mindestens einen Fehlalarm auf etwa {fwer}.',
			duration: 'Dauer: {d2} mit nur A/B → {d} mit {k} Versionen (×{t}).',
			days: '{d} Tage',
			day: '1 Tag'
		}
	};

	const lang = $derived(currentLang());
	const L = $derived(text[lang]);
	const fill = (s: string, vars: Record<string, string | number>) =>
		s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k]));
	const int = (v: number) => Math.round(v).toLocaleString(lang);
	const factor = (v: number) => fmt(lang, v, 2);
	const days = (d: number) => (d === 1 ? L.day : fill(L.days, { d: int(d) }));

	const m = $derived(groups - 1);
	const dTwo = $derived(Math.ceil((2 * nTwo) / visitorsPerDay));
	const d = $derived(Math.ceil((groups * n) / visitorsPerDay));
	// Upper bound for independent tests; the shared control makes the true rate a little lower.
	const fwer = $derived(1 - (1 - alpha) ** m);
</script>

<p class="note tabular">
	{correction === 'bonferroni'
		? fill(L.bonferroni, {
				m,
				a: fmt(lang, alpha / m, 4),
				n2: int(nTwo),
				n: int(n),
				f: factor(n / nTwo),
				k: groups,
				s: factor(groups / 2)
			})
		: fill(L.none, {
				m,
				a: fmt(lang, alpha, 2),
				k: groups,
				s: factor(groups / 2),
				fwer: `${fmt(lang, fwer * 100, 0)} %`
			})}
	{fill(L.duration, {
		d2: days(dTwo),
		d: days(d),
		k: groups,
		t: factor((groups * n) / (2 * nTwo))
	})}
</p>

<style>
	.note {
		margin: 0.6rem 0 0;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
</style>
