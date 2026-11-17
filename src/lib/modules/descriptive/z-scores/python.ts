export interface Params {
	stats: number[];
	lang: number[];
	myStats: number;
	myLang: number;
}

export const python = ({ stats, lang, myStats, myLang }: Params) => `import numpy as np
import matplotlib.pyplot as plt
from scipy import stats as st

# Points of each class in the two exams, and your own scores
statistics = np.array([${stats.join(', ')}])
language = np.array([${lang.join(', ')}])
my_stats, my_lang = ${myStats}, ${myLang}

for name, cls, mine in [("statistics", statistics, my_stats), ("language", language, my_lang)]:
    m, s = cls.mean(), cls.std(ddof=1)
    z = (mine - m) / s                      # standard deviations above the class mean
    share_below = np.mean(cls <= mine)      # actual share of the class at or below you
    print(f"{name:10s} mean {m:.1f}  sd {s:.1f}  z {z:+.2f}  "
          f"actual percentile {100 * share_below:.0f}%  "
          f"normal approximation {100 * st.norm.cdf(z):.0f}%")

# scipy standardises a whole class at once (ddof=1 for the sample sd)
z_stats = st.zscore(statistics, ddof=1)
z_lang = st.zscore(language, ddof=1)
print("standardised: mean", round(z_stats.mean(), 10) + 0.0, " sd", round(z_stats.std(ddof=1), 3))

# Raw scales (top) and the common z-scale (bottom); black bars are your scores
zs_me = (my_stats - statistics.mean()) / statistics.std(ddof=1)
zl_me = (my_lang - language.mean()) / language.std(ddof=1)
fig, axes = plt.subplots(2, 1, figsize=(8, 5))
for y, cls, mine, color in [(1, statistics, my_stats, "tab:blue"), (0, language, my_lang, "tab:orange")]:
    axes[0].scatter(cls, np.full(len(cls), y), alpha=0.5, color=color)
    axes[0].scatter([mine], [y], marker="|", s=600, color="black")
axes[0].set_yticks([0, 1], ["language", "statistics"])
axes[0].set_xlabel("Points")
for y, z, zme, color in [(1, z_stats, zs_me, "tab:blue"), (0, z_lang, zl_me, "tab:orange")]:
    axes[1].scatter(z, np.full(len(z), y), alpha=0.5, color=color)
    axes[1].scatter([zme], [y], marker="|", s=600, color="black")
axes[1].set_yticks([0, 1], ["language", "statistics"])
axes[1].set_xlabel("z-score")
axes[1].set_xlim(-3.5, 3.5)
plt.tight_layout()
plt.show()
`;
