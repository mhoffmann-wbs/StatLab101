import { covariance, mean, variance } from '#lib/stats/descriptive.ts';

/**
 * Ratio of sums (clicks / sessions) with its delta-method standard error, from one
 * (numerator, denominator) pair per randomisation unit:
 * Var(R) ≈ (s_y² − 2R·s_xy + R²·s_x²) / (n·x̄²).
 *
 * Same formula as `ratioMetric` in `#lib/stats/experiments.ts`; kept local because that file was not
 * yet available in this branch. Swap the import once both are merged.
 */
export function ratioMetric(
	numerator: ArrayLike<number>,
	denominator: ArrayLike<number>
): { ratio: number; se: number } {
	const n = numerator.length;
	const mx = mean(denominator);
	const ratio = mean(numerator) / mx;
	const v =
		(variance(numerator) -
			2 * ratio * covariance(denominator, numerator) +
			ratio * ratio * variance(denominator)) /
		(n * mx * mx);
	return { ratio, se: Math.sqrt(Math.max(0, v)) };
}
