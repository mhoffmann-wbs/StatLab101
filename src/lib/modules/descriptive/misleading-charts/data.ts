import type { Rng } from '#lib/stats/rng.ts';
import { linearRegression } from '#lib/stats/regression.ts';
import { mean } from '#lib/stats/descriptive.ts';

/** Fictional conversion rates (%) of two checkout pages. */
export const RATE_A = 10.2;
export const RATE_B = 10.8;
/** Top of the y-axis in the bar chart. */
export const RATE_TOP = 11;

export const MONTHS = 60; // revenue, five years
export const SPAN_MONTHS = 48; // ice cream and sign-ups, four years

/** Fictional monthly revenue: a slow upward trend plus month-to-month noise that carries over a little. */
export function simulateRevenue(rng: Rng): number[] {
	let e = 0;
	return Array.from({ length: MONTHS }, (_, i) => {
		e = 0.5 * e + rng.normal(0, 5);
		return 100 + 0.3 * i + e;
	});
}

/** Fictional ice cream sales (seasonal, growing) and website sign-ups (growing), independent of each other. */
export function simulateDual(rng: Rng): { ice: number[]; signups: number[] } {
	const ice = Array.from(
		{ length: SPAN_MONTHS },
		(_, i) => 50 + 0.6 * i + 5 * Math.sin((2 * Math.PI * (i - 3)) / 12) + rng.normal(0, 2)
	);
	const signups = Array.from({ length: SPAN_MONTHS }, (_, i) => 300 + 2.5 * i + rng.normal(0, 8));
	return { ice, signups };
}

/** Slope (per month) of the least-squares line through a stretch of the series. */
export function slope(ys: number[]): number {
	return linearRegression([ys.map((_, i) => i)], ys).coefficients[1];
}

/** Start of the window of `len` months with the lowest (`dir = -1`) or highest (`dir = 1`) slope. */
export function extremeWindow(ys: number[], len: number, dir: 1 | -1): number {
	let best = 0;
	let bestSlope = -dir * Infinity;
	for (let s = 0; s + len <= ys.length; s++) {
		const b = slope(ys.slice(s, s + len));
		if (dir * b > dir * bestSlope) {
			bestSlope = b;
			best = s;
		}
	}
	return best;
}

export const RIGHT_MIN = { lo: 0, hi: 400, step: 10 };
export const RIGHT_MAX = { lo: 300, hi: 800, step: 10 };
export const LEFT_MAX = 100;

/** Right axis range that makes the sign-up line lie on top of the ice cream line (least-squares fit). */
export function overlapRange(ice: number[], signups: number[]): { min: number; max: number } {
	const pos = ice.map((v) => v / LEFT_MAX);
	const [a, b] = linearRegression([signups], pos).coefficients;
	const clamp = (v: number, r: { lo: number; hi: number; step: number }) =>
		Math.min(r.hi, Math.max(r.lo, Math.round(v / r.step) * r.step));
	return { min: clamp(-a / b, RIGHT_MIN), max: clamp((1 - a) / b, RIGHT_MAX) };
}

/** Values as an index, 100 = mean of the first three months. */
export function indexed(ys: number[]): number[] {
	const base = mean(ys.slice(0, 3));
	return ys.map((v) => (v / base) * 100);
}
