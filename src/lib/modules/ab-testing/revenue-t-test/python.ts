export interface Params {
	ratePct: number;
	sigma: number;
	n: number;
	aov: number;
	upliftPct: number;
	seed: number;
}

export const python = ({ ratePct, sigma, n, aov, upliftPct, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
c = ${ratePct / 100}          # conversion rate (same in A and B)
sigma = ${sigma}       # spread of the log order value
n = ${n}            # users per group
aov_a = ${aov}        # average order value A (EUR)
aov_b = aov_a * (1 + ${upliftPct} / 100)  # average order value B


def revenue_per_user(aov, size):
    """Revenue per user: 0 for non-buyers, lognormal order value for buyers."""
    mu = np.log(aov) - sigma**2 / 2  # makes the mean order value equal aov
    buys = rng.random(size) < c
    revenue = np.zeros(size)
    revenue[buys] = rng.lognormal(mu, sigma, buys.sum())
    return revenue


a = revenue_per_user(aov_a, n)
b = revenue_per_user(aov_b, n)
print(f"mean A = {a.mean():.3f}, mean B = {b.mean():.3f}, median A = {np.median(a):.2f}")

# Welch t-test (unequal variances), effect = B - A
res = stats.ttest_ind(b, a, equal_var=False)
va, vb = a.var(ddof=1) / n, b.var(ddof=1) / n
se = np.sqrt(va + vb)
df = (va + vb) ** 2 / (va**2 / (n - 1) + vb**2 / (n - 1))
diff = b.mean() - a.mean()
t_crit = stats.t.ppf(0.975, df)
print(f"difference = {diff:.3f}, 95% CI = [{diff - t_crit * se:.3f}, {diff + t_crit * se:.3f}]")
print(f"t = {res.statistic:.3f}, df = {df:.1f}, p = {res.pvalue:.4f}")

# Check by repetition: 1000 A/A experiments (no true difference)
ts, ps = [], []
for _ in range(1000):
    r = stats.ttest_ind(revenue_per_user(aov_a, n), revenue_per_user(aov_a, n), equal_var=False)
    ts.append(r.statistic)
    ps.append(r.pvalue)
ts, ps = np.array(ts), np.array(ps)
# runs where the test is undefined (NaN, e.g. no buyers) count as not significant
print(f"false-positive rate: {np.mean(ps < 0.05):.1%}  (should be about 5%)")

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))
ax1.hist([a[a > 0], b[b > 0]], bins=30, label=["A", "B"], alpha=0.7)
ax1.set_xlabel("order value of buyers (EUR)")
ax1.legend()
ax2.hist(ts[np.isfinite(ts)], bins=25, density=True, alpha=0.6, label="simulated t")
xs = np.linspace(-5, 5, 300)
ax2.plot(xs, stats.t.pdf(xs, 2 * n - 2), label="t distribution")
ax2.set_xlabel("Welch t (A/A experiments)")
ax2.legend()
plt.show()
`;
