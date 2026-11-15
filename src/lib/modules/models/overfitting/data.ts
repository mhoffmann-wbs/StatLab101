import type { Rng } from '#lib/stats/rng.ts';
import { mean } from '#lib/stats/descriptive.ts';

export const X_MAX = 24; // hours of the day
export const MAX_DEGREE = 15;
export const TEST_N = 100;
export const Y_MIN = 20; // visible range of the chart (visitors per hour)
export const Y_MAX = 160;

/** True relationship: an upward trend plus one daily cycle (visitors per hour at hour x). */
export const trueCurve = (x: number) => 60 + 2.5 * x + 30 * Math.sin((2 * Math.PI * x) / X_MAX);

export interface Sample {
	x: number[];
	y: number[];
}

/** n hours spread over the day (one random hour per equal slice, so no two coincide), with normally distributed noise around the true curve. */
export function simulate(n: number, noise: number, rng: Rng): Sample {
	const x = Array.from({ length: n }, (_, i) => ((i + rng.next()) / n) * X_MAX);
	const y = x.map((v) => trueCurve(v) + noise * rng.normal());
	return { x, y };
}

/** Root mean squared error of a prediction function on a sample. */
export function rmse(predict: (x: number) => number, s: Sample): number {
	return Math.sqrt(mean(s.x.map((v, i) => (s.y[i] - predict(v)) ** 2)));
}
