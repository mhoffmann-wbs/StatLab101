import { describe, expect, it } from 'vitest';
import { bootstrap, percentileInterval, permutationTest, resample, shuffle } from './resampling.ts';
import { benjaminiHochberg, bonferroni, holm } from './multiple.ts';
import { mean, median } from './descriptive.ts';
import { createRng } from './rng.ts';
import type { Alternative } from './tests.ts';
import { expectClose, fx } from './testing.ts';

describe('bootstrap', () => {
	it('resamples with replacement from the data', () => {
		const xs = [1, 2, 3, 4, 5];
		const r = resample(xs, createRng(1));
		expect(r).toHaveLength(5);
		expect(r.every((v) => xs.includes(v))).toBe(true);
	});

	it('is reproducible with the same seed', () => {
		const xs = [3, 1, 4, 1, 5, 9, 2, 6];
		expect(bootstrap(xs, median, 50, createRng(7))).toEqual(
			bootstrap(xs, median, 50, createRng(7))
		);
	});

	it('centres the replicates of the mean on the sample mean, with spread ≈ sd/√n', () => {
		const rng = createRng(3);
		const xs = Array.from({ length: 40 }, () => rng.normal(10, 2));
		const reps = bootstrap(xs, mean, 4000, createRng(4));
		expect(Math.abs(mean(reps) - mean(xs))).toBeLessThan(0.03);
		const sdPop = Math.sqrt(xs.reduce((s, x) => s + (x - mean(xs)) ** 2, 0) / xs.length);
		const se = Math.sqrt(reps.reduce((s, x) => s + (x - mean(reps)) ** 2, 0) / reps.length);
		expect(se / (sdPop / Math.sqrt(xs.length))).toBeGreaterThan(0.93);
		expect(se / (sdPop / Math.sqrt(xs.length))).toBeLessThan(1.07);
	});

	it.each(fx.percentileInterval)('percentile interval matches NumPy ($confidence)', (c) => {
		const [lo, hi] = percentileInterval(c.values, c.confidence);
		expectClose(lo, c.ci[0]);
		expectClose(hi, c.ci[1]);
	});
});

describe('permutation test', () => {
	it('shuffle keeps the values', () => {
		const xs = [1, 2, 3, 4, 5, 6];
		expect(shuffle(xs, createRng(2)).sort()).toEqual(xs);
	});

	it.each(fx.permutation)('approaches the exact SciPy p-value ($alternative)', (c) => {
		const r = permutationTest(c.a, c.b, 20000, createRng(11), {
			alternative: c.alternative as Alternative
		});
		expectClose(r.observed, c.observed);
		expect(Math.abs(r.pValue - c.pValue)).toBeLessThan(0.015);
	});
});

describe('multiple-testing corrections', () => {
	it.each(fx.multiple)('match SciPy / textbook formulas for case $#', (c) => {
		bonferroni(c.p).forEach((v, i) => expectClose(v, c.bonferroni[i]));
		holm(c.p).forEach((v, i) => expectClose(v, c.holm[i]));
		benjaminiHochberg(c.p).forEach((v, i) => expectClose(v, c.bh[i]));
	});
});
