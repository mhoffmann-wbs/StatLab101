export interface Params {
	before: number[];
	after: number[];
	effect: number;
	between: number;
	seed: number;
}

const arr = (xs: number[]) => `[${xs.map((v) => v.toFixed(1)).join(', ')}]`;

export const python = ({ before, after, effect, between, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

# Resting heart rate (bpm) of ${before.length} people, before and after 8 weeks of training
n = ${before.length}
true_effect = ${effect}    # bpm
between_sd = ${between}      # how different the people are from each other
rng = np.random.default_rng(seed=${seed})
base = rng.normal(70, between_sd, n)                     # each person's own level
sim_before = base + rng.normal(0, 2, n)                  # + measurement noise
sim_after = base + true_effect + rng.normal(0, 2, n)     # + effect + measurement noise

# NumPy's random stream differs from the app's, so these are the values currently shown in the app
# (same position = same person). Replace them with sim_before / sim_after to use the simulation above.
before = np.array(${arr(before)})
after = np.array(${arr(after)})

d = after - before
print(f"correlation before/after: {np.corrcoef(before, after)[0, 1]:.2f}")

# Unpaired: Welch t-test (after comes first so that the effect is after - before)
welch = stats.ttest_ind(after, before, equal_var=False)
ci_w = welch.confidence_interval()
se_w = np.sqrt(after.var(ddof=1) / n + before.var(ddof=1) / n)
print(f"unpaired (Welch): diff = {after.mean() - before.mean():.2f}, SE = {se_w:.2f}, "
      f"95% CI [{ci_w.low:.2f}, {ci_w.high:.2f}], p = {welch.pvalue:.4f}")

# Paired: t-test on the differences
paired = stats.ttest_rel(after, before)
ci_p = paired.confidence_interval()
se_p = d.std(ddof=1) / np.sqrt(n)
print(f"paired:           diff = {d.mean():.2f}, SE = {se_p:.2f}, "
      f"95% CI [{ci_p.low:.2f}, {ci_p.high:.2f}], p = {paired.pvalue:.4f}")

# Slope chart: one line per person
fig, ax = plt.subplots(figsize=(4, 5))
for b, a in zip(before, after):
    ax.plot([0, 1], [b, a], color="tab:green" if a < b else "tab:olive", alpha=0.7)
ax.scatter(np.zeros(n), before, color="tab:blue", zorder=3, label="before")
ax.scatter(np.ones(n), after, color="tab:orange", zorder=3, label="after")
ax.set_xticks([0, 1], ["before", "after"])
ax.set_ylabel("resting heart rate (bpm)")
ax.legend()
plt.show()
`;
