import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 41,
	title: { en: 'Confidence or prediction interval?', de: 'Konfidenz- oder Prognoseintervall?' },
	summary: {
		en: 'One band for the average, a wider one for the next single case. More data only shrinks the first.',
		de: 'Ein Band für den Durchschnitt, ein breiteres für den nächsten Einzelfall. Mehr Daten verkleinern nur das erste.'
	},
	related: [
		'inference/confidence-intervals',
		'inference/standard-error',
		'models/linear-regression',
		'models/residual-analysis'
	]
} satisfies ModuleMetaInput;
