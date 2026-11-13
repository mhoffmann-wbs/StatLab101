import { createRng } from '#lib/stats/rng.ts';

export type Method = 'random' | 'campus' | 'online';

export const GROUPS = ['students', 'employees', 'selfEmployed', 'retirees'] as const;
export type Group = (typeof GROUPS)[number];

/** Population shares, income model (lognormal: median in €, sigma of the log) per group. */
export const MODEL: Record<Group, { share: number; median: number; sigma: number }> = {
	students: { share: 0.12, median: 800, sigma: 0.4 },
	employees: { share: 0.55, median: 2400, sigma: 0.35 },
	selfEmployed: { share: 0.08, median: 3000, sigma: 0.6 },
	retirees: { share: 0.25, median: 1600, sigma: 0.3 }
};

/** Relative selection weight per group (random: all equal). */
export const WEIGHTS: Record<Method, Record<Group, number>> = {
	random: { students: 1, employees: 1, selfEmployed: 1, retirees: 1 },
	campus: { students: 15, employees: 1, selfEmployed: 1, retirees: 1 },
	online: { students: 3, employees: 1, selfEmployed: 0.5, retirees: 0.1 }
};

export const POP_SIZE = 10000;
export const POP_SEED = 7;

export interface Population {
	/** Group index (into GROUPS) and monthly net income in € per person. */
	group: Uint8Array;
	income: Float64Array;
	mean: number;
}

function build(): Population {
	const rng = createRng(POP_SEED);
	const group = new Uint8Array(POP_SIZE);
	const income = new Float64Array(POP_SIZE);
	let i = 0;
	GROUPS.forEach((g, gi) => {
		const m = MODEL[g];
		const count = g === 'retirees' ? POP_SIZE - i : Math.round(m.share * POP_SIZE);
		for (let k = 0; k < count; k++, i++) {
			group[i] = gi;
			income[i] = Math.exp(rng.normal(Math.log(m.median), m.sigma));
		}
	});
	let sum = 0;
	for (const v of income) sum += v;
	return { group, income, mean: sum / POP_SIZE };
}

let cached: Population | undefined;
export const population = (): Population => (cached ??= build());

/** Cumulative selection weights per person for a method. */
export function cumulativeWeights(pop: Population, method: Method): Float64Array {
	const w = WEIGHTS[method];
	const cum = new Float64Array(pop.group.length);
	let s = 0;
	for (let i = 0; i < cum.length; i++) {
		s += w[GROUPS[pop.group[i]]];
		cum[i] = s;
	}
	return cum;
}

/** Draw one sample of size n (with replacement, probability proportional to weight). */
export function drawSample(
	pop: Population,
	cum: Float64Array,
	n: number,
	rng: { next(): number }
): { mean: number; counts: number[] } {
	const total = cum[cum.length - 1];
	const counts = [0, 0, 0, 0];
	let sum = 0;
	for (let k = 0; k < n; k++) {
		const u = rng.next() * total;
		let lo = 0;
		let hi = cum.length - 1;
		while (lo < hi) {
			const mid = (lo + hi) >> 1;
			if (cum[mid] > u) hi = mid;
			else lo = mid + 1;
		}
		sum += pop.income[lo];
		counts[pop.group[lo]]++;
	}
	return { mean: sum / n, counts };
}
