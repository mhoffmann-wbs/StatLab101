import {
	betaInc,
	gammaP,
	gammaQ,
	invertCdf,
	lchoose,
	lgamma,
	normalCdfStd,
	normalQuantileStd,
	normalSfStd
} from './special.ts';

/** A continuous distribution. `sf` is 1 − cdf, computed directly where that matters for p-values. */
export interface Continuous {
	pdf(x: number): number;
	cdf(x: number): number;
	sf(x: number): number;
	quantile(p: number): number;
	mean: number;
	sd: number;
}

/** A discrete distribution on the integers. */
export interface Discrete {
	pmf(k: number): number;
	cdf(k: number): number;
	/** P(X > k), computed directly so tiny upper tails keep their precision. */
	sf(k: number): number;
	mean: number;
	sd: number;
}

export function normal(mu = 0, sigma = 1): Continuous {
	return {
		pdf: (x) => {
			const z = (x - mu) / sigma;
			return Math.exp((-z * z) / 2) / (sigma * Math.sqrt(2 * Math.PI));
		},
		cdf: (x) => normalCdfStd((x - mu) / sigma),
		sf: (x) => normalSfStd((x - mu) / sigma),
		quantile: (p) => mu + sigma * normalQuantileStd(p),
		mean: mu,
		sd: sigma
	};
}

export function studentT(df: number): Continuous {
	const logNorm = lgamma((df + 1) / 2) - lgamma(df / 2) - 0.5 * Math.log(df * Math.PI);
	// Upper tail for t ≥ 0: ½ · I_{df/(df+t²)}(df/2, ½). Near t = 0 that argument is ≈ 1 and
	// loses precision, so use the complementary form ½ − ½ · I_{t²/(df+t²)}(½, df/2) there.
	const upper = (t: number) =>
		t * t < df
			? 0.5 - 0.5 * betaInc((t * t) / (df + t * t), 0.5, df / 2)
			: 0.5 * betaInc(df / (df + t * t), df / 2, 0.5);
	const cdf = (t: number) => (t >= 0 ? 1 - upper(t) : upper(t));
	return {
		pdf: (t) => Math.exp(logNorm - ((df + 1) / 2) * Math.log1p((t * t) / df)),
		cdf,
		sf: (t) => (t >= 0 ? upper(t) : 1 - upper(t)),
		quantile: (p) => {
			if (p <= 0) return -Infinity;
			if (p >= 1) return Infinity;
			const z = normalQuantileStd(p);
			return invertCdf(cdf, p, z - 1, z + 1);
		},
		mean: df > 1 ? 0 : NaN,
		sd: df > 2 ? Math.sqrt(df / (df - 2)) : NaN
	};
}

export function chiSquare(df: number): Continuous {
	const k = df / 2;
	const cdf = (x: number) => (x <= 0 ? 0 : gammaP(k, x / 2));
	return {
		pdf: (x) => {
			if (x < 0) return 0;
			if (x === 0) return df === 2 ? 0.5 : df < 2 ? Infinity : 0;
			return Math.exp((k - 1) * Math.log(x) - x / 2 - k * Math.LN2 - lgamma(k));
		},
		cdf,
		sf: (x) => (x <= 0 ? 1 : gammaQ(k, x / 2)),
		quantile: (p) => {
			if (p <= 0) return 0;
			if (p >= 1) return Infinity;
			return invertCdf(cdf, p, 0, Math.max(1, 2 * df));
		},
		mean: df,
		sd: Math.sqrt(2 * df)
	};
}

export function binomial(n: number, p: number): Discrete {
	return {
		pmf: (k) => {
			if (k < 0 || k > n || !Number.isInteger(k)) return 0;
			if (p === 0) return k === 0 ? 1 : 0;
			if (p === 1) return k === n ? 1 : 0;
			return Math.exp(lchoose(n, k) + k * Math.log(p) + (n - k) * Math.log1p(-p));
		},
		cdf: (k) => {
			k = Math.floor(k);
			if (k < 0) return 0;
			if (k >= n) return 1;
			return betaInc(1 - p, n - k, k + 1);
		},
		sf: (k) => {
			k = Math.floor(k);
			if (k < 0) return 1;
			if (k >= n) return 0;
			return betaInc(p, k + 1, n - k);
		},
		mean: n * p,
		sd: Math.sqrt(n * p * (1 - p))
	};
}

export function poisson(lambda: number): Discrete {
	return {
		pmf: (k) => {
			if (k < 0 || !Number.isInteger(k)) return 0;
			return Math.exp(k * Math.log(lambda) - lambda - lgamma(k + 1));
		},
		cdf: (k) => {
			k = Math.floor(k);
			return k < 0 ? 0 : gammaQ(k + 1, lambda);
		},
		sf: (k) => {
			k = Math.floor(k);
			return k < 0 ? 1 : gammaP(k + 1, lambda);
		},
		mean: lambda,
		sd: Math.sqrt(lambda)
	};
}

/** Exponential distribution with the given rate (mean 1 / rate): waiting times between Poisson events. */
export function exponential(rate: number): Continuous {
	return {
		pdf: (x) => (x < 0 ? 0 : rate * Math.exp(-rate * x)),
		cdf: (x) => (x <= 0 ? 0 : -Math.expm1(-rate * x)),
		sf: (x) => (x <= 0 ? 1 : Math.exp(-rate * x)),
		quantile: (p) => (p <= 0 ? 0 : p >= 1 ? Infinity : -Math.log1p(-p) / rate),
		mean: 1 / rate,
		sd: 1 / rate
	};
}

/** Geometric: number of trials up to and including the first success (k = 1, 2, …), as in scipy.stats.geom. */
export function geometric(p: number): Discrete {
	const logQ = Math.log1p(-p);
	return {
		pmf: (k) => (k < 1 || !Number.isInteger(k) ? 0 : p * Math.exp((k - 1) * logQ)),
		cdf: (k) => {
			k = Math.floor(k);
			return k < 1 ? 0 : -Math.expm1(k * logQ);
		},
		sf: (k) => {
			k = Math.floor(k);
			return k < 1 ? 1 : Math.exp(k * logQ);
		},
		mean: 1 / p,
		sd: Math.sqrt(1 - p) / p
	};
}

/** Log-normal: X = e^Y with Y ~ N(mu, sigma²); mu and sigma are on the log scale. */
export function logNormal(mu: number, sigma: number): Continuous {
	const z = (x: number) => (Math.log(x) - mu) / sigma;
	const m = Math.exp(mu + (sigma * sigma) / 2);
	return {
		pdf: (x) => (x <= 0 ? 0 : Math.exp(-0.5 * z(x) ** 2) / (x * sigma * Math.sqrt(2 * Math.PI))),
		cdf: (x) => (x <= 0 ? 0 : normalCdfStd(z(x))),
		sf: (x) => (x <= 0 ? 1 : normalSfStd(z(x))),
		quantile: (p) => (p <= 0 ? 0 : p >= 1 ? Infinity : Math.exp(mu + sigma * normalQuantileStd(p))),
		mean: m,
		sd: m * Math.sqrt(Math.expm1(sigma * sigma))
	};
}

/** Beta(a, b) on [0, 1], e.g. the posterior of a conversion rate. */
export function beta(a: number, b: number): Continuous {
	const lnB = lgamma(a) + lgamma(b) - lgamma(a + b);
	const cdf = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : betaInc(x, a, b));
	const m = a / (a + b);
	return {
		pdf: (x) => {
			if (x < 0 || x > 1) return 0;
			if (x === 0) return a < 1 ? Infinity : a === 1 ? b : 0;
			if (x === 1) return b < 1 ? Infinity : b === 1 ? a : 0;
			return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log1p(-x) - lnB);
		},
		cdf,
		sf: (x) => (x <= 0 ? 1 : x >= 1 ? 0 : betaInc(1 - x, b, a)),
		quantile: (p) => (p <= 0 ? 0 : p >= 1 ? 1 : invertCdf(cdf, p, 0, 1)),
		mean: m,
		sd: Math.sqrt((m * (1 - m)) / (a + b + 1))
	};
}

/** Log-likelihood of an i.i.d. normal sample: Σ log φ((xᵢ − μ)/σ)/σ. */
export function normalLogLikelihood(xs: ArrayLike<number>, mu: number, sigma: number): number {
	let ss = 0;
	for (let i = 0; i < xs.length; i++) ss += (xs[i] - mu) ** 2;
	return -xs.length * Math.log(sigma * Math.sqrt(2 * Math.PI)) - ss / (2 * sigma * sigma);
}

/** Log-likelihood of k successes in n Bernoulli trials (without the constant log C(n, k)). */
export function bernoulliLogLikelihood(k: number, n: number, p: number): number {
	const yes = k === 0 ? 0 : k * Math.log(p);
	const no = k === n ? 0 : (n - k) * Math.log1p(-p);
	return yes + no;
}

/** Log-likelihood of i.i.d. exponential waiting times with the given rate. */
export function exponentialLogLikelihood(xs: ArrayLike<number>, rate: number): number {
	let s = 0;
	for (let i = 0; i < xs.length; i++) s += xs[i];
	return xs.length * Math.log(rate) - rate * s;
}

export interface DiscreteMoments {
	mean: number;
	variance: number;
	sd: number;
}

/** Expected value E[X] = Σ x·p(x) and variance Σ (x − E[X])²·p(x) of a finite discrete distribution. */
export function discreteMoments(
	values: ArrayLike<number>,
	probs: ArrayLike<number>
): DiscreteMoments {
	let total = 0;
	let m = 0;
	for (let i = 0; i < values.length; i++) {
		total += probs[i];
		m += values[i] * probs[i];
	}
	m /= total;
	let v = 0;
	for (let i = 0; i < values.length; i++) v += (values[i] - m) ** 2 * probs[i];
	v /= total;
	return { mean: m, variance: v, sd: Math.sqrt(v) };
}

/**
 * P(p_B > p_A) for independent Beta posteriors, ∫ f_B(x) · F_A(x) dx by Simpson's rule over the region
 * where B has its mass (mean ± 12 sd), which stays accurate even for very narrow posteriors.
 */
export function probBGreaterA(aA: number, bA: number, aB: number, bB: number): number {
	const A = beta(aA, bA);
	const B = beta(aB, bB);
	const lo = Math.max(0, B.mean - 12 * B.sd);
	const hi = Math.min(1, B.mean + 12 * B.sd);
	const steps = 2000;
	const h = (hi - lo) / steps;
	let s = 0;
	for (let i = 0; i <= steps; i++) {
		const x = lo + i * h;
		const w = i === 0 || i === steps ? 1 : i % 2 ? 4 : 2;
		const fx = B.pdf(x);
		if (Number.isFinite(fx)) s += w * fx * A.cdf(x);
	}
	// Mass of B below lo counts with F_A ≤ F_A(lo); it is negligible by construction.
	return Math.min(1, Math.max(0, (s * h) / 3));
}
