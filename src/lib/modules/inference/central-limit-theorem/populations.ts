import type { Rng } from '#lib/stats/rng.ts';
import { sd, mean } from '#lib/stats/descriptive.ts';
import { normal } from '#lib/stats/distributions.ts';

export type PopId = 'uniform' | 'skewed' | 'bimodal' | 'die';

export interface Population {
	id: PopId;
	/** x range shown on both charts. */
	domain: [number, number];
	mu: number;
	sigma: number;
	discrete: boolean;
	/** Density (continuous populations only). */
	pdf: (x: number) => number;
	draw: (rng: Rng) => number;
}

const DIE = [1, 2, 3, 4, 5, 6];

// Uniform on [0, 10]
const U_B = 10;
// Exponential with rate 0.5 (mean 2)
const E_RATE = 0.5;
// 50/50 mixture of N(3, 0.8) and N(9, 0.8)
const M_A = normal(3, 0.8);
const M_B = normal(9, 0.8);
const M_MU = 0.5 * 3 + 0.5 * 9;
// Law of total variance: mean of the variances + variance of the means
const M_VAR = 0.5 * 0.8 ** 2 + 0.5 * 0.8 ** 2 + (0.5 * (3 - M_MU) ** 2 + 0.5 * (9 - M_MU) ** 2);

export const populations: Record<PopId, Population> = {
	uniform: {
		id: 'uniform',
		domain: [0, U_B],
		mu: U_B / 2,
		sigma: U_B / Math.sqrt(12),
		discrete: false,
		pdf: (x) => (x >= 0 && x <= U_B ? 1 / U_B : 0),
		draw: (rng) => U_B * rng.next()
	},
	skewed: {
		id: 'skewed',
		domain: [0, 14],
		mu: 1 / E_RATE,
		sigma: 1 / E_RATE,
		discrete: false,
		pdf: (x) => (x >= 0 ? E_RATE * Math.exp(-E_RATE * x) : 0),
		draw: (rng) => rng.exponential(E_RATE)
	},
	bimodal: {
		id: 'bimodal',
		domain: [0, 12],
		mu: M_MU,
		sigma: Math.sqrt(M_VAR),
		discrete: false,
		pdf: (x) => 0.5 * M_A.pdf(x) + 0.5 * M_B.pdf(x),
		draw: (rng) => (rng.next() < 0.5 ? rng.normal(3, 0.8) : rng.normal(9, 0.8))
	},
	die: {
		id: 'die',
		domain: [0, 7],
		mu: mean(DIE),
		sigma: sd(DIE, 0),
		discrete: true,
		pdf: () => 0,
		draw: (rng) => 1 + Math.floor(rng.next() * 6)
	}
};

// Call durations (minutes): lognormal with mean exactly CALL_MEAN. Used by the "call durations" example.
export const CALL_MEAN = 6;
export const CALL_S = 0.65;
export const CALL_M = Math.log(CALL_MEAN) - CALL_S ** 2 / 2;
export const CALL_SIGMA = CALL_MEAN * Math.sqrt(Math.exp(CALL_S ** 2) - 1);
export const callPdf = (x: number) =>
	x > 0
		? Math.exp(-((Math.log(x) - CALL_M) ** 2) / (2 * CALL_S ** 2)) /
			(x * CALL_S * Math.sqrt(2 * Math.PI))
		: 0;
export const drawCall = (rng: Rng) => Math.exp(rng.normal(CALL_M, CALL_S));
