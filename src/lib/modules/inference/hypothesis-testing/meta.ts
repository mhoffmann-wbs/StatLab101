import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: { en: 'Hypothesis testing step by step', de: 'Hypothesentest Schritt für Schritt' },
	summary: {
		en: 'Weigh loaves of bread and walk through a significance test: hypotheses, test statistic, null distribution, p-value and decision.',
		de: 'Wiege Brotlaibe und gehe einen Signifikanztest durch: Hypothesen, Teststatistik, Nullverteilung, p-Wert und Entscheidung.'
	},
	related: [
		'inference/errors-and-power',
		'ab-testing/p-value',
		'inference/confidence-intervals',
		'inference/permutation-test'
	]
} satisfies ModuleMetaInput;
