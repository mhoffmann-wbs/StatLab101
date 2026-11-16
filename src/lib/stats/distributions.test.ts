import { describe, it } from 'vitest';
import { binomial, chiSquare, normal, poisson, studentT } from './distributions.ts';
import { expectClose, fx } from './testing.ts';

describe('normal', () => {
	it.each(fx.normal)('pdf/cdf/sf at x=$x (μ=$mu, σ=$sigma)', ({ mu, sigma, x, pdf, cdf, sf }) => {
		const d = normal(mu, sigma);
		expectClose(d.pdf(x), pdf, 1e-12, 1e-300);
		expectClose(d.cdf(x), cdf, 1e-12, 1e-300);
		expectClose(d.sf(x), sf, 1e-12, 1e-300);
	});
	it.each(fx.normalQuantile)('quantile($p)', ({ p, q }) => {
		expectClose(normal().quantile(p), q, 1e-12);
	});
});

describe('Student t', () => {
	it.each(fx.t)('df=$df at x=$x', ({ df, x, pdf, cdf, sf }) => {
		const d = studentT(df);
		expectClose(d.pdf(x), pdf, 1e-10);
		expectClose(d.cdf(x), cdf, 1e-10, 1e-15);
		expectClose(d.sf(x), sf, 1e-10, 1e-15);
	});
	it.each(fx.tQuantile)('quantile($p) with df=$df', ({ df, p, q }) => {
		expectClose(studentT(df).quantile(p), q, 1e-9);
	});
});

describe('chi-square', () => {
	it.each(fx.chi2)('df=$df at x=$x', ({ df, x, pdf, cdf, sf }) => {
		const d = chiSquare(df);
		expectClose(d.pdf(x), pdf, 1e-10);
		expectClose(d.cdf(x), cdf, 1e-10, 1e-15);
		expectClose(d.sf(x), sf, 1e-10, 1e-15);
	});
	it.each(fx.chi2Quantile)('quantile($p) with df=$df', ({ df, p, q }) => {
		expectClose(chiSquare(df).quantile(p), q, 1e-9);
	});
});

describe('discrete', () => {
	it.each(fx.binomial)('binomial n=$n p=$p at k=$k', ({ n, p, k, pmf, cdf, sf }) => {
		const d = binomial(n, p);
		expectClose(d.pmf(k), pmf, 1e-9, 1e-300);
		expectClose(d.cdf(k), cdf, 1e-9, 1e-300);
		expectClose(d.sf(k), sf, 1e-9, 1e-300);
	});
	it.each(fx.poisson)('poisson λ=$lambda at k=$k', ({ lambda, k, pmf, cdf, sf }) => {
		const d = poisson(lambda);
		expectClose(d.pmf(k), pmf, 1e-9, 1e-300);
		expectClose(d.cdf(k), cdf, 1e-9, 1e-300);
		expectClose(d.sf(k), sf, 1e-9, 1e-300);
	});
});
