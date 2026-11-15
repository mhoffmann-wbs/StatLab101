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
