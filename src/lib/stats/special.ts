// Special functions underlying the distributions. Accuracy targets double precision
// (checked against SciPy fixtures in __fixtures__/scipy.json).

const LANCZOS = [
	0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
	-176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
	1.5056327351493116e-7
];

/** ln Γ(x) for x > 0 (Lanczos approximation, g = 7). */
export function lgamma(x: number): number {
	if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
	x -= 1;
	let a = LANCZOS[0];
	for (let i = 1; i < 9; i++) a += LANCZOS[i] / (x + i);
	const t = x + 7.5;
	return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

/** ln of the binomial coefficient C(n, k). */
export function lchoose(n: number, k: number): number {
	return lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);
}

/**
 * Lower tail of the standard normal, Φ(−|z|), computed directly so tiny tail areas keep
 * full relative precision: West's (2005) rational approximation in the body, and the
 * continued fraction for Mills' ratio φ(x) / (x + 1/(x + 2/(x + 3/(x + …)))) in the far tail.
 */
function normalTail(z: number): number {
	const x = Math.abs(z);
	if (x > 38.5) return 0;
	const e = Math.exp((-x * x) / 2);
	if (x >= 2) {
		let cf = x;
		for (let k = 120; k >= 1; k--) cf = x + k / cf;
		return e / Math.sqrt(2 * Math.PI) / cf;
	}
	let n = 3.52624965998911e-2 * x + 0.700383064443688;
	n = n * x + 6.37396220353165;
	n = n * x + 33.912866078383;
	n = n * x + 112.079291497871;
	n = n * x + 221.213596169931;
	n = n * x + 220.206867912376;
	let d = 8.83883476483184e-2 * x + 1.75566716318264;
	d = d * x + 16.064177579207;
	d = d * x + 86.7807322029461;
	d = d * x + 296.564248779674;
	d = d * x + 637.333633378831;
	d = d * x + 793.826512519948;
	d = d * x + 440.413735824752;
	return (e * n) / d;
}

/** Standard normal CDF Φ(z). */
export function normalCdfStd(z: number): number {
	const tail = normalTail(z);
	return z > 0 ? 1 - tail : tail;
}

/** Standard normal survival function 1 − Φ(z), precise in the upper tail. */
export function normalSfStd(z: number): number {
	const tail = normalTail(z);
	return z > 0 ? tail : 1 - tail;
}

const A = [
	-3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2,
	-3.066479806614716e1, 2.506628277459239
];
const B = [
	-5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1,
	-1.328068155288572e1
];
const C = [
	-7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734,
	4.374664141464968, 2.938163982698783
];
const D = [7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];

/** Standard normal quantile Φ⁻¹(p) (Acklam's algorithm + one Halley refinement step). */
export function normalQuantileStd(p: number): number {
	if (p <= 0) return -Infinity;
	if (p >= 1) return Infinity;
	const pLow = 0.02425;
	let x: number;
	if (p < pLow) {
		const q = Math.sqrt(-2 * Math.log(p));
		x =
			(((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5]) /
			((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1);
	} else if (p <= 1 - pLow) {
		const q = p - 0.5;
		const r = q * q;
		x =
			((((((A[0] * r + A[1]) * r + A[2]) * r + A[3]) * r + A[4]) * r + A[5]) * q) /
			(((((B[0] * r + B[1]) * r + B[2]) * r + B[3]) * r + B[4]) * r + 1);
	} else {
		const q = Math.sqrt(-2 * Math.log(1 - p));
		x =
			-(((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5]) /
			((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1);
	}
	// Refine against the precise CDF; for the upper half use the survival function to avoid cancellation.
	const e = p < 0.5 ? normalCdfStd(x) - p : 1 - p - normalSfStd(x);
	const u = e * Math.sqrt(2 * Math.PI) * Math.exp((x * x) / 2);
	return x - u / (1 + (x * u) / 2);
}

const EPS = 1e-16;
const TINY = 1e-300;
const MAX_ITER = 500;

/** Continued fraction for the incomplete beta function (modified Lentz). */
function betaContinuedFraction(x: number, a: number, b: number): number {
	const qab = a + b;
	const qap = a + 1;
	const qam = a - 1;
	let c = 1;
	let d = 1 - (qab * x) / qap;
	if (Math.abs(d) < TINY) d = TINY;
	d = 1 / d;
	let h = d;
	for (let m = 1; m <= MAX_ITER; m++) {
		const m2 = 2 * m;
		let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
		d = 1 + aa * d;
		if (Math.abs(d) < TINY) d = TINY;
		c = 1 + aa / c;
		if (Math.abs(c) < TINY) c = TINY;
		d = 1 / d;
		h *= d * c;
		aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
		d = 1 + aa * d;
		if (Math.abs(d) < TINY) d = TINY;
		c = 1 + aa / c;
		if (Math.abs(c) < TINY) c = TINY;
		d = 1 / d;
		const del = d * c;
		h *= del;
		if (Math.abs(del - 1) < EPS) break;
	}
	return h;
}

/** Regularized incomplete beta function I_x(a, b). */
export function betaInc(x: number, a: number, b: number): number {
	if (x <= 0) return 0;
	if (x >= 1) return 1;
	const front = Math.exp(
		lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log1p(-x)
	);
	if (x < (a + 1) / (a + b + 2)) return (front * betaContinuedFraction(x, a, b)) / a;
	return 1 - (front * betaContinuedFraction(1 - x, b, a)) / b;
}

function gammaSeries(a: number, x: number): number {
	let sum = 1 / a;
	let del = sum;
	let ap = a;
	for (let n = 0; n < MAX_ITER; n++) {
		ap += 1;
		del *= x / ap;
		sum += del;
		if (Math.abs(del) < Math.abs(sum) * EPS) break;
	}
	return sum * Math.exp(-x + a * Math.log(x) - lgamma(a));
}

function gammaContinuedFraction(a: number, x: number): number {
	let b = x + 1 - a;
	let c = 1 / TINY;
	let d = 1 / b;
	let h = d;
	for (let i = 1; i <= MAX_ITER; i++) {
		const an = -i * (i - a);
		b += 2;
		d = an * d + b;
		if (Math.abs(d) < TINY) d = TINY;
		c = b + an / c;
		if (Math.abs(c) < TINY) c = TINY;
		d = 1 / d;
		const del = d * c;
		h *= del;
		if (Math.abs(del - 1) < EPS) break;
	}
	return Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
}

/** Regularized lower incomplete gamma P(a, x). */
export function gammaP(a: number, x: number): number {
	if (x <= 0) return 0;
	return x < a + 1 ? gammaSeries(a, x) : 1 - gammaContinuedFraction(a, x);
}

/** Regularized upper incomplete gamma Q(a, x) = 1 − P(a, x), precise in the upper tail. */
export function gammaQ(a: number, x: number): number {
	if (x <= 0) return 1;
	return x < a + 1 ? 1 - gammaSeries(a, x) : gammaContinuedFraction(a, x);
}

/**
 * Inverts an increasing CDF by bracketing + bisection. Slow-ish (~60 evaluations) but robust;
 * fine for interactive use where only a handful of quantiles are needed per update.
 */
export function invertCdf(cdf: (x: number) => number, p: number, lo: number, hi: number): number {
	while (cdf(lo) > p) lo -= 2 * Math.max(1, Math.abs(lo));
	while (cdf(hi) < p) hi += 2 * Math.max(1, Math.abs(hi));
	for (let i = 0; i < 200; i++) {
		const mid = (lo + hi) / 2;
		if (cdf(mid) < p) lo = mid;
		else hi = mid;
		if (hi - lo <= 1e-14 * Math.max(1, Math.abs(mid))) break;
	}
	return (lo + hi) / 2;
}
