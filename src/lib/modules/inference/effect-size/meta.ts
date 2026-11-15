import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 65,
	title: {
		en: 'Effect size: how big is the difference?',
		de: 'Effektstärke: Wie groß ist der Unterschied?'
	},
	summary: {
		en: 'A p-value says whether a difference is distinguishable from chance, not how big it is. Drag two bell curves apart and read Cohen’s d as overlap and probability of superiority.',
		de: 'Ein p-Wert sagt, ob sich ein Unterschied vom Zufall abhebt, nicht wie groß er ist. Zieh zwei Glockenkurven auseinander und lies Cohens d als Überlappung und Überlegenheitswahrscheinlichkeit ab.'
	},
	related: ['inference/errors-and-power', 'ab-testing/sample-size', 'inference/hypothesis-testing']
} satisfies ModuleMetaInput;
