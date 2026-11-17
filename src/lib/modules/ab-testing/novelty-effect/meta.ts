import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 67,
	title: {
		en: 'Novelty effects and weekdays: why tests run whole weeks',
		de: 'Neuheitseffekt und Wochentage: warum Tests ganze Wochen laufen'
	},
	summary: {
		en: 'The effect of a change fades over the first days and differs between weekdays and weekends – so stopping early or mid-week gives a biased estimate.',
		de: 'Der Effekt einer Änderung verblasst in den ersten Tagen und unterscheidet sich zwischen Werktagen und Wochenende – wer früh oder mitten in der Woche stoppt, schätzt verzerrt.'
	},
	related: [
		'ab-testing/conversion-simulator',
		'ab-testing/peeking',
		'ab-testing/sample-size',
		'models/simpsons-paradox'
	]
} satisfies ModuleMetaInput;
