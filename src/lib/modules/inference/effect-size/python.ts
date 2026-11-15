export interface Params {
	d: number;
	n: number;
	seed: number;
}

export const python = ({ d, n, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
n = ${n}                 # users per version
d_true = ${d}            # true effect: (mean B - mean A) / sd
sd = 20                  # minutes per day, the same in both versions
mean_a = 60
mean_b = mean_a + d_true * sd

a = rng.normal(mean_a, sd, n)
b = rng.normal(mean_b, sd, n)

# Observed Cohen's d with the pooled standard deviation (effect = B - A)
pooled = np.sqrt(((n - 1) * a.var(ddof=1) + (n - 1) * b.var(ddof=1)) / (2 * n - 2))
d_obs = (b.mean() - a.mean()) / pooled

# Welch t-test: does the difference stand out from chance?
t, p = stats.ttest_ind(b, a, equal_var=False)

print(f"mean A = {a.mean():.1f} min, mean B = {b.mean():.1f} min, difference = {b.mean() - a.mean():+.2f} min")
print(f"observed d = {d_obs:.2f}   Welch p-value = {p:.4g}")

# What the true d means (two normal curves with equal sd)
overlap = 2 * stats.norm.cdf(-abs(d_true) / 2)       # shared area of the two curves
superiority = stats.norm.cdf(d_true / np.sqrt(2))    # P(random B > random A)
u3 = stats.norm.cdf(d_true)                          # share of B above the mean of A
print(f"true d = {d_true}: overlap = {overlap:.1%}, P(B > A) = {superiority:.1%}, U3 = {u3:.1%}")

x = np.linspace(-10, 140, 600)
fa = stats.norm.pdf(x, mean_a, sd)
fb = stats.norm.pdf(x, mean_b, sd)
plt.plot(x, fa, label="A")
plt.plot(x, fb, label="B")
plt.fill_between(x, np.minimum(fa, fb), color="gray", alpha=0.4, label=f"overlap {overlap:.0%}")
plt.xlabel("minutes per day in the app")
plt.ylabel("density")
plt.legend()
plt.show()
`;
