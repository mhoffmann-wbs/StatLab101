import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: {
		en: "Bayes' theorem: what a positive test means",
		de: 'Satz von Bayes: Was ein positiver Test bedeutet'
	},
	summary: {
		en: 'Why a positive result from a good test can still mean a low chance of having a rare condition – seen with 1,000 people and natural frequencies.',
		de: 'Warum ein positives Ergebnis eines guten Tests bei einer seltenen Erkrankung trotzdem oft heißt, dass sie unwahrscheinlich ist – gezeigt an 1.000 Personen und natürlichen Häufigkeiten.'
	},
	related: [
		'probability/conditional-probability',
		'inference/errors-and-power',
		'ab-testing/bayesian-ab'
	]
} satisfies ModuleMetaInput;
