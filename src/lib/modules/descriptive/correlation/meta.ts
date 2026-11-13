import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: { en: 'Correlation', de: 'Korrelation' },
	summary: {
		en: 'Drag points around a scatter plot and see how the correlation coefficient r reacts – and what it cannot tell you.',
		de: 'Verschiebe Punkte in einem Streudiagramm und sieh, wie der Korrelationskoeffizient r reagiert – und was er nicht verrät.'
	},
	related: [
		'models/covariance-vs-correlation',
		'models/linear-regression',
		'models/simpsons-paradox'
	]
} satisfies ModuleMetaInput;
