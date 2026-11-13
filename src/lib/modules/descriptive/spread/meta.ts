import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: { en: 'Variance and standard deviation', de: 'Varianz und Standardabweichung' },
	summary: {
		en: 'Drag data points and watch each deviation from the mean become a square: the variance is their average area, the standard deviation its side length.',
		de: 'Verschiebe Datenpunkte und sieh, wie jede Abweichung vom Mittelwert zu einem Quadrat wird: Die Varianz ist ihre mittlere Fläche, die Standardabweichung die Seitenlänge.'
	},
	related: ['descriptive/center', 'inference/population-vs-sample', 'distributions/normal']
} satisfies ModuleMetaInput;
