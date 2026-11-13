export function sum(xs: ArrayLike<number>): number {
	let s = 0;
	for (let i = 0; i < xs.length; i++) s += xs[i];
	return s;
}

export function mean(xs: ArrayLike<number>): number {
	return xs.length ? sum(xs) / xs.length : NaN;
}

/** Variance; `ddof = 1` (default) gives the sample variance, `ddof = 0` the population variance. */
export function variance(xs: ArrayLike<number>, ddof = 1): number {
	const n = xs.length;
	if (n - ddof <= 0) return NaN;
	const m = mean(xs);
	let ss = 0;
	for (let i = 0; i < n; i++) ss += (xs[i] - m) ** 2;
	return ss / (n - ddof);
}

export function sd(xs: ArrayLike<number>, ddof = 1): number {
	return Math.sqrt(variance(xs, ddof));
}

function sorted(xs: ArrayLike<number>): number[] {
	return Array.from(xs).sort((a, b) => a - b);
}

/** Quantile with linear interpolation (NumPy's default, "type 7"). */
export function quantile(xs: ArrayLike<number>, q: number): number {
	if (!xs.length) return NaN;
	const s = sorted(xs);
	const h = (s.length - 1) * q;
	const lo = Math.floor(h);
	const hi = Math.ceil(h);
	return s[lo] + (h - lo) * (s[hi] - s[lo]);
}

export function median(xs: ArrayLike<number>): number {
	return quantile(xs, 0.5);
}
