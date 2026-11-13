export interface Params {
	rate: number;
	n: number;
	diffPp: number;
	alternative: 'two-sided' | 'greater';
	alpha: number;
	seed: number;
	sims: number;
}

export const python = ({
	rate,
	n,
	diffPp,
	alternative,
	alpha,
	seed,
	sims
}: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import norm

p = ${rate}               # baseline conversion rate (same in A and B under H0)
n = ${n}               # users per group
observed = ${diffPp} / 100  # observed difference B - A
alternative = "${alternative}"
alpha = ${alpha}

# Theory: under H0 the difference is approximately Normal(0, SE0)
se0 = np.sqrt(2 * p * (1 - p) / n)
z = observed / se0
if alternative == "two-sided":
    p_value = 2 * norm.sf(abs(z))
    z_crit = norm.ppf(1 - alpha / 2)
else:
    p_value = norm.sf(z)
    z_crit = norm.ppf(1 - alpha)

print(f"SE0 = {se0:.4%}, z = {z:.3f}")
print(f"Calculated p-value: {p_value:.2%}  (critical |z| = {z_crit:.3f})")
print("significant" if p_value < alpha else "not significant", f"at alpha = {alpha}")

# Simulation: many A/A tests where both groups convert at rate p
rng = np.random.default_rng(seed=${seed})
n_sims = ${Math.max(sims, 1000)}
conv_a = rng.binomial(n, p, n_sims)
conv_b = rng.binomial(n, p, n_sims)
diffs = (conv_b - conv_a) / n  # observed B - A in each A/A test

if alternative == "two-sided":
    extreme = np.abs(diffs) >= abs(observed)
else:
    extreme = diffs >= observed
print(f"Simulated: {extreme.mean():.2%} of {n_sims} A/A tests were at least this extreme")

plt.hist(diffs * 100, bins=40, density=True, alpha=0.6, label="simulated A/A tests")
xs = np.linspace(-4.5 * se0, 4.5 * se0, 400) * 100
plt.plot(xs, norm.pdf(xs, 0, se0 * 100), label="null distribution")
plt.axvline(observed * 100, color="black", label="observed")
plt.xlabel("difference B - A (percentage points)")
plt.legend()
plt.show()
`;
