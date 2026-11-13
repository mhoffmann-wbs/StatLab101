import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: { en: 'Covariance vs. correlation', de: 'Kovarianz vs. Korrelation' },
	summary: {
		en: 'Switch units and watch the covariance change while the correlation stays put – because r is the covariance of standardised variables.',
		de: 'Wechsle die Einheiten und sieh, wie sich die Kovarianz ändert, während die Korrelation gleich bleibt – denn r ist die Kovarianz standardisierter Variablen.'
	},
	related: ['descriptive/correlation', 'models/linear-regression']
} satisfies ModuleMetaInput;
