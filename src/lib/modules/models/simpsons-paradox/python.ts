export interface AbParams {
	example: 'ab';
	rates: { desktopA: number; desktopB: number; mobileA: number; mobileB: number };
	shareA: number;
	shareB: number;
	visitors: number;
}

export interface TrendParams {
	example: 'trend';
	separation: number;
	seed: number;
	n: number;
	slope: number;
	groups: string[];
}

export type Params = AbParams | TrendParams;

export const python = (params: Params) =>
	params.example === 'ab' ? pythonAb(params) : pythonTrend(params);

const pythonAb = ({ rates, shareA, shareB, visitors }: AbParams) => `import pandas as pd
import matplotlib.pyplot as plt

visitors = ${visitors}        # visitors per variant
share_desktop = {"A": ${shareA}, "B": ${shareB}}   # share of each variant's visitors on desktop
rate = {                      # true conversion rate per segment and variant
    ("desktop", "A"): ${rates.desktopA}, ("desktop", "B"): ${rates.desktopB},
    ("mobile", "A"): ${rates.mobileA}, ("mobile", "B"): ${rates.mobileB},
}

# Counts per segment and variant
rows = []
for variant in ["A", "B"]:
    for segment in ["desktop", "mobile"]:
        share = share_desktop[variant] if segment == "desktop" else 1 - share_desktop[variant]
        n = round(visitors * share)
        rows.append({"segment": segment, "variant": variant, "visitors": n,
                     "conversions": round(n * rate[(segment, variant)])})
df = pd.DataFrame(rows)
df["rate"] = df["conversions"] / df["visitors"]

# Per-segment rates vs. pooled rates (pooled = weighted average of the segment rates)
by_segment = df.pivot(index="segment", columns="variant", values="rate")
pooled = df.groupby("variant")[["visitors", "conversions"]].sum()
pooled["rate"] = pooled["conversions"] / pooled["visitors"]
by_segment.loc["all visitors"] = pooled["rate"]
print(df)
print()
print((by_segment * 100).round(1))

segment_winners = {by_segment.loc[s].idxmax() for s in ["desktop", "mobile"]}
overall_winner = by_segment.loc["all visitors"].idxmax()
if len(segment_winners) == 1 and overall_winner not in segment_winners:
    print(f"\\nReversal: {segment_winners.pop()} wins in every segment but {overall_winner} wins overall")
else:
    print("\\nNo reversal: the pooled result agrees with the segments")

by_segment.plot.bar(rot=0, color={"A": "tab:blue", "B": "tab:orange"})
plt.ylabel("conversion rate")
plt.show()
`;

const pythonTrend = ({ separation, seed, n, slope, groups }: TrendParams) => `import numpy as np
import pandas as pd
import statsmodels.formula.api as smf
import matplotlib.pyplot as plt

rng = np.random.default_rng(${seed})
separation = ${separation}    # how far apart the groups are (0 = same centre)
n = ${n}                      # products per group
slope = ${slope}              # true slope within every group: units per week per extra 1 EUR
groups = [${groups.map((g) => `"${g}"`).join(', ')}]

# Group centres move apart with the separation: pricier groups sell fewer units
frames = []
for i, name in enumerate(groups):
    centre_x = 50 + 20 * separation * (i - 1)
    centre_y = 60 - 24 * separation * (i - 1)
    price = rng.normal(centre_x, 8, n)
    units = centre_y + slope * (price - centre_x) + rng.normal(0, 5, n)
    frames.append(pd.DataFrame({"group": name, "price": price, "units": units}))
df = pd.concat(frames, ignore_index=True)

# Pooled model ignores the group; the adjusted model adds it as a variable
pooled = smf.ols("units ~ price", data=df).fit()
adjusted = smf.ols("units ~ price + C(group)", data=df).fit()
print(f"pooled slope:   {pooled.params['price']:+.2f}")
print(f"adjusted slope: {adjusted.params['price']:+.2f}  (true: {slope:+.2f})")
for name, part in df.groupby("group", sort=False):
    fit = smf.ols("units ~ price", data=part).fit()
    print(f"within {name:<10} {fit.params['price']:+.2f}")

# Scatter by group with one line per group and the pooled line
fig, ax = plt.subplots()
for i, (name, part) in enumerate(df.groupby("group", sort=False)):
    colour = f"C{i}"
    ax.scatter(part["price"], part["units"], color=colour, alpha=0.8, label=name)
    fit = smf.ols("units ~ price", data=part).fit()
    xs = np.array([part["price"].min(), part["price"].max()])
    ax.plot(xs, fit.params["Intercept"] + fit.params["price"] * xs, color=colour)
xs = np.array([df["price"].min(), df["price"].max()])
ax.plot(xs, pooled.params["Intercept"] + pooled.params["price"] * xs,
        color="black", linestyle="--", label="pooled")
ax.set_xlabel("price (EUR)")
ax.set_ylabel("units sold per week")
ax.legend()
plt.show()
`;
