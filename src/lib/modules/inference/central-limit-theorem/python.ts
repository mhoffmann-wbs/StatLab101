import type { PopId } from './populations.ts';

export interface Params {
	pop: PopId;
	n: number;
	seed: number;
}

const draw: Record<PopId, { code: string; mu: string; sigma: string; label: string }> = {
	uniform: {
		code: 'rng.uniform(0, 10, size=shape)',
		mu: '5.0',
		sigma: '10 / np.sqrt(12)',
		label: 'uniform on [0, 10]'
	},
	skewed: {
		code: 'rng.exponential(scale=2.0, size=shape)',
		mu: '2.0',
		sigma: '2.0',
		label: 'exponential (rate 0.5)'
	},
	bimodal: {
		code: 'rng.normal(np.where(rng.random(shape) < 0.5, 3, 9), 0.8)',
		mu: '6.0',
		sigma: 'np.sqrt(0.8**2 + 3.0**2)',
		label: '50/50 mixture of N(3, 0.8) and N(9, 0.8)'
	},
	die: {
		code: 'rng.integers(1, 7, size=shape)',
		mu: '3.5',
		sigma: 'np.sqrt(35 / 12)',
		label: 'one fair die'
	}
};

export const python = ({ pop, n, seed }: Params) => {
	const d = draw[pop];
	return `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import norm, skew

rng = np.random.default_rng(seed=${seed})
n = ${n}  # sample size

# Population: ${d.label}, with known mean and standard deviation
mu = ${d.mu}
sigma = ${d.sigma}

# Draw 1 000 samples of size n and take the mean of each
shape = (1000, n)
means = ${d.code}.mean(axis=1)

print(f"mean of the means: {means.mean():.3f}   (mu = {mu:.3f})")
print(f"sd of the means:   {means.std(ddof=1):.3f}   (sigma / sqrt(n) = {sigma / np.sqrt(n):.3f})")
print(f"skewness of the means: {skew(means):.2f}")

# Histogram of the means with the normal curve N(mu, sigma / sqrt(n))
se = sigma / np.sqrt(n)
plt.hist(means, bins=40, density=True, alpha=0.6, label=f"sample means (n = {n})")
xs = np.linspace(means.min(), means.max(), 400)
plt.plot(xs, norm.pdf(xs, mu, se), label="normal curve")
plt.axvline(mu, color="grey", linestyle="--", label="mu")
plt.xlabel("sample mean")
plt.legend()
plt.show()
`;
};
