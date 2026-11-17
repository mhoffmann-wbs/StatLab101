export interface Params {
	n: number;
	total: number;
	seed: number;
}

export const python = ({ n, total, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import norm, t

n = ${n}            # sample size
df = n - 1        # degrees of freedom
reps = ${total}     # number of samples drawn so far (the UI shows the same count)

# Theory: two-sided 95 % critical value and tail beyond +/-1.96
t_crit = t.ppf(0.975, df)
tail = 2 * t.sf(1.96, df)
print(f"t_crit (df={df}) = {t_crit:.3f}  vs  z_crit = {norm.ppf(0.975):.3f}")
print(f"P(|T| > 1.96) = {tail:.2%}  instead of 5 %")

# Simulation: samples of size n from a normal population (mu = 0, sigma = 1)
rng = np.random.default_rng(seed=${seed})
x = rng.normal(0, 1, size=(reps, n))
xbar = x.mean(axis=1)
s = x.std(axis=1, ddof=1)           # estimated SD, different in every sample

z = xbar / (1 / np.sqrt(n))         # sigma known
tv = xbar / (s / np.sqrt(n))        # sigma estimated by s
print(f"share |z| > 1.96: {np.mean(np.abs(z) > 1.96):.2%}")
print(f"share |t| > 1.96: {np.mean(np.abs(tv) > 1.96):.2%}")

# Plot: histogram of t with the t(df) curve and the normal curve
grid = np.linspace(-6, 6, 600)
plt.hist(tv, bins=np.arange(-6, 6.25, 0.25), density=True, alpha=0.4, label="simulated t")
plt.plot(grid, t.pdf(grid, df), label=f"t({df})")
plt.plot(grid, norm.pdf(grid), label="normal")
plt.axvline(1.96, color="gray", linestyle="--")
plt.axvline(-1.96, color="gray", linestyle="--")
plt.xlim(-6, 6)
plt.xlabel("standardised sample mean")
plt.ylabel("density")
plt.legend()
plt.show()
`;
