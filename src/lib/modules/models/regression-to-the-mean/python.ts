export interface Params {
	shareLuck: number; // percent
	groupPct: number; // percent
	intervention: boolean;
	effect: number;
	control: boolean;
	seed: number;
}

const py = (b: boolean) => (b ? 'True' : 'False');

export const python = ({
	shareLuck,
	groupPct,
	intervention,
	effect,
	control,
	seed
}: Params) => `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=${seed})
n = 200                      # sales reps
share_luck = ${shareLuck / 100}         # share of the variance that is luck
group = ${groupPct} / 100            # share of reps in the selected top / bottom group
intervention = ${py(intervention)}     # coaching for the bottom group?
effect = ${effect}                  # its true effect on the week-2 sales
control = ${py(control)}           # only half of the bottom group gets it

total_sd = 15
sd_skill = total_sd * np.sqrt(1 - share_luck)
sd_luck = total_sd * np.sqrt(share_luck)

skill = rng.normal(100, sd_skill, n)             # stable
week1 = skill + rng.normal(0, sd_luck, n)        # luck is drawn fresh every week
week2 = skill + rng.normal(0, sd_luck, n)

k = round(n * group)
order = np.argsort(week1)
bottom, top = order[:k], order[-k:]

treated, untreated = bottom, np.array([], dtype=int)
if control:
    shuffled = rng.permutation(bottom)           # random split of the bottom group
    treated, untreated = shuffled[: k // 2], shuffled[k // 2 :]
if intervention:
    week2[treated] += effect

print(f"correlation r = {np.corrcoef(week1, week2)[0, 1]:.2f}  (theory: {1 - share_luck:.2f})")
slope, intercept = np.polyfit(week1, week2, 1)
print(f"regression slope = {slope:.2f}, overall mean = {week1.mean():.1f} -> {week2.mean():.1f}")
for name, idx in [("top", top), ("bottom", bottom)]:
    m1, m2 = week1[idx].mean(), week2[idx].mean()
    print(f"{name} {k}: week 1 = {m1:.1f}, week 2 = {m2:.1f}, change = {m2 - m1:+.1f}")

if intervention:
    naive = week2[treated].mean() - week1[treated].mean()
    print(f"naive before/after change of the treated reps: {naive:+.1f}  (true effect: {effect:+})")
    if control:
        diff = week2[treated].mean() - week2[untreated].mean()
        print(f"treated minus control in week 2: {diff:+.1f}")

fig, ax = plt.subplots(figsize=(6, 6))
ax.scatter(week1, week2, s=12, color="lightgray", label="all reps")
ax.scatter(week1[top], week2[top], marker="D", label="top group")
ax.scatter(week1[bottom], week2[bottom], marker="^", label="bottom group")
lo, hi = week1.min() - 5, week1.max() + 5
xs = np.array([lo, hi])
ax.plot(xs, xs, "k--", label="y = x (no change)")
ax.plot(xs, intercept + slope * xs, "r-", label=f"regression line, slope {slope:.2f}")
ax.set_xlim(lo, hi)
ax.set_ylim(lo, hi)
ax.set_xlabel("week 1 sales")
ax.set_ylabel("week 2 sales")
ax.legend()
plt.show()
`;
