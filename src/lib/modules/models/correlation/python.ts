type Pts = { x: number; y: number }[];

export interface Params {
	example: 'ice' | 'anscombe';
	points: Pts;
	/** Anscombe's four datasets I–IV (as currently shown, including any dragged points). */
	sets: Pts[];
}

const list = (v: number[]) => `[${v.join(', ')}]`;

const anscombe = (sets: Pts[]) => `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

# Anscombe's quartet: four datasets of 11 points (the values currently shown)
data = {
${sets.map((s, k) => `    "${['I', 'II', 'III', 'IV'][k]}": (${list(s.map((p) => p.x))},\n${' '.repeat(8)}${list(s.map((p) => p.y))})`).join(',\n')},
}

# Nearly identical summary numbers ...
rows = {}
for name, (x, y) in data.items():
    x, y = np.array(x), np.array(y)
    slope, intercept = np.polyfit(x, y, 1)     # least-squares line y = intercept + slope * x
    rows[name] = {
        "mean x": x.mean(), "mean y": y.mean(),
        "var x": x.var(ddof=1), "var y": y.var(ddof=1),
        "r": np.corrcoef(x, y)[0, 1],
        "slope": slope, "intercept": intercept,
    }
print(pd.DataFrame(rows).T.round(3))

# ... but four completely different pictures
fig, axes = plt.subplots(2, 2, figsize=(8, 6), sharex=True, sharey=True)
for ax, (name, (x, y)) in zip(axes.ravel(), data.items()):
    slope, intercept = np.polyfit(x, y, 1)
    ax.scatter(x, y)
    xx = np.array([2, 20])
    ax.plot(xx, intercept + slope * xx, color="tab:orange")
    ax.set_title(f"{name}: r = {np.corrcoef(x, y)[0, 1]:.2f}")
    ax.set_xlim(2, 20)
    ax.set_ylim(2, 14)
fig.tight_layout()
plt.show()
`;

const ice = (points: Pts) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

# The points currently shown: daily temperature (°C) and ice-cream sales (scoops per day)
x = np.array([${points.map((p) => p.x).join(', ')}])
y = np.array([${points.map((p) => p.y).join(', ')}])

# Pearson correlation coefficient r
r = np.corrcoef(x, y)[0, 1]
print(f"r = {r:.3f}")

# The same r with a p-value (null hypothesis: no linear relationship)
r_scipy, p_value = stats.pearsonr(x, y)
print(f"scipy: r = {r_scipy:.3f}, p-value = {p_value:.4f}")

plt.scatter(x, y)
plt.axvline(x.mean(), linestyle="--", color="grey")   # means divide the plot into four quadrants
plt.axhline(y.mean(), linestyle="--", color="grey")
plt.xlabel("Temperature (°C)")
plt.ylabel("Ice-cream sales (scoops per day)")
plt.title(f"r = {r:.2f}")
plt.show()
`;

export const python = ({ example, points, sets }: Params) =>
	example === 'anscombe' ? anscombe(sets) : ice(points);
