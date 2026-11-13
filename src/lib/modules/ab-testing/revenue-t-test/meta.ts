import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 50,
	title: { en: 'Revenue per user: the t-test', de: 'Umsatz pro Nutzer: der t-Test' },
	summary: {
		en: 'Compare average revenue per user with the Welch t-test and see why it works on very skewed data – and where it starts to break.',
		de: 'Vergleiche den durchschnittlichen Umsatz pro Nutzer mit dem Welch-t-Test und sieh, warum er bei sehr schiefen Daten funktioniert – und wo er ins Wanken gerät.'
	},
	related: ['distributions/central-limit-theorem', 'descriptive/center']
} satisfies ModuleMetaInput;
