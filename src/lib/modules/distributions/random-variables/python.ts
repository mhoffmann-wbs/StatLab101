import type { Example } from './examples.ts';

export interface Params {
	example: Example;
	rounds: number;
	seed: number;
}

const list = (xs: number[], digits: number) => `[${xs.map((x) => +x.toFixed(digits)).join(', ')}]`;

export const python = ({ example, rounds, seed }: Params) => {
	const { values, probs, price } = example;
	const n = Math.max(10000, rounds);
	const ticket = price > 0;
	return `import numpy as np
import matplotlib.pyplot as plt

values = np.array(${list(values, 6)})
probs = np.array(${list(probs, 4)})
probs = probs / probs.sum()          # the shown percentages are rounded: make them add up to 1

# Expected value, variance and standard deviation of the distribution
ex = np.sum(values * probs)
var = np.sum((values - ex) ** 2 * probs)
print(f"E[X] = {ex:.3f}, Var(X) = {var:.3f}, sd = {np.sqrt(var):.3f}")
${ticket ? `price = ${price}                           # a ticket costs ${price}\nprint(f"expected profit per ticket: {ex - price:.3f}")\n` : ''}
# Play N rounds and keep the running average
rng = np.random.default_rng(seed=${seed})
N = ${n}
x = rng.choice(values, size=N, p=probs)
running_mean = np.cumsum(x) / np.arange(1, N + 1)
print(f"average of {N} rounds: {running_mean[-1]:.3f}")

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))
width = max(0.6 * np.min(np.diff(values)), 0.03 * np.ptp(values))   # bar width
ax1.bar(values, probs, width=width, alpha=0.6, label="probability")
freq = np.array([np.mean(x == v) for v in values])
ax1.plot(values, freq, "o", color="tab:orange", label="observed share")
ax1.axvline(ex, color="black", linestyle="--", label="E[X]")
ax1.set_xlabel("value x")
ax1.set_ylabel("probability")
ax1.legend()

ax2.plot(np.arange(1, N + 1), running_mean)
ax2.axhline(ex, color="black", linestyle="--", label="E[X]")
ax2.set_xscale("log")
ax2.set_xlabel("rounds")
ax2.set_ylabel("average so far")
ax2.legend()
plt.tight_layout()
plt.show()
`;
};
