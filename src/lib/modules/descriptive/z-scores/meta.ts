import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 25,
	title: {
		en: 'z-scores: comparing apples and oranges',
		de: 'z-Werte: Äpfel mit Birnen vergleichen'
	},
	summary: {
		en: 'Is 68 points in statistics better than 81 in a language exam? Standardise both classes onto one z-axis and compare.',
		de: 'Sind 68 Punkte in Statistik besser als 81 in der Sprachprüfung? Bringe beide Klassen auf eine gemeinsame z-Achse und vergleiche.'
	},
	related: [
		'descriptive/spread',
		'descriptive/outliers',
		'distributions/normal',
		'models/covariance-vs-correlation'
	]
} satisfies ModuleMetaInput;
