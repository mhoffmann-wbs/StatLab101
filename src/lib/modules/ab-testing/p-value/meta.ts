import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 20,
	title: { en: 'What the p-value tells you', de: 'Was der p-Wert dir sagt' },
	summary: {
		en: 'See the p-value as the share of A/A tests that chance alone would push at least as far as your observed difference.',
		de: 'Verstehe den p-Wert als den Anteil der A/A-Tests, in denen allein der Zufall mindestens so weit ausschlägt wie dein beobachteter Unterschied.'
	},
	related: ['inference/hypothesis-testing', 'ab-testing/peeking', 'inference/permutation-test']
} satisfies ModuleMetaInput;
