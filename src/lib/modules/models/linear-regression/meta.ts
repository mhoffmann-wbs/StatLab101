import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: { en: 'Simple linear regression', de: 'Einfache lineare Regression' },
	summary: {
		en: 'Draw your own line through a cloud of points, try to beat the least-squares line, and see what slope, intercept and R² mean.',
		de: 'Zeichne selbst eine Gerade durch eine Punktwolke, versuche die Kleinste-Quadrate-Gerade zu schlagen und sieh, was Steigung, Achsenabschnitt und R² bedeuten.'
	},
	related: [
		'models/residual-analysis',
		'models/correlation',
		'models/multicollinearity',
		'models/regression-to-the-mean',
		'models/logistic-regression'
	]
} satisfies ModuleMetaInput;
