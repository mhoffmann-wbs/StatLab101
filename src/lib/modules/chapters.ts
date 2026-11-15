import type { Localized } from '#lib/i18n/langs.ts';

export interface Chapter {
	id: string;
	number: number;
	title: Localized;
	summary: Localized;
}

/** Chapter order here is the order in navigation and on the start page. */
export const chapters: Chapter[] = [
	{
		id: 'descriptive',
		number: 1,
		title: { en: 'Descriptive statistics', de: 'Deskriptive Statistik' },
		summary: {
			en: 'Describe data with a few numbers: centre, spread, shape and outliers.',
			de: 'Daten mit wenigen Zahlen beschreiben: Lage, Streuung, Form und Ausreißer.'
		}
	},
	{
		id: 'probability',
		number: 2,
		title: { en: 'Probability', de: 'Wahrscheinlichkeit' },
		summary: {
			en: 'Dice, coins and medical tests: how chance works and how new information changes it.',
			de: 'Würfel, Münzen und medizinische Tests: wie Zufall funktioniert und wie neue Information ihn verändert.'
		}
	},
	{
		id: 'distributions',
		number: 3,
		// Soft hyphen: the word breaks there in browsers that cannot hyphenate German.
		title: { en: 'Probability distributions', de: 'Wahrscheinlichkeits\u00ADverteilungen' },
		summary: {
			en: 'Binomial, normal and Poisson: models for counts and measurements.',
			de: 'Binomial-, Normal- und Poisson-Verteilung: Modelle für Anzahlen und Messwerte.'
		}
	},
	{
		id: 'inference',
		number: 4,
		title: { en: 'Sampling & inference', de: 'Stichproben & Inferenz' },
		summary: {
			en: 'From a sample to the population: the Central Limit Theorem, confidence intervals, hypothesis tests and errors.',
			de: 'Von der Stichprobe zur Grundgesamtheit: Zentraler Grenzwertsatz, Konfidenzintervalle, Hypothesentests und Fehler.'
		}
	},
	{
		id: 'ab-testing',
		number: 5,
		title: { en: 'A/B testing', de: 'A/B-Tests' },
		summary: {
			en: 'Compare two versions fairly: significance, sample size, and the traps to avoid.',
			de: 'Zwei Varianten fair vergleichen: Signifikanz, Stichprobengröße und typische Fallen.'
		}
	},
	{
		id: 'models',
		number: 6,
		title: { en: 'Relationships & models', de: 'Zusammenhänge & Modelle' },
		summary: {
			en: 'Correlation, regression, and why a trend can reverse when you look closer.',
			de: 'Korrelation, Regression und warum sich ein Trend beim genaueren Hinsehen umkehren kann.'
		}
	}
];
