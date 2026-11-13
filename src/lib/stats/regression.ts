import { studentT } from './distributions.ts';
import { mean } from './descriptive.ts';

export interface RegressionResult {
	/** Intercept first, then one coefficient per predictor. */
	coefficients: number[];
	/** Standard errors of the coefficients (same order). */
	standardErrors: number[];
	tValues: number[];
	/** Two-sided p-values for H₀: coefficient = 0. */
	pValues: number[];
	fitted: number[];
	residuals: number[];
	rSquared: number;
	/** Residual standard error √(RSS / (n − p − 1)). */
	sigma: number;
	/** Residual degrees of freedom n − p − 1. */
	df: number;
}

/** Inverse of a small symmetric positive-definite matrix (Gauss–Jordan with partial pivoting). */
function invert(m: number[][]): number[][] {
	const n = m.length;
	const a = m.map((row, i) => [...row, ...row.map((_, j) => (i === j ? 1 : 0))]);
	for (let col = 0; col < n; col++) {
		let pivot = col;
		for (let r = col + 1; r < n; r++) if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r;
		[a[col], a[pivot]] = [a[pivot], a[col]];
		const p = a[col][col];
		if (Math.abs(p) < 1e-12) throw new Error('Singular matrix: predictors are perfectly collinear');
		for (let j = 0; j < 2 * n; j++) a[col][j] /= p;
		for (let r = 0; r < n; r++) {
			if (r === col) continue;
			const f = a[r][col];
			for (let j = 0; j < 2 * n; j++) a[r][j] -= f * a[col][j];
		}
	}
	return a.map((row) => row.slice(n));
}

/**
 * Ordinary least squares with an intercept. `predictors` holds one array per predictor
 * (columns), each the same length as y.
 */
export function linearRegression(
	predictors: ArrayLike<number>[],
	y: ArrayLike<number>
): RegressionResult {
	const n = y.length;
	const p = predictors.length;
	const X = Array.from({ length: n }, (_, i) => [1, ...predictors.map((col) => col[i])]);
	const k = p + 1;
	const xtx = Array.from({ length: k }, (_, a) =>
		Array.from({ length: k }, (_, b) => X.reduce((s, row) => s + row[a] * row[b], 0))
	);
	const xty = Array.from({ length: k }, (_, a) => X.reduce((s, row, i) => s + row[a] * y[i], 0));
	const inv = invert(xtx);
	const coefficients = inv.map((row) => row.reduce((s, v, j) => s + v * xty[j], 0));
	const fitted = X.map((row) => row.reduce((s, v, j) => s + v * coefficients[j], 0));
	const residuals = fitted.map((f, i) => y[i] - f);
	const rss = residuals.reduce((s, r) => s + r * r, 0);
	const my = mean(y);
	let tss = 0;
	for (let i = 0; i < n; i++) tss += (y[i] - my) ** 2;
	const df = n - k;
	const sigma2 = rss / df;
	const standardErrors = inv.map((row, j) => Math.sqrt(sigma2 * row[j]));
	const tValues = coefficients.map((c, j) => c / standardErrors[j]);
	const t = studentT(df);
	return {
		coefficients,
		standardErrors,
		tValues,
		pValues: tValues.map((tv) => Math.min(1, 2 * t.sf(Math.abs(tv)))),
		fitted,
		residuals,
		rSquared: tss > 0 ? 1 - rss / tss : NaN,
		sigma: Math.sqrt(sigma2),
		df
	};
}
