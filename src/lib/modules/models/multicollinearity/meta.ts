import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: { en: 'Multicollinearity', de: 'Multikollinearität' },
	summary: {
		en: 'Make two predictors more and more alike and watch their coefficients become unstable while the predictions stay good.',
		de: 'Mache zwei Einflussgrößen immer ähnlicher und sieh, wie ihre Koeffizienten instabil werden, während die Vorhersagen gut bleiben.'
	},
	related: ['models/linear-regression', 'models/covariance-vs-correlation', 'models/overfitting']
} satisfies ModuleMetaInput;
