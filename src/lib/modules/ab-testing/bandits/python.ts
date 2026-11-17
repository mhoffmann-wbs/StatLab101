export interface Params {
	rates: number[];
	visitors: number;
	batch: number;
	window: number;
	seed: number;
}

const list = (v: number[]) => `[${v.join(', ')}]`;

export const python = ({ rates, visitors, batch, window, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=${seed})
p = np.array(${list(rates)})   # true conversion rates (unknown in a real test)
K = len(p)
n_visitors = ${visitors}
batch = ${batch}                    # the posterior is updated after every batch of visitors
n_batches = n_visitors // batch


def run(strategy):
    succ = np.zeros(K)
    fail = np.zeros(K)
    regret = np.zeros(n_batches)              # cumulative expected lost conversions
    batch_counts = np.zeros((n_batches, K))   # visitors per variant in each batch
    for b in range(n_batches):
        if strategy == "thompson":
            # one draw from every Beta(1 + successes, 1 + failures) per visitor; show the highest
            draws = rng.beta(1 + succ, 1 + fail, size=(batch, K))
            counts = np.bincount(draws.argmax(axis=1), minlength=K)
        else:
            # A/B test: round-robin, every variant gets the same traffic
            t = np.arange(b * batch, (b + 1) * batch)
            counts = np.bincount(t % K, minlength=K)
        conversions = rng.binomial(counts, p)
        succ += conversions
        fail += counts - conversions
        batch_counts[b] = counts
        lost = (counts * (p.max() - p)).sum()   # regret = sum of (p* - p_shown)
        regret[b] = lost + (regret[b - 1] if b else 0)
    return succ, fail, regret, batch_counts


results = {name: run(name) for name in ["ab", "thompson"]}

for name, (succ, fail, regret, _) in results.items():
    n = succ + fail
    print(f"--- {'A/B test (equal split)' if name == 'ab' else 'Thompson sampling'} ---")
    for k in range(K):
        print(f"variant {chr(65 + k)}: {int(n[k]):6d} visitors, {int(succ[k]):4d} conversions, "
              f"observed rate {succ[k] / n[k]:.2%} (true {p[k]:.2%})")
    print(f"conversions: {int(succ.sum())}, expected lost conversions (regret): {regret[-1]:.1f}")

saved = results["ab"][2][-1] - results["thompson"][2][-1]
print(f"The bandit lost {saved:.1f} fewer conversions in expectation.")

# P(variant is best) from the Thompson posteriors, by Monte Carlo
succ, fail = results["thompson"][:2]
best = rng.beta(1 + succ, 1 + fail, size=(2000, K)).argmax(axis=1)
print("P(best):", np.round(np.bincount(best, minlength=K) / 2000, 3))

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4))

# Traffic share of Thompson sampling, smoothed over the last ${window} batches
counts = results["thompson"][3]
smooth = np.array([counts[max(0, b - ${window - 1}):b + 1].sum(axis=0) for b in range(n_batches)])
share = smooth / smooth.sum(axis=1, keepdims=True)
x = np.arange(1, n_batches + 1) * batch
ax1.stackplot(x, share.T, labels=[chr(65 + k) for k in range(K)], alpha=0.8)
ax1.set_xlabel("visitors so far")
ax1.set_ylabel("share of traffic")
ax1.legend(loc="upper right")

ax2.plot(x, results["ab"][2], "--", label="A/B test")
ax2.plot(x, results["thompson"][2], label="Thompson sampling")
ax2.set_xlabel("visitors so far")
ax2.set_ylabel("cumulative regret (expected lost conversions)")
ax2.legend()
plt.tight_layout()
plt.show()
`;
