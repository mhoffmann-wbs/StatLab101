export interface Params {
	salaries: number[];
}

export const python = ({ salaries }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from statistics import multimode
from collections import Counter

# Monthly net salaries in euros
salaries = [${[...salaries].sort((a, b) => a - b).join(', ')}]

mean = np.mean(salaries)
median = np.median(salaries)       # even n: average of the two middle values
counts = Counter(salaries)
# multimode lists every most frequent value; if all values are unique there is no mode
modes = multimode(salaries) if max(counts.values()) > 1 else []

print(f"n      = {len(salaries)}")
print(f"mean   = {mean:,.0f} €")
print(f"median = {median:,.0f} €")
print("mode   =", ", ".join(f"{m:,} €" for m in modes) if modes else "none (all values differ)")

# Dot plot with the three measures of centre
seen = Counter()
heights = []
for s in sorted(salaries):         # identical salaries are stacked
    seen[s] += 1
    heights.append(seen[s])
plt.scatter(sorted(salaries), heights, s=60, label="employees")
plt.axvline(mean, color="tab:orange", label="mean")
plt.axvline(median, color="tab:green", linestyle="--", label="median")
for m in modes:
    plt.axvline(m, color="tab:red", linestyle=":", label="mode" if m == modes[0] else None)
plt.xlabel("monthly net salary (€)")
plt.yticks([])
plt.legend()
plt.show()
`;
