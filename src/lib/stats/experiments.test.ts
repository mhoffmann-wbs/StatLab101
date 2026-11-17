import { describe, expect, it } from 'vitest';
import {
	boundaryCrossing,
	cuped,
	driftForPower,
	groupSequentialBounds,
	ratioMetric,
	significanceFilter
} from './experiments.ts';
import { createRng } from './rng.ts';
import { expectClose, fx } from './testing.ts';

describe('significance filter', () => {
	it.each(fx.significanceFilter)('effect $effect, se $se, α=$alpha', (c) => {
		const r = significanceFilter(c.effect, c.se, c.alpha);
		expectClose(r.power, c.power, 1e-9);
		expectClose(r.typeS, c.typeS, 1e-7);
		expectClose(r.meanSignificant, c.meanSignificant, 1e-8);
		expectClose(r.exaggeration, c.exaggeration, 1e-8);
	});

	it('has no finite exaggeration without an effect', () => {
		const r = significanceFilter(0, 1);
		expectClose(r.power, 0.05);
		expectClose(r.typeS, 0.5);
		expect(r.exaggeration).toBe(Infinity);
	});
});

describe('group-sequential boundaries', () => {
	it.each(fx.boundaryCrossing)(
		'crossing for $bounds, drift $drift',
		({ bounds, drift, byLook, total }) => {
			const r = boundaryCrossing(bounds, drift);
			// The multivariate normal cdf is itself accurate to ~1e-6.
			r.byLook.forEach((p, k) => expectClose(p, byLook[k], 1e-4, 2e-6));
			expectClose(r.total, total, 1e-4, 2e-6);
		}
	);

	// Jennison & Turnbull (2000), Tables 2.1 and 2.3: two-sided α = 0.05.
	it.each([
		[1, 1.96, 1.96],
		[2, 2.178, 1.977],
		[3, 2.289, 2.004],
		[4, 2.361, 2.024],
		[5, 2.413, 2.04],
		[10, 2.555, 2.087]
	])('K = %i: Pocock %f, O’Brien–Fleming %f', (k, pocock, obf) => {
		expect(groupSequentialBounds(k, 'pocock')[0]).toBeCloseTo(pocock, 3);
		expect(groupSequentialBounds(k, 'obrien-fleming').at(-1)).toBeCloseTo(obf, 3);
	});

	it('reproduces the tabulated sample-size inflation at 80 % power (K = 5)', () => {
		const fixed = driftForPower([1.959964]);
		expectClose(fixed, 1.959964 + 0.841621, 1e-5);
		const inflation = (b: number[]) => (driftForPower(b) / fixed) ** 2;
		expect(inflation(groupSequentialBounds(5, 'pocock'))).toBeCloseTo(1.229, 2);
		expect(inflation(groupSequentialBounds(5, 'obrien-fleming'))).toBeCloseTo(1.026, 2);
	});

	it('keeps the simulated false-positive rate at α with 10 looks', () => {
		const bounds = groupSequentialBounds(10, 'pocock');
		const rng = createRng(3);
		const runs = 20000;
		let hits = 0;
		for (let r = 0; r < runs; r++) {
			let s = 0;
			for (let k = 1; k <= 10; k++) {
				s += rng.normal();
				if (Math.abs(s / Math.sqrt(k)) >= bounds[k - 1]) {
					hits++;
					break;
				}
			}
		}
		// SE ≈ 0.0015, so ±0.006 is a 4 SE margin.
		expect(Math.abs(hits / runs - 0.05)).toBeLessThan(0.006);
	});

	it('stops early on average when there is an effect', () => {
		const b = groupSequentialBounds(5, 'obrien-fleming');
		const { expectedFraction } = boundaryCrossing(b, 3);
		expect(expectedFraction).toBeLessThan(0.85);
		expect(boundaryCrossing(b, 0).expectedFraction).toBeGreaterThan(0.99);
	});
});

describe('CUPED', () => {
	it('matches numpy', () => {
		const { x, y, theta, adjusted, varianceReduction } = fx.cuped;
		const r = cuped(y, x);
		expectClose(r.theta, theta);
		r.adjusted.forEach((v, i) => expectClose(v, adjusted[i]));
		expectClose(r.varianceReduction, varianceReduction);
	});
});

describe('ratio metric', () => {
	it('matches the delta-method formula in numpy', () => {
		const { numerator, denominator, ratio, se } = fx.ratioMetric;
		const r = ratioMetric(numerator, denominator);
		expectClose(r.ratio, ratio);
		expectClose(r.se, se);
	});
});
