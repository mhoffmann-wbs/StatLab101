export interface Params {
	values: number[];
	zThreshold: number;
}

export const python = ({ values, zThreshold }: Params) => `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

# Reaction times in milliseconds
rt = pd.Series([${values.join(', ')}], dtype=float)

# Box-plot rule: flag points beyond 1.5 * IQR from the quartiles
q1, q3 = rt.quantile(0.25), rt.quantile(0.75)
iqr = q3 - q1
lower, upper = q1 - 1.5 * iqr, q3 + 1.5 * iqr
box_flagged = rt[(rt < lower) | (rt > upper)]

# z-score rule: flag points with |z| > threshold (sample sd, ddof=1)
z = (rt - rt.mean()) / rt.std(ddof=1)
z_flagged = rt[z.abs() > ${zThreshold}]

print(f"Fences: {lower:.1f} to {upper:.1f} -> box-plot rule flags {box_flagged.tolist()}")
print(f"Largest |z| = {z.abs().max():.2f} -> z-score rule flags {z_flagged.tolist()}")

# How do the measures react when the box-plot-flagged values are removed?
def measures(s):
    return {
        "mean": s.mean(),
        "median": s.median(),
        "sd": s.std(ddof=1),
        "IQR": s.quantile(0.75) - s.quantile(0.25),
    }

clean = rt.drop(box_flagged.index)
table = pd.DataFrame({"all points": measures(rt), "without flagged": measures(clean)})
table["change"] = (table["without flagged"] - table["all points"]) / table["all points"]
print(table.round(2))

# Dot plot with the box plot below
fig, (ax1, ax2) = plt.subplots(2, 1, sharex=True, figsize=(8, 4))
ax1.scatter(rt, np.zeros(len(rt)), alpha=0.5)
ax1.scatter(box_flagged, np.zeros(len(box_flagged)), color="crimson")
ax2.boxplot(rt, orientation="horizontal", whis=1.5)
ax2.set_xlabel("reaction time (ms)")
plt.show()
`;
