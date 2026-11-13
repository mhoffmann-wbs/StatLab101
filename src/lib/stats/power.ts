import { normal } from './distributions.ts';
import type { Alternative } from './tests.ts';

// Normal-approximation power and sample size for the two-proportion z-test: the null
// variance uses the pooled rate p̄, the alternative variance uses p₁ and p₂ separately.
// One-sided alternatives assume the effect lies in the tested direction.

const Z = normal();

function zAlpha(alpha: number, alternative: Alternative): number {
	return Z.quantile(1 - (alternative === 'two-sided' ? alpha / 2 : alpha));
}

export interface TwoProportionDesign {
	/** Conversion rate of A (baseline). */
	p1: number;
	/** Conversion rate of B that you want to be able to detect. */
	p2: number;
	alpha?: number;
	alternative?: Alternative;
}

/** Probability of a significant result with n users per group. */
export function powerTwoProportions(design: TwoProportionDesign & { n: number }): number {
	const { p1, p2, n, alpha = 0.05, alternative = 'two-sided' } = design;
	const pBar = (p1 + p2) / 2;
	const sd0 = Math.sqrt(2 * pBar * (1 - pBar));
	const sd1 = Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
	const delta = Math.abs(p2 - p1) * Math.sqrt(n);
	const za = zAlpha(alpha, alternative);
	let power = Z.cdf((delta - za * sd0) / sd1);
	// Two-sided: also count significant results in the wrong direction (usually negligible).
	if (alternative === 'two-sided') power += Z.cdf((-delta - za * sd0) / sd1);
	return power;
}

/** Users needed per group to reach the requested power (rounded up). */
export function sampleSizeTwoProportions(design: TwoProportionDesign & { power?: number }): number {
	const { p1, p2, alpha = 0.05, alternative = 'two-sided', power = 0.8 } = design;
	if (p1 === p2) return Infinity;
	const pBar = (p1 + p2) / 2;
	const za = zAlpha(alpha, alternative);
	const zb = Z.quantile(power);
	const numerator =
		za * Math.sqrt(2 * pBar * (1 - pBar)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
	return Math.ceil((numerator / (p2 - p1)) ** 2);
}

export interface TwoMeansDesign {
	/** Difference in means you want to detect. */
	delta: number;
	/** Standard deviation of the metric (assumed equal in both groups). */
	sd: number;
	alpha?: number;
	alternative?: Alternative;
}

export function powerTwoMeans(design: TwoMeansDesign & { n: number }): number {
	const { delta, sd, n, alpha = 0.05, alternative = 'two-sided' } = design;
	const shift = (Math.abs(delta) / sd) * Math.sqrt(n / 2);
	const za = zAlpha(alpha, alternative);
	let power = Z.cdf(shift - za);
	if (alternative === 'two-sided') power += Z.cdf(-shift - za);
	return power;
}

export function sampleSizeTwoMeans(design: TwoMeansDesign & { power?: number }): number {
	const { delta, sd, alpha = 0.05, alternative = 'two-sided', power = 0.8 } = design;
	if (delta === 0) return Infinity;
	const za = zAlpha(alpha, alternative);
	const zb = Z.quantile(power);
	return Math.ceil(2 * (((za + zb) * sd) / delta) ** 2);
}
