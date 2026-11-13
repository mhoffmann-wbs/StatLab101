export interface Params {
	p: number;
	n: number;
	seed: number;
	example?: 'coin' | 'die';
}

const coin = ({ p, n, seed }: Params) => `import numpy as np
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

const die = ({ n, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=${seed})
n = ${n}        # number of rolls

rolls = rng.integers(1, 7, size=n)           # fair die: 1, 2, ..., 6
roll_no = np.arange(1, n + 1)
running_mean = rolls.cumsum() / roll_no

mu = 3.5                                     # expected value of one roll
sigma = np.sqrt(35 / 12)                     # standard deviation of one roll, about 1.708

print(f"Sum: {rolls.sum()} after {n} rolls -> mean {running_mean[-1]:.3f} (expected value {mu})")

band = 1.96 * sigma / np.sqrt(roll_no)       # 95 % range around 3.5

plt.fill_between(roll_no, mu - band, mu + band, alpha=0.15, label="95 % range")
plt.plot(roll_no, running_mean, label="running mean")
plt.axhline(mu, linestyle="--", color="grey")
plt.xscale("log")
plt.ylim(1, 6)
plt.xlabel("number of rolls")
plt.ylabel("running mean of the pips")
plt.legend()
plt.show()
`;

export const python = (params: Params) => (params.example === 'die' ? die(params) : coin(params));
