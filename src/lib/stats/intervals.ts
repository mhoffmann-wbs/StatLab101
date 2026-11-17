import { normal, studentT } from './distributions.ts';
import type { Summary } from './tests.ts';

const zFor = (confidence: number) => normal().quantile(1 - (1 - confidence) / 2);

/** Wald interval p̂ ± z·√(p̂(1−p̂)/n). Simple, but poor for small n or p near 0/1. */
export function proportionWald(successes: number, n: number, confidence = 0.95): [number, number] {
	const p = successes / n;
	const half = zFor(confidence) * Math.sqrt((p * (1 - p)) / n);
	return [p - half, p + half];
}

/** Wilson score interval; stays inside [0, 1] and behaves well for small samples. */
export function proportionWilson(
	successes: number,
	n: number,
	confidence = 0.95
): [number, number] {
	const z = zFor(confidence);
	const p = successes / n;
	const z2 = z * z;
	const centre = (p + z2 / (2 * n)) / (1 + z2 / n);
	const half = (z / (1 + z2 / n)) * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n));
	return [centre - half, centre + half];
}

/** t-interval for a mean. */
export function meanCI(s: Summary, confidence = 0.95): [number, number] {
	const half = studentT(s.n - 1).quantile(1 - (1 - confidence) / 2) * (s.sd / Math.sqrt(s.n));
	return [s.mean - half, s.mean + half];
}

/**
 * Control limits of a funnel plot for proportions: where the observed rate of a group of size n falls
 * with the given probability if its true rate is p0 (normal approximation, clamped to [0, 1]).
 */
export function funnelLimits(p0: number, n: number, confidence = 0.95): [number, number] {
	const half = zFor(confidence) * Math.sqrt((p0 * (1 - p0)) / n);
	return [Math.max(0, p0 - half), Math.min(1, p0 + half)];
}

/** Prediction interval for one new observation from the same population: x̄ ± t·s·√(1 + 1/n). */
export function predictionInterval(s: Summary, confidence = 0.95): [number, number] {
	const half = studentT(s.n - 1).quantile(1 - (1 - confidence) / 2) * s.sd * Math.sqrt(1 + 1 / s.n);
	return [s.mean - half, s.mean + half];
}

export interface RegressionBand {
	/** Fitted value a + b·x0. */
	fit: number;
	/** Confidence interval for the mean of y at x0. */
	ci: [number, number];
	/** Prediction interval for a single new y at x0. */
	pi: [number, number];
}

/** Confidence and prediction band of a simple least-squares line at x0. */
export function regressionBand(
	x: ArrayLike<number>,
	y: ArrayLike<number>,
	x0: number,
	confidence = 0.95
): RegressionBand {
	const n = x.length;
	let mx = 0;
	let my = 0;
	for (let i = 0; i < n; i++) {
		mx += x[i] / n;
		my += y[i] / n;
	}
	let sxx = 0;
	let sxy = 0;
	for (let i = 0; i < n; i++) {
		sxx += (x[i] - mx) ** 2;
		sxy += (x[i] - mx) * (y[i] - my);
	}
	const b = sxy / sxx;
	const a = my - b * mx;
	let rss = 0;
	for (let i = 0; i < n; i++) rss += (y[i] - a - b * x[i]) ** 2;
	const s = Math.sqrt(rss / (n - 2));
	const t = studentT(n - 2).quantile(1 - (1 - confidence) / 2);
	const lev = 1 / n + (x0 - mx) ** 2 / sxx;
	const fit = a + b * x0;
	const hc = t * s * Math.sqrt(lev);
	const hp = t * s * Math.sqrt(1 + lev);
	return { fit, ci: [fit - hc, fit + hc], pi: [fit - hp, fit + hp] };
}
