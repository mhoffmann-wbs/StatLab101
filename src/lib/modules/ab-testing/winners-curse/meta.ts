import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 35,
	title: { en: "The winner's curse", de: 'Der Fluch des Gewinners' },
	summary: {
		en: 'Run many underpowered tests with a small true lift – the significant ones systematically overstate it.',
		de: 'Führe viele Tests mit zu wenig Power und kleinem wahrem Effekt durch – die signifikanten überschätzen ihn systematisch.'
	},
	related: [
		'ab-testing/sample-size',
		'inference/errors-and-power',
		'ab-testing/peeking',
		'models/regression-to-the-mean'
	]
} satisfies ModuleMetaInput;
