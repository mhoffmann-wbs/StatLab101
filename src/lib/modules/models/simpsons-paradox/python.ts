export interface Params {
	rates: { desktopA: number; desktopB: number; mobileA: number; mobileB: number };
	shareA: number;
	shareB: number;
	visitors: number;
}

export const python = ({ rates, shareA, shareB, visitors }: Params) => `import pandas as pd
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
