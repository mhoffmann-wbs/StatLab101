import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: { en: 'Bernoulli and binomial distribution', de: 'Bernoulli- und Binomialverteilung' },
	summary: {
		en: 'From a single yes/no trial to the number of successes in n trials: see how n and p shape the distribution.',
		de: 'Vom einzelnen Ja/Nein-Versuch zur Anzahl der Erfolge in n Versuchen: Sieh, wie n und p die Verteilung formen.'
	},
	related: [
		'ab-testing/conversion-simulator',
		'distributions/normal',
		'probability/combinatorics',
		'distributions/random-variables'
	]
} satisfies ModuleMetaInput;
