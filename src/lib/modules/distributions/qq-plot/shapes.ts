import { normal, studentT } from '#lib/stats/distributions.ts';
import type { Rng } from '#lib/stats/rng.ts';

export type Shape = 'normal' | 'skewed' | 'heavy' | 'light' | 'bimodal';
export const SHAPES: Shape[] = ['normal', 'skewed', 'heavy', 'light', 'bimodal'];

/** The measurements are scaled to this mean and standard deviation. */
export const MEAN = 100;
export const SD = 15;

const z = normal();
const t3 = studentT(3);

// Two peaks: equal mixture of Normal(±D, S) with D² + S² = 1, inverted on a fine grid (the same way in Python).
export const D = 0.9;
export const S = Math.sqrt(1 - D * D);
const GRID = Array.from({ length: 2001 }, (_, i) => -4 + i * 0.004);
const GRID_CDF = GRID.map((x) => 0.5 * (z.cdf((x + D) / S) + z.cdf((x - D) / S)));
function mixtureQuantile(u: number): number {
	let lo = 0;
	let hi = GRID.length - 1;
	if (u <= GRID_CDF[lo]) return GRID[lo];
	if (u >= GRID_CDF[hi]) return GRID[hi];
	while (hi - lo > 1) {
		const mid = (lo + hi) >> 1;
		if (GRID_CDF[mid] < u) lo = mid;
		else hi = mid;
	}
	const f = (u - GRID_CDF[lo]) / (GRID_CDF[hi] - GRID_CDF[lo]);
	return GRID[lo] + f * (GRID[hi] - GRID[lo]);
}

/** Quantile functions of the target shapes, each with mean 0 and standard deviation 1. */
export const target: Record<Shape, (u: number) => number> = {
	normal: (u) => z.quantile(u),
	skewed: (u) => -Math.log(1 - u) - 1, // exponential, shifted to mean 0
	heavy: (u) => t3.quantile(u) / Math.sqrt(3), // t with 3 degrees of freedom has sd √3
	light: (u) => Math.sqrt(3) * (2 * u - 1), // uniform
	bimodal: mixtureQuantile
};

/**
 * Quantile function that blends the normal into the target shape. Blending quantile functions
 * (rather than densities) keeps the result a valid distribution for every strength in [0, 1].
 */
export function blendedQuantile(shape: Shape, strength: number, u: number): number {
	return MEAN + SD * ((1 - strength) * z.quantile(u) + strength * target[shape](u));
}

export function draw(shape: Shape, strength: number, rng: Rng): number {
	let u = rng.next();
	while (u === 0) u = rng.next();
	return blendedQuantile(shape, strength, u);
}
