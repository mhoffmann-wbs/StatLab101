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
		mean: lambda,
		sd: Math.sqrt(lambda)
	};
}
