export interface Params {
	rateA: number;
	uplift: number; // relative, e.g. 0.1 for +10 %
	perDay: number;
	days: number;
	priorA: number;
	priorB: number;
	seed: number;
}

export const python = ({
	rateA,
	uplift,
	perDay,
	days,
	priorA,
	priorB,
	seed
}: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
rate_a = ${rateA}                 # true conversion rate of A (unknown in a real test)
uplift = ${uplift}                  # true relative uplift of B
rate_b = rate_a * (1 + uplift)
per_day = ${perDay}                 # visitors per variant and day
days = ${days}
prior_a, prior_b = ${priorA}, ${priorB}   # Beta prior; (1, 1) is flat

# Conversions per day, then totals so far
x_a = rng.binomial(per_day, rate_a, size=days).sum()
x_b = rng.binomial(per_day, rate_b, size=days).sum()
n = per_day * days

# Conjugate update: Beta(a, b) prior + x conversions in n visitors -> Beta(a + x, b + n - x)
post_a = (prior_a + x_a, prior_b + n - x_a)
post_b = (prior_a + x_b, prior_b + n - x_b)

# Monte Carlo: draw many pairs (p_A, p_B) from the two posteriors
draws = np.random.default_rng(1)
p_a = draws.beta(*post_a, size=20_000)
p_b = draws.beta(*post_b, size=20_000)
rel_uplift = (p_b - p_a) / p_a

prob_b_better = (p_b > p_a).mean()
low, high = np.percentile(rel_uplift, [2.5, 97.5])
expected_loss = np.maximum(p_a - p_b, 0).mean()   # what you give up on average by choosing B

# For comparison: two-sided z-test with a pooled rate
rate_pool = (x_a + x_b) / (2 * n)
z = (x_b / n - x_a / n) / np.sqrt(rate_pool * (1 - rate_pool) * 2 / n)
p_value = 2 * stats.norm.sf(abs(z))

print(f"A: {x_a} / {n} conversions, posterior mean {stats.beta.mean(*post_a):.2%}")
print(f"B: {x_b} / {n} conversions, posterior mean {stats.beta.mean(*post_b):.2%}")
print(f"P(B > A) = {prob_b_better:.1%}")
print(f"95% credible interval of the relative uplift: {low:+.1%} to {high:+.1%}")
print(f"Expected loss of choosing B: {expected_loss * 100:.3f} percentage points")
print(f"z-test p-value (two-sided): {p_value:.4f}")

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4))

lo = max(0, min(stats.beta.mean(*post_a) - 5 * stats.beta.std(*post_a),
                stats.beta.mean(*post_b) - 5 * stats.beta.std(*post_b)))
hi = min(1, max(stats.beta.mean(*post_a) + 5 * stats.beta.std(*post_a),
                stats.beta.mean(*post_b) + 5 * stats.beta.std(*post_b)))
xs = np.linspace(lo, hi, 400)
ax1.plot(xs, stats.beta.pdf(xs, *post_a), label="A")
ax1.plot(xs, stats.beta.pdf(xs, *post_b), label="B")
ax1.set_xlabel("conversion rate")
ax1.set_ylabel("posterior density")
ax1.legend()

edges = np.linspace(*np.percentile(rel_uplift, [0.5, 99.5]), 50)
ax2.hist(rel_uplift, bins=edges, alpha=0.7)
ax2.axvline(0, color="black", linestyle="--")
ax2.axvspan(low, high, alpha=0.15, label="95% credible interval")
ax2.set_xlabel("relative uplift (B - A) / A")
ax2.legend()
plt.show()
`;
