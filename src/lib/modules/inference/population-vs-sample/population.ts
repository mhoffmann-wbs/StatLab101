import { createRng } from '#lib/stats/rng.ts';

export const POP_SIZE = 5000;
export const POP_SEED = 2024;
export const MIN_MIN = 3;
export const MAX_MIN = 120;

/**
 * One-way commute times (minutes) of the town: a right-skewed gamma(shape 3, scale 9) shape built
 * from sums of exponential draws, clipped to 3–120. Always the same, so μ and σ stay constant.
 */
export function makePopulation(): number[] {
	const rng = createRng(POP_SEED);
	return Array.from({ length: POP_SIZE }, () => {
		let g = 0;
		for (let k = 0; k < 3; k++) g += -9 * Math.log(1 - rng.next());
		return Math.min(MAX_MIN, Math.max(MIN_MIN, g));
	});
}
