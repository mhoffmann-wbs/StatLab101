import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 25,
	title: { en: 'Regression to the mean', de: 'Regression zur Mitte' },
	summary: {
		en: 'Pick the best and the worst of week 1 and watch them drift back towards the average in week 2 – with nothing changed but luck.',
		de: 'Wähle die Besten und die Schlechtesten aus Woche 1 und sieh, wie sie in Woche 2 zum Durchschnitt zurückdriften – ohne dass sich etwas geändert hat außer dem Zufall.'
	},
	related: ['models/linear-regression', 'models/correlation', 'inference/small-numbers']
} satisfies ModuleMetaInput;
