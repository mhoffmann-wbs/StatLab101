import { normal } from './distributions.ts';

export function sum(xs: ArrayLike<number>): number {
	let s = 0;
	for (let i = 0; i < xs.length; i++) s += xs[i];
	return s;
}

export function mean(xs: ArrayLike<number>): number {
	return xs.length ? sum(xs) / xs.length : NaN;
}

/** Variance; `ddof = 1` (default) gives the sample variance, `ddof = 0` the population variance. */
export function variance(xs: ArrayLike<number>, ddof = 1): number {
	const n = xs.length;
	if (n - ddof <= 0) return NaN;
	const m = mean(xs);
	let ss = 0;
	for (let i = 0; i < n; i++) ss += (xs[i] - m) ** 2;
	return ss / (n - ddof);
}

export function sd(xs: ArrayLike<number>, ddof = 1): number {
	return Math.sqrt(variance(xs, ddof));
}

function sorted(xs: ArrayLike<number>): number[] {
	return Array.from(xs).sort((a, b) => a - b);
}

/** Quantile with linear interpolation (NumPy's default, "type 7"). */
export function quantile(xs: ArrayLike<number>, q: number): number {
	if (!xs.length) return NaN;
	const s = sorted(xs);
	const h = (s.length - 1) * q;
	const lo = Math.floor(h);
	const hi = Math.ceil(h);
	return s[lo] + (h - lo) * (s[hi] - s[lo]);
}

export function median(xs: ArrayLike<number>): number {
	return quantile(xs, 0.5);
}

export interface BoxStats {
	q1: number;
	median: number;
	q3: number;
	iqr: number;
	/** Fences at q1 − 1.5·IQR and q3 + 1.5·IQR (Tukey). */
	lowerFence: number;
	upperFence: number;
	/** Most extreme values still inside the fences. */
	whiskerLow: number;
	whiskerHigh: number;
	/** Values outside the fences. */
	outliers: number[];
}

/** Box-plot statistics with Tukey's 1.5·IQR rule (quantiles as in NumPy's default). */
export function boxStats(xs: ArrayLike<number>): BoxStats {
	const q1 = quantile(xs, 0.25);
	const q3 = quantile(xs, 0.75);
	const iqr = q3 - q1;
	const lowerFence = q1 - 1.5 * iqr;
	const upperFence = q3 + 1.5 * iqr;
	const inside = Array.from(xs).filter((x) => x >= lowerFence && x <= upperFence);
	return {
		q1,
		median: median(xs),
		q3,
		iqr,
		lowerFence,
		upperFence,
		whiskerLow: Math.min(...inside),
		whiskerHigh: Math.max(...inside),
		outliers: Array.from(xs).filter((x) => x < lowerFence || x > upperFence)
	};
}

/**
 * Gaussian kernel density estimate with bandwidth `h` (the standard deviation of each kernel).
 * Same as `scipy.stats.gaussian_kde(xs, bw_method=h / sd(xs))`.
 */
export function kde(xs: ArrayLike<number>, h: number): (x: number) => number {
	const data = Array.from(xs);
	const c = 1 / (data.length * h * Math.sqrt(2 * Math.PI));
	return (x) => {
		let s = 0;
		for (const v of data) s += Math.exp(-0.5 * ((x - v) / h) ** 2);
		return c * s;
	};
}

/** Scott's rule h = s·n^(−1/5), the default bandwidth of `scipy.stats.gaussian_kde`. */
export function scottBandwidth(xs: ArrayLike<number>): number {
	return sd(xs) * xs.length ** (-1 / 5);
}

/** Freedman–Diaconis histogram bin width 2·IQR·n^(−1/3) (NumPy's `bins="fd"` before rounding to whole bins). */
export function freedmanDiaconisWidth(xs: ArrayLike<number>): number {
	return 2 * (quantile(xs, 0.75) - quantile(xs, 0.25)) * xs.length ** (-1 / 3);
}

export interface NormalQQ {
	/** One point per value, sorted: the standard normal quantile at (i − 0.5) / n and the i-th smallest value. */
	points: { theoretical: number; sample: number }[];
	/** Reference line through the first and third quartile: sample ≈ intercept + slope · theoretical. */
	slope: number;
	intercept: number;
}

/** Normal Q-Q plot data; the reference line is robust against the tails (like R's `qqline`). */
export function normalQQ(xs: ArrayLike<number>): NormalQQ {
	const s = sorted(xs);
	const n = s.length;
	const z = normal();
	const points = s.map((v, i) => ({ theoretical: z.quantile((i + 0.5) / n), sample: v }));
	const z1 = z.quantile(0.25);
	const slope = (quantile(s, 0.75) - quantile(s, 0.25)) / (z.quantile(0.75) - z1);
	return { points, slope, intercept: quantile(s, 0.25) - slope * z1 };
}

/** Skewness as the mean of the cubed z-scores, with the population sd (as scipy.stats.skew). */
export function skewness(xs: ArrayLike<number>): number {
	const n = xs.length;
	const m = mean(xs);
	const s = sd(xs, 0);
	let sum = 0;
	for (let i = 0; i < n; i++) sum += ((xs[i] - m) / s) ** 3;
	return sum / n;
}

/** Sample covariance (n − 1 in the denominator). */
export function covariance(xs: ArrayLike<number>, ys: ArrayLike<number>): number {
	const n = xs.length;
	if (n < 2 || ys.length !== n) return NaN;
	const mx = mean(xs);
	const my = mean(ys);
	let s = 0;
	for (let i = 0; i < n; i++) s += (xs[i] - mx) * (ys[i] - my);
	return s / (n - 1);
}

/** Pearson correlation coefficient r. */
export function correlation(xs: ArrayLike<number>, ys: ArrayLike<number>): number {
	return covariance(xs, ys) / (sd(xs) * sd(ys));
}
