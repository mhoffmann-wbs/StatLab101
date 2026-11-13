import { createRng } from '#lib/stats/rng.ts';

export interface Pt {
	x: number;
	y: number;
}

// Scenario: weekly advertising spend (k€) vs. weekly sales (k€).
export const X_DOMAIN: [number, number] = [0, 20];
export const Y_DOMAIN: [number, number] = [0, 70];
export const N = 15;
const TRUE_INTERCEPT = 12;
const TRUE_SLOPE = 2;
const NOISE_SD = 4.5;

/** Seeded cloud: x uniform on [2, 18], y = 12 + 2·x + noise, rounded to 0.1. */
export function generatePoints(seed: number): Pt[] {
	const rng = createRng(seed);
	return Array.from({ length: N }, () => {
		const x = 2 + 16 * rng.next();
		const y = TRUE_INTERCEPT + TRUE_SLOPE * x + rng.normal(0, NOISE_SD);
		const c = (v: number, [lo, hi]: [number, number]) => Math.min(hi, Math.max(lo, v));
		return { x: Number(x.toFixed(1)), y: Number(c(y, Y_DOMAIN).toFixed(1)) };
	});
}
