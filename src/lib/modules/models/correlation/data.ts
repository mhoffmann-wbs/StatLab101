import { correlation, covariance, mean, sd, variance } from '#lib/stats/descriptive.ts';
import { createRng } from '#lib/stats/rng.ts';

export interface Pt {
	x: number;
	y: number;
}

// Scenario: daily temperature (°C) vs. ice-cream sales (scoops per day).
export const X_DOMAIN: [number, number] = [4, 40];
export const Y_DOMAIN: [number, number] = [0, 400];
export const X_MEAN = 22;
export const X_SD = 5;
export const Y_MEAN = 200;
export const Y_SD = 55;
export const MAX_N = 100;

const clamp = (v: number, [lo, hi]: [number, number]) => Math.min(hi, Math.max(lo, v));

/**
 * Draws n points with target correlation rho: x ~ N, y = rho·z1 + sqrt(1 − rho²)·z2, then scaled to
 * the scenario's units. The standard-normal pairs depend only on the seed (not on rho or n), so
 * moving the slider morphs the same cloud and n = 10 is the first 10 of n = 100.
 */
export function generatePoints(seed: number, rho: number, n: number): Pt[] {
	const rng = createRng(seed);
	const pairs = Array.from({ length: MAX_N }, () => [rng.normal(), rng.normal()] as const);
	const k = Math.sqrt(1 - rho * rho);
	return pairs.slice(0, n).map(([z1, z2]) => ({
		x: Number(clamp(X_MEAN + X_SD * z1, X_DOMAIN).toFixed(1)),
		y: Math.round(clamp(Y_MEAN + Y_SD * (rho * z1 + k * z2), Y_DOMAIN))
	}));
}

export interface Thumb {
	id: string;
	r: number;
	points: Pt[];
}

const standardise = (v: number[]) => {
	const m = mean(v);
	const s = sd(v);
	return v.map((a) => (a - m) / s);
};

/** Static reference clouds with exactly the requested r (second variable made orthogonal to the first). */
export function referenceThumbs(): Thumb[] {
	const rng = createRng(2024);
	const n = 60;
	const z1 = standardise(Array.from({ length: n }, () => rng.normal()));
	const raw = Array.from({ length: n }, () => rng.normal());
	const b = correlation(z1, raw) * (sd(raw) / sd(z1));
	const z2 = standardise(raw.map((v, i) => v - b * z1[i]));
	const clouds: Thumb[] = [-0.9, -0.5, 0, 0.5, 0.9].map((r) => {
		const k = Math.sqrt(1 - r * r);
		const points = z1.map((a, i) => ({ x: a, y: r * a + k * z2[i] }));
		return {
			id: String(r),
			r: correlation(
				points.map((p) => p.x),
				points.map((p) => p.y)
			),
			points
		};
	});
	// U-shape: symmetric x, y = x² plus a little noise – strongly related, yet r ≈ 0.
	const xs = Array.from({ length: n }, (_, i) => -2 + (4 * i) / (n - 1));
	const u = xs.map((x) => ({ x, y: x * x - 2 + 0.25 * rng.normal() }));
	clouds.push({
		id: 'u',
		r: correlation(
			u.map((p) => p.x),
			u.map((p) => p.y)
		),
		points: u
	});
	return clouds;
}

// Second example: Anscombe's quartet (Anscombe 1973, "Graphs in Statistical Analysis"), exact published values.
export const ANSCOMBE_X_DOMAIN: [number, number] = [2, 20];
export const ANSCOMBE_Y_DOMAIN: [number, number] = [2, 14];

const AX = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5];
const AX4 = [8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8];
const AY = [
	[8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68],
	[9.14, 8.14, 8.74, 8.77, 9.26, 8.1, 6.13, 3.1, 9.13, 7.26, 4.74],
	[7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73],
	[6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.5, 5.56, 7.91, 6.89]
];

/** Fresh copy of the four datasets (I–IV), so edits never touch the originals. */
export function anscombeSets(): Pt[][] {
	return AY.map((ys, k) => ys.map((y, i) => ({ x: (k === 3 ? AX4 : AX)[i], y })));
}

export interface LineFit {
	slope: number;
	intercept: number;
}

/** Least-squares line y = a + b·x; null when x has no spread (vertical stack of points). */
export function fitLine(pts: Pt[]): LineFit | null {
	const xs = pts.map((p) => p.x);
	const ys = pts.map((p) => p.y);
	const vx = variance(xs);
	if (!(vx > 1e-12)) return null;
	const slope = covariance(xs, ys) / vx;
	return { slope, intercept: mean(ys) - slope * mean(xs) };
}
