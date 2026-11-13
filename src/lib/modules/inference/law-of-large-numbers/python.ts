export interface Params {
	p: number;
	n: number;
	seed: number;
}

export const python = ({ p, n, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=${seed})
p = ${p}        # probability of heads
n = ${n}        # number of flips

flips = rng.random(n) < p                    # True = heads
running_share = flips.cumsum() / np.arange(1, n + 1)

print(f"Heads: {flips.sum()} of {n} flips -> share {running_share[-1]:.3f} (p = {p})")

flip_no = np.arange(1, n + 1)
band = 1.96 * np.sqrt(p * (1 - p) / flip_no)   # 95 % range around p

plt.fill_between(flip_no, p - band, p + band, alpha=0.15, label="95 % range")
plt.plot(flip_no, running_share, label="share of heads")
plt.axhline(p, linestyle="--", color="grey")
plt.xscale("log")
plt.ylim(0, 1)
plt.xlabel("number of flips")
plt.ylabel("share of heads")
plt.legend()
plt.show()
`;
