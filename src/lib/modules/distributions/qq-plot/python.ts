import type { Shape } from './shapes.ts';
import { D, MEAN, SD } from './shapes.ts';

export interface Params {
	shape: Shape;
	strength: number;
	n: number;
	envelope: boolean;
	seed: number;
}

const targets: Record<Shape, string> = {
	normal: `target = z                                  # normal: nothing to blend in`,
	skewed: `target = stats.expon.ppf(u) - 1             # exponential, shifted to mean 0 (sd 1)`,
	heavy: `target = stats.t.ppf(u, df=3) / np.sqrt(3)  # t with 3 df, scaled to sd 1`,
	light: `target = np.sqrt(3) * (2 * u - 1)           # uniform with mean 0 and sd 1`,
	bimodal: `d = ${D}                                    # two peaks at -d and +d
s = np.sqrt(1 - d**2)
grid = np.linspace(-4, 4, 2001)
cdf = 0.5 * stats.norm.cdf(grid, -d, s) + 0.5 * stats.norm.cdf(grid, d, s)
target = np.interp(u, cdf, grid)            # invert the mixture's cdf numerically`
};

export const python = ({ shape, strength, n, envelope, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
n = ${n}
strength = ${strength}                  # 0 = normal, 1 = fully "${shape}"

# Blend the quantile functions of the normal and the target shape, then draw via uniform u.
u = rng.random(n)
z = stats.norm.ppf(u)
${targets[shape]}
x = ${MEAN} + ${SD} * ((1 - strength) * z + strength * target)

# Q-Q plot: the i-th smallest value against the normal quantile at (i - 0.5) / n
sample = np.sort(x)
theoretical = stats.norm.ppf((np.arange(1, n + 1) - 0.5) / n)
# Reference line through the quartiles
q1, q3 = np.percentile(x, [25, 75])
z1, z3 = stats.norm.ppf([0.25, 0.75])
slope = (q3 - q1) / (z3 - z1)
intercept = q1 - slope * z1
print(f"reference line: value = {intercept:.1f} + {slope:.1f} * z")
print(f"mean = {x.mean():.1f}, sd = {x.std(ddof=1):.1f}, skewness = {stats.skew(x):.2f}")

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))
ax1.hist(x, bins=30, density=True, alpha=0.6, label="sample")
grid_x = np.linspace(x.min(), x.max(), 300)
ax1.plot(grid_x, stats.norm.pdf(grid_x, x.mean(), x.std(ddof=1)), color="C1", label="fitted normal")
ax1.set_xlabel("value")
ax1.legend()
${
	envelope
		? `
# Band: where 95 % of the points of normal samples of size n fall, rank by rank
sims = np.sort(rng.normal(size=(200, n)), axis=1)
lo, hi = np.percentile(sims, [2.5, 97.5], axis=0)
ax2.fill_between(theoretical, intercept + slope * lo, intercept + slope * hi, alpha=0.2, label="normal data")
`
		: ''
}
ax2.scatter(theoretical, sample, s=10, label="data")
ax2.plot(theoretical, intercept + slope * theoretical, color="C1", label="reference line")
ax2.set_xlabel("normal quantile z")
ax2.set_ylabel("sorted values")
ax2.legend()
plt.show()

# A similar plot in one line (slightly different plotting positions): statsmodels.api.qqplot(x, line="q")
`;
