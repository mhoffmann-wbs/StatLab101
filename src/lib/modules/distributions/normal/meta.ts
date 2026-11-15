import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: { en: 'The normal distribution', de: 'Die Normalverteilung' },
	summary: {
		en: 'See how the mean and standard deviation shape the bell curve, what the 68–95–99.7 rule says, and how areas under the curve become probabilities.',
		de: 'Sieh, wie Mittelwert und Standardabweichung die Glockenkurve formen, was die 68-95-99,7-Regel sagt und wie Flächen unter der Kurve zu Wahrscheinlichkeiten werden.'
	},
	related: [
		'distributions/qq-plot',
		'inference/central-limit-theorem',
		'inference/confidence-intervals',
		'descriptive/spread'
	]
} satisfies ModuleMetaInput;
