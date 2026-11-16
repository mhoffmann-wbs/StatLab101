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

// Second example: house size (m²) vs. price (k€). Price grows multiplicatively with size and the noise is
// multiplicative too, so the cloud curves upwards and fans out; ln(price) is linear in size with even spread.
export const HOUSE_N = 50;
export const HOUSE_X_DOMAIN: [number, number] = [30, 260];
const HOUSE_BASE = 75; // k€ at 0 m²
const HOUSE_GROWTH = 0.0095; // per m², about +0.95 % price
const HOUSE_NOISE_SD = 0.2; // on the log scale

/** Fixed dataset (seed 11): size uniform on [40, 250] m², price = 75 · e^(0.0095·size) · e^(N(0, 0.2²)). */
export function generateHouses(seed = 11): Pt[] {
	const rng = createRng(seed);
	return Array.from({ length: HOUSE_N }, () => {
		const size = 40 + 210 * rng.next();
		const price = HOUSE_BASE * Math.exp(HOUSE_GROWTH * size + rng.normal(0, HOUSE_NOISE_SD));
		return { x: Math.round(size), y: Math.round(price) };
	});
}

export const HOUSES: Pt[] = generateHouses();
