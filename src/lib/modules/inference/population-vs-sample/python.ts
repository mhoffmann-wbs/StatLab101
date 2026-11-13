export interface Params {
	n: number;
	seed: number;
}

export const python = ({ n, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt

# The population: commute times (minutes) of 5 000 people, right-skewed, clipped to 3-120
pop_rng = np.random.default_rng(seed=2024)
population = np.clip(pop_rng.gamma(shape=3, scale=9, size=5000), 3, 120)
mu, sigma = population.mean(), population.std()      # parameters (fixed)

rng = np.random.default_rng(seed=${seed})
n = ${n}                                                # sample size

# One sample (with replacement)
sample = rng.choice(population, size=n)
print(f"population: mu = {mu:.2f}, sigma = {sigma:.2f}, median = {np.median(population):.2f}")
print(f"sample:     x̄  = {sample.mean():.2f}, s     = {sample.std(ddof=1):.2f}, median = {np.median(sample):.2f}")

# 1 000 samples: how much does the sample mean vary?
means = np.array([rng.choice(population, size=n).mean() for _ in range(1000)])
print(f"sd of the 1 000 sample means: {means.std(ddof=1):.2f}")
print(f"standard error sigma / sqrt(n): {sigma / np.sqrt(n):.2f}")

plt.hist(population, bins=np.arange(0, 125, 5), density=True, alpha=0.3, label="population")
plt.hist(means, bins=40, density=True, alpha=0.7, label=f"sample means (n = {n})")
plt.axvline(mu, color="grey", linestyle="--", label="mu")
plt.xlabel("commute time (minutes)")
plt.legend()
plt.show()
`;
