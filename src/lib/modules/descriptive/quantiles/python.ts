export interface Params {
	p: number;
	n: number;
	seed: number;
	/** Load times shown in the module (embedded when small enough). */
	data: number[];
}

export const python = ({ p, n, seed, data }: Params) => {
	const load =
		n <= 200
			? `# The ${n} load times (ms) shown above
load = np.array([${data.map((v) => Math.round(v)).join(', ')}])`
			: `# ${n} simulated load times (ms): 300 ms base + right-skewed lognormal part
# (same kind of data as above; NumPy's generator draws different values than the page)
rng = np.random.default_rng(seed=${seed})
load = np.round(300 + rng.lognormal(mean=5.5, sigma=0.7, size=${n}))`;
	return `import numpy as np
import matplotlib.pyplot as plt

${load}
p = ${p}  # percentile to look at

# np.percentile uses linear interpolation (position (n - 1) * p / 100)
q = np.percentile(load, p)
print(f"p{p} = {q:.0f} ms")
print(f"{(load < q).mean():.1%} of the visits were faster than that")

for k in [25, 50, 75, 90, 95, 99]:
    print(f"p{k:<2} = {np.percentile(load, k):7.0f} ms")

q1, q3 = np.percentile(load, [25, 75])
print(f"IQR  = {q3 - q1:7.0f} ms  (Q3 - Q1)")
print(f"mean = {load.mean():7.0f} ms  (compare with the median {np.median(load):.0f} ms)")

# Empirical cumulative distribution: share of visits up to each load time
x = np.sort(load)
share = np.arange(1, len(x) + 1) / len(x)

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.5))
ax1.boxplot(load, whis=(0, 100))  # whiskers from min to max
ax1.set_ylabel("load time (ms)")
ax2.step(x, share * 100, where="post")
ax2.axhline(p, linestyle="--", color="grey")
ax2.axvline(q, linestyle="--", color="grey")
ax2.set_xlabel("load time (ms)")
ax2.set_ylabel("share of visits (%)")
plt.tight_layout()
plt.show()
`;
};
