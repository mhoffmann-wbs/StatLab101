import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: { en: 'The Poisson distribution', de: 'Die Poisson-Verteilung' },
	summary: {
		en: 'Watch customers arrive at random and see how the number per minute follows a Poisson distribution with mean = variance = λ.',
		de: 'Sieh Kunden zufällig eintreffen und erkenne, wie die Anzahl pro Minute einer Poisson-Verteilung mit Mittelwert = Varianz = λ folgt.'
	},
	related: [
		'distributions/binomial',
		'descriptive/distribution-explorer',
		'distributions/exponential'
	]
} satisfies ModuleMetaInput;
