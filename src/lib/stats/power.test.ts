import { describe, expect, it } from 'vitest';
import {
	powerTwoMeans,
	powerTwoProportions,
	sampleSizeTwoMeans,
	sampleSizeTwoProportions
} from './power.ts';
import { createRng } from './rng.ts';
import { twoProportionZTest, type Alternative } from './tests.ts';
import { expectClose, fx } from './testing.ts';

describe('two proportions', () => {
	it.each(fx.powerTwoProportions)(
		'$p1 → $p2, α=$alpha, $alternative, power $power, $nullVariance null variance',
		({ p1, p2, alpha, alternative, power, nullVariance, n, achievedPower }) => {
			const design = {
				p1,
				p2,
				alpha,
				alternative: alternative as Alternative,
				nullVariance: nullVariance as 'pooled' | 'baseline'
			};
			expect(sampleSizeTwoProportions({ ...design, power })).toBe(n);
			expectClose(powerTwoProportions({ ...design, n }), achievedPower);
		}
	);

	it('agrees with simulated A/B tests', () => {
		// 10 % → 12 % needs about 3,841 users per group for 80 % power.
		const n = sampleSizeTwoProportions({ p1: 0.1, p2: 0.12 });
		const rng = createRng(11);
		const runs = 2000;
		let significant = 0;
		for (let r = 0; r < runs; r++) {
			let a = 0;
			let b = 0;
			for (let i = 0; i < n; i++) {
				if (rng.bernoulli(0.1)) a++;
				if (rng.bernoulli(0.12)) b++;
			}
			if (twoProportionZTest({ successesA: a, nA: n, successesB: b, nB: n }).pValue < 0.05) {
				significant++;
			}
		}
		// Binomial SE of the simulated power is ≈ 0.009, so ±0.03 is a > 3 SE margin.
		expect(Math.abs(significant / runs - 0.8)).toBeLessThan(0.03);
	});
});

describe('two means', () => {
	it('uses the textbook formula n = 2((z_α/2 + z_β)σ/δ)²', () => {
		// (1.959964 + 0.841621)² · 2 · (10/2)² = 392.4 → 393
		expect(sampleSizeTwoMeans({ delta: 2, sd: 10 })).toBe(393);
	});

	it('power at the computed sample size reaches the target', () => {
		const n = sampleSizeTwoMeans({ delta: 0.5, sd: 3, power: 0.9 });
		expect(powerTwoMeans({ delta: 0.5, sd: 3, n })).toBeGreaterThanOrEqual(0.9);
		expect(powerTwoMeans({ delta: 0.5, sd: 3, n: n - 1 })).toBeLessThan(0.9);
	});
});
