import { covariance, mean, variance } from './descriptive.ts';
import { normal } from './distributions.ts';
import { normalCdfStd, normalSfStd } from './special.ts';

const Z = normal();
const phi = (z: number) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);

// ---------------------------------------------------------------------------------------------
// Significance filter (Gelman & Carlin 2014): what you get if you only report significant results
// ---------------------------------------------------------------------------------------------

export interface SignificanceFilter {
	/** P(two-sided test is significant). */
	power: number;
	/** Type S error: P(estimate has the wrong sign | significant). */
	typeS: number;
	/** Type M error: E[|estimate| | significant] / |effect|. Infinity when effect = 0. */
	exaggeration: number;
	/** E[|estimate| | significant]. */
	meanSignificant: number;
}

/** For an estimate ~ N(effect, se²) tested two-sided at alpha. */
export function significanceFilter(effect: number, se: number, alpha = 0.05): SignificanceFilter {
	const d = Math.abs(effect);
	const c = Z.quantile(1 - alpha / 2) * se;
	const a = (c - d) / se;
	const b = (c + d) / se;
	const upper = normalSfStd(a);
	const lower = normalCdfStd(-b);
	const power = upper + lower;
	// E[est; est > c] + E[−est; est < −c] for est ~ N(d, se²)
	const meanSignificant = (d * (upper - lower) + se * (phi(a) + phi(b))) / power;
	return {
		power,
		typeS: lower / power,
		exaggeration: d > 0 ? meanSignificant / d : Infinity,
		meanSignificant
	};
}

// ---------------------------------------------------------------------------------------------
// Group-sequential designs: K equally spaced looks with two-sided boundaries
// ---------------------------------------------------------------------------------------------

export type BoundaryShape = 'pocock' | 'obrien-fleming';

export interface BoundaryCrossing {
	/** P(first crossing at look k), k = 1…K. */
	byLook: number[];
	/** P(crossing at any look). */
	total: number;
	/** Expected share of the maximum sample size used: Σ P(stop at k)·t_k + P(no stop)·1. */
	expectedFraction: number;
}

// Points of the Simpson grid per look; the score's density is smooth, so this is ample.
const GRID = 201;

/**
 * Probability of crossing ±bounds[k] (z-scale) for the first time at each look, by recursive
 * numerical integration over the score S_k = Z_k·√t_k (Armitage, McPherson & Rowe 1969).
 * `drift` is the expected z at the final look (0 under H₀); looks are equally spaced unless
 * information fractions are given.
 */
export function boundaryCrossing(
	bounds: number[],
	drift = 0,
	fractions = bounds.map((_, i) => (i + 1) / bounds.length)
): BoundaryCrossing {
	const byLook: number[] = [];
	let grid: number[] = [];
	let dens: number[] = [];
	let weights: number[] = [];
	let tPrev = 0;
	for (let k = 0; k < bounds.length; k++) {
		const t = fractions[k];
		const dt = t - tPrev;
		const sd = Math.sqrt(dt);
		const m = drift * dt;
		const h = bounds[k] * Math.sqrt(t); // boundary on the score scale
		let cross = 0;
		const next: number[] = [];
		const nextGrid = Array.from({ length: GRID }, (_, i) => -h + (2 * h * i) / (GRID - 1));
		if (k === 0) {
			cross = normalSfStd((h - m) / sd) + normalCdfStd((-h - m) / sd);
			for (const s of nextGrid) next.push(phi((s - m) / sd) / sd);
		} else {
			for (let i = 0; i < grid.length; i++) {
				const w = weights[i] * dens[i];
				cross += w * (normalSfStd((h - grid[i] - m) / sd) + normalCdfStd((-h - grid[i] - m) / sd));
			}
			for (const s of nextGrid) {
				let v = 0;
				for (let i = 0; i < grid.length; i++)
					v += weights[i] * dens[i] * phi((s - grid[i] - m) / sd);
				next.push(v / sd);
			}
		}
		byLook.push(cross);
		grid = nextGrid;
		dens = next;
		const step = (2 * h) / (GRID - 1);
		weights = nextGrid.map(
			(_, i) => (step / 3) * (i === 0 || i === GRID - 1 ? 1 : i % 2 === 1 ? 4 : 2)
		);
		tPrev = t;
	}
	const total = byLook.reduce((s, p) => s + p, 0);
	const expectedFraction = byLook.reduce((s, p, k) => s + p * fractions[k], 0) + (1 - total);
	return { byLook, total, expectedFraction };
}

/** Two-sided z boundaries for `looks` equally spaced looks with overall type I error alpha. */
export function groupSequentialBounds(looks: number, shape: BoundaryShape, alpha = 0.05): number[] {
	const make = (c: number) =>
		Array.from({ length: looks }, (_, i) =>
			shape === 'pocock' ? c : c * Math.sqrt(looks / (i + 1))
		);
	let lo = Z.quantile(1 - alpha / 2);
	let hi = lo + 2;
	for (let i = 0; i < 50; i++) {
		const mid = (lo + hi) / 2;
		if (boundaryCrossing(make(mid)).total > alpha) lo = mid;
		else hi = mid;
	}
	return make((lo + hi) / 2);
}

/** Drift (expected z at the final look) at which the design reaches the given power. */
export function driftForPower(bounds: number[], power = 0.8): number {
	let lo = 0;
	let hi = 10;
	for (let i = 0; i < 50; i++) {
		const mid = (lo + hi) / 2;
		if (boundaryCrossing(bounds, mid).total < power) lo = mid;
		else hi = mid;
	}
	return (lo + hi) / 2;
}

// ---------------------------------------------------------------------------------------------
// Variance reduction and ratio metrics
// ---------------------------------------------------------------------------------------------

export interface CupedResult {
	/** cov(x, y) / var(x) */
	theta: number;
	/** y − θ·(x − mean(x)) */
	adjusted: number[];
	/** Share of the variance removed, = r(x, y)². */
	varianceReduction: number;
}

/**
 * CUPED (Deng et al. 2013): remove the part of the metric y that a pre-experiment covariate x
 * predicts. Pass the pooled data of both groups so both use the same θ.
 */
export function cuped(y: ArrayLike<number>, x: ArrayLike<number>): CupedResult {
	const vx = variance(x);
	const cxy = covariance(x, y);
	const theta = cxy / vx;
	const mx = mean(x);
	const adjusted = Array.from(y, (v, i) => v - theta * (x[i] - mx));
	return { theta, adjusted, varianceReduction: (cxy * cxy) / (vx * variance(y)) };
}

export interface RatioMetric {
	/** Σ numerator / Σ denominator */
	ratio: number;
	/** Delta-method standard error, treating each unit (e.g. user) as one independent draw. */
	se: number;
}

/**
 * A ratio of sums such as clicks / sessions, with one (numerator, denominator) pair per
 * randomisation unit. Var(R) ≈ (s_y² − 2R·s_xy + R²·s_x²) / (n·x̄²).
 */
export function ratioMetric(
	numerator: ArrayLike<number>,
	denominator: ArrayLike<number>
): RatioMetric {
	const n = numerator.length;
	const my = mean(numerator);
	const mx = mean(denominator);
	const ratio = my / mx;
	const v =
		(variance(numerator) -
			2 * ratio * covariance(denominator, numerator) +
			ratio * ratio * variance(denominator)) /
		(n * mx * mx);
	return { ratio, se: Math.sqrt(Math.max(0, v)) };
}
