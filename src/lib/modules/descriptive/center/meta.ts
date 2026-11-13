import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 10,
	title: { en: 'Mean, median and mode', de: 'Mittelwert, Median und Modus' },
	summary: {
		en: 'Drag salaries around, add a millionaire and see which measure of centre follows the extreme value and which one stays put.',
		de: 'Verschiebe Gehälter, füge einen Millionär hinzu und sieh, welches Lagemaß dem Extremwert folgt und welches stehen bleibt.'
	},
	related: ['descriptive/outliers', 'descriptive/spread', 'ab-testing/revenue-t-test']
} satisfies ModuleMetaInput;
