import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 70,
	title: {
		en: 'Overfitting: when the model learns the noise',
		de: 'Overfitting: Wenn das Modell das Rauschen lernt'
	},
	summary: {
		en: 'Raise the degree of a polynomial until it hits every training point – and watch the error on new data turn around.',
		de: 'Erhöhe den Grad eines Polynoms, bis es jeden Trainingspunkt trifft – und sieh zu, wie der Fehler bei neuen Daten wieder steigt.'
	},
	related: ['models/residual-analysis', 'models/linear-regression', 'models/multicollinearity']
} satisfies ModuleMetaInput;
