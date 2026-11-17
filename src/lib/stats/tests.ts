import { chiSquare, normal, studentT, type Continuous } from './distributions.ts';
import { mean, variance } from './descriptive.ts';

/**
 * Direction of the alternative hypothesis. For two-group tests the effect is always B − A,
 * so 'greater' means H₁: B > A.
 */
export type Alternative = 'two-sided' | 'greater' | 'less';

const STD_NORMAL = normal();

/** p-value of a test statistic under its null distribution. */
export function pValue(stat: number, dist: Continuous, alternative: Alternative): number {
	if (alternative === 'greater') return dist.sf(stat);
	if (alternative === 'less') return dist.cdf(stat);
	return Math.min(1, 2 * Math.min(dist.sf(stat), dist.cdf(stat)));
}

/** Critical value(s) of the rejection region for significance level alpha. */
export function criticalValues(
	dist: Continuous,
	alpha: number,
	alternative: Alternative
): { lower: number; upper: number } {
	if (alternative === 'greater') return { lower: -Infinity, upper: dist.quantile(1 - alpha) };
	if (alternative === 'less') return { lower: dist.quantile(alpha), upper: Infinity };
	return { lower: dist.quantile(alpha / 2), upper: dist.quantile(1 - alpha / 2) };
}

export interface TwoProportionResult {
	pA: number;
	pB: number;
	/** pB − pA */
	diff: number;
	/** (pB − pA) / pA */
	relativeLift: number;
	/** Standard error under H₀ (pooled), used for z. */
	sePooled: number;
	/** Standard error without pooling, used for the confidence interval. */
	seUnpooled: number;
	z: number;
	pValue: number;
	/** Two-sided (Wald) confidence interval for pB − pA. */
	ci: [number, number];
}

/** Two-proportion z-test (pooled), as in a classic conversion-rate A/B test. */
export function twoProportionZTest(input: {
	successesA: number;
	nA: number;
	successesB: number;
	nB: number;
	alternative?: Alternative;
	confidence?: number;
}): TwoProportionResult {
	const { successesA, nA, successesB, nB, alternative = 'two-sided', confidence = 0.95 } = input;
	const pA = successesA / nA;
	const pB = successesB / nB;
	const diff = pB - pA;
	const pPool = (successesA + successesB) / (nA + nB);
	const sePooled = Math.sqrt(pPool * (1 - pPool) * (1 / nA + 1 / nB));
	const seUnpooled = Math.sqrt((pA * (1 - pA)) / nA + (pB * (1 - pB)) / nB);
	const z = sePooled > 0 ? diff / sePooled : 0;
	const zCrit = STD_NORMAL.quantile(1 - (1 - confidence) / 2);
	return {
		pA,
		pB,
		diff,
		relativeLift: pA > 0 ? diff / pA : NaN,
		sePooled,
		seUnpooled,
		z,
		pValue: sePooled > 0 ? pValue(z, STD_NORMAL, alternative) : 1,
		ci: [diff - zCrit * seUnpooled, diff + zCrit * seUnpooled]
	};
}

export interface Summary {
	mean: number;
	sd: number;
	n: number;
}

export function summarize(xs: ArrayLike<number>): Summary {
	return { mean: mean(xs), sd: Math.sqrt(variance(xs)), n: xs.length };
}

export interface TTestResult {
	/** Effect: mean difference (B − A), or mean − μ₀ for the one-sample test. */
	diff: number;
	se: number;
	t: number;
	df: number;
	pValue: number;
	/** Two-sided confidence interval for the effect. */
	ci: [number, number];
}

function tResult(
	diff: number,
	se: number,
	df: number,
	alternative: Alternative,
	confidence: number
): TTestResult {
	const dist = studentT(df);
	const t = diff / se;
	const tCrit = dist.quantile(1 - (1 - confidence) / 2);
	return {
		diff,
		se,
		t,
		df,
		pValue: pValue(t, dist, alternative),
		ci: [diff - tCrit * se, diff + tCrit * se]
	};
}

/**
 * Two-sample t-test on B − A. Welch's version (default) does not assume equal variances;
 * `equalVar: true` gives Student's pooled t-test.
 */
export function twoSampleTTest(
	a: Summary,
	b: Summary,
	options: { alternative?: Alternative; confidence?: number; equalVar?: boolean } = {}
): TTestResult {
	const { alternative = 'two-sided', confidence = 0.95, equalVar = false } = options;
	const va = (a.sd * a.sd) / a.n;
	const vb = (b.sd * b.sd) / b.n;
	let se: number;
	let df: number;
	if (equalVar) {
		df = a.n + b.n - 2;
		const sp2 = ((a.n - 1) * a.sd * a.sd + (b.n - 1) * b.sd * b.sd) / df;
		se = Math.sqrt(sp2 * (1 / a.n + 1 / b.n));
	} else {
		se = Math.sqrt(va + vb);
		df = (va + vb) ** 2 / (va ** 2 / (a.n - 1) + vb ** 2 / (b.n - 1));
	}
	return tResult(b.mean - a.mean, se, df, alternative, confidence);
}

/** One-sample t-test of H₀: mean = mu0. */
export function oneSampleTTest(
	s: Summary,
	mu0: number,
	options: { alternative?: Alternative; confidence?: number } = {}
): TTestResult {
	const { alternative = 'two-sided', confidence = 0.95 } = options;
	return tResult(s.mean - mu0, s.sd / Math.sqrt(s.n), s.n - 1, alternative, confidence);
}

/** Paired t-test on after − before: a one-sample t-test of the differences against 0. */
export function pairedTTest(
	before: ArrayLike<number>,
	after: ArrayLike<number>,
	options: { alternative?: Alternative; confidence?: number } = {}
): TTestResult {
	const d = Array.from(after, (v, i) => v - before[i]);
	return oneSampleTTest(summarize(d), 0, options);
}

/** Ranks 1…n with ties sharing their average rank. */
export function ranks(xs: ArrayLike<number>): number[] {
	const order = Array.from(xs, (_, i) => i).sort((i, j) => xs[i] - xs[j]);
	const r = new Array<number>(xs.length);
	for (let i = 0; i < order.length;) {
		let j = i;
		while (j + 1 < order.length && xs[order[j + 1]] === xs[order[i]]) j++;
		for (let k = i; k <= j; k++) r[order[k]] = (i + j) / 2 + 1;
		i = j + 1;
	}
	return r;
}

export interface MannWhitneyResult {
	/** U of group B: the number of (a, b) pairs with b > a, ties counting ½. */
	u: number;
	/** u / (nA·nB): estimated P(B > A) + ½·P(B = A). */
	probabilityOfSuperiority: number;
	z: number;
	pValue: number;
}

/**
 * Mann–Whitney U test (Wilcoxon rank-sum) for B vs A, normal approximation with tie and
 * continuity correction – scipy.stats.mannwhitneyu(b, a, method='asymptotic').
 */
export function mannWhitneyU(
	a: ArrayLike<number>,
	b: ArrayLike<number>,
	alternative: Alternative = 'two-sided'
): MannWhitneyResult {
	const nA = a.length;
	const nB = b.length;
	const n = nA + nB;
	const r = ranks([...Array.from(b), ...Array.from(a)]);
	let rankSumB = 0;
	for (let i = 0; i < nB; i++) rankSumB += r[i];
	const u = rankSumB - (nB * (nB + 1)) / 2;
	const mu = (nA * nB) / 2;
	const counts = new Map<number, number>();
	for (const v of r) counts.set(v, (counts.get(v) ?? 0) + 1);
	let tie = 0;
	for (const t of counts.values()) tie += t * t * t - t;
	const sd = Math.sqrt(((nA * nB) / 12) * (n + 1 - tie / (n * (n - 1))));
	const z =
		alternative === 'greater'
			? (u - mu - 0.5) / sd
			: alternative === 'less'
				? (u - mu + 0.5) / sd
				: (Math.abs(u - mu) - 0.5) / sd;
	const p =
		alternative === 'two-sided'
			? Math.min(1, 2 * STD_NORMAL.sf(z))
			: alternative === 'greater'
				? STD_NORMAL.sf(z)
				: STD_NORMAL.cdf(z);
	return {
		u,
		probabilityOfSuperiority: u / (nA * nB),
		z: sd > 0 ? z : 0,
		pValue: sd > 0 ? p : 1
	};
}

export interface ChiSquareResult {
	statistic: number;
	df: number;
	pValue: number;
	expected: number[][];
}

/** Pearson chi-square test of independence on a contingency table (no continuity correction). */
export function chiSquareTest(observed: number[][]): ChiSquareResult {
	const rows = observed.map((r) => r.reduce((s, x) => s + x, 0));
	const cols = observed[0].map((_, j) => observed.reduce((s, r) => s + r[j], 0));
	const total = rows.reduce((s, x) => s + x, 0);
	const expected = rows.map((r) => cols.map((c) => (r * c) / total));
	let statistic = 0;
	observed.forEach((row, i) =>
		row.forEach((o, j) => {
			const e = expected[i][j];
			if (e > 0) statistic += (o - e) ** 2 / e;
		})
	);
	const df = (rows.length - 1) * (cols.length - 1);
	return { statistic, df, pValue: chiSquare(df).sf(statistic), expected };
}

export interface GoodnessOfFitResult {
	statistic: number;
	df: number;
	pValue: number;
	expected: number[];
}

/**
 * Pearson chi-square goodness-of-fit test: do the counts match the expected shares? `probs` are
 * normalised to sum to 1. Same as `scipy.stats.chisquare(observed, f_exp)`.
 */
export function chiSquareGoodnessOfFit(observed: number[], probs: number[]): GoodnessOfFitResult {
	const total = observed.reduce((s, x) => s + x, 0);
	const ptot = probs.reduce((s, x) => s + x, 0);
	const expected = probs.map((p) => (total * p) / ptot);
	const statistic = observed.reduce((s, o, i) => s + (o - expected[i]) ** 2 / expected[i], 0);
	const df = observed.length - 1;
	return { statistic, df, pValue: chiSquare(df).sf(statistic), expected };
}
