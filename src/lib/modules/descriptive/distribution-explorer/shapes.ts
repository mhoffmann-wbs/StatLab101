import { normal as normalDist } from '#lib/stats/distributions.ts';
import type { Rng } from '#lib/stats/rng.ts';

export type Shape = 'uniform' | 'normal' | 'skewed' | 'bimodal';
export const SHAPES: Shape[] = ['uniform', 'normal', 'skewed', 'bimodal'];

/** All four shapes have exactly this mean and standard deviation (daily visitors of a web shop). */
export const MEAN = 500;
export const SD = 150;

// Uniform on [MEAN − h, MEAN + h] has sd = 2h / √12.
const HALF = (SD * Math.sqrt(12)) / 2;
// Right-skewed: a base traffic level plus an exponential surplus; the surplus has mean = sd = SD.
const BASE = MEAN - SD;
// Two-peaked: equal mixture of Normal(MEAN ± SEP, SPREAD). Variance = SPREAD² + SEP² = SD².
const SEP = 120;
const SPREAD = Math.sqrt(SD * SD - SEP * SEP);

export interface ShapeModel {
	pdf: (x: number) => number;
	cdf: (x: number) => number;
	/** Theoretical skewness (third standardised moment). */
	skew: number;
	/** Support bounds (null = unbounded). */
	min: number | null;
	max: number | null;
	draw: (rng: Rng) => number;
	quantile: (q: number) => number;
}

const nStd = normalDist(0, 1);
const mixPdf = (x: number) =>
	(0.5 * (nStd.pdf((x - MEAN + SEP) / SPREAD) + nStd.pdf((x - MEAN - SEP) / SPREAD))) / SPREAD;
const mixCdf = (x: number) =>
	0.5 * (nStd.cdf((x - MEAN + SEP) / SPREAD) + nStd.cdf((x - MEAN - SEP) / SPREAD));

/** Quantile by bisection on a monotone cdf. */
function bisect(cdf: (x: number) => number, q: number, lo: number, hi: number): number {
	for (let i = 0; i < 80; i++) {
		const mid = (lo + hi) / 2;
		if (cdf(mid) < q) lo = mid;
		else hi = mid;
	}
	return (lo + hi) / 2;
}

export const models: Record<Shape, ShapeModel> = {
	uniform: {
		pdf: (x) => (Math.abs(x - MEAN) <= HALF ? 1 / (2 * HALF) : 0),
		cdf: (x) => Math.min(1, Math.max(0, (x - MEAN + HALF) / (2 * HALF))),
		skew: 0,
		min: MEAN - HALF,
		max: MEAN + HALF,
		draw: (rng) => MEAN - HALF + 2 * HALF * rng.next(),
		quantile: (q) => MEAN - HALF + 2 * HALF * q
	},
	normal: {
		pdf: (x) => nStd.pdf((x - MEAN) / SD) / SD,
		cdf: (x) => nStd.cdf((x - MEAN) / SD),
		skew: 0,
		min: null,
		max: null,
		draw: (rng) => rng.normal(MEAN, SD),
		quantile: (q) => MEAN + SD * nStd.quantile(q)
	},
	skewed: {
		pdf: (x) => (x < BASE ? 0 : Math.exp(-(x - BASE) / SD) / SD),
		cdf: (x) => (x < BASE ? 0 : 1 - Math.exp(-(x - BASE) / SD)),
		skew: 2,
		min: BASE,
		max: null,
		draw: (rng) => BASE + rng.exponential(1 / SD),
		quantile: (q) => BASE - SD * Math.log(1 - q)
	},
	bimodal: {
		pdf: mixPdf,
		cdf: mixCdf,
		skew: 0,
		min: null,
		max: null,
		draw: (rng) => rng.normal(rng.next() < 0.5 ? MEAN - SEP : MEAN + SEP, SPREAD),
		quantile: (q) => bisect(mixCdf, q, MEAN - 10 * SD, MEAN + 10 * SD)
	}
};

/** Sample skewness g₁ = m₃ / m₂^(3/2), with m_k the k-th central moment (same as scipy.stats.skew). */
export function sampleSkewness(xs: number[], mean: number): number {
	let m2 = 0;
	let m3 = 0;
	for (const x of xs) {
		const d = x - mean;
		m2 += d * d;
		m3 += d * d * d;
	}
	m2 /= xs.length;
	m3 /= xs.length;
	return m2 > 0 ? m3 / m2 ** 1.5 : 0;
}

export const PARAMS = { SEP, SPREAD, HALF, BASE };
