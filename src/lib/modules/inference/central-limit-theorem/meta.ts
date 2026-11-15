import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 35,
	title: { en: 'The Central Limit Theorem', de: 'Der Zentrale Grenzwertsatz' },
	summary: {
		en: 'Whatever the shape of the population, the means of larger samples pile up in a bell curve around μ with spread σ/√n.',
		de: 'Egal wie die Grundgesamtheit aussieht: Die Mittelwerte größerer Stichproben häufen sich in einer Glockenkurve um μ mit der Streuung σ/√n.'
	},
	related: [
		'ab-testing/revenue-t-test',
		'inference/confidence-intervals',
		'inference/population-vs-sample'
	]
} satisfies ModuleMetaInput;
