import type { Transform } from './data.ts';
import { MU, N, SIGMA } from './data.ts';

export interface Params {
	transform: Transform;
	seed: number;
}

const names: Record<Transform, string> = { none: 'none', sqrt: 'square root', log10: 'log10' };

export const python = ({ transform, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats

rng = np.random.default_rng(seed=${seed})
n = ${N}
x = np.exp(rng.normal(${MU}, ${SIGMA}, n))   # order values: log-normal, always positive

scales = {"none": x, "square root": np.sqrt(x), "log10": np.log10(x)}
for name, y in scales.items():
    q1, q3 = np.percentile(y, [25, 75])
    low, high = q1 - 1.5 * (q3 - q1), q3 + 1.5 * (q3 - q1)
    n_out = np.sum((y < low) | (y > high))
    print(f"{name:12s} mean = {y.mean():7.2f}  median = {np.median(y):7.2f}  "
          f"sd = {y.std(ddof=1):7.2f}  skew = {stats.skew(y):5.2f}  box-plot outliers = {n_out}")

# Back in original units: the mean of the logs becomes the geometric mean
print(f"arithmetic mean = {x.mean():.1f}, median = {np.median(x):.1f}, "
      f"geometric mean = {10 ** np.log10(x).mean():.1f}")

shown = "${names[transform]}"                  # the scale selected in the app
fig, axes = plt.subplots(1, 3, figsize=(11, 3.5))
for ax, (name, y) in zip(axes, scales.items()):
    ax.hist(y, bins=30, color="C0" if name == shown else "0.7")
    ax.axvline(y.mean(), color="C1", linestyle="--", label="mean")
    ax.axvline(np.median(y), color="black", label="median")
    ax.set_title(name, fontweight="bold" if name == shown else "normal")
    ax.legend()
plt.tight_layout()
plt.show()
`;
