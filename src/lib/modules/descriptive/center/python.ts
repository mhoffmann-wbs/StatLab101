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

export interface ShoeParams {
	sizes: number[];
}

export const pythonShoes = ({ sizes }: ShoeParams) => `import numpy as np
import matplotlib.pyplot as plt
from statistics import multimode
from collections import Counter

# EU shoe sizes of the customers
sizes = [${[...sizes].sort((a, b) => a - b).join(', ')}]

mean = np.mean(sizes)
median = np.median(sizes)
modes = multimode(sizes)           # every most frequent size (ties are all listed)

print(f"n      = {len(sizes)}")
print(f"mean   = {mean:.1f}   <- not a size you can stock")
print(f"median = {median:.1f}")
print("mode   =", ", ".join(str(m) for m in modes))

# Bar chart: how many customers wear each size
counts = Counter(sizes)
ks = list(range(min(sizes), max(sizes) + 1))
plt.bar(ks, [counts[k] for k in ks], color="tab:blue", alpha=0.7, label="customers")
plt.axvline(mean, color="tab:orange", label="mean")
plt.axvline(median, color="tab:green", linestyle="--", label="median")
for m in modes:
    plt.axvline(m, color="tab:red", linestyle=":", label="mode" if m == modes[0] else None)
plt.xlabel("EU shoe size")
plt.ylabel("customers")
plt.legend()
plt.show()
`;

export interface HouseParams {
	prices: number[];
	/** Class width in euros, or 0 for no binning. */
	binWidth: number;
}

export const pythonHouses = ({ prices, binWidth }: HouseParams) => `import numpy as np
import matplotlib.pyplot as plt
from statistics import multimode
from collections import Counter

# Sale prices in euros
prices = [${[...prices].sort((a, b) => a - b).join(', ')}]
bin_width = ${binWidth}               # class width in euros; 0 = no classes

mean = np.mean(prices)
median = np.median(prices)
counts = Counter(prices)
# Raw mode: multimode lists every most frequent value; if all prices differ there is none
modes = multimode(prices) if max(counts.values()) > 1 else []

print(f"n      = {len(prices)}")
print(f"mean   = {mean:,.0f} €")
print(f"median = {median:,.0f} €")
print("mode   =", ", ".join(f"{m:,} €" for m in modes) if modes else "none (all prices differ)")

if bin_width:
    # Modal class: the most frequent class. It depends on the class width you choose.
    edges = np.arange(0, max(prices) + 2 * bin_width, bin_width)
    freq, edges = np.histogram(prices, bins=edges)
    top = freq.max()
    for lo, hi, k in zip(edges[:-1], edges[1:], freq):
        if k == top and top > 1:
            print(f"modal class = {lo:,.0f} to {hi:,.0f} € ({k} sales)")
    plt.hist(prices, bins=edges, color="tab:blue", alpha=0.4, label="sales per class")
else:
    plt.scatter(prices, np.zeros(len(prices)), s=40, label="sales")

plt.axvline(mean, color="tab:orange", label="mean")
plt.axvline(median, color="tab:green", linestyle="--", label="median")
plt.xlabel("sale price (€)")
plt.ylabel("number of sales")
plt.legend()
plt.show()
`;
