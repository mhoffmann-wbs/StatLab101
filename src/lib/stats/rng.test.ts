import { describe, expect, it } from 'vitest';
import { createRng } from './rng';

describe('createRng', () => {
	it('is reproducible for the same seed', () => {
		const a = createRng(42);
		const b = createRng(42);
		const xs = Array.from({ length: 5 }, () => a.next());
		expect(xs).toEqual(Array.from({ length: 5 }, () => b.next()));
	});

	it('differs between seeds', () => {
		expect(createRng(1).next()).not.toBe(createRng(2).next());
	});

	it('produces uniform values with mean ≈ 0.5', () => {
		const rng = createRng(7);
		const n = 100_000;
		let sum = 0;
		for (let i = 0; i < n; i++) {
			const x = rng.next();
			expect(x >= 0 && x < 1).toBe(true);
			sum += x;
		}
		expect(sum / n).toBeCloseTo(0.5, 2);
	});

	it('produces normal values with the requested mean and sd', () => {
		const rng = createRng(3);
		const n = 100_000;
		const xs = Array.from({ length: n }, () => rng.normal(10, 2));
		const mean = xs.reduce((s, x) => s + x, 0) / n;
		const sd = Math.sqrt(xs.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1));
		expect(mean).toBeCloseTo(10, 1);
		expect(sd).toBeCloseTo(2, 1);
	});
});
