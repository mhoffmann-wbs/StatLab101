import { mean, variance } from './descriptive.ts';
import { normal } from './distributions.ts';

const z = normal();

/** Cohen's d for B − A: the difference in means divided by the pooled standard deviation. */
export function cohenD(a: ArrayLike<number>, b: ArrayLike<number>): number {
	const na = a.length;
	const nb = b.length;
	const pooled = ((na - 1) * variance(a) + (nb - 1) * variance(b)) / (na + nb - 2);
	return (mean(b) - mean(a)) / Math.sqrt(pooled);
}

// For two normal distributions with equal sd whose means are d sds apart:

/** Share of the area that the two density curves have in common: 2·Φ(−|d|/2). */
export function overlapCoefficient(d: number): number {
	return 2 * z.cdf(-Math.abs(d) / 2);
}

/** Probability that a random member of B beats a random member of A: Φ(d/√2). */
export function probabilityOfSuperiority(d: number): number {
	return z.cdf(d / Math.SQRT2);
}

/** Cohen's U3: share of B above the mean of A, Φ(d). */
export function cohenU3(d: number): number {
	return z.cdf(d);
}
