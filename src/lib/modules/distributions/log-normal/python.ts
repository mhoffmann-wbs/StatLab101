export interface Params {
	g: number; // volatility in percent
	k: number;
	seed: number;
}

export const python = ({ g, k, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import lognorm

rng = np.random.default_rng(seed=${seed})
start = 100      # start capital
g = ${g / 100}      # volatility: each period's growth is uniform in [-g, +g]
k = ${k}        # number of periods
n = 2000         # number of simulated paths

# Each period multiplies the capital by 1 + r, with r uniform in [-g, +g]
factors = 1 + rng.uniform(-g, g, size=(n, k))
paths = start * np.cumprod(factors, axis=1)
final = paths[:, -1]

# The log turns the product into a sum -> roughly normal
logs = np.log(final)
mu, sigma = logs.mean(), logs.std(ddof=1)
print(f"mean of the logs mu = {mu:.3f}, sd of the logs sigma = {sigma:.3f}")

# scipy's parametrisation: s = sigma, scale = exp(mu)
fit = lognorm(s=sigma, scale=np.exp(mu))
print(f"mean   = {final.mean():.1f}  (fit: {fit.mean():.1f}, exp(mu + sigma^2/2))")
print(f"median = {np.median(final):.1f}  (fit: {fit.median():.1f}, exp(mu))")
print(f"share below the start value: {np.mean(final < start):.1%}")

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.5))

hi = np.quantile(final, 0.99)
ax1.hist(final, bins=40, range=(0, hi), density=True, alpha=0.7)
x = np.linspace(0.01, hi, 300)
ax1.plot(x, fit.pdf(x), color="C1")
ax1.axvline(final.mean(), color="gray", ls="--", label="mean")
ax1.axvline(np.median(final), color="black", ls=":", label="median")
ax1.set(title="Final value", xlabel="value")
ax1.legend()

ax2.hist(logs, bins=40, density=True, alpha=0.7)
z = np.linspace(logs.min(), logs.max(), 300)
ax2.plot(z, np.exp(-0.5 * ((z - mu) / sigma) ** 2) / (sigma * np.sqrt(2 * np.pi)), color="C1")
ax2.set(title="log(final value)", xlabel="log(value)")
plt.tight_layout()
plt.show()
`;
