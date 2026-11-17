export interface Params {
	rho: number;
	effect: number;
	n: number;
	seed: number;
}

export const python = ({ rho, effect, n, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
rho = ${rho}        # correlation between before (x) and during (y)
effect = ${effect}     # true effect of B (minutes per week)
n = ${n}          # users per group
mu, sigma = 60, 20  # minutes per week, same distribution before and during

# Per user: x = before the test, y = during the test (correlation rho)
z1, z2 = rng.standard_normal(2 * n), rng.standard_normal(2 * n)
x = mu + sigma * z1
y = mu + sigma * (rho * z1 + np.sqrt(1 - rho**2) * z2)
group_b = np.arange(2 * n) >= n          # first n users are A, the rest B
y = y + effect * group_b


def welch(v):
    """Welch t-test on B - A with a 95% confidence interval."""
    a, b = v[~group_b], v[group_b]
    va, vb = a.var(ddof=1) / n, b.var(ddof=1) / n
    se = np.sqrt(va + vb)
    df = (va + vb) ** 2 / (va**2 / (n - 1) + vb**2 / (n - 1))
    diff = b.mean() - a.mean()
    t_crit = stats.t.ppf(0.975, df)
    p = stats.ttest_ind(b, a, equal_var=False).pvalue
    return diff, diff - t_crit * se, diff + t_crit * se, p


# CUPED: one theta from the pooled data of both groups
theta = np.cov(x, y)[0, 1] / x.var(ddof=1)
y_cuped = y - theta * (x - x.mean())

for name, v in [("raw  ", y), ("CUPED", y_cuped)]:
    diff, lo, hi, p = welch(v)
    print(f"{name}: B - A = {diff:+.2f}, 95% CI [{lo:+.2f}, {hi:+.2f}], p = {p:.4f}")

r = np.corrcoef(x, y)[0, 1]
print(f"theta = {theta:.3f}, r = {r:.3f}, variance reduction = {r**2:.1%}")
print(f"variance ratio (CUPED / raw) = {y_cuped.var(ddof=1) / y.var(ddof=1):.3f}")

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4), sharey=True)
k = min(n, 200)  # thin out the plot
for ax, v, title in [(ax1, y, "before vs during"), (ax2, y_cuped, "after CUPED adjustment")]:
    ax.scatter(x[:k], v[:k], s=8, alpha=0.5, label="A")
    ax.scatter(x[n : n + k], v[n : n + k], s=8, alpha=0.5, label="B")
    ax.set_xlabel("minutes before the test")
    ax.set_title(title)
xs = np.array([x.min(), x.max()])
ax1.plot(xs, y.mean() + theta * (xs - x.mean()), color="black", label=f"theta = {theta:.2f}")
ax1.set_ylabel("minutes during the test")
ax1.legend()
plt.show()
`;
