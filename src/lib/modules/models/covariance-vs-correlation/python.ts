export interface Params {
	points: { x: number; y: number }[];
}

export const python = ({ points }: Params) => `import numpy as np

# The days currently shown: temperature (°C) and ice-cream sales (scoops per day)
x_c = np.array([${points.map((p) => p.x).join(', ')}])
y_scoops = np.array([${points.map((p) => p.y).join(', ')}])

# Unit conversions: °C -> °F, scoops -> € (2.50 € per scoop) -> thousand €
x_units = {"°C": x_c, "°F": 1.8 * x_c + 32}
y_units = {"scoops": y_scoops, "€": 2.5 * y_scoops, "k€": 2.5 * y_scoops / 1000}

# Covariance changes with the units, the correlation does not
for xn, x in x_units.items():
    for yn, y in y_units.items():
        cov = np.cov(x, y)[0, 1]          # sample covariance (n - 1)
        r = np.corrcoef(x, y)[0, 1]
        print(f"{xn:>3} · {yn:<6} cov = {cov:10.4f} {xn}·{yn}   r = {r:.4f}")

# Standardise: z = (value - mean) / sd (sd with n - 1)
z_x = (x_c - x_c.mean()) / x_c.std(ddof=1)
z_y = (y_scoops - y_scoops.mean()) / y_scoops.std(ddof=1)
print(f"cov(z_x, z_y) = {np.cov(z_x, z_y)[0, 1]:.4f}  (equals r)")

# r = cov / (s_x * s_y)
print(f"cov / (s_x * s_y) = {np.cov(x_c, y_scoops)[0, 1] / (x_c.std(ddof=1) * y_scoops.std(ddof=1)):.4f}")
`;
