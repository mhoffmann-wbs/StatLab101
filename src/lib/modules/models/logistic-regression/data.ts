import { logisticRegression } from '#lib/stats/regression.ts';
import { createRng } from '#lib/stats/rng.ts';

export interface Pt {
	/** Minutes on the site. */
	x: number;
	/** 1 = bought something, 0 = did not. */
	y: number;
}

export const X_DOMAIN: [number, number] = [0, 20];
export const N = 30;
const TRUE_INTERCEPT = -4;
const TRUE_SLOPE = 0.5;

const NO = [1, 2, 3, 3.5, 4, 5, 5.5, 6, 7, 8, 9, 10, 11.5, 13, 14];
const YES = [5, 7, 8, 9, 10, 11, 12, 12.5, 13, 14, 15, 16, 17, 18, 19];

/** Hand-picked data: 15 visitors who did not buy, 15 who did, with a clear overlap. */
export const DEFAULT_POINTS: Pt[] = [
	...NO.map((x) => ({ x, y: 0 })),
	...YES.map((x) => ({ x, y: 1 }))
];

/** Σ y·log p + (1 − y)·log(1 − p) for the curve p = 1 / (1 + e^−(b0 + b1·x)), computed without overflow. */
export function logLikelihood(points: Pt[], b0: number, b1: number): number {
	let ll = 0;
	for (const p of points) {
		const t = b0 + b1 * p.x;
		ll += p.y ? -Math.log1p(Math.exp(-t)) : -Math.log1p(Math.exp(t));
	}
	return ll;
}

const hasFiniteFit = (pts: Pt[]) => {
	try {
		logisticRegression(
			pts.map((p) => p.x),
			pts.map((p) => p.y)
		);
		return true;
	} catch {
		return false;
	}
};

/** Seeded visitors: x uniform on [1, 19] (steps of 0.5), P(buy) = 1 / (1 + e^−(−4 + 0.5·x)). */
export function generatePoints(seed: number): Pt[] {
	for (let k = 0; k < 25; k++) {
		const rng = createRng(seed + k);
		const pts = Array.from({ length: N }, () => {
			const x = Math.round((1 + 18 * rng.next()) * 2) / 2;
			const p = 1 / (1 + Math.exp(-(TRUE_INTERCEPT + TRUE_SLOPE * x)));
			return { x, y: rng.next() < p ? 1 : 0 };
		});
		if (hasFiniteFit(pts)) return pts;
	}
	return DEFAULT_POINTS;
}
