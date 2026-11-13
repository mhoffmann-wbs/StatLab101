export interface Params {
	mu1: number;
	sigma: number;
	n: number;
	alpha: number;
	alternative: 'two-sided' | 'less';
	seed: number;
}

export const python = ({ mu1, sigma, n, alpha, alternative, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import norm

mu0 = 500          # H0: mean loaf weight in grams
mu1 = ${mu1}        # true mean in the H1 world
sigma = ${sigma}         # known standard deviation (grams)
n = ${n}            # loaves per test
alpha = ${alpha}
alternative = "${alternative}"

# Sampling distribution of the sample mean: Normal(mu, sigma / sqrt(n))
se = sigma / np.sqrt(n)
if alternative == "less":
    crit = norm.ppf(alpha, mu0, se)  # reject H0 if x_bar < crit
    beta = norm.sf(crit, mu1, se)    # H1 world, but x_bar did not fall below crit
    crits = [crit]
else:
    lo, hi = norm.ppf([alpha / 2, 1 - alpha / 2], mu0, se)
    beta = norm.cdf(hi, mu1, se) - norm.cdf(lo, mu1, se)
    crits = [lo, hi]
power = 1 - beta

print(f"SE = {se:.3f} g, critical value(s) of x_bar: {np.round(crits, 2)}")
print(f"alpha = {alpha:.3f}, beta = {beta:.3f}, power = {power:.3f}")

# Simulation: 10 000 tests in each world, one z-test per test
rng = np.random.default_rng(seed=${seed})
n_sims = 10_000
xbar0 = rng.normal(mu0, sigma, (n_sims, n)).mean(axis=1)  # H0 world
xbar1 = rng.normal(mu1, sigma, (n_sims, n)).mean(axis=1)  # H1 world

def reject(xbar):
    z = (xbar - mu0) / se
    p = norm.cdf(z) if alternative == "less" else 2 * norm.sf(np.abs(z))
    return p < alpha

print(f"simulated alpha = {reject(xbar0).mean():.3f} (calculated {alpha:.3f})")
print(f"simulated power = {reject(xbar1).mean():.3f} (calculated {power:.3f})")

# The two-curve picture
xs = np.linspace(470, 520, 500)
plt.plot(xs, norm.pdf(xs, mu0, se), label="H0 world")
plt.plot(xs, norm.pdf(xs, mu1, se), label="H1 world")
for c in crits:
    plt.axvline(c, color="gray", linestyle="--")
plt.xlabel("sample mean (g)")
plt.legend()
plt.show()
`;
