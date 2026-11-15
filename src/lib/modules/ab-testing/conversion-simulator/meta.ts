import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: { en: 'A/B test simulator', de: 'A/B-Test-Simulator' },
	summary: {
		en: 'Run a conversion-rate experiment day by day and watch when – and whether – the difference becomes significant.',
		de: 'Führe ein Conversion-Experiment Tag für Tag durch und beobachte, wann – und ob – der Unterschied signifikant wird.'
	},
	related: [
		'ab-testing/p-value',
		'ab-testing/sample-size',
		'inference/hypothesis-testing',
		'ab-testing/sample-ratio-mismatch'
	]
} satisfies ModuleMetaInput;
