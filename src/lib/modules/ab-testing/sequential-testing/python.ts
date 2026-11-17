export type Method = 'naive' | 'pocock' | 'obrien-fleming';

export interface Params {
	looks: number;
	scenario: 'null' | 'lift';
	method: Method;
	pA: number;
	pB: number;
	nMax: number;
	experiments: number;
	seed: number;
	/** Boundaries per method as computed in the app. */
	bounds: Record<Method, number[]>;
}

const list = (b: number[]) => `[${b.map((v) => v.toFixed(4)).join(', ')}]`;
const key = (m: Method) =>
	m === 'naive' ? 'naive' : m === 'pocock' ? 'Pocock' : "O'Brien-Fleming";

export const python = ({
	looks,
	scenario,
	method,
	pA,
	pB,
	nMax,
	experiments,
	seed,
	bounds
}: Params) => `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=${seed})
K = ${looks}                       # number of looks, planned in advance
batch = ${Math.ceil(nMax / looks)}                  # visitors per group and batch
n = batch * np.arange(1, K + 1)    # visitors per group at each look
p_a = ${pA}
p_b = ${scenario === 'null' ? pA : pB}                 # ${scenario === 'null' ? 'same rate -> an A/A test' : '10 % relative lift'}
n_experiments = ${experiments}

# z boundaries per look (two-sided), computed in the app by numerical integration
bounds = {
    "naive": ${list(bounds.naive)},  # p < 0.05 at every look
    "Pocock": ${list(bounds.pocock)},
    "O'Brien-Fleming": ${list(bounds['obrien-fleming'])},
}

# Running conversions per group, then the pooled two-proportion z at every look
conv_a = rng.binomial(batch, p_a, size=(n_experiments, K)).cumsum(axis=1)
conv_b = rng.binomial(batch, p_b, size=(n_experiments, K)).cumsum(axis=1)
p_pool = (conv_a + conv_b) / (2 * n)
se = np.sqrt(p_pool * (1 - p_pool) * 2 / n)
z = np.divide(conv_b / n - conv_a / n, se, out=np.zeros_like(se), where=se > 0)

for name, b in bounds.items():
    crossed = np.abs(z) >= np.array(b)             # shape: (experiments, K)
    stopped = crossed.any(axis=1)
    first = crossed.argmax(axis=1)                 # index of the first crossing
    used = np.where(stopped, (first + 1) / K, 1.0) # share of the maximum sample size
    what = "false-positive rate" if p_a == p_b else "power"
    print(f"{name:16s} {what}: {stopped.mean():6.1%}   average sample used: {used.mean():6.1%}")

# z paths of the first 30 experiments with the ${key(method)} boundary
b = np.array(bounds["${key(method)}"])
t = np.arange(1, K + 1) / K
plt.plot(np.r_[0, t], np.c_[np.zeros(30), z[:30]].T, color="grey", alpha=0.4, lw=1)
plt.step(np.r_[0, t], np.r_[b[0], b], color="crimson")
plt.step(np.r_[0, t], -np.r_[b[0], b], color="crimson")
plt.axhline(1.96, linestyle=":", color="black")
plt.axhline(-1.96, linestyle=":", color="black")
plt.ylim(-5, 5)
plt.xlabel("share of maximum sample size")
plt.ylabel("z")
plt.show()
`;
