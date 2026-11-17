import { createRng } from '#lib/stats/rng.ts';

export const POP_SIZE = 5000;
export const POP_SEED = 777;

/**
 * Delivery times (minutes) of a pizza service: 20 minutes of baking and packing plus a right-skewed
 * gamma(shape 2, scale 6) part (a sum of two exponential draws), so μ ≈ 32 and σ ≈ 8.5.
 * Generated once from a fixed seed, so μ and σ never change.
 */
export function makePopulation(): number[] {
	const rng = createRng(POP_SEED);
	return Array.from({ length: POP_SIZE }, () => {
		let g = 0;
		for (let k = 0; k < 2; k++) g += -6 * Math.log(1 - rng.next());
		return 20 + g;
	});
}

/** Selectable sample sizes (roughly logarithmic). */
export const SAMPLE_SIZES = [
	2, 3, 5, 8, 10, 15, 20, 30, 50, 75, 100, 150, 200, 300, 500, 750, 1000
];
