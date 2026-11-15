import { describe, expect, it } from 'vitest';
import { beta, discreteMoments, exponential, probBGreaterA } from './distributions.ts';
import { chiSquareGoodnessOfFit } from './tests.ts';
import { funnelLimits } from './intervals.ts';
import { cohenD, cohenU3, overlapCoefficient, probabilityOfSuperiority } from './effectsize.ts';
import { logisticRegression, polynomialFit } from './regression.ts';
import { mean, variance } from './descriptive.ts';
import { createRng } from './rng.ts';
import { expectClose, fx } from './testing.ts';

describe('exponential distribution', () => {
	it.each(fx.exponential)('matches SciPy (rate $rate)', (c) => {
		const d = exponential(c.rate);
		expectClose(d.pdf(c.x), c.pdf);
		expectClose(d.cdf(c.x), c.cdf);
		expectClose(d.sf(c.x), c.sf);
		expectClose(d.quantile(c.q), c.quantile);
	});
});

describe('beta distribution', () => {
	it.each(fx.beta)('matches SciPy (a = $a, b = $b)', (c) => {
		const d = beta(c.a, c.b);
		expectClose(d.pdf(c.x), c.pdf, 1e-8);
		expectClose(d.cdf(c.x), c.cdf, 1e-8);
		expectClose(d.sf(c.x), c.sf, 1e-8);
		expectClose(d.quantile(c.q), c.quantile, 1e-8);
		expectClose(d.mean, c.mean);
		expectClose(d.sd, c.sd);
	});

	it.each(fx.probBGreaterA)('P(B > A) matches numerical integration ($aA/$bA vs $aB/$bB)', (c) => {
		expectClose(probBGreaterA(c.aA, c.bA, c.aB, c.bB), c.p, 1e-6, 1e-7);
	});
});

describe('discrete moments', () => {
	it.each(fx.discreteMoments)('match scipy rv_discrete for case $#', (c) => {
		const m = discreteMoments(c.values, c.probs);
		expectClose(m.mean, c.mean);
		expectClose(m.variance, c.variance);
		expectClose(m.sd, c.sd);
	});
});

describe('chi-square goodness of fit', () => {
	it.each(fx.goodnessOfFit)('matches scipy.stats.chisquare for case $#', (c) => {
		const r = chiSquareGoodnessOfFit(c.observed, c.probs);
		expectClose(r.statistic, c.statistic);
		expectClose(r.pValue, c.pValue, 1e-8, 1e-15);
	});
});

describe('funnel limits and effect sizes', () => {
	it.each(fx.funnel)('funnel limits for p0 = $p0, n = $n', (c) => {
		const [lo, hi] = funnelLimits(c.p0, c.n, c.confidence);
		expectClose(lo, c.limits[0]);
		expectClose(hi, c.limits[1]);
	});

	it.each(fx.effectSize)('Cohen d and overlap measures for case $#', (c) => {
		const d = cohenD(c.a, c.b);
		expectClose(d, c.d);
		expectClose(overlapCoefficient(d), c.overlap);
		expectClose(probabilityOfSuperiority(d), c.superiority);
		expectClose(cohenU3(d), c.u3);
	});
});

describe('logistic regression', () => {
	it.each(fx.logistic)('matches statsmodels Logit for case $#', (c) => {
		const r = logisticRegression(c.x, c.y);
		expectClose(r.intercept, c.coef[0], 1e-7);
		expectClose(r.slope, c.coef[1], 1e-7);
		expectClose(r.standardErrors[0], c.se[0], 1e-6);
		expectClose(r.standardErrors[1], c.se[1], 1e-6);
		expectClose(r.logLikelihood, c.logLik, 1e-9);
	});

	it('refuses perfectly separated data', () => {
		expect(() => logisticRegression([1, 2, 3, 4], [0, 0, 1, 1])).toThrow();
	});
});

describe('polynomial fit', () => {
	it.each(fx.polyfit)('matches NumPy Polynomial.fit (degree $degree)', (c) => {
		const p = polynomialFit(c.x, c.y, c.degree);
		c.at.forEach((x, i) => expectClose(p.predict(x), c.fitted[i], 1e-7, 1e-9));
		expectClose(p.rss, c.rss, 1e-6, 1e-12);
	});
});

describe('gamma and beta sampling', () => {
	it.each([
		[0.5, 3],
		[2, 5],
		[120, 880]
	])('Beta(%d, %d) samples have the right mean and variance', (a, b) => {
		const rng = createRng(9);
		const xs = Array.from({ length: 40000 }, () => rng.beta(a, b));
		const d = beta(a, b);
		expect(Math.abs(mean(xs) - d.mean)).toBeLessThan(4 * (d.sd / Math.sqrt(xs.length)));
		expect(Math.abs(variance(xs) / d.sd ** 2 - 1)).toBeLessThan(0.04);
	});
});
