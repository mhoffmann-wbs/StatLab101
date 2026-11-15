import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 60,
	title: {
		en: 'Logistic regression: predicting yes or no',
		de: 'Logistische Regression: Ja oder Nein vorhersagen'
	},
	summary: {
		en: 'See why a straight line fails for yes/no outcomes, fit an S-curve by hand and by maximum likelihood, and read odds ratios.',
		de: 'Sieh, warum eine Gerade bei Ja/Nein-Ergebnissen scheitert, passe eine S-Kurve von Hand und per Maximum Likelihood an und lies Odds Ratios ab.'
	},
	related: [
		'models/linear-regression',
		'models/residual-analysis',
		'probability/conditional-probability'
	]
} satisfies ModuleMetaInput;
