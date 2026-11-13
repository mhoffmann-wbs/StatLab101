export interface Params {
	points: { x: number; y: number }[];
}

export const python = ({ points }: Params) => `import numpy as np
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
