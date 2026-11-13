export interface Params {
	values: number[];
	ddof: 0 | 1;
}

export const python = ({ values, ddof }: Params) => `import numpy as np
import matplotlib.pyplot as plt

# Minutes a train was late on each day
x = np.array([${values.join(', ')}])
ddof = ${ddof}   # 1: divide by n - 1 (sample), 0: divide by n (whole population)

mean = x.mean()
deviations = x - mean          # signed distance from the mean
squares = deviations ** 2      # areas of the squares in the chart

print("mean:             ", round(mean, 3))
print("range:            ", x.max() - x.min())
print("sum of deviations:", round(deviations.sum(), 10) + 0.0)   # always 0
print("sum of squares:   ", round(squares.sum(), 3))
print("variance:         ", round(squares.sum() / (len(x) - ddof), 3))
print("std deviation:    ", round(np.sqrt(squares.sum() / (len(x) - ddof)), 3))

# Same numbers with NumPy's built-in functions
print("np.var:", round(np.var(x, ddof=ddof), 3), " np.std:", round(np.std(x, ddof=ddof), 3))

# Dot plot with mean and a band of one standard deviation
s = np.std(x, ddof=ddof)
fig, ax = plt.subplots(figsize=(8, 2.5))
ax.axvspan(mean - s, mean + s, color="tab:orange", alpha=0.2, label="mean ± s")
ax.axvline(mean, color="black", label="mean")
ax.scatter(x, np.zeros_like(x), s=60, zorder=3)
ax.set_xlabel("Minutes late")
ax.set_yticks([])
ax.legend()
plt.show()
`;
