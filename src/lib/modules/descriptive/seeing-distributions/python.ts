import type { Server } from './data.ts';
import { CENTRE, HIT, MISS, SPREAD } from './data.ts';

export type View = 'strip' | 'box' | 'violin' | 'ecdf';

export interface Params {
	server: Server;
	n: number;
	width: number;
	start: number;
	h: number;
	view: View;
	seed: number;
}

const views: Record<View, string> = {
	strip: `# Strip plot: every request is a dot, shifted up or down a little so the dots do not hide each other
for i, d in enumerate([a, b]):
    ax2.scatter(d, i + 1 + rng.uniform(-0.25, 0.25, len(d)), s=6, alpha=0.4)
ax2.set_yticks([1, 2], ["A", "B"])`,
	box: `# Box plot: quartiles, whiskers (1.5 IQR) and outliers
ax2.boxplot([a, b], orientation="horizontal", whis=1.5)
ax2.set_yticks([1, 2], ["A", "B"])`,
	violin: `# Violin: the density curve mirrored, with the same bandwidth h for both servers
ax2.violinplot([a, b], orientation="horizontal", showmedians=True,
               bw_method=lambda k: h / k.dataset.std(ddof=1))
ax2.set_yticks([1, 2], ["A", "B"])`,
	ecdf: `# ECDF: share of requests up to each response time
for name, d in [("A", a), ("B", b)]:
    ax2.step(np.sort(d), np.arange(1, len(d) + 1) / len(d) * 100, where="post", label=name)
ax2.set_ylabel("share of requests (%)")
ax2.legend()`
};

export const python = ({ server, n, width, start, h, view, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
n = ${n}                       # requests per server

# Server A: half of the requests come from the cache (fast), half from the database (slow)
from_cache = rng.random(n) < 0.5
a = np.where(from_cache, rng.normal(${HIT}, ${SPREAD}, n), rng.normal(${MISS}, ${SPREAD}, n))
# Server B: one peak, with the same quartiles as A
sigma = ${MISS - CENTRE} / stats.norm.ppf(0.75)
b = np.maximum(rng.normal(${CENTRE}, sigma, n), 0)   # a response time cannot be negative

for name, d in [("A", a), ("B", b)]:
    q1, med, q3 = np.percentile(d, [25, 50, 75])
    print(f"Server {name}: Q1 = {q1:.0f}, median = {med:.0f}, Q3 = {q3:.0f}, "
          f"mean = {d.mean():.0f}, sd = {d.std(ddof=1):.0f} ms")

x = ${server}                       # server shown in the histogram
width, start, h = ${width}, ${start}, ${h}   # bin width, bin start and KDE bandwidth in ms
print(f"rules of thumb: bin width {2 * stats.iqr(x) * n ** (-1 / 3):.0f} ms (Freedman-Diaconis), "
      f"bandwidth {x.std(ddof=1) * n ** (-1 / 5):.0f} ms (Scott)")

bins = np.arange(start - width, 900 + width, width)
kde = stats.gaussian_kde(x, bw_method=h / x.std(ddof=1))   # scipy scales the factor by the sd
xs = np.linspace(0, 900, 500)

fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(8, 7), sharex=True)
ax1.hist(x, bins=bins, density=True, alpha=0.6, label="histogram")
ax1.plot(xs, kde(xs), color="black", label=f"density estimate, h = {h} ms")
ax1.set_xlim(0, 900)
ax1.set_ylabel("density")
ax1.legend()

${views[view]}
ax2.set_xlabel("response time (ms)")
plt.show()
`;
