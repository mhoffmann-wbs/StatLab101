import { normal } from '#lib/stats/distributions.ts';
import type { Rng } from '#lib/stats/rng.ts';

export type Server = 'a' | 'b';
export const SERVERS: Server[] = ['a', 'b'];

/** Server A answers half of the requests from a cache (fast) and half from the database (slow). */
export const HIT = 340;
export const MISS = 460;
export const SPREAD = 30;
// The peaks are 4 sd apart: clearly two of them, yet enough data in the valley that A's sample median is stable.
/**
 * Server B has one peak. By symmetry, A's quartiles are (almost exactly) HIT, CENTRE and MISS,
 * so a normal distribution with this sd has the same quartiles and B's box plot looks like A's.
 */
export const CENTRE = (HIT + MISS) / 2;
export const SIGMA = (MISS - CENTRE) / normal(0, 1).quantile(0.75);

const std = normal(0, 1);
export const pdf: Record<Server, (x: number) => number> = {
	a: (x) => (0.5 * (std.pdf((x - HIT) / SPREAD) + std.pdf((x - MISS) / SPREAD))) / SPREAD,
	b: (x) => std.pdf((x - CENTRE) / SIGMA) / SIGMA
};

/** n response times of server A, then n of server B, from one random stream. */
export function simulate(n: number, rng: Rng): Record<Server, number[]> {
	const a = Array.from({ length: n }, () => rng.normal(rng.next() < 0.5 ? HIT : MISS, SPREAD));
	// A response time cannot be negative (0 lies 4.5 sd below the centre, so this practically never applies).
	const b = Array.from({ length: n }, () => Math.max(0, rng.normal(CENTRE, SIGMA)));
	return { a, b };
}
