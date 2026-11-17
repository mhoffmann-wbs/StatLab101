import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 85,
	title: {
		en: 'Bandits: learn and earn at the same time',
		de: 'Banditen: gleichzeitig lernen und verdienen'
	},
	summary: {
		en: 'An A/B test splits traffic evenly to the end. A bandit shifts visitors towards the variant that looks better while the test runs. See how many conversions that saves – and what you pay for it.',
		de: 'Ein A/B-Test teilt den Verkehr bis zum Ende gleichmäßig auf. Ein Bandit lenkt schon während des Tests mehr Besucher auf die Variante, die besser aussieht. Sieh, wie viele Conversions das spart – und was es kostet.'
	},
	related: [
		'ab-testing/bayesian-ab',
		'ab-testing/conversion-simulator',
		'ab-testing/multiple-variants',
		'ab-testing/winners-curse'
	]
} satisfies ModuleMetaInput;
