import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: { en: 'Outliers', de: 'Ausreißer' },
	summary: {
		en: 'Flag outliers with the box-plot rule and the z-score rule, and see which measures an extreme value drags along.',
		de: 'Markiere Ausreißer mit der Boxplot-Regel und der z-Wert-Regel und sieh, welche Kennzahlen ein Extremwert mitzieht.'
	},
	related: ['descriptive/center', 'descriptive/quantiles', 'models/residual-analysis']
} satisfies ModuleMetaInput;
