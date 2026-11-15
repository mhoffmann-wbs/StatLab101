export type Loss = 'impatient' | 'random';

export interface Params {
	/** planned share of visitors in A, 0–1 */
	share: number;
	total: number;
	/** share of B's visitors that are not counted, in percent */
	lossPct: number;
	loss: Loss;
	seed: number;
}

export const python = ({ share, total, lossPct, loss, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
total = ${total}              # visitors in the test
share_a = ${share}             # planned share of visitors in A
loss = ${lossPct / 100}               # share of B's visitors that are not counted
rate = 0.10                   # true conversion rate in BOTH variants (no real effect)

# Assignment: every visitor lands in A with probability share_a
n_a = rng.binomial(total, share_a)
n_b = total - n_a
conv_a = rng.binomial(n_a, rate)
conv_b = rng.binomial(n_b, rate)

# Some of B's visitors never get counted
lost = round(loss * n_b)
${
	loss === 'impatient'
		? `# impatient visitors who would not have converted leave before they are counted
lost = min(lost, n_b - conv_b)
lost_conv = 0`
		: `# the lost visitors are a random subset of B
lost_conv = rng.hypergeometric(conv_b, n_b - conv_b, lost)`
}
seen_a, seen_b = n_a, n_b - lost
conv_b = conv_b - lost_conv

# SRM check: chi-square goodness of fit against the planned split
observed = np.array([seen_a, seen_b])
expected = (seen_a + seen_b) * np.array([share_a, 1 - share_a])
chi2, p_srm = stats.chisquare(observed, f_exp=expected)
print(f"observed: A = {seen_a}, B = {seen_b}   expected: A = {expected[0]:.0f}, B = {expected[1]:.0f}")
print(f"share in A: {seen_a / (seen_a + seen_b):.3%} (planned {share_a:.0%})")
print(f"SRM check: chi2 = {chi2:.2f}, p = {p_srm:.3g} -> {'SRM! do not trust the result' if p_srm < 0.001 else 'no SRM detected'}")

# Consequence: two-proportion z-test for B - A (pooled standard error)
pa, pb = conv_a / seen_a, conv_b / seen_b
pool = (conv_a + conv_b) / (seen_a + seen_b)
se = np.sqrt(pool * (1 - pool) * (1 / seen_a + 1 / seen_b))
z = (pb - pa) / se
p_z = 2 * stats.norm.sf(abs(z))
print(f"conversion A = {pa:.3%}, B = {pb:.3%}, B - A = {pb - pa:+.3%}")
print(f"z = {z:.2f}, p = {p_z:.3g} (there is no real effect in this simulation)")

fig, ax = plt.subplots(figsize=(6, 4))
x = np.arange(2)
ax.bar(x - 0.2, observed, width=0.4, color=["tab:blue", "tab:orange"], label="observed")
ax.bar(x + 0.2, expected, width=0.4, color="lightgray", label="expected")
ax.set_xticks(x, ["A", "B"])
ax.set_ylabel("visitors")
ax.set_title(f"SRM check: p = {p_srm:.3g}")
ax.legend()
plt.show()
`;
