import { createRng } from '#lib/stats/rng.ts';

export interface Pt {
	x: number;
	y: number;
}

// Base units: temperature in °C, ice-cream sales in scoops per day.
export const X_DOMAIN: [number, number] = [4, 40];
export const Y_DOMAIN: [number, number] = [0, 400];
export const N = 30;
export const RHO = 0.7;
export const DEFAULT_SEED = 35;
export const PRICE_PER_SCOOP = 2.5; // € per scoop

export type XUnit = 'C' | 'F';
export type YUnit = 'scoops' | 'eur' | 'keur';

/** Display value = a · base + b. */
export interface Affine {
	a: number;
	b: number;
}
export const X_UNITS: Record<XUnit, Affine & { label: string }> = {
	C: { a: 1, b: 0, label: '°C' },
	F: { a: 1.8, b: 32, label: '°F' }
};
export const Y_UNITS: Record<YUnit, Affine & { label: string }> = {
	scoops: { a: 1, b: 0, label: 'scoops' },
	eur: { a: PRICE_PER_SCOOP, b: 0, label: '€' },
	keur: { a: PRICE_PER_SCOOP / 1000, b: 0, label: 'k€' }
};

const clamp = (v: number, [lo, hi]: [number, number]) => Math.min(hi, Math.max(lo, v));

/** N days of temperature (°C) and sales (scoops) with true correlation ρ = 0.7 (same recipe as the correlation module). */
export function generatePoints(seed: number): Pt[] {
	const rng = createRng(seed);
	const k = Math.sqrt(1 - RHO * RHO);
	return Array.from({ length: N }, () => {
		const z1 = rng.normal();
		const z2 = rng.normal();
		return {
			x: Number(clamp(22 + 5 * z1, X_DOMAIN).toFixed(1)),
			y: Math.round(clamp(200 + 55 * (RHO * z1 + k * z2), Y_DOMAIN))
		};
	});
}
