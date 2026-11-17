import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 22,
	title: {
		en: 'Geometric distribution: how many tries until the first success?',
		de: 'Geometrische Verteilung: Wie viele Versuche bis zum ersten Erfolg?'
	},
	summary: {
		en: 'Roll a die until the first six: most waits are short, a few drag on, and no streak of bad luck makes a success "due".',
		de: 'Würfle, bis die erste Sechs fällt: Die meisten Wartezeiten sind kurz, einige ziehen sich, und keine Pechsträhne macht einen Erfolg „fällig".'
	},
	related: [
		'distributions/binomial',
		'distributions/exponential',
		'distributions/random-variables',
		'inference/law-of-large-numbers'
	]
} satisfies ModuleMetaInput;
