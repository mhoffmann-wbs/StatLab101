import { createRng } from '#lib/stats/rng.ts';

export type Pattern = 'linear' | 'curved' | 'spread' | 'outlier';
export interface Pt {
	x: number;
	y: number;
}

export const X_DOMAIN: [number, number] = [0, 10];
const round2 = (v: number) => Math.round(v * 100) / 100;

/**
 * Machine runtime x (hours, 0–10) and energy use y (kWh). All patterns share the same scale;
 * `noise` is the standard deviation of the random part in kWh.
 *  - linear:  y = 20 + 6x + ε
 *  - curved:  y = 10 + 0.9x² + ε
 *  - spread:  y = 20 + 6x + ε · (0.1 + 0.2x), so the spread grows from 0.1σ to 2.1σ
 *  - outlier: linear, but the last point is moved to x = 8.5 and lies about 30 kWh above the line
 */
export function generateData(seed: number, pattern: Pattern, noise: number, n: number): Pt[] {
	const rng = createRng(seed);
	const pts: Pt[] = [];
	for (let i = 0; i < n; i++) {
		const x = rng.next() * 10;
		const e = rng.normal(0, noise);
		let y: number;
		if (pattern === 'curved') y = 10 + 0.9 * x * x + e;
		else if (pattern === 'spread') y = 20 + 6 * x + e * (0.1 + 0.2 * x);
		else y = 20 + 6 * x + e;
		pts.push({ x: round2(x), y: round2(y) });
	}
	if (pattern === 'outlier')
		pts[n - 1] = { x: 8.5, y: round2(20 + 6 * 8.5 + 30 + rng.normal(0, noise)) };
	return pts.sort((a, b) => a.x - b.x);
}

/** Centered moving average over points sorted by x (window 2h+1, truncated at the ends). */
export function movingAverage(xs: number[], res: number[], half: number): Pt[] {
	return xs.map((x, i) => {
		let s = 0;
		let c = 0;
		for (let j = Math.max(0, i - half); j <= Math.min(xs.length - 1, i + half); j++) {
			s += res[j];
			c++;
		}
		return { x, y: s / c };
	});
}
