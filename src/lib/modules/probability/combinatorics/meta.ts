import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 40,
	title: { en: 'Counting possibilities', de: 'Möglichkeiten zählen' },
	summary: {
		en: 'Order or no order, repeats or none: list the possibilities for small cases and watch the counts explode.',
		de: 'Mit oder ohne Reihenfolge, mit oder ohne Wiederholung: Liste kleine Fälle auf und sieh zu, wie die Anzahlen explodieren.'
	},
	related: ['probability/basic-probability', 'distributions/binomial']
} satisfies ModuleMetaInput;
