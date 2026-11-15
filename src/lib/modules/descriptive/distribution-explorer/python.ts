import type { Shape } from './shapes.ts';
import { PARAMS, MEAN, SD } from './shapes.ts';

export interface Params {
	shape: Shape;
	n: number;
	seed: number;
}

const gen: Record<Shape, string> = {
	uniform: `half = sd * np.sqrt(12) / 2          # uniform on [mean - half, mean + half]
sample = rng.uniform(mean - half, mean + half, n)
xs = np.linspace(mean - half, mean + half, 200)
density = np.full_like(xs, 1 / (2 * half))`,
	normal: `sample = rng.normal(mean, sd, n)
xs = np.linspace(0, 1000, 400)
density = stats.norm.pdf(xs, mean, sd)`,
	skewed: `base = mean - sd                     # base traffic plus an exponential surplus
sample = base + rng.exponential(sd, n)
xs = np.linspace(base, 1400, 400)
density = stats.expon.pdf(xs, loc=base, scale=sd)`,
	bimodal: `sep = ${PARAMS.SEP}                         # two peaks at mean -/+ sep
spread = np.sqrt(sd**2 - sep**2)      # keeps the overall sd at 150
centres = np.where(rng.random(n) < 0.5, mean - sep, mean + sep)
sample = rng.normal(centres, spread)
xs = np.linspace(0, 1000, 400)
density = 0.5 * stats.norm.pdf(xs, mean - sep, spread) + 0.5 * stats.norm.pdf(xs, mean + sep, spread)`
};

export const python = ({ shape, n, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
n = ${n}                       # number of days
mean, sd = ${MEAN}, ${SD}          # every shape is built to have this mean and sd

# Shape: ${shape}
${gen[shape]}

q25, q75 = np.percentile(sample, [25, 75])
print(f"mean     = {sample.mean():.1f}")
print(f"median   = {np.median(sample):.1f}")
print(f"sd       = {sample.std(ddof=1):.1f}")
print(f"IQR      = {q75 - q25:.1f}")
print(f"skewness = {stats.skew(sample):.2f}")
print(f"min/max  = {sample.min():.0f} / {sample.max():.0f}")

plt.hist(sample, bins=np.arange(0, 1425, 25), density=True, alpha=0.6, label="sample")
plt.plot(xs, density, color="grey", label="theoretical density")
plt.axvline(sample.mean(), color="C1", label="mean")
plt.axvline(np.median(sample), color="C2", linestyle="--", label="median")
plt.xlabel("daily visitors")
plt.ylabel("density")
plt.legend()
plt.show()
`;
