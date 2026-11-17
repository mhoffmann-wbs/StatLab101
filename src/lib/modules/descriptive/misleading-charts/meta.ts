import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 45,
	title: {
		en: 'Misleading charts: same data, different story',
		de: 'Irreführende Diagramme: gleiche Daten, andere Geschichte'
	},
	summary: {
		en: 'Cut the axis, pick a time window, add a second y-axis – and watch the same fictional data tell three different stories.',
		de: 'Schneide die Achse ab, wähle ein Zeitfenster, füge eine zweite y-Achse hinzu – und sieh, wie dieselben erfundenen Daten drei verschiedene Geschichten erzählen.'
	},
	related: [
		'descriptive/seeing-distributions',
		'inference/small-numbers',
		'models/correlation',
		'descriptive/transformations'
	]
} satisfies ModuleMetaInput;
