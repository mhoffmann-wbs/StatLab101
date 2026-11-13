export interface Params {
	mobileShare: number; // 0..1
	rateMobile: number; // 0..1
	rateDesktop: number; // 0..1
	total: number;
}

export const python = ({
	mobileShare,
	rateMobile,
	rateDesktop,
	total
}: Params) => `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

N = ${total}                    # visitors
p_mobile = ${mobileShare}        # share of mobile visitors
rate = {"mobile": ${rateMobile}, "desktop": ${rateDesktop}}   # purchase rate per device

# Joint probabilities of the four device/outcome combinations
rows = []
for device, share in [("mobile", p_mobile), ("desktop", 1 - p_mobile)]:
    rows.append((device, "bought", share * rate[device]))
    rows.append((device, "did not buy", share * (1 - rate[device])))
joint = pd.DataFrame(rows, columns=["device", "outcome", "p"])

# 2x2 table of expected counts, rounded to whole visitors that still sum to N
exact = joint["p"].to_numpy() * N
counts = np.floor(exact).astype(int)
extra = N - counts.sum()
counts[np.argsort(-(exact - counts), kind="stable")[:extra]] += 1
joint["visitors"] = counts
table = pd.crosstab(joint["device"], joint["outcome"], values=joint["visitors"],
                    aggfunc="sum", margins=True, margins_name="total")
print(table, "\\n")

# Conditional probabilities: normalise rows (condition on device) or columns (condition on outcome)
exact_tab = pd.crosstab(joint["device"], joint["outcome"], values=joint["p"], aggfunc="sum")
print("P(outcome | device):")
print(exact_tab.div(exact_tab.sum(axis=1), axis=0).round(4), "\\n")
print("P(device | outcome):")
print(exact_tab.div(exact_tab.sum(axis=0), axis=1).round(4), "\\n")

p_bought = exact_tab["bought"].sum()
p_b_given_m = exact_tab.loc["mobile", "bought"] / exact_tab.loc["mobile"].sum()
p_m_given_b = exact_tab.loc["mobile", "bought"] / p_bought
print(f"P(bought)          = {p_bought:.2%}")
print(f"P(bought | mobile) = {p_b_given_m:.2%}")
print(f"P(mobile | bought) = {p_m_given_b:.2%}   <- a different question than P(bought | mobile)")
print("Independent (P(bought | mobile) = P(bought))?", np.isclose(p_b_given_m, p_bought))

# Mosaic plot: width = device share, height = outcome share within the device
fig, ax = plt.subplots(figsize=(6, 4))
x0 = 0
for device in ["mobile", "desktop"]:
    w = exact_tab.loc[device].sum()
    h = exact_tab.loc[device, "bought"] / w
    ax.bar(x0, h, width=w, align="edge", color="tab:orange", edgecolor="white")
    ax.bar(x0, 1 - h, width=w, bottom=h, align="edge", color="tab:blue", alpha=0.4, edgecolor="white")
    ax.text(x0 + w / 2, 1.02, device, ha="center")
    x0 += w
ax.set_xlim(0, 1)
ax.set_ylim(0, 1)
ax.set_xlabel("share of visitors by device")
ax.set_ylabel("share within device (orange = bought)")
plt.show()
`;
