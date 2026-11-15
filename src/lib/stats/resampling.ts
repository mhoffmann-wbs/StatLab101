import { mean, quantile } from './descriptive.ts';
import type { Rng } from './rng.ts';
import type { Alternative } from './tests.ts';

/** A resample of the same size, drawn with replacement. */
export function resample<T>(xs: ArrayLike<T>, rng: Rng): T[] {
	const n = xs.length;
	return Array.from({ length: n }, () => xs[Math.floor(rng.next() * n)]);
}

/** `b` bootstrap replicates of a statistic: the statistic of `b` resamples drawn with replacement. */
export function bootstrap(
	xs: ArrayLike<number>,
	stat: (sample: number[]) => number,
	b: number,
	rng: Rng
): number[] {
	return Array.from({ length: b }, () => stat(resample(xs, rng)));
}

/** Percentile interval: the (1 − c)/2 and (1 + c)/2 quantiles of the bootstrap replicates (NumPy's interpolation). */
export function percentileInterval(
	replicates: ArrayLike<number>,
	confidence = 0.95
): [number, number] {
	const tail = (1 - confidence) / 2;
	return [quantile(replicates, tail), quantile(replicates, 1 - tail)];
}

/** Random permutation (Fisher–Yates). */
export function shuffle<T>(xs: ArrayLike<T>, rng: Rng): T[] {
	const out = Array.from(xs);
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(rng.next() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

export interface PermutationResult {
	/** Observed effect stat(b) − stat(a). */
	observed: number;
	/** Effects after shuffling the group labels, one per resample. */
	null: number[];
	pValue: number;
}

/**
 * Two-group permutation test: pool both groups, shuffle the labels `resamples` times and recompute the
 * effect stat(b) − stat(a) (B − A, so 'greater' means B > A). Like the randomised version of
 * `scipy.stats.permutation_test`, the observed split counts as one of the resamples: p = (k + 1) / (R + 1),
 * and the two-sided p-value is twice the smaller one-sided one, capped at 1.
 */
export function permutationTest(
	a: ArrayLike<number>,
	b: ArrayLike<number>,
	resamples: number,
	rng: Rng,
	{
		stat = mean,
		alternative = 'two-sided'
	}: { stat?: (xs: number[]) => number; alternative?: Alternative } = {}
): PermutationResult {
	const na = a.length;
	const pooled = [...Array.from(a), ...Array.from(b)];
	const effect = (xs: number[]) => stat(xs.slice(na)) - stat(xs.slice(0, na));
	const observed = effect(pooled);
	const nul = Array.from({ length: resamples }, () => effect(shuffle(pooled, rng)));
	return { observed, null: nul, pValue: permutationPValue(nul, observed, alternative) };
}

/**
 * p-value of a randomised permutation test from the shuffled effects: the observed split counts as one of
 * them, p = (k + 1) / (R + 1); two-sided is twice the smaller one-sided p-value, capped at 1.
 */
export function permutationPValue(
	nul: ArrayLike<number>,
	observed: number,
	alternative: Alternative = 'two-sided'
): number {
	// Tolerance so that splits with the same effect up to rounding count as "at least as extreme".
	const tol = 1e-12 * Math.max(1, Math.abs(observed));
	let ge = 0;
	let le = 0;
	for (let i = 0; i < nul.length; i++) {
		if (nul[i] >= observed - tol) ge++;
		if (nul[i] <= observed + tol) le++;
	}
	const pGreater = (ge + 1) / (nul.length + 1);
	const pLess = (le + 1) / (nul.length + 1);
	if (alternative === 'greater') return pGreater;
	if (alternative === 'less') return pLess;
	return Math.min(1, 2 * Math.min(pGreater, pLess));
}
