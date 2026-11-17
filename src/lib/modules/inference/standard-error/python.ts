export interface Params {
	n: number;
	seed: number;
}

export const python = ({ n, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt

# The population: delivery times (minutes) of 5 000 orders, right-skewed
pop_rng = np.random.default_rng(seed=777)
population = 20 + pop_rng.gamma(shape=2, scale=6, size=5000)
mu, sigma = population.mean(), population.std()      # parameters (fixed)

rng = np.random.default_rng(seed=${seed})
n = ${n}                                                # sample size

# One sample: the SD describes the deliveries, the SE describes the mean
sample = rng.choice(population, size=n)
s = sample.std(ddof=1)
print(f"sample: mean = {sample.mean():.2f}, SD s = {s:.2f}, SE s/sqrt(n) = {s / np.sqrt(n):.2f}")

# 1 000 samples of size n
samples = rng.choice(population, size=(1000, n))
means = samples.mean(axis=1)
print(f"average s over the samples:      {samples.std(axis=1, ddof=1).mean():.2f}   (sigma = {sigma:.2f})")
print(f"sd of the 1 000 sample means:    {means.std(ddof=1):.2f}")
print(f"theory sigma / sqrt(n):          {sigma / np.sqrt(n):.2f}")

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))
ax1.hist(means, bins=30, color="C0", alpha=0.8)
ax1.axvline(mu, color="grey", linestyle="--", label="mu")
ax1.set_xlabel(f"sample mean (n = {n})")
ax1.legend()

ns = np.unique(np.geomspace(2, 1000, 60).astype(int))
ax2.plot(ns, np.full(len(ns), sigma), color="C1", label="SD: sigma")
ax2.plot(ns, sigma / np.sqrt(ns), color="C0", label="SE: sigma / sqrt(n)")
ax2.axvline(n, color="grey", linestyle=":")
ax2.set_xscale("log")
ax2.set_xlabel("sample size n")
ax2.set_ylabel("minutes")
ax2.legend()
plt.tight_layout()
plt.show()
`;
