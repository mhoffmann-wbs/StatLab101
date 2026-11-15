import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: { en: 'Law of Large Numbers', de: 'Gesetz der großen Zahlen' },
	summary: {
		en: 'Flip a coin again and again and watch the share of heads settle down.',
		de: 'Wirf immer wieder eine Münze und beobachte, wie sich der Anteil von Kopf einpendelt.'
	},
	related: [
		'probability/basic-probability',
		'inference/central-limit-theorem',
		'distributions/random-variables'
	]
} satisfies ModuleMetaInput;
