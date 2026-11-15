import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: { en: 'The peeking problem', de: 'Peeking: zu früh nachschauen' },
	summary: {
		en: 'Check a running test every day and stop at the first p < 0.05 – and watch false winners pile up in A/A tests.',
		de: 'Schau jeden Tag auf ein laufendes Experiment und brich beim ersten p < 0,05 ab – und sieh zu, wie sich falsche Gewinner in A/A-Tests häufen.'
	},
	related: [
		'ab-testing/sample-size',
		'ab-testing/p-value',
		'ab-testing/multiple-testing',
		'ab-testing/bayesian-ab'
	]
} satisfies ModuleMetaInput;
