import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 46,
	title: {
		en: 'Maximum likelihood: which parameter explains your data best?',
		de: 'Maximum Likelihood: Welcher Parameter erklärt deine Daten am besten?'
	},
	summary: {
		en: 'Keep the data fixed, slide the parameter and watch how likely your data become – the peak is the best estimate.',
		de: 'Halte die Daten fest, verschiebe den Parameter und sieh, wie wahrscheinlich deine Daten werden – der Gipfel ist die beste Schätzung.'
	},
	related: [
		'models/logistic-regression',
		'inference/confidence-intervals',
		'distributions/normal',
		'ab-testing/bayesian-ab'
	]
} satisfies ModuleMetaInput;
