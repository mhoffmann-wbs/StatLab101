import type { ModuleMetaInput } from '#lib/modules/registry.ts';

export default {
	order: 25,
	title: {
		en: 'Tree diagrams and the law of total probability',
		de: 'Baumdiagramme und der Satz von der totalen Wahrscheinlichkeit'
	},
	summary: {
		en: 'Multiply along the branches of a two-stage tree, add up the paths that end in the same outcome, and read the tree backwards to see where the buyers come from.',
		de: 'Multipliziere entlang der Äste eines zweistufigen Baums, addiere die Pfade mit demselben Ergebnis und lies den Baum rückwärts, um zu sehen, woher die Käufer kommen.'
	},
	related: [
		'probability/conditional-probability',
		'probability/bayes',
		'models/simpsons-paradox',
		'probability/basic-probability'
	]
} satisfies ModuleMetaInput;
