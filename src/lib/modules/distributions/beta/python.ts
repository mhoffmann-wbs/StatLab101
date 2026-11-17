export interface Params {
	alpha: number;
	beta: number;
	rate: number;
	successes: number;
	failures: number;
	seed: number;
}

export const python = ({
	alpha,
	beta,
	rate,
	successes,
	failures,
	seed
}: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import beta

a, b = ${alpha}, ${beta}   # prior Beta(a, b): roughly a-1 successes and b-1 failures seen so far
true_rate = ${rate}     # the real (unknown) rate that generates the data
s, f = ${successes}, ${failures}      # successes and failures observed so far (from the simulation)

prior = beta(a, b)
print(f"prior:     mean {prior.mean():.3f}, sd {prior.std():.3f}, "
      f"95% interval {prior.ppf(0.025):.3f} to {prior.ppf(0.975):.3f}")

# Conjugate update: add successes to a and failures to b
post = beta(a + s, b + f)
print(f"posterior: mean {post.mean():.3f}, sd {post.std():.3f}, "
      f"95% interval {post.ppf(0.025):.3f} to {post.ppf(0.975):.3f}")
print(f"strength a + b: prior {a + b:g}, posterior {a + b + s + f:g}")

# Simulate 100 more visitors and update again
rng = np.random.default_rng(seed=${seed})
more = rng.binomial(100, true_rate)
post2 = beta(a + s + more, b + f + 100 - more)
print(f"after 100 more visitors ({more} conversions): "
      f"mean {post2.mean():.3f}, 95% interval {post2.ppf(0.025):.3f} to {post2.ppf(0.975):.3f}")

# Plot: prior (dashed) vs posterior with the 95% interval shaded
xs = np.linspace(0.001, 0.999, 500)
plt.plot(xs, np.minimum(prior.pdf(xs), 30), "--", label="prior")
plt.plot(xs, np.minimum(post.pdf(xs), 30), label="posterior")
lo, hi = post.ppf([0.025, 0.975])
mask = (xs >= lo) & (xs <= hi)
plt.fill_between(xs[mask], np.minimum(post.pdf(xs[mask]), 30), alpha=0.3, label="95% interval")
plt.axvline(true_rate, color="gray", linestyle=":", label="true rate")
plt.xlabel("rate")
plt.ylabel("density")
plt.legend()
plt.show()
`;
