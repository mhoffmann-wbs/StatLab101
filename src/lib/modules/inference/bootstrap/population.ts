import { quantile } from '#lib/stats/descriptive.ts';
import { mean, median } from '#lib/stats/descriptive.ts';
import { normal } from '#lib/stats/distributions.ts';
import type { Rng } from '#lib/stats/rng.ts';

/** Delivery times in minutes: lognormal, value = SCALE · exp(SIGMA · Z) with Z standard normal. */
export const SCALE = 30;
export const SIGMA = 0.5;

export type Stat = 'mean' | 'median' | 'p90';
export const STATS: Stat[] = ['mean', 'median', 'p90'];

export const statFn: Record<Stat, (xs: number[]) => number> = {
	mean,
	median,
	p90: (xs) => quantile(xs, 0.9)
};

/** The true value of each statistic in the population (computed, not rounded). */
export const truth: Record<Stat, number> = {
	mean: SCALE * Math.exp((SIGMA * SIGMA) / 2),
	median: SCALE,
	p90: SCALE * Math.exp(SIGMA * normal().quantile(0.9))
};

export function draw(n: number, rng: Rng): number[] {
	return Array.from({ length: n }, () => SCALE * Math.exp(SIGMA * rng.normal()));
}
