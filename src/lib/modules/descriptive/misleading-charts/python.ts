import { LEFT_MAX, MONTHS, RATE_A, RATE_B, RATE_TOP, SPAN_MONTHS } from './data.ts';

export type Trick = 'axis' | 'window' | 'dual';

export interface Params {
	trick: Trick;
	axisStart: number;
	winStart: number;
	winLen: number;
	rightMin: number;
	rightMax: number;
	seed: number;
}

const axis = ({ axisStart }: Params) => `# Conversion rates (%) of two fictional checkout pages
rates = {"A": ${RATE_A}, "B": ${RATE_B}}
start, top = ${axisStart}, ${RATE_TOP}      # y-axis of the misleading chart

fig, axes = plt.subplots(1, 2, figsize=(9, 4))
for ax, lo, title in [(axes[0], 0, "honest: axis from 0"), (axes[1], start, f"misleading: axis from {start}")]:
    ax.bar(list(rates), list(rates.values()), color=["tab:blue", "tab:orange"])
    ax.set_ylim(lo, top)
    ax.set_ylabel("conversion rate (%)")
    ax.set_title(title)
    ax.bar_label(ax.containers[0], fmt="%.1f %%")

# Lie factor = effect shown in the graphic / effect in the data
height = lambda v, lo: (v - lo) / (top - lo)
shown = height(rates["B"], start) / height(rates["A"], start) - 1
true = rates["B"] / rates["A"] - 1
print(f"bar B is {1 + shown:.1f} times as high as bar A, the value is {100 * true:.1f} % higher")
print(f"lie factor = {shown:.2f} / {true:.3f} = {shown / true:.1f}")
plt.tight_layout()
plt.show()
`;

const window = ({
	winStart,
	winLen,
	seed
}: Params) => `# Fictional monthly revenue over five years: slow upward trend plus noise
rng = np.random.default_rng(seed=${seed})
months = np.arange(1, ${MONTHS} + 1)
e, revenue = 0.0, []
for i in range(${MONTHS}):
    e = 0.5 * e + rng.normal(0, 5)
    revenue.append(100 + 0.3 * i + e)
revenue = np.array(revenue)

first, length = ${winStart}, ${winLen}              # the window you picked (first month index, number of months)
sl = slice(first, first + length)
print(f"whole series: {np.polyfit(months, revenue, 1)[0] * 12:+.1f} per year")
print(f"window: {np.polyfit(months[sl], revenue[sl], 1)[0] * 12:+.1f} per year "
      f"(first to last month: {100 * (revenue[sl][-1] / revenue[sl][0] - 1):+.1f} %)")

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))
ax1.plot(months, revenue)
ax1.axvspan(months[sl][0], months[sl][-1], alpha=0.25, color="tab:orange")
ax1.set_ylim(0, None)
ax1.set_title("honest: the whole series, axis from 0")
ax2.plot(months[sl], revenue[sl], color="tab:orange", marker="o")
ax2.set_title("misleading: only the window, axis fitted to it")
for ax in (ax1, ax2):
    ax.set_xlabel("month")
    ax.set_ylabel("revenue")
plt.tight_layout()
plt.show()
`;

const dual = ({
	rightMin,
	rightMax,
	seed
}: Params) => `# Two fictional, unrelated monthly series that both grow: ice cream sales and website sign-ups
rng = np.random.default_rng(seed=${seed})
months = np.arange(1, ${SPAN_MONTHS} + 1)
i = months - 1
ice = 50 + 0.6 * i + 5 * np.sin(2 * np.pi * (i - 3) / 12) + rng.normal(0, 2, ${SPAN_MONTHS})
signups = 300 + 2.5 * i + rng.normal(0, 8, ${SPAN_MONTHS})
print(f"correlation r = {np.corrcoef(ice, signups)[0, 1]:.2f}  (both just grow over time)")

right_min, right_max = ${rightMin}, ${rightMax}   # range of the right y-axis

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4))
# Honest: both indexed to 100 (mean of the first three months) on one axis
for name, y in [("ice cream sales", ice), ("sign-ups", signups)]:
    ax1.plot(months, y / y[:3].mean() * 100, label=name)
ax1.set_ylim(0, None)
ax1.set_ylabel("index (start = 100)")
ax1.set_title("honest: indexed, one axis")
ax1.legend()

# Misleading: two y-axes whose ranges were chosen so the lines overlap
ax2.plot(months, ice, color="tab:blue")
ax2.set_ylim(0, ${LEFT_MAX})
ax2.set_ylabel("ice cream sales", color="tab:blue")
twin = ax2.twinx()
twin.plot(months, signups, color="tab:orange")
twin.set_ylim(right_min, right_max)
twin.set_ylabel("sign-ups", color="tab:orange")
ax2.set_title("misleading: two y-axes")
for ax in (ax1, ax2):
    ax.set_xlabel("month")
plt.tight_layout()
plt.show()
`;

const bodies = { axis, window, dual };

export const python = (p: Params) => `import numpy as np
import matplotlib.pyplot as plt

${bodies[p.trick](p)}`;
