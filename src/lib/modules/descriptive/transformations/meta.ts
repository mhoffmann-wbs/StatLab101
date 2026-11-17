import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 37,
	title: {
		en: 'Transformations: taming skewed data with logs',
		de: 'Transformationen: schiefe Daten mit dem Logarithmus zähmen'
	},
	summary: {
		en: 'Switch between raw values, square root and log10 and watch a long right tail turn into a roughly symmetric hill.',
		de: 'Wechsle zwischen Rohwerten, Wurzel und log10 und sieh, wie aus einem langen rechten Ausläufer ein ziemlich symmetrischer Hügel wird.'
	},
	related: [
		'descriptive/distribution-explorer',
		'descriptive/outliers',
		'distributions/log-normal',
		'models/residual-analysis'
	]
} satisfies ModuleMetaInput;
