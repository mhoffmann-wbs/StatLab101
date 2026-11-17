export const SIGMA = 8; // known standard deviation of the fill volume (ml)

export interface Params {
	values: number[];
	mu: number; // candidate
	lo: number;
	hi: number;
}

export const python = ({ values, mu, lo, hi }: Params) => {
	const data = `[${values.map((v) => v.toFixed(1)).join(', ')}]`;
	return `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
from scipy.optimize import minimize_scalar

x = np.array(${data})   # fill volumes in ml
sigma = ${SIGMA}                # known standard deviation

def log_lik(mu):
    # sum of log f(x_i | mu): the log of the product of the densities
    return stats.norm.logpdf(x, loc=mu, scale=sigma).sum()

mu = ${mu}                   # candidate value
print(f"log L({mu}) = {log_lik(mu):.2f}")
print(f"L({mu}) = {np.exp(log_lik(mu)):.3e}")

# 1) Grid search over mu
grid = np.arange(${lo}, ${hi} + 0.01, 0.01)
ll = np.array([log_lik(m) for m in grid])
best = grid[ll.argmax()]
print(f"grid maximum: {best:.2f}   sample mean: {x.mean():.2f}")

# 2) Numerical optimiser on the negative log-likelihood
res = minimize_scalar(lambda m: -log_lik(m), bounds=(${lo}, ${hi}), method="bounded")
print(f"optimiser: {res.x:.2f}")

# Approximate 95 % interval: where log L is at most 1.92 below the maximum
inside = grid[ll >= ll.max() - 1.92]
half = 1.96 * sigma / np.sqrt(len(x))
print(f"likelihood interval: [{inside.min():.2f}, {inside.max():.2f}]")
print(f"x-bar +- 1.96 sigma/sqrt(n): [{x.mean() - half:.2f}, {x.mean() + half:.2f}]")

plt.plot(grid, ll, color="tab:blue")
plt.axvspan(inside.min(), inside.max(), color="tab:blue", alpha=0.15, label="log L within 1.92 of max")
plt.axvline(best, color="black", linestyle="--", label="maximum")
plt.plot([mu], [log_lik(mu)], "o", color="tab:orange", label="candidate")
plt.ylim(ll.max() - 25, ll.max() + 2)
plt.xlabel("mu (ml)")
plt.ylabel("log-likelihood")
plt.legend()
plt.show()
`;
};
