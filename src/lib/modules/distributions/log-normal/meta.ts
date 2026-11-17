import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 37,
	title: {
		en: 'Log-normal: when effects multiply',
		de: 'Log-Normalverteilung: wenn sich Effekte multiplizieren'
	},
	summary: {
		en: 'Sums of many small effects are normal, products are not. But their logarithm is: a right-skewed, strictly positive shape where the mean sits above the median.',
		de: 'Summen vieler kleiner Effekte sind normalverteilt, Produkte nicht. Ihr Logarithmus aber schon: eine rechtsschiefe, stets positive Form, in der der Mittelwert über dem Median liegt.'
	},
	related: [
		'distributions/normal',
		'inference/central-limit-theorem',
		'distributions/qq-plot',
		'ab-testing/revenue-t-test'
	]
} satisfies ModuleMetaInput;
