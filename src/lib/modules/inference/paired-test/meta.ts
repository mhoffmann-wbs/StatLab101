import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 57,
	title: {
		en: 'Paired or unpaired? Same data, different verdict',
		de: 'Gepaart oder ungepaart? Gleiche Daten, anderes Urteil'
	},
	summary: {
		en: 'Measure the same 12 people before and after training. Switch the connecting lines on and off and see why the paired t-test finds an effect that the unpaired one misses.',
		de: 'Miss dieselben 12 Personen vor und nach dem Training. Schalte die Verbindungslinien ein und aus und sieh, warum der gepaarte t-Test einen Effekt findet, den der ungepaarte übersieht.'
	},
	related: [
		'inference/hypothesis-testing',
		'inference/permutation-test',
		'ab-testing/cuped',
		'ab-testing/revenue-t-test'
	]
} satisfies ModuleMetaInput;
