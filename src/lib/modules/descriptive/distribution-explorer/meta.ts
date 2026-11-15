import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 35,
	title: { en: 'Shapes of data', de: 'Formen von Verteilungen' },
	summary: {
		en: 'Compare uniform, normal, skewed and two-peaked data with the same mean and standard deviation, and see what mean and median can and cannot tell you.',
		de: 'Vergleiche gleichverteilte, normalverteilte, schiefe und zweigipflige Daten mit gleichem Mittelwert und gleicher Standardabweichung und sieh, was Mittelwert und Median verraten und was nicht.'
	},
	related: [
		'descriptive/seeing-distributions',
		'descriptive/center',
		'inference/central-limit-theorem'
	]
} satisfies ModuleMetaInput;
