import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 30,
	title: { en: 'Sample size & power', de: 'Stichprobengröße & Power' },
	summary: {
		en: 'Calculate how many visitors a test needs, see why small effects are so expensive, and check the power by simulation.',
		de: 'Berechne, wie viele Besucher ein Test braucht, sieh, warum kleine Effekte so teuer sind, und prüfe die Power per Simulation.'
	},
	related: ['inference/errors-and-power', 'ab-testing/peeking', 'inference/effect-size']
} satisfies ModuleMetaInput;
