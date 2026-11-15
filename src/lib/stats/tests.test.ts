import { describe, expect, it } from 'vitest';
import {
	boxStats,
	correlation,
	covariance,
	freedmanDiaconisWidth,
	kde,
	mean,
	median,
	normalQQ,
	quantile,
	scottBandwidth,
	sd,
	variance
} from './descriptive.ts';
import {
	chiSquareTest,
	oneSampleTTest,
	summarize,
	twoProportionZTest,
	twoSampleTTest,
	type Alternative
} from './tests.ts';
import { meanCI, proportionWilson } from './intervals.ts';
import { expectClose, fx } from './testing.ts';

describe('descriptive', () => {
	it.each(fx.descriptive)('matches NumPy for sample $#', (c) => {
		expectClose(mean(c.values), c.mean);
		expectClose(variance(c.values), c.var);
		expectClose(variance(c.values, 0), c.varPop);
		expectClose(sd(c.values), c.sd);
		expectClose(median(c.values), c.median);
		expectClose(quantile(c.values, 0.1), c.q10);
		expectClose(quantile(c.values, 0.25), c.q25);
		expectClose(quantile(c.values, 0.75), c.q75);
	});
});

describe('kernel density estimate and bin-width rules', () => {
	it.each(fx.kde)('matches SciPy for sample $# (h = $h)', (c) => {
		const f = kde(c.values, c.h);
		c.at.forEach((x, i) => expectClose(f(x), c.density[i]));
		expectClose(scottBandwidth(c.values), c.scott);
		expectClose(freedmanDiaconisWidth(c.values), c.fd);
	});
});

describe('normal Q-Q plot', () => {
	it.each(fx.normalQQ)('matches SciPy for sample $#', (c) => {
		const qq = normalQQ(c.values);
		qq.points.forEach((p, i) => {
			expectClose(p.theoretical, c.theoretical[i]);
			expect(p.sample).toBe(c.sample[i]);
		});
		expectClose(qq.slope, c.slope);
		expectClose(qq.intercept, c.intercept);
	});
});

describe('two-proportion z-test', () => {
	it.each(fx.twoProportion)(
		'$successesA/$nA vs $successesB/$nB ($alternative)',
		({ alternative, z, pValue, ci, ...counts }) => {
			const r = twoProportionZTest({ ...counts, alternative: alternative as Alternative });
			expectClose(r.z, z);
			expectClose(r.pValue, pValue, 1e-9, 1e-15);
			expectClose(r.ci[0], ci[0]);
			expectClose(r.ci[1], ci[1]);
		}
	);
});

describe('t-tests', () => {
	it.each(fx.twoSampleT)(
		'two-sample (equalVar=$equalVar, $alternative)',
		({ a, b, equalVar, alternative, t, df, pValue, ci }) => {
			const r = twoSampleTTest(a, b, { equalVar, alternative: alternative as Alternative });
			expectClose(r.t, t);
			expectClose(r.df, df);
			expectClose(r.pValue, pValue, 1e-9, 1e-15);
			expectClose(r.ci[0], ci[0]);
			expectClose(r.ci[1], ci[1]);
		}
	);
	it.each(fx.oneSampleT)('one-sample vs μ₀=$mu0 ($alternative)', (c) => {
		const s = summarize(c.values);
		const r = oneSampleTTest(s, c.mu0, { alternative: c.alternative as Alternative });
		expectClose(r.t, c.t);
		expectClose(r.pValue, c.pValue, 1e-9, 1e-15);
		expectClose(r.ci[0], c.ci[0]);
		expectClose(r.ci[1], c.ci[1]);
		const [lo, hi] = meanCI(s);
		expectClose(lo, c.meanCI[0]);
		expectClose(hi, c.meanCI[1]);
	});
});

describe('chi-square test of independence', () => {
	it.each(fx.chiSquareTest)('table $#', ({ observed, statistic, df, pValue, expected }) => {
		const r = chiSquareTest(observed);
		expectClose(r.statistic, statistic);
		expect(r.df).toBe(df);
		expectClose(r.pValue, pValue, 1e-9, 1e-15);
		r.expected.flat().forEach((e, i) => expectClose(e, expected.flat()[i]));
	});

	it('equals the squared two-sided z-test on a 2×2 table', () => {
		const z = twoProportionZTest({ successesA: 120, nA: 1000, successesB: 150, nB: 1000 });
		const chi = chiSquareTest([
			[120, 880],
			[150, 850]
		]);
		expectClose(chi.statistic, z.z ** 2);
		expectClose(chi.pValue, z.pValue);
	});
});

describe('intervals', () => {
	it.each(fx.wilson)('Wilson for $successes/$n', ({ successes, n, ci }) => {
		const [lo, hi] = proportionWilson(successes, n);
		expectClose(lo, ci[0], 1e-9, 1e-14);
		expectClose(hi, ci[1]);
	});
});

describe('boxStats', () => {
	it('finds quartiles, fences and outliers', () => {
		const b = boxStats([1, 2, 3, 4, 5, 6, 7, 8, 100]);
		// NumPy: q1 = 3, q3 = 7 → IQR 4, fences −3 and 13
		expect([b.q1, b.median, b.q3, b.iqr]).toEqual([3, 5, 7, 4]);
		expect([b.lowerFence, b.upperFence]).toEqual([-3, 13]);
		expect([b.whiskerLow, b.whiskerHigh]).toEqual([1, 8]);
		expect(b.outliers).toEqual([100]);
	});
});

describe('covariance and correlation', () => {
	it('match NumPy', () => {
		const x = [1, 2, 4, 7, 8.5];
		const y = [2, 1, 5, 6, 9];
		expectClose(covariance(x, y), 9.75);
		expectClose(correlation(x, y), 0.9489079182260424);
	});
});
