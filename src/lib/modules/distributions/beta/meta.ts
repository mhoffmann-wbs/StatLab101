import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: {
		en: 'Beta distribution: uncertainty about a rate',
		de: 'Beta-Verteilung: Unsicherheit über eine Rate'
	},
	summary: {
		en: 'Shape a Beta(α, β) curve for an unknown rate, read off its mean and 95 % interval, and watch it sharpen as successes and failures come in.',
		de: 'Forme eine Beta(α, β)-Kurve für eine unbekannte Rate, lies Mittelwert und 95-%-Intervall ab und sieh, wie sie schärfer wird, wenn Erfolge und Misserfolge eintreffen.'
	},
	related: [
		'ab-testing/bayesian-ab',
		'distributions/binomial',
		'probability/bayes',
		'inference/confidence-intervals'
	]
} satisfies ModuleMetaInput;
