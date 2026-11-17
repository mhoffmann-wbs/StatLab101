import { createRng } from '#lib/stats/rng.ts';

export type Transform = 'none' | 'sqrt' | 'log10';

export const N = 500;
export const MU = 3.6; // mean of ln(order value)
export const SIGMA = 0.9; // sd of ln(order value)

/** Order values in a shop: log-normal, exp(N(3.6, 0.9)), so a median of about 37 and a long right tail. */
export function makeData(seed: number): number[] {
	const rng = createRng(seed);
	return Array.from({ length: N }, () => Math.exp(rng.normal(MU, SIGMA)));
}

export const apply: Record<Transform, (x: number) => number> = {
	none: (x) => x,
	sqrt: Math.sqrt,
	log10: Math.log10
};

export const inverse: Record<Transform, (y: number) => number> = {
	none: (y) => y,
	sqrt: (y) => y * y,
	log10: (y) => 10 ** y
};

/** Skewness as the mean of the cubed z-scores (population sd, like scipy.stats.skew). */
export function skewness(xs: number[], mean: number, sdPop: number): number {
	return xs.reduce((s, x) => s + ((x - mean) / sdPop) ** 3, 0) / xs.length;
}
