import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 60,
	title: {
		en: 'More than two variants: the chi-square test',
		de: 'Mehr als zwei Varianten: der Chi-Quadrat-Test'
	},
	summary: {
		en: 'Test A/B/C/D at once with the chi-square test, and see why finding out which variant differs needs a multiple-comparison correction.',
		de: 'Teste A/B/C/D gleichzeitig mit dem Chi-Quadrat-Test und sieh, warum die Frage, welche Variante abweicht, eine Korrektur für mehrfaches Testen braucht.'
	},
	related: [
		'ab-testing/peeking',
		'ab-testing/conversion-simulator',
		'ab-testing/multiple-testing',
		'ab-testing/sample-ratio-mismatch'
	]
} satisfies ModuleMetaInput;
