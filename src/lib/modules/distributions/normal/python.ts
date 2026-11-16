export interface Params {
	mu: number;
	sigma: number;
	mode: 'between' | 'below' | 'above';
	a: number;
	b: number;
	band: 0 | 1 | 2 | 3;
	seed: number;
}

export const python = ({ mu, sigma, mode, a, b, band, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import norm

mu = ${mu}        # mean height (cm)
sigma = ${sigma}       # standard deviation (cm)
a, b = ${a}, ${b}  # limits for the probability
mode = "${mode}"  # "below" uses a, "above" uses b, "between" uses both
k = ${band}           # band mu +/- k*sigma (0 = off)

height = norm(mu, sigma)

# z-scores: how many standard deviations a limit is from the mean
z_a = (a - mu) / sigma
z_b = (b - mu) / sigma
print(f"z_a = {z_a:.2f}, z_b = {z_b:.2f}")

# Probability as an area under the curve: Phi(z_b) - Phi(z_a)
if mode == "below":
    p = height.cdf(a)
elif mode == "above":
    p = height.sf(b)
else:
    p = height.cdf(b) - height.cdf(a)
print(f"P({mode}) = {p:.4f}")
# Same value on the standard normal scale
if mode == "below":
    print(f"standard normal: {norm.cdf(z_a):.4f}")
elif mode == "above":
    print(f"standard normal: {norm.sf(z_b):.4f}")
else:
    print(f"standard normal: {norm.cdf(z_b) - norm.cdf(z_a):.4f}")

# 68-95-99.7 rule: exact shares within mu +/- k*sigma
for j in (1, 2, 3):
    share = height.cdf(mu + j * sigma) - height.cdf(mu - j * sigma)
    print(f"within +/-{j} sigma: {share:.4f}")

# Draw 1 000 people and compare the sample with the curve
rng = np.random.default_rng(seed=${seed})
people = rng.normal(mu, sigma, 1000)
if k > 0:
    inside = np.mean(np.abs(people - mu) <= k * sigma)
    theory = norm.cdf(k) - norm.cdf(-k)
    print(f"share within +/-{k} sigma: sample {inside:.3f}, theory {theory:.3f}")

# Plot: histogram of the sample and the density curve
xs = np.linspace(120, 225, 500)
plt.hist(people, bins=np.arange(120, 225, 2.5), density=True, alpha=0.4)
plt.plot(xs, height.pdf(xs))
lo, hi = {"below": (-np.inf, a), "above": (b, np.inf)}.get(mode, (a, b))
mask = (xs >= lo) & (xs <= hi)
plt.fill_between(xs[mask], height.pdf(xs[mask]), alpha=0.4, label=f"P = {p:.3f}")
plt.xlabel("height (cm)")
plt.ylabel("density")
plt.legend()
plt.show()
`;

export interface ScoresParams {
	mu: number;
	sigma: number;
	x: number;
}

export const pythonScores = ({ mu, sigma, x }: ScoresParams) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import norm

mu = ${mu}        # mean of the score scale
sigma = ${sigma}      # standard deviation of the score scale
x = ${x}        # the score to look at

scores = norm(mu, sigma)

# Standardise: how many standard deviations is x from the mean?
z = (x - mu) / sigma
below = norm.cdf(z)   # same as scores.cdf(x)
above = norm.sf(z)    # 1 - cdf, keeps precision for tiny tails
print(f"z = {z:.2f}")
print(f"share below: {below:.4%}  (percentile {100 * below:.1f})")
print(f"share at or above: {above:.4%}")
print(f"about 1 in {1 / above:,.0f} score this high or higher")

# Going back: which score belongs to a given z or percentile?
print(f"z = 2 -> score {mu + 2 * sigma:.1f}")
print(f"97.5th percentile -> score {scores.ppf(0.975):.1f}")

# Plot the score curve with the area below x shaded, z on a second axis
xs = np.linspace(mu - 4 * sigma, mu + 4 * sigma, 500)
fig, ax = plt.subplots()
ax.plot(xs, scores.pdf(xs))
mask = xs <= x
ax.fill_between(xs[mask], scores.pdf(xs[mask]), alpha=0.4, label=f"below: {below:.1%}")
ax.axvline(x, linestyle="--")
ax.set_xlabel("score")
ax.set_ylabel("density")
ax.legend()
top = ax.secondary_xaxis("top", functions=(lambda s: (s - mu) / sigma, lambda z: mu + sigma * z))
top.set_xlabel("z")
plt.show()
`;
