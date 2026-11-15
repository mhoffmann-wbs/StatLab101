import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 80,
	title: { en: 'Bayesian A/B testing', de: 'Bayessche A/B-Tests' },
	summary: {
		en: 'Update a Beta prior day by day and read off the probability that B is better, a credible interval and the expected loss – then see why stopping at 95 % still has a catch.',
		de: 'Aktualisiere eine Beta-Prior Tag für Tag und lies die Wahrscheinlichkeit ab, dass B besser ist, dazu ein Glaubwürdigkeitsintervall und den erwarteten Verlust – und sieh, warum Stoppen bei 95 % trotzdem einen Haken hat.'
	},
	related: ['probability/bayes', 'ab-testing/conversion-simulator', 'ab-testing/peeking']
} satisfies ModuleMetaInput;
