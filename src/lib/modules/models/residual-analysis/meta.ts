import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: { en: 'Residual analysis', de: 'Residuenanalyse' },
	summary: {
		en: 'A high R² does not make a straight line the right model – the residual plot shows curvature, fanning out and outliers.',
		de: 'Ein hohes R² macht die Gerade noch nicht zum richtigen Modell – der Residuenplot zeigt Krümmung, Auffächern und Ausreißer.'
	},
	related: ['models/linear-regression', 'descriptive/outliers', 'models/overfitting']
} satisfies ModuleMetaInput;
