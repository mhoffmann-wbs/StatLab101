import type { Localized } from '#lib/i18n/langs.ts';
import { getModule } from '#lib/modules/registry.ts';

export interface GlossaryTerm {
	/** Stable kebab-case id; used as the anchor (`/glossary/#p-value`). */
	id: string;
	term: Localized;
	definition: Localized;
	/** Modules that explain the term, as 'chapter/slug' (1–3). */
	modules: string[];
	/** Ids of related terms. */
	see?: string[];
}

export const terms: GlossaryTerm[] = [
	// Descriptive statistics
	{
		id: 'mean',
		term: { en: 'Mean', de: 'Mittelwert' },
		definition: {
			en: 'The sum of all values divided by their number. It uses every value, so a few extreme values can pull it far from the typical case.',
			de: 'Die Summe aller Werte geteilt durch ihre Anzahl. Er nutzt jeden Wert, daher können wenige Extremwerte ihn weit vom typischen Fall wegziehen.'
		},
		modules: ['descriptive/center'],
		see: ['median', 'mode', 'outlier']
	},
	{
		id: 'median',
		term: { en: 'Median', de: 'Median' },
		definition: {
			en: 'The middle value of the sorted data: half of the values are smaller and half are larger. It barely reacts to outliers.',
			de: 'Der mittlere Wert der sortierten Daten: Die Hälfte der Werte ist kleiner, die andere Hälfte größer. Er reagiert kaum auf Ausreißer.'
		},
		modules: ['descriptive/center', 'descriptive/quantiles'],
		see: ['mean', 'quantile', 'outlier']
	},
	{
		id: 'mode',
		term: { en: 'Mode', de: 'Modus' },
		definition: {
			en: 'The most frequent value in the data. For continuous data it is the peak of the distribution.',
			de: 'Der häufigste Wert in den Daten. Bei stetigen Daten ist es der Gipfel der Verteilung.'
		},
		modules: ['descriptive/center'],
		see: ['mean', 'median']
	},
	{
		id: 'variance',
		term: { en: 'Variance', de: 'Varianz' },
		definition: {
			en: 'The average squared distance of the values from their mean. It measures spread, but in squared units.',
			de: 'Der mittlere quadrierte Abstand der Werte von ihrem Mittelwert. Sie misst die Streuung, jedoch in quadrierten Einheiten.'
		},
		modules: ['descriptive/spread'],
		see: ['standard-deviation', 'mean']
	},
	{
		id: 'standard-deviation',
		term: { en: 'Standard deviation', de: 'Standardabweichung' },
		definition: {
			en: 'The square root of the variance. It describes the typical distance of a value from the mean, in the same unit as the data.',
			de: 'Die Quadratwurzel der Varianz. Sie beschreibt den typischen Abstand eines Werts vom Mittelwert, in der Einheit der Daten.'
		},
		modules: ['descriptive/spread'],
		see: ['variance', 'standard-error', 'z-score']
	},
	{
		id: 'quantile',
		term: { en: 'Quantile / percentile', de: 'Quantil / Perzentil' },
		definition: {
			en: 'The p-quantile is the value below which a share p of the data lies; percentiles are quantiles expressed in percent. The median is the 50th percentile.',
			de: 'Das p-Quantil ist der Wert, unter dem ein Anteil p der Daten liegt; Perzentile sind Quantile in Prozent. Der Median ist das 50. Perzentil.'
		},
		modules: ['descriptive/quantiles'],
		see: ['median', 'iqr']
	},
	{
		id: 'iqr',
		term: { en: 'Interquartile range (IQR)', de: 'Interquartilsabstand (IQR)' },
		definition: {
			en: 'The distance between the first and third quartile (25th and 75th percentile). It covers the middle half of the data and is robust against outliers.',
			de: 'Der Abstand zwischen dem ersten und dritten Quartil (25. und 75. Perzentil). Er umfasst die mittlere Hälfte der Daten und ist robust gegenüber Ausreißern.'
		},
		modules: ['descriptive/quantiles', 'descriptive/outliers'],
		see: ['quantile', 'outlier']
	},
	{
		id: 'outlier',
		term: { en: 'Outlier', de: 'Ausreißer' },
		definition: {
			en: 'A value that lies far away from the rest of the data. It can be an error or a genuinely interesting observation, so look at it before deciding what to do.',
			de: 'Ein Wert, der weit vom Rest der Daten entfernt liegt. Er kann ein Fehler oder eine echt interessante Beobachtung sein, schau ihn dir also an, bevor du entscheidest.'
		},
		modules: ['descriptive/outliers'],
		see: ['iqr', 'mean', 'median']
	},
	{
		id: 'histogram',
		term: { en: 'Histogram', de: 'Histogramm' },
		definition: {
			en: 'A chart that cuts the value axis into bins and draws a bar for the number of values in each. The bin width changes the picture: too wide hides features, too narrow shows mostly chance.',
			de: 'Ein Diagramm, das die Werteachse in Klassen teilt und für jede Klasse einen Balken mit der Anzahl ihrer Werte zeichnet. Die Klassenbreite verändert das Bild: zu breit versteckt Merkmale, zu schmal zeigt vor allem Zufall.'
		},
		modules: ['descriptive/seeing-distributions', 'descriptive/distribution-explorer'],
		see: ['kernel-density-estimate', 'box-plot']
	},
	{
		id: 'kernel-density-estimate',
		term: { en: 'Kernel density estimate (KDE)', de: 'Kerndichteschätzung (KDE)' },
		definition: {
			en: 'A smooth curve estimated from data: every value is replaced by a small bell curve and the bells are added up. Their width, the bandwidth, decides how smooth the curve is.',
			de: 'Eine aus Daten geschätzte glatte Kurve: Jeder Wert wird durch eine kleine Glockenkurve ersetzt, und die Glocken werden addiert. Ihre Breite, die Bandbreite, bestimmt, wie glatt die Kurve ist.'
		},
		modules: ['descriptive/seeing-distributions'],
		see: ['histogram', 'distribution']
	},
	{
		id: 'box-plot',
		term: { en: 'Box plot', de: 'Boxplot' },
		definition: {
			en: 'A compact chart of the quartiles: the box runs from Q1 to Q3 with a line at the median, whiskers reach out to the most extreme values within 1.5 IQR, and points beyond are drawn as outliers. It cannot show whether the data have one peak or two.',
			de: 'Ein kompaktes Diagramm der Quartile: Die Box reicht von Q1 bis Q3 mit einem Strich beim Median, die Whisker reichen bis zu den extremsten Werten innerhalb von 1,5 IQR, und Punkte darüber hinaus werden als Ausreißer gezeichnet. Ob die Daten einen oder zwei Gipfel haben, kann er nicht zeigen.'
		},
		modules: ['descriptive/seeing-distributions', 'descriptive/quantiles', 'descriptive/outliers'],
		see: ['iqr', 'outlier', 'histogram']
	},
	{
		id: 'ecdf',
		term: {
			en: 'Empirical distribution function (ECDF)',
			de: 'Empirische Verteilungsfunktion (ECDF)'
		},
		definition: {
			en: 'For every value x, the share of the data that is at most x. It is a staircase from 0 to 1 that needs no bin width or bandwidth; percentiles can be read straight off it.',
			de: 'Für jeden Wert x der Anteil der Daten, die höchstens x sind. Sie ist eine Treppe von 0 bis 1, die weder Klassen- noch Bandbreite braucht; Perzentile lassen sich direkt ablesen.'
		},
		modules: ['descriptive/seeing-distributions', 'descriptive/quantiles'],
		see: ['quantile', 'histogram']
	},
	{
		id: 'correlation',
		term: { en: 'Correlation', de: 'Korrelation' },
		definition: {
			en: 'A unit-free measure of the strength and direction of a linear relationship between two variables, between −1 and +1. Correlation alone does not show that one variable causes the other.',
			de: 'Ein einheitenfreies Maß für Stärke und Richtung eines linearen Zusammenhangs zweier Variablen, zwischen −1 und +1. Korrelation allein zeigt nicht, dass eine Variable die andere verursacht.'
		},
		modules: ['models/correlation', 'models/covariance-vs-correlation'],
		see: ['covariance', 'confounder', 'regression']
	},
	{
		id: 'covariance',
		term: { en: 'Covariance', de: 'Kovarianz' },
		definition: {
			en: 'The average product of the deviations of two variables from their means. It is positive when they tend to move together, but its size depends on the units.',
			de: 'Das mittlere Produkt der Abweichungen zweier Variablen von ihren Mittelwerten. Sie ist positiv, wenn beide tendenziell gemeinsam steigen, ihre Größe hängt aber von den Einheiten ab.'
		},
		modules: ['models/covariance-vs-correlation'],
		see: ['correlation']
	},
	{
		id: 'log-transformation',
		term: { en: 'Log transformation', de: 'Log-Transformation' },
		definition: {
			en: 'Replacing each value x by log(x). It compresses large values and spreads small ones, so right-skewed positive data often become roughly symmetric, and multiplicative effects become additive. Results are read back as ratios or as the geometric mean.',
			de: 'Jeder Wert x wird durch log(x) ersetzt. Das staucht große Werte und streckt kleine, sodass rechtsschiefe positive Daten oft ungefähr symmetrisch werden und multiplikative Effekte additiv. Ergebnisse liest man als Verhältnisse oder als geometrisches Mittel zurück.'
		},
		modules: ['descriptive/transformations', 'distributions/log-normal'],
		see: ['log-normal-distribution', 'median', 'outlier']
	},
	// Probability
	{
		id: 'probability',
		term: { en: 'Probability', de: 'Wahrscheinlichkeit' },
		definition: {
			en: 'A number between 0 and 1 describing how likely an event is. For equally likely outcomes it is the number of favourable outcomes divided by the number of all outcomes.',
			de: 'Eine Zahl zwischen 0 und 1, die angibt, wie wahrscheinlich ein Ereignis ist. Bei gleich wahrscheinlichen Ergebnissen ist es die Anzahl der günstigen Ergebnisse geteilt durch die Anzahl aller Ergebnisse.'
		},
		modules: ['probability/basic-probability'],
		see: ['conditional-probability', 'law-of-large-numbers']
	},
	{
		id: 'combinatorics',
		term: { en: 'Combinatorics', de: 'Kombinatorik' },
		definition: {
			en: 'The art of counting possibilities, for example orderings (permutations) and selections (combinations). It underlies many probability calculations, such as the binomial coefficient.',
			de: 'Die Lehre vom Abzählen von Möglichkeiten, etwa von Anordnungen (Permutationen) und Auswahlen (Kombinationen). Sie liegt vielen Wahrscheinlichkeitsberechnungen zugrunde, etwa dem Binomialkoeffizienten.'
		},
		modules: ['probability/combinatorics'],
		see: ['probability', 'binomial-distribution']
	},
	{
		id: 'conditional-probability',
		term: { en: 'Conditional probability', de: 'Bedingte Wahrscheinlichkeit' },
		definition: {
			en: 'The probability of an event A given that another event B has occurred, written P(A | B). It is the probability of both together divided by P(B).',
			de: 'Die Wahrscheinlichkeit eines Ereignisses A unter der Bedingung, dass ein anderes Ereignis B eingetreten ist, geschrieben P(A | B). Sie ist die Wahrscheinlichkeit von beiden zusammen geteilt durch P(B).'
		},
		modules: ['probability/conditional-probability'],
		see: ['independence', 'bayes-theorem']
	},
	{
		id: 'independence',
		term: { en: 'Independence', de: 'Unabhängigkeit' },
		definition: {
			en: 'Two events are independent if knowing that one occurred does not change the probability of the other: P(A | B) = P(A). Then P(A and B) = P(A) · P(B).',
			de: 'Zwei Ereignisse sind unabhängig, wenn das Wissen, dass das eine eingetreten ist, die Wahrscheinlichkeit des anderen nicht ändert: P(A | B) = P(A). Dann gilt P(A und B) = P(A) · P(B).'
		},
		modules: ['probability/conditional-probability'],
		see: ['conditional-probability']
	},
	{
		id: 'bayes-theorem',
		term: { en: "Bayes' theorem", de: 'Satz von Bayes' },
		definition: {
			en: 'A rule for reversing a conditional probability: P(A | B) = P(B | A) · P(A) / P(B). It updates a prior probability with new evidence.',
			de: 'Eine Regel, um eine bedingte Wahrscheinlichkeit umzukehren: P(A | B) = P(B | A) · P(A) / P(B). Sie aktualisiert eine Ausgangswahrscheinlichkeit mit neuer Evidenz.'
		},
		modules: ['probability/bayes', 'ab-testing/bayesian-ab'],
		see: ['conditional-probability', 'base-rate', 'sensitivity', 'specificity']
	},
	{
		id: 'sensitivity',
		term: { en: 'Sensitivity', de: 'Sensitivität' },
		definition: {
			en: 'The probability that a test is positive for someone who has the condition (true positive rate).',
			de: 'Die Wahrscheinlichkeit, dass ein Test bei jemandem mit der Erkrankung positiv ausfällt (Richtig-positiv-Rate).'
		},
		modules: ['probability/bayes'],
		see: ['specificity', 'base-rate', 'bayes-theorem']
	},
	{
		id: 'specificity',
		term: { en: 'Specificity', de: 'Spezifität' },
		definition: {
			en: 'The probability that a test is negative for someone who does not have the condition (true negative rate).',
			de: 'Die Wahrscheinlichkeit, dass ein Test bei jemandem ohne die Erkrankung negativ ausfällt (Richtig-negativ-Rate).'
		},
		modules: ['probability/bayes'],
		see: ['sensitivity', 'base-rate', 'bayes-theorem']
	},
	{
		id: 'base-rate',
		term: { en: 'Base rate (prevalence)', de: 'Basisrate (Prävalenz)' },
		definition: {
			en: 'The share of a population that has the condition before any test is done. When it is low, even an accurate test produces many false positives among its positive results.',
			de: 'Der Anteil der Grundgesamtheit, der die Erkrankung hat, bevor ein Test gemacht wird. Ist sie niedrig, enthalten selbst bei einem genauen Test die positiven Ergebnisse viele falsch positive.'
		},
		modules: ['probability/bayes'],
		see: ['bayes-theorem', 'sensitivity', 'specificity']
	},
	{
		id: 'law-of-total-probability',
		term: { en: 'Law of total probability', de: 'Satz von der totalen Wahrscheinlichkeit' },
		definition: {
			en: 'If the groups A₁, …, Aₖ split all cases, then P(B) = Σ P(Aᵢ)·P(B | Aᵢ): the overall probability is a weighted average of the group-wise probabilities. In a tree diagram you multiply along each path and add the paths that end in B.',
			de: 'Teilen die Gruppen A₁, …, Aₖ alle Fälle auf, gilt P(B) = Σ P(Aᵢ)·P(B | Aᵢ): Die Gesamtwahrscheinlichkeit ist ein gewichteter Mittelwert der Wahrscheinlichkeiten in den Gruppen. Im Baumdiagramm multiplizierst du entlang jedes Pfads und addierst die Pfade, die in B enden.'
		},
		modules: ['probability/tree-diagrams', 'probability/bayes'],
		see: ['conditional-probability', 'bayes-theorem', 'simpsons-paradox']
	},
	{
		id: 'random-walk',
		term: { en: "Random walk (gambler's ruin)", de: 'Irrfahrt (Ruin des Spielers)' },
		definition: {
			en: 'A path that moves one step up with probability p and one step down otherwise. Played until it hits 0 or a target, even a fair game (p = ½) reaches the target only with probability start/target, and a small disadvantage makes far targets almost unreachable.',
			de: 'Ein Pfad, der mit Wahrscheinlichkeit p einen Schritt nach oben und sonst einen nach unten geht. Spielt man, bis er 0 oder ein Ziel erreicht, erreicht selbst ein faires Spiel (p = ½) das Ziel nur mit Wahrscheinlichkeit Start/Ziel, und ein kleiner Nachteil macht ferne Ziele fast unerreichbar.'
		},
		modules: ['probability/random-walk'],
		see: ['expected-value', 'law-of-large-numbers', 'probability']
	},
	// Distributions
	{
		id: 'distribution',
		term: { en: 'Probability distribution', de: 'Wahrscheinlichkeitsverteilung' },
		definition: {
			en: 'A description of which values a random quantity can take and how likely each value (or range of values) is. Its shape can be symmetric, skewed or have several peaks.',
			de: 'Eine Beschreibung, welche Werte eine Zufallsgröße annehmen kann und wie wahrscheinlich jeder Wert (oder Wertebereich) ist. Ihre Form kann symmetrisch, schief oder mehrgipfelig sein.'
		},
		modules: ['descriptive/distribution-explorer'],
		see: ['normal-distribution', 'binomial-distribution', 'poisson-distribution']
	},
	{
		id: 'random-variable',
		term: { en: 'Random variable', de: 'Zufallsvariable' },
		definition: {
			en: 'A rule that turns each outcome of a random experiment into a number, such as the pips on a die or the prize of a ticket. Its distribution lists the possible values and their probabilities.',
			de: 'Eine Vorschrift, die jedem Ergebnis eines Zufallsexperiments eine Zahl zuordnet, etwa die Augenzahl eines Würfels oder den Gewinn eines Loses. Ihre Verteilung listet die möglichen Werte und ihre Wahrscheinlichkeiten auf.'
		},
		modules: ['distributions/random-variables'],
		see: ['expected-value', 'distribution']
	},
	{
		id: 'expected-value',
		term: { en: 'Expected value', de: 'Erwartungswert' },
		definition: {
			en: 'The probability-weighted average E[X] = Σ x·P(X = x): the balance point of a distribution and the value the average of many repetitions settles on. It need not be a possible value, like 3.5 for a die.',
			de: 'Der mit den Wahrscheinlichkeiten gewichtete Mittelwert E[X] = Σ x·P(X = x): der Schwerpunkt einer Verteilung und der Wert, auf den sich der Durchschnitt vieler Wiederholungen einpendelt. Er muss kein möglicher Wert sein, etwa 3,5 beim Würfel.'
		},
		modules: ['distributions/random-variables', 'inference/law-of-large-numbers'],
		see: ['random-variable', 'mean', 'law-of-large-numbers']
	},
	{
		id: 'binomial-distribution',
		term: { en: 'Binomial distribution', de: 'Binomialverteilung' },
		definition: {
			en: 'The distribution of the number of successes in n independent trials that each succeed with the same probability p. A single trial is called a Bernoulli trial.',
			de: 'Die Verteilung der Anzahl der Erfolge in n unabhängigen Versuchen, die jeweils mit derselben Wahrscheinlichkeit p gelingen. Ein einzelner Versuch heißt Bernoulli-Versuch.'
		},
		modules: ['distributions/binomial'],
		see: ['combinatorics', 'conversion-rate', 'normal-distribution']
	},
	{
		id: 'normal-distribution',
		term: { en: 'Normal distribution', de: 'Normalverteilung' },
		definition: {
			en: 'The symmetric bell-shaped distribution described by its mean μ and standard deviation σ. About 68 % of values lie within one σ of the mean and about 95 % within two.',
			de: 'Die symmetrische glockenförmige Verteilung, beschrieben durch Mittelwert μ und Standardabweichung σ. Etwa 68 % der Werte liegen innerhalb von einem σ um den Mittelwert, etwa 95 % innerhalb von zwei.'
		},
		modules: ['distributions/normal', 'distributions/qq-plot'],
		see: ['z-score', 'central-limit-theorem', 'standard-deviation', 'qq-plot']
	},
	{
		id: 'qq-plot',
		term: { en: 'Q-Q plot', de: 'Q-Q-Plot' },
		definition: {
			en: 'A chart of the sorted data against the quantiles of a reference distribution, usually the normal. If the data follow it, the points lie on a straight line; skew, heavy tails or two peaks bend the points in typical ways.',
			de: 'Ein Diagramm der sortierten Daten gegen die Quantile einer Referenzverteilung, meist der Normalverteilung. Folgen die Daten ihr, liegen die Punkte auf einer Geraden; Schiefe, schwere Ränder oder zwei Gipfel verbiegen die Punkte auf typische Weise.'
		},
		modules: ['distributions/qq-plot'],
		see: ['normal-distribution', 'quantile']
	},
	{
		id: 'poisson-distribution',
		term: { en: 'Poisson distribution', de: 'Poisson-Verteilung' },
		definition: {
			en: 'The distribution of the number of events in a fixed period when events occur independently at a constant average rate λ. Its mean and its variance are both λ.',
			de: 'Die Verteilung der Anzahl von Ereignissen in einem festen Zeitraum, wenn die Ereignisse unabhängig mit konstanter mittlerer Rate λ eintreten. Ihr Mittelwert und ihre Varianz sind beide λ.'
		},
		modules: ['distributions/poisson'],
		see: ['binomial-distribution']
	},
	{
		id: 'exponential-distribution',
		term: { en: 'Exponential distribution', de: 'Exponentialverteilung' },
		definition: {
			en: 'The distribution of the waiting time between events that happen independently at a constant rate λ. Mean and standard deviation are both 1/λ; it is right-skewed and memoryless: having waited already does not shorten the remaining wait.',
			de: 'Die Verteilung der Wartezeit zwischen Ereignissen, die unabhängig mit konstanter Rate λ eintreten. Mittelwert und Standardabweichung sind beide 1/λ; sie ist rechtsschief und gedächtnislos: Bereits gewartete Zeit verkürzt die restliche Wartezeit nicht.'
		},
		modules: ['distributions/exponential'],
		see: ['poisson-distribution', 'distribution']
	},
	{
		id: 'z-score',
		term: { en: 'z-score', de: 'z-Wert' },
		definition: {
			en: 'The number of standard deviations a value lies above (positive) or below (negative) the mean: z = (x − μ) / σ. It makes values from different scales comparable.',
			de: 'Die Anzahl der Standardabweichungen, die ein Wert über (positiv) oder unter (negativ) dem Mittelwert liegt: z = (x − μ) / σ. Er macht Werte unterschiedlicher Skalen vergleichbar.'
		},
		modules: ['descriptive/z-scores', 'distributions/normal'],
		see: ['normal-distribution', 'standard-deviation', 'z-test']
	},
	{
		id: 'central-limit-theorem',
		term: { en: 'Central Limit Theorem', de: 'Zentraler Grenzwertsatz' },
		definition: {
			en: 'For large samples, the distribution of the sample mean is approximately normal, whatever the shape of the underlying data (given a finite variance). Its spread shrinks with the square root of the sample size.',
			de: 'Bei großen Stichproben ist die Verteilung des Stichprobenmittelwerts näherungsweise normalverteilt, unabhängig von der Form der zugrunde liegenden Daten (bei endlicher Varianz). Ihre Streuung nimmt mit der Wurzel des Stichprobenumfangs ab.'
		},
		modules: ['inference/central-limit-theorem'],
		see: ['standard-error', 'normal-distribution', 'law-of-large-numbers']
	},
	{
		id: 'law-of-large-numbers',
		term: { en: 'Law of Large Numbers', de: 'Gesetz der großen Zahlen' },
		definition: {
			en: 'As the number of independent observations grows, their average gets closer to the true expected value. It says nothing about short runs evening out.',
			de: 'Mit wachsender Zahl unabhängiger Beobachtungen nähert sich ihr Durchschnitt dem wahren Erwartungswert. Es sagt nichts darüber, dass sich kurze Serien ausgleichen.'
		},
		modules: ['inference/law-of-large-numbers'],
		see: ['central-limit-theorem', 'probability']
	},
	{
		id: 'funnel-plot',
		term: { en: 'Funnel plot', de: 'Funnel-Plot (Trichterdiagramm)' },
		definition: {
			en: "A chart of each group's rate against its size, with control limits that narrow as the groups get bigger. Small groups scatter more by chance, so the best and the worst rates are often the smallest groups; only points outside the funnel are surprising.",
			de: 'Ein Diagramm der Rate jeder Gruppe gegen ihre Größe, mit Kontrollgrenzen, die mit wachsender Gruppengröße enger werden. Kleine Gruppen streuen zufällig stärker, deshalb sind die besten und die schlechtesten Raten oft die kleinsten Gruppen; nur Punkte außerhalb des Trichters überraschen.'
		},
		modules: ['inference/small-numbers'],
		see: ['standard-error', 'law-of-large-numbers', 'multiple-testing']
	},
	{
		id: 't-distribution',
		term: { en: 't-distribution', de: 't-Verteilung' },
		definition: {
			en: 'The distribution of (x̄ − μ)/(s/√n) when the standard deviation is estimated from the sample. It has heavier tails than the normal distribution, so small samples need larger critical values (2.26 instead of 1.96 at n = 10); with n − 1 ≈ 30 degrees of freedom the difference is small.',
			de: 'Die Verteilung von (x̄ − μ)/(s/√n), wenn die Standardabweichung aus der Stichprobe geschätzt wird. Sie hat breitere Ränder als die Normalverteilung, deshalb brauchen kleine Stichproben größere kritische Werte (2,26 statt 1,96 bei n = 10); ab etwa n − 1 = 30 Freiheitsgraden ist der Unterschied klein.'
		},
		modules: ['distributions/t-distribution'],
		see: ['normal-distribution', 't-test', 'confidence-interval']
	},
	{
		id: 'geometric-distribution',
		term: { en: 'Geometric distribution', de: 'Geometrische Verteilung' },
		definition: {
			en: 'The number of trials up to and including the first success when each trial succeeds with probability p: P(X = k) = (1 − p)^(k−1)·p, mean 1/p. It is memoryless – past failures do not make a success more likely.',
			de: 'Die Anzahl der Versuche bis einschließlich zum ersten Erfolg, wenn jeder Versuch mit Wahrscheinlichkeit p gelingt: P(X = k) = (1 − p)^(k−1)·p, Erwartungswert 1/p. Sie ist gedächtnislos – vergangene Misserfolge machen einen Erfolg nicht wahrscheinlicher.'
		},
		modules: ['distributions/geometric'],
		see: ['binomial-distribution', 'exponential-distribution']
	},
	{
		id: 'log-normal-distribution',
		term: { en: 'Log-normal distribution', de: 'Log-Normalverteilung' },
		definition: {
			en: 'A positive, right-skewed distribution whose logarithm is normal. It arises when many independent factors multiply (growth, incomes, response times). Its mean lies above its median, so typical values are better described by the median or the geometric mean.',
			de: 'Eine positive, rechtsschiefe Verteilung, deren Logarithmus normalverteilt ist. Sie entsteht, wenn sich viele unabhängige Faktoren multiplizieren (Wachstum, Einkommen, Antwortzeiten). Ihr Mittelwert liegt über dem Median, typische Werte beschreibt daher besser der Median oder das geometrische Mittel.'
		},
		modules: ['distributions/log-normal'],
		see: ['normal-distribution', 'central-limit-theorem', 'median']
	},
	{
		id: 'beta-distribution',
		term: { en: 'Beta distribution', de: 'Beta-Verteilung' },
		definition: {
			en: 'A distribution on [0, 1] that describes uncertainty about a rate. Beta(α, β) has mean α/(α + β); after s successes and f failures it becomes Beta(α + s, β + f), which makes it the standard prior and posterior for conversion rates.',
			de: 'Eine Verteilung auf [0, 1], die die Unsicherheit über eine Rate beschreibt. Beta(α, β) hat den Erwartungswert α/(α + β); nach s Erfolgen und f Misserfolgen wird sie zu Beta(α + s, β + f) und ist daher der übliche Prior und Posterior für Conversion-Raten.'
		},
		modules: ['distributions/beta', 'ab-testing/bayesian-ab'],
		see: ['bayes-theorem', 'credible-interval', 'binomial-distribution']
	},
	// Inference
	{
		id: 'population',
		term: { en: 'Population', de: 'Grundgesamtheit' },
		definition: {
			en: 'The complete group you want to learn about, such as all users of a website. Its characteristics (parameters) are usually unknown.',
			de: 'Die vollständige Gruppe, über die du etwas lernen willst, etwa alle Nutzer einer Website. Ihre Kennzahlen (Parameter) sind meist unbekannt.'
		},
		modules: ['inference/population-vs-sample'],
		see: ['sample', 'sampling-bias']
	},
	{
		id: 'sample',
		term: { en: 'Sample', de: 'Stichprobe' },
		definition: {
			en: 'The part of the population you actually observe. Statistics computed from it, such as the sample mean, estimate the population parameters and vary from sample to sample.',
			de: 'Der Teil der Grundgesamtheit, den du tatsächlich beobachtest. Daraus berechnete Kennzahlen wie der Stichprobenmittelwert schätzen die Parameter der Grundgesamtheit und schwanken von Stichprobe zu Stichprobe.'
		},
		modules: ['inference/population-vs-sample'],
		see: ['population', 'sample-size', 'standard-error']
	},
	{
		id: 'sampling-bias',
		term: { en: 'Sampling bias', de: 'Verzerrte Stichprobe (Sampling Bias)' },
		definition: {
			en: 'A systematic error that arises when some members of the population are more likely to be sampled than others. A larger sample does not remove it.',
			de: 'Ein systematischer Fehler, der entsteht, wenn manche Mitglieder der Grundgesamtheit eher in die Stichprobe gelangen als andere. Ein größerer Stichprobenumfang beseitigt ihn nicht.'
		},
		modules: ['inference/sampling-bias'],
		see: ['population', 'sample', 'randomization']
	},
	{
		id: 'standard-error',
		term: { en: 'Standard error', de: 'Standardfehler' },
		definition: {
			en: 'The standard deviation of an estimate across repeated samples. For a mean it is σ / √n, so quadrupling the sample size halves it.',
			de: 'Die Standardabweichung einer Schätzung über wiederholte Stichproben. Beim Mittelwert beträgt er σ / √n, vervierfachst du den Stichprobenumfang, halbiert er sich.'
		},
		modules: [
			'inference/standard-error',
			'inference/central-limit-theorem',
			'inference/confidence-intervals'
		],
		see: ['standard-deviation', 'confidence-interval', 'central-limit-theorem', 'bootstrap']
	},
	{
		id: 'bootstrap',
		term: { en: 'Bootstrap', de: 'Bootstrap' },
		definition: {
			en: 'A way to estimate the uncertainty of any statistic from one sample: draw many resamples of the same size with replacement, recompute the statistic on each, and read its standard error or a percentile interval from the spread of the results.',
			de: 'Ein Weg, die Unsicherheit einer beliebigen Kennzahl aus einer einzigen Stichprobe zu schätzen: Ziehe viele Neuziehungen gleicher Größe mit Zurücklegen, berechne die Kennzahl auf jeder neu und lies Standardfehler oder Perzentilintervall an der Streuung der Ergebnisse ab.'
		},
		modules: ['inference/bootstrap'],
		see: ['standard-error', 'confidence-interval', 'permutation-test']
	},
	{
		id: 'permutation-test',
		term: { en: 'Permutation test', de: 'Permutationstest' },
		definition: {
			en: 'A test that shuffles the group labels many times and recomputes the difference each time; the share of shuffles at least as extreme as the observed difference is the p-value. It assumes only that the labels are exchangeable under the null hypothesis, as with random assignment.',
			de: 'Ein Test, der die Gruppenzuordnung viele Male neu mischt und die Differenz jedes Mal neu berechnet; der Anteil der Mischungen, die mindestens so extrem sind wie die beobachtete Differenz, ist der p-Wert. Er setzt nur voraus, dass die Zuordnung unter der Nullhypothese austauschbar ist, wie bei zufälliger Zuteilung.'
		},
		modules: ['inference/permutation-test'],
		see: ['p-value', 'null-hypothesis', 'bootstrap']
	},
	{
		id: 'confidence-interval',
		term: { en: 'Confidence interval', de: 'Konfidenzintervall' },
		definition: {
			en: 'A range computed from a sample so that, over many repeated samples, a chosen share (for example 95 %) of such intervals contains the true parameter. A single interval either contains it or not.',
			de: 'Ein aus einer Stichprobe berechneter Bereich, sodass über viele wiederholte Stichproben ein gewählter Anteil (zum Beispiel 95 %) solcher Intervalle den wahren Parameter enthält. Ein einzelnes Intervall enthält ihn entweder oder nicht.'
		},
		modules: ['inference/confidence-intervals'],
		see: ['standard-error', 'significance-level', 'sample-size']
	},
	{
		id: 'credible-interval',
		term: { en: 'Credible interval', de: 'Glaubwürdigkeitsintervall' },
		definition: {
			en: 'In Bayesian statistics, a range that contains the parameter with a stated probability (for example 95 %), given the data and the prior. A confidence interval instead describes how often the procedure catches the true value over many repeated experiments.',
			de: 'In der bayesschen Statistik ein Bereich, der den Parameter mit einer festgelegten Wahrscheinlichkeit (zum Beispiel 95 %) enthält, gegeben die Daten und den Prior. Ein Konfidenzintervall beschreibt dagegen, wie oft das Verfahren über viele wiederholte Experimente den wahren Wert erfasst.'
		},
		modules: ['ab-testing/bayesian-ab'],
		see: ['confidence-interval', 'bayes-theorem']
	},
	{
		id: 'hypothesis',
		term: { en: 'Hypothesis test', de: 'Hypothesentest' },
		definition: {
			en: 'A procedure that checks whether data are surprising under a stated assumption (the null hypothesis) and, if so, favours the alternative hypothesis.',
			de: 'Ein Verfahren, das prüft, ob die Daten unter einer festgelegten Annahme (der Nullhypothese) überraschend sind, und in diesem Fall die Alternativhypothese stützt.'
		},
		modules: ['inference/hypothesis-testing'],
		see: ['null-hypothesis', 'p-value', 'significance-level']
	},
	{
		id: 'null-hypothesis',
		term: { en: 'Null hypothesis (H₀)', de: 'Nullhypothese (H₀)' },
		definition: {
			en: 'The default assumption that is tested, usually "no effect" or "no difference". The alternative hypothesis (H₁) states that there is one.',
			de: 'Die getestete Standardannahme, meist „kein Effekt“ oder „kein Unterschied“. Die Alternativhypothese (H₁) behauptet, dass es einen gibt.'
		},
		modules: ['inference/hypothesis-testing'],
		see: ['hypothesis', 'p-value', 'type-i-error']
	},
	{
		id: 'p-value',
		term: { en: 'p-value', de: 'p-Wert' },
		definition: {
			en: 'The probability of a result at least as extreme as the one observed, if the null hypothesis were true. It is not the probability that the null hypothesis is true, and it does not measure the size of an effect.',
			de: 'Die Wahrscheinlichkeit für ein mindestens so extremes Ergebnis wie das beobachtete, wenn die Nullhypothese gilt. Sie ist nicht die Wahrscheinlichkeit, dass die Nullhypothese stimmt, und sagt nichts über die Größe eines Effekts.'
		},
		modules: ['ab-testing/p-value', 'inference/hypothesis-testing', 'inference/permutation-test'],
		see: ['null-hypothesis', 'significance-level', 'peeking']
	},
	{
		id: 'significance-level',
		term: { en: 'Significance level (α)', de: 'Signifikanzniveau (α)' },
		definition: {
			en: 'The threshold, fixed before the test, below which a p-value counts as significant. It equals the accepted probability of a Type I error when the null hypothesis is true.',
			de: 'Die vor dem Test festgelegte Schwelle, unterhalb derer ein p-Wert als signifikant gilt. Sie entspricht der akzeptierten Wahrscheinlichkeit eines Fehlers 1. Art, wenn die Nullhypothese gilt.'
		},
		modules: ['inference/hypothesis-testing', 'inference/errors-and-power'],
		see: ['p-value', 'type-i-error', 'confidence-interval']
	},
	{
		id: 'type-i-error',
		term: { en: 'Type I error', de: 'Fehler 1. Art' },
		definition: {
			en: 'Rejecting the null hypothesis although it is true (a false alarm). Its probability is the significance level α.',
			de: 'Die Nullhypothese wird abgelehnt, obwohl sie stimmt (ein Fehlalarm). Seine Wahrscheinlichkeit ist das Signifikanzniveau α.'
		},
		modules: ['inference/errors-and-power'],
		see: ['type-ii-error', 'significance-level', 'multiple-testing']
	},
	{
		id: 'type-ii-error',
		term: { en: 'Type II error', de: 'Fehler 2. Art' },
		definition: {
			en: 'Failing to reject the null hypothesis although a real effect exists (a missed discovery). Its probability is usually called β.',
			de: 'Die Nullhypothese wird nicht abgelehnt, obwohl ein echter Effekt existiert (eine verpasste Entdeckung). Seine Wahrscheinlichkeit wird meist β genannt.'
		},
		modules: ['inference/errors-and-power'],
		see: ['type-i-error', 'power']
	},
	{
		id: 'power',
		term: { en: 'Power', de: 'Power (Trennschärfe)' },
		definition: {
			en: 'The probability that a test detects a real effect of a given size, equal to 1 − β. It grows with the sample size, the effect size and α.',
			de: 'Die Wahrscheinlichkeit, dass ein Test einen echten Effekt gegebener Größe entdeckt, gleich 1 − β. Sie wächst mit Stichprobengröße, Effektgröße und α.'
		},
		modules: ['inference/errors-and-power', 'ab-testing/sample-size'],
		see: ['type-ii-error', 'sample-size', 'mde']
	},
	{
		id: 'effect-size',
		term: { en: "Effect size (Cohen's d)", de: 'Effektstärke (Cohens d)' },
		definition: {
			en: "A number for how big a difference is, independent of the sample size. Cohen's d divides the difference in means by the pooled standard deviation; 0.2, 0.5 and 0.8 are rough conventions for small, medium and large. Unlike a p-value, it does not shrink as n grows.",
			de: 'Eine Zahl dafür, wie groß ein Unterschied ist, unabhängig vom Stichprobenumfang. Cohens d teilt die Mittelwertdifferenz durch die gepoolte Standardabweichung; 0,2, 0,5 und 0,8 sind grobe Konventionen für klein, mittel und groß. Anders als ein p-Wert schrumpft sie nicht mit wachsendem n.'
		},
		modules: ['inference/effect-size'],
		see: ['p-value', 'power', 'standard-deviation']
	},
	{
		id: 'maximum-likelihood',
		term: { en: 'Maximum likelihood', de: 'Maximum Likelihood' },
		definition: {
			en: 'Estimating a parameter by the value under which the observed data are most probable. In practice you maximise the log-likelihood, the sum of the log-densities; for a normal mean the result is x̄, for a proportion k/n.',
			de: 'Ein Parameter wird durch den Wert geschätzt, unter dem die beobachteten Daten am wahrscheinlichsten sind. In der Praxis maximiert man die Log-Likelihood, die Summe der logarithmierten Dichten; für einen normalverteilten Mittelwert ergibt das x̄, für einen Anteil k/n.'
		},
		modules: ['inference/maximum-likelihood', 'models/logistic-regression'],
		see: ['logistic-regression', 'confidence-interval']
	},
	{
		id: 'paired-test',
		term: { en: 'Paired t-test', de: 'Gepaarter t-Test' },
		definition: {
			en: 'A t-test on the differences within pairs, for example the same people before and after. It removes the variation between the units and is far more powerful than an unpaired test on the same data when the paired values are strongly correlated.',
			de: 'Ein t-Test auf die Differenzen innerhalb von Paaren, zum Beispiel derselben Personen vorher und nachher. Er entfernt die Streuung zwischen den Einheiten und hat deutlich mehr Power als ein ungepaarter Test auf denselben Daten, wenn die gepaarten Werte stark korrelieren.'
		},
		modules: ['inference/paired-test'],
		see: ['t-test', 'welch-t-test', 'cuped']
	},
	{
		id: 'prediction-interval',
		term: { en: 'Prediction interval', de: 'Prognoseintervall' },
		definition: {
			en: 'A range that contains a single new observation with a given probability, e.g. 95 %. Unlike a confidence interval for the mean, it does not shrink to zero with more data, because individual values keep scattering: for a mean it is x̄ ± t·s·√(1 + 1/n).',
			de: 'Ein Bereich, der eine einzelne neue Beobachtung mit einer gegebenen Wahrscheinlichkeit enthält, z. B. 95 %. Anders als ein Konfidenzintervall für den Mittelwert schrumpft es mit mehr Daten nicht auf null, weil einzelne Werte weiter streuen: Für einen Mittelwert ist es x̄ ± t·s·√(1 + 1/n).'
		},
		modules: ['inference/prediction-interval'],
		see: ['confidence-interval', 'standard-error', 'regression']
	},
	{
		id: 'mann-whitney-test',
		term: { en: 'Mann–Whitney U test', de: 'Mann-Whitney-U-Test' },
		definition: {
			en: 'A rank test for two groups (also called Wilcoxon rank-sum test): the values are replaced by their ranks, and U counts how often a value from B beats one from A. It is robust to outliers and works for ordinal data; U/(n_A·n_B) estimates P(B > A).',
			de: 'Ein Rangtest für zwei Gruppen (auch Wilcoxon-Rangsummentest): Die Werte werden durch ihre Ränge ersetzt, und U zählt, wie oft ein Wert aus B einen aus A schlägt. Er ist robust gegen Ausreißer und eignet sich für ordinale Daten; U/(n_A·n_B) schätzt P(B > A).'
		},
		modules: ['inference/rank-test'],
		see: ['t-test', 'outlier', 'permutation-test']
	},
	// A/B testing
	{
		id: 'sample-size',
		term: { en: 'Sample size', de: 'Stichprobengröße' },
		definition: {
			en: 'The number of observations (for example visitors per variant). The size needed depends on the baseline rate, the minimum detectable effect, α and the desired power.',
			de: 'Die Anzahl der Beobachtungen (zum Beispiel Besucher pro Variante). Die nötige Größe hängt von der Basisrate, dem minimal nachweisbaren Effekt, α und der gewünschten Power ab.'
		},
		modules: ['ab-testing/sample-size'],
		see: ['power', 'mde', 'standard-error']
	},
	{
		id: 'mde',
		term: {
			en: 'Minimum detectable effect (MDE)',
			de: 'Minimal nachweisbarer Effekt (MDE)'
		},
		definition: {
			en: 'The smallest effect you want your test to be able to detect with the chosen power. A smaller MDE needs a much larger sample.',
			de: 'Der kleinste Effekt, den dein Test mit der gewählten Power nachweisen können soll. Ein kleinerer MDE erfordert eine deutlich größere Stichprobe.'
		},
		modules: ['ab-testing/sample-size'],
		see: ['sample-size', 'power']
	},
	{
		id: 'ab-test',
		term: { en: 'A/B test', de: 'A/B-Test' },
		definition: {
			en: 'A controlled experiment that randomly assigns users to version A or B and compares an outcome between the groups to judge whether the change has an effect.',
			de: 'Ein kontrolliertes Experiment, das Nutzer zufällig Variante A oder B zuteilt und ein Ergebnis zwischen den Gruppen vergleicht, um zu beurteilen, ob die Änderung wirkt.'
		},
		modules: ['ab-testing/conversion-simulator'],
		see: ['randomization', 'conversion-rate', 'z-test']
	},
	{
		id: 'conversion-rate',
		term: { en: 'Conversion rate', de: 'Conversion-Rate' },
		definition: {
			en: 'The share of visitors who complete a desired action, such as a purchase. The number of conversions among n visitors is binomially distributed.',
			de: 'Der Anteil der Besucher, die eine gewünschte Aktion ausführen, etwa einen Kauf. Die Zahl der Conversions unter n Besuchern ist binomialverteilt.'
		},
		modules: ['ab-testing/conversion-simulator'],
		see: ['ab-test', 'binomial-distribution', 'z-test']
	},
	{
		id: 'randomization',
		term: { en: 'Randomization', de: 'Randomisierung' },
		definition: {
			en: 'Assigning units to groups by chance. On average it makes the groups alike in everything except the treatment, which protects against confounders.',
			de: 'Die zufällige Zuteilung von Einheiten zu Gruppen. Im Schnitt macht sie die Gruppen bis auf die Behandlung gleich und schützt so vor Störfaktoren.'
		},
		modules: ['ab-testing/conversion-simulator', 'models/simpsons-paradox'],
		see: ['ab-test', 'confounder', 'sampling-bias']
	},
	{
		id: 'z-test',
		term: { en: 'z-test (two proportions)', de: 'z-Test (zwei Anteile)' },
		definition: {
			en: 'A test that compares two proportions, such as conversion rates, using the normal approximation. The z statistic is the observed difference divided by its standard error.',
			de: 'Ein Test, der zwei Anteile, etwa Conversion-Raten, mit der Normalapproximation vergleicht. Die z-Statistik ist die beobachtete Differenz geteilt durch ihren Standardfehler.'
		},
		modules: ['ab-testing/conversion-simulator'],
		see: ['conversion-rate', 'z-score', 'chi-square-test']
	},
	{
		id: 't-test',
		term: { en: 't-test', de: 't-Test' },
		definition: {
			en: 'A test that compares means when the population standard deviation is unknown and has to be estimated from the data, for example revenue per user in two groups.',
			de: 'Ein Test, der Mittelwerte vergleicht, wenn die Standardabweichung der Grundgesamtheit unbekannt ist und aus den Daten geschätzt werden muss, etwa den Umsatz pro Nutzer in zwei Gruppen.'
		},
		modules: ['ab-testing/revenue-t-test'],
		see: ['welch-t-test', 'standard-error']
	},
	{
		id: 'welch-t-test',
		term: { en: "Welch's t-test", de: 'Welch-Test' },
		definition: {
			en: 'A version of the two-sample t-test that does not assume equal variances in the two groups. It is a safe default for comparing means.',
			de: 'Eine Variante des Zwei-Stichproben-t-Tests, die keine gleichen Varianzen in den beiden Gruppen voraussetzt. Sie ist eine sichere Standardwahl für den Vergleich von Mittelwerten.'
		},
		modules: ['ab-testing/revenue-t-test'],
		see: ['t-test', 'variance']
	},
	{
		id: 'chi-square-test',
		term: { en: 'Chi-square test', de: 'Chi-Quadrat-Test' },
		definition: {
			en: 'A test that compares observed counts with the counts expected under the null hypothesis. It can compare conversions across more than two variants at once.',
			de: 'Ein Test, der beobachtete Häufigkeiten mit den unter der Nullhypothese erwarteten vergleicht. Er kann Conversions über mehr als zwei Varianten gleichzeitig vergleichen.'
		},
		modules: ['ab-testing/multiple-variants', 'ab-testing/sample-ratio-mismatch'],
		see: ['multiple-testing', 'z-test']
	},
	{
		id: 'multiple-testing',
		term: {
			en: 'Multiple testing / Bonferroni correction',
			de: 'Multiples Testen / Bonferroni-Korrektur'
		},
		definition: {
			en: 'Every additional test adds a chance of a false alarm: with m tests the risk of at least one is about 1 − (1 − α)^m. The Bonferroni correction tests each at α / m to keep the overall risk at α.',
			de: 'Jeder zusätzliche Test erhöht die Chance auf einen Fehlalarm: Bei m Tests beträgt das Risiko für mindestens einen etwa 1 − (1 − α)^m. Die Bonferroni-Korrektur testet jeden zum Niveau α / m, damit das Gesamtrisiko bei α bleibt.'
		},
		modules: ['ab-testing/multiple-testing', 'ab-testing/multiple-variants'],
		see: ['type-i-error', 'peeking', 'chi-square-test']
	},
	{
		id: 'false-discovery-rate',
		term: { en: 'False discovery rate (FDR)', de: 'False Discovery Rate (FDR)' },
		definition: {
			en: 'The expected share of false positives among all results declared significant. The Benjamini–Hochberg procedure controls it and keeps more power than corrections that guard against any single false positive, such as Bonferroni or Holm.',
			de: 'Der erwartete Anteil falsch positiver Ergebnisse unter allen, die für signifikant erklärt werden. Das Benjamini–Hochberg-Verfahren begrenzt ihn und behält mehr Power als Korrekturen, die jeden einzelnen Fehlalarm verhindern sollen, etwa Bonferroni oder Holm.'
		},
		modules: ['ab-testing/multiple-testing'],
		see: ['multiple-testing', 'type-i-error', 'power']
	},
	{
		id: 'peeking',
		term: { en: 'Peeking', de: 'Peeking' },
		definition: {
			en: 'Checking the results repeatedly during a test and stopping as soon as p falls below α. This inflates the false-positive rate far above the nominal α.',
			de: 'Die Ergebnisse während eines Tests wiederholt anzuschauen und zu stoppen, sobald p unter α fällt. Das treibt die Rate falsch positiver Ergebnisse weit über das nominelle α.'
		},
		modules: ['ab-testing/peeking', 'ab-testing/sequential-testing'],
		see: ['p-value', 'multiple-testing', 'sequential-test']
	},
	{
		id: 'sample-ratio-mismatch',
		term: { en: 'Sample ratio mismatch (SRM)', de: 'Sample Ratio Mismatch (SRM)' },
		definition: {
			en: 'The group sizes of an A/B test differ from the planned split by more than chance allows, checked with a chi-square goodness-of-fit test (often at p < 0.001). It usually points to a bug, and the visitors who went missing make the comparison untrustworthy.',
			de: 'Die Gruppengrößen eines A/B-Tests weichen stärker von der geplanten Aufteilung ab, als der Zufall erlaubt, geprüft mit einem Chi-Quadrat-Anpassungstest (oft bei p < 0,001). Meist steckt ein Fehler dahinter, und die verlorenen Besucher machen den Vergleich unzuverlässig.'
		},
		modules: ['ab-testing/sample-ratio-mismatch'],
		see: ['chi-square-test', 'randomization']
	},
	{
		id: 'winners-curse',
		term: { en: "Winner's curse (type M error)", de: 'Fluch des Gewinners (Typ-M-Fehler)' },
		definition: {
			en: 'In an underpowered test, the results that reach significance are the ones where chance pushed the estimate far out, so significant winners overstate the true effect on average – often by a factor of two or more at low power. A significant result with the wrong sign is a type S error.',
			de: 'In einem Test mit wenig Power erreichen genau die Ergebnisse Signifikanz, bei denen der Zufall die Schätzung weit nach außen geschoben hat. Signifikante Gewinner überschätzen den wahren Effekt daher im Schnitt – bei geringer Power oft um das Doppelte oder mehr. Ein signifikantes Ergebnis mit falschem Vorzeichen ist ein Typ-S-Fehler.'
		},
		modules: ['ab-testing/winners-curse'],
		see: ['power', 'regression-to-the-mean', 'effect-size']
	},
	{
		id: 'sequential-test',
		term: {
			en: 'Sequential test (group-sequential design)',
			de: 'Sequenzieller Test (gruppensequenzielles Design)'
		},
		definition: {
			en: 'A test that is planned with several interim looks and a stricter boundary at each look (e.g. Pocock or O’Brien–Fleming), so the overall false-positive rate stays at α. A strong effect can stop the test early; the price is a slightly larger maximum sample size.',
			de: 'Ein Test, der mit mehreren Zwischenauswertungen und einer strengeren Grenze bei jedem Blick geplant wird (z. B. Pocock oder O’Brien–Fleming), sodass die Gesamtrate falsch positiver Ergebnisse bei α bleibt. Ein starker Effekt kann den Test früh beenden; der Preis ist eine etwas größere maximale Stichprobe.'
		},
		modules: ['ab-testing/sequential-testing'],
		see: ['peeking', 'type-i-error', 'sample-size']
	},
	{
		id: 'cuped',
		term: { en: 'CUPED (variance reduction)', de: 'CUPED (Varianzreduktion)' },
		definition: {
			en: 'Adjusting a metric with the same users’ pre-experiment data: y − θ·(x − x̄) with θ = cov(x, y)/var(x). The difference between the groups stays unbiased, but its variance shrinks by the factor 1 − ρ², so you need fewer users for the same power.',
			de: 'Eine Metrik wird mit den Vorher-Daten derselben Nutzer bereinigt: y − θ·(x − x̄) mit θ = cov(x, y)/var(x). Der Unterschied zwischen den Gruppen bleibt unverzerrt, aber seine Varianz schrumpft um den Faktor 1 − ρ², sodass du für dieselbe Power weniger Nutzer brauchst.'
		},
		modules: ['ab-testing/cuped'],
		see: ['variance', 'correlation', 'power']
	},
	{
		id: 'delta-method',
		term: { en: 'Delta method (ratio metrics)', de: 'Delta-Methode (Verhältnis-Metriken)' },
		definition: {
			en: 'A way to get the standard error of a ratio such as clicks per session when the randomised unit is the user. Treating sessions as independent makes the standard error too small and produces too many false winners; the delta method works with the per-user totals instead.',
			de: 'Ein Weg zum Standardfehler eines Verhältnisses wie Klicks pro Sitzung, wenn die randomisierte Einheit der Nutzer ist. Behandelt man Sitzungen als unabhängig, wird der Standardfehler zu klein und es gibt zu viele falsche Gewinner; die Delta-Methode rechnet stattdessen mit den Summen pro Nutzer.'
		},
		modules: ['ab-testing/ratio-metrics'],
		see: ['standard-error', 'randomization', 'z-test']
	},
	{
		id: 'novelty-effect',
		term: { en: 'Novelty effect', de: 'Neuheitseffekt' },
		definition: {
			en: 'A temporary boost after a change because returning users try out the new thing; it fades over days. Its opposite is change aversion. Both make the first days of a test unrepresentative – plot the effect by day and run whole weeks.',
			de: 'Ein vorübergehender Schub nach einer Änderung, weil wiederkehrende Nutzer das Neue ausprobieren; er lässt über die Tage nach. Das Gegenstück ist Änderungsaversion. Beide machen die ersten Testtage wenig repräsentativ – zeichne den Effekt pro Tag und lass Tests ganze Wochen laufen.'
		},
		modules: ['ab-testing/novelty-effect'],
		see: ['ab-test', 'simpsons-paradox']
	},
	{
		id: 'multi-armed-bandit',
		term: { en: 'Multi-armed bandit', de: 'Mehrarmiger Bandit' },
		definition: {
			en: 'An experiment that shifts traffic towards the variant that currently looks best instead of keeping a fixed split, for example with Thompson sampling. It loses fewer conversions while it runs, but learns less about the weaker variants and gives no clean effect estimate.',
			de: 'Ein Experiment, das den Traffic zur Variante verschiebt, die gerade am besten aussieht, statt eine feste Aufteilung beizubehalten, zum Beispiel mit Thompson Sampling. Es verliert während der Laufzeit weniger Conversions, lernt aber weniger über die schwächeren Varianten und liefert keine saubere Effektschätzung.'
		},
		modules: ['ab-testing/bandits'],
		see: ['ab-test', 'bayes-theorem', 'credible-interval']
	},
	// Models
	{
		id: 'regression',
		term: { en: 'Linear regression', de: 'Lineare Regression' },
		definition: {
			en: 'Fitting a straight line ŷ = a + b·x that predicts an outcome from a predictor, usually by least squares: minimising the sum of squared residuals. The slope b is the expected change in y per unit of x.',
			de: 'Das Anpassen einer Geraden ŷ = a + b·x, die ein Ergebnis aus einem Prädiktor vorhersagt, meist nach der Methode der kleinsten Quadrate: Die Summe der quadrierten Residuen wird minimiert. Die Steigung b ist die erwartete Änderung von y pro Einheit von x.'
		},
		modules: ['models/linear-regression'],
		see: ['residual', 'r-squared', 'correlation']
	},
	{
		id: 'regression-to-the-mean',
		term: { en: 'Regression to the mean', de: 'Regression zur Mitte' },
		definition: {
			en: 'When a measurement is partly stable and partly luck, cases that were extreme in one round are on average less extreme in the next, because the luck does not repeat. If you select extreme cases and act on them, this looks like an effect; only a randomised control group separates the two.',
			de: 'Besteht eine Messung teils aus Stabilem und teils aus Glück, sind Fälle, die in einer Runde extrem waren, in der nächsten im Schnitt weniger extrem, weil sich das Glück nicht wiederholt. Wählst du extreme Fälle aus und greifst ein, sieht das wie eine Wirkung aus; nur eine zufällige Kontrollgruppe trennt beides.'
		},
		modules: ['models/regression-to-the-mean'],
		see: ['regression', 'correlation', 'randomization']
	},
	{
		id: 'logistic-regression',
		term: { en: 'Logistic regression', de: 'Logistische Regression' },
		definition: {
			en: 'A model for yes/no outcomes: the probability of a yes follows an S-curve, and the log-odds log(p/(1 − p)) are linear in the predictor. e^b₁ is the odds ratio, the factor on the odds (not on the probability) per unit of x. It is fitted by maximum likelihood.',
			de: 'Ein Modell für Ja/Nein-Ergebnisse: Die Wahrscheinlichkeit eines Ja folgt einer S-Kurve, und die Log-Odds log(p/(1 − p)) sind linear im Prädiktor. e^b₁ ist die Odds Ratio, der Faktor auf die Odds (nicht auf die Wahrscheinlichkeit) pro Einheit von x. Angepasst wird per Maximum Likelihood.'
		},
		modules: ['models/logistic-regression'],
		see: ['regression', 'conditional-probability']
	},
	{
		id: 'overfitting',
		term: { en: 'Overfitting', de: 'Overfitting (Überanpassung)' },
		definition: {
			en: 'A model so flexible that it fits the noise in the training data: it looks excellent on that data and predicts new data worse. Judge models on data they have not seen (a hold-out set or cross-validation) and prefer the simplest one that does well.',
			de: 'Ein so flexibles Modell, dass es das Rauschen der Trainingsdaten mitlernt: Auf diesen Daten wirkt es hervorragend, neue Daten sagt es schlechter vorher. Beurteile Modelle an Daten, die sie nicht gesehen haben (Hold-out-Menge oder Kreuzvalidierung), und nimm das einfachste, das gut abschneidet.'
		},
		modules: ['models/overfitting'],
		see: ['regression', 'residual', 'r-squared']
	},
	{
		id: 'residual',
		term: { en: 'Residual', de: 'Residuum' },
		definition: {
			en: 'The difference between an observed value and the value the model predicts for it. Patterns in the residuals show that the model does not fit well.',
			de: 'Die Differenz zwischen einem beobachteten Wert und dem vom Modell vorhergesagten Wert. Muster in den Residuen zeigen, dass das Modell nicht gut passt.'
		},
		modules: ['models/residual-analysis', 'models/linear-regression'],
		see: ['regression', 'r-squared']
	},
	{
		id: 'r-squared',
		term: { en: 'R² (coefficient of determination)', de: 'R² (Bestimmtheitsmaß)' },
		definition: {
			en: 'The share of the variation in the outcome that the model explains, between 0 and 1. A high R² does not show that the model form is right; check the residuals.',
			de: 'Der Anteil der Streuung des Ergebnisses, den das Modell erklärt, zwischen 0 und 1. Ein hohes R² zeigt nicht, dass die Modellform stimmt; prüfe die Residuen.'
		},
		modules: ['models/linear-regression', 'models/residual-analysis'],
		see: ['regression', 'residual', 'correlation']
	},
	{
		id: 'multicollinearity',
		term: { en: 'Multicollinearity', de: 'Multikollinearität' },
		definition: {
			en: 'Strong correlation between predictors in a regression. The model can still predict well, but the individual coefficients become unstable and hard to interpret.',
			de: 'Starke Korrelation zwischen Prädiktoren in einer Regression. Das Modell kann weiterhin gut vorhersagen, aber die einzelnen Koeffizienten werden instabil und schwer zu interpretieren.'
		},
		modules: ['models/multicollinearity'],
		see: ['correlation', 'regression']
	},
	{
		id: 'simpsons-paradox',
		term: { en: "Simpson's paradox", de: 'Simpson-Paradoxon' },
		definition: {
			en: 'A trend that appears in the combined data but reverses within every subgroup, because the groups differ in size or composition.',
			de: 'Ein Trend, der in den zusammengefassten Daten auftritt, sich aber in jeder Untergruppe umkehrt, weil sich die Gruppen in Größe oder Zusammensetzung unterscheiden.'
		},
		modules: ['models/simpsons-paradox'],
		see: ['confounder', 'randomization']
	},
	{
		id: 'confounder',
		term: { en: 'Confounder', de: 'Störfaktor (Confounder)' },
		definition: {
			en: 'A hidden factor related to both the group and the outcome that mixes up their apparent relationship, so a difference between groups may not be caused by the group itself.',
			de: 'Ein verdeckter Faktor, der mit Gruppe und Ergebnis zusammenhängt und deren scheinbaren Zusammenhang vermischt, sodass ein Gruppenunterschied nicht von der Gruppe selbst verursacht sein muss.'
		},
		modules: ['models/simpsons-paradox'],
		see: ['simpsons-paradox', 'randomization', 'correlation']
	}
];

// Fail the build early on broken references, like registry.ts does for `related`.
const ids = new Set<string>();
for (const t of terms) {
	if (ids.has(t.id)) throw new Error(`Glossary: duplicate term id "${t.id}"`);
	ids.add(t.id);
}
for (const t of terms) {
	if (t.modules.length < 1 || t.modules.length > 3) {
		throw new Error(`Glossary term "${t.id}" must list 1–3 modules`);
	}
	for (const m of t.modules) {
		const [chapter, slug] = m.split('/');
		if (!getModule(chapter, slug)) {
			throw new Error(`Glossary term "${t.id}" lists unknown module "${m}"`);
		}
	}
	for (const s of t.see ?? []) {
		if (!ids.has(s)) throw new Error(`Glossary term "${t.id}" lists unknown see-also term "${s}"`);
		if (s === t.id) throw new Error(`Glossary term "${t.id}" lists itself as see-also`);
	}
}

export function getTerm(id: string): GlossaryTerm | undefined {
	return terms.find((t) => t.id === id);
}
