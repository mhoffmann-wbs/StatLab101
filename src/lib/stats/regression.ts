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

export interface LogisticResult {
	intercept: number;
	slope: number;
	/** Standard errors from the inverse Fisher information (same as statsmodels' Logit). */
	standardErrors: [number, number];
	logLikelihood: number;
	iterations: number;
	/** Predicted probability for x. */
	predict: (x: number) => number;
}

const sigmoid = (t: number) => 1 / (1 + Math.exp(-t));

/**
 * Logistic regression with one predictor, P(y = 1) = 1 / (1 + e^−(b₀ + b₁x)), fitted by maximum
 * likelihood with Newton–Raphson. Throws if the classes are perfectly separated (no finite maximum).
 */
export function logisticRegression(x: ArrayLike<number>, y: ArrayLike<number>): LogisticResult {
	const n = x.length;
	let b0 = 0;
	let b1 = 0;
	let iterations = 0;
	let info = [
		[0, 0],
		[0, 0]
	];
	for (; iterations < 100; iterations++) {
		let g0 = 0;
		let g1 = 0;
		let h00 = 0;
		let h01 = 0;
		let h11 = 0;
		for (let i = 0; i < n; i++) {
			const p = sigmoid(b0 + b1 * x[i]);
			const w = p * (1 - p);
			g0 += y[i] - p;
			g1 += (y[i] - p) * x[i];
			h00 += w;
			h01 += w * x[i];
			h11 += w * x[i] * x[i];
		}
		info = [
			[h00, h01],
			[h01, h11]
		];
		const det = h00 * h11 - h01 * h01;
		if (!(det > 1e-12)) throw new Error('Logistic regression did not converge');
		const d0 = (h11 * g0 - h01 * g1) / det;
		const d1 = (h00 * g1 - h01 * g0) / det;
		b0 += d0;
		b1 += d1;
		if (Math.abs(b1) > 1e6)
			throw new Error('Perfect separation: the coefficients run off to infinity');
		if (Math.abs(d0) + Math.abs(d1) < 1e-10) break;
	}
	let ll = 0;
	for (let i = 0; i < n; i++) {
		const t = b0 + b1 * x[i];
		// log(sigmoid(t)) and log(1 − sigmoid(t)) without overflow
		ll += y[i] ? -Math.log1p(Math.exp(-t)) : -Math.log1p(Math.exp(t));
	}
	const inv = invert(info);
	return {
		intercept: b0,
		slope: b1,
		standardErrors: [Math.sqrt(inv[0][0]), Math.sqrt(inv[1][1])],
		logLikelihood: ll,
		iterations: iterations + 1,
		predict: (v) => sigmoid(b0 + b1 * v)
	};
}

export interface PolynomialFit {
	degree: number;
	/** Fitted value at x. */
	predict: (x: number) => number;
	/** Residual sum of squares on the fitted data. */
	rss: number;
}

/**
 * Least-squares polynomial of the given degree. x is mapped to [−1, 1] first and the system is solved
 * with Householder QR, so high degrees stay numerically stable (same fit as numpy.polynomial.Polynomial.fit).
 */
export function polynomialFit(
	x: ArrayLike<number>,
	y: ArrayLike<number>,
	degree: number
): PolynomialFit {
	const n = x.length;
	const k = degree + 1;
	if (n < k) throw new Error(`Need at least ${k} points for degree ${degree}`);
	let lo = Infinity;
	let hi = -Infinity;
	for (let i = 0; i < n; i++) {
		lo = Math.min(lo, x[i]);
		hi = Math.max(hi, x[i]);
	}
	const mid = (lo + hi) / 2;
	const half = (hi - lo) / 2 || 1;
	const t = (v: number) => (v - mid) / half;
	// A is n × k (column-major for convenience), b is a copy of y.
	const A = Array.from({ length: k }, (_, j) => Array.from({ length: n }, (_, i) => t(x[i]) ** j));
	const b = Array.from(y);
	for (let j = 0; j < k; j++) {
		let norm = 0;
		for (let i = j; i < n; i++) norm += A[j][i] ** 2;
		norm = Math.sqrt(norm);
		if (norm === 0) throw new Error('Rank-deficient design');
		const alpha = A[j][j] > 0 ? -norm : norm;
		const v = A[j].slice();
		for (let i = 0; i < j; i++) v[i] = 0;
		v[j] -= alpha;
		const vv = v.reduce((s, e, i) => (i >= j ? s + e * e : s), 0);
		if (vv === 0) continue;
		const reflect = (col: number[]) => {
			let dot = 0;
			for (let i = j; i < n; i++) dot += v[i] * col[i];
			const f = (2 * dot) / vv;
			for (let i = j; i < n; i++) col[i] -= f * v[i];
		};
		for (let c = j; c < k; c++) reflect(A[c]);
		reflect(b);
	}
	const coef = new Array<number>(k).fill(0);
	for (let j = k - 1; j >= 0; j--) {
		let s = b[j];
		for (let c = j + 1; c < k; c++) s -= A[c][j] * coef[c];
		if (Math.abs(A[j][j]) < 1e-12) throw new Error('Rank-deficient design');
		coef[j] = s / A[j][j];
	}
	const predict = (v: number) => {
		const tv = t(v);
		let r = 0;
		for (let j = k - 1; j >= 0; j--) r = r * tv + coef[j];
		return r;
	};
	let rss = 0;
	for (let i = 0; i < n; i++) rss += (y[i] - predict(x[i])) ** 2;
	return { degree, predict, rss };
}
