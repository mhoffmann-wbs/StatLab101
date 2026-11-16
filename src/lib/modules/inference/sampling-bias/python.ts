import type { Method } from './population';

export interface Params {
	method: Method;
	n: number;
	seed: number;
}

const WEIGHT_LINE: Record<Method, string> = {
	random: '[1, 1, 1, 1])            # random sample: everyone equally likely',
	campus: '[15, 1, 1, 1])           # campus survey: students 15x more likely',
	online: '[3, 1, 0.5, 0.1])        # online survey: students respond most, retirees least'
};

export const python = ({ method, n, seed }: Params) => `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=${seed})

# Population of 10 000 adults in 4 groups: students, employees, self-employed, retirees
shares = [0.12, 0.55, 0.08, 0.25]
medians = [800, 2400, 3000, 1600]      # monthly net income in EUR (lognormal)
sigmas = [0.40, 0.35, 0.60, 0.30]
sizes = (np.array(shares) * 10_000).round().astype(int)
group = np.repeat(np.arange(4), sizes)
income = rng.lognormal(np.log(np.array(medians)[group]), np.array(sigmas)[group])
mu = income.mean()

# Selection weight per group -> probability of each person being picked
group_weight = np.array(${WEIGHT_LINE[method]}
p = group_weight[group]
p = p / p.sum()

# Draw 200 samples of size n (with replacement) and record each sample mean
n = ${n}
estimates = np.array([income[rng.choice(len(income), size=n, p=p)].mean() for _ in range(200)])

bias = estimates.mean() - mu
print(f"true mean mu:        {mu:,.0f} EUR")
print(f"mean of estimates:   {estimates.mean():,.0f} EUR")
print(f"bias:                {bias:+,.0f} EUR")
print(f"sd of estimates:     {estimates.std(ddof=1):,.0f} EUR")

plt.hist(estimates, bins=30, alpha=0.6, label="sample means")
plt.axvline(mu, color="grey", linestyle="--", label="true mean")
plt.axvline(estimates.mean(), color="C1", label="mean of estimates")
plt.xlabel("sample mean (EUR)")
plt.legend()
plt.show()
`;

export interface SurvivorshipParams {
	planes: number;
	lethality: number;
	seed: number;
}

export const pythonSurvivorship = ({
	planes,
	lethality,
	seed
}: SurvivorshipParams) => `import numpy as np
import pandas as pd

rng = np.random.default_rng(seed=${seed})

# Sections of the plane and their area (hits land uniformly, so area = chance of a hit)
sections = ["engine", "cockpit", "fuel", "fuselage", "wings", "tail"]
area = np.array([1920, 1900, 3040, 3168, 7896, 3216])
p_section = area / area.sum()

# Chance that one hit in a section brings the plane down
engine_hit = ${lethality}
lethal = np.array([engine_hit, engine_hit, max(0.05, 0.3 * engine_hit), 0.05, 0.05, 0.05])

# Fly the missions: each plane takes a random number of hits (mean 3)
n_planes = ${planes}
rows = []
for plane in range(n_planes):
    for s in rng.choice(len(sections), size=rng.poisson(3), p=p_section):
        rows.append((plane, sections[s], rng.random() < lethal[s]))
hits = pd.DataFrame(rows, columns=["plane", "section", "fatal"])

# A plane is lost if any of its hits was fatal. Planes without hits always return.
lost = hits.groupby("plane")["fatal"].any().reindex(range(n_planes), fill_value=False)
hits["returned"] = ~hits["plane"].map(lost)
print(f"returned: {(~lost).sum()} of {n_planes} planes")

# Holes per unit area, relative to an even spread (1.0 = as expected)
def density(h):
    share = h["section"].value_counts(normalize=True).reindex(sections, fill_value=0)
    return share / p_section

table = pd.DataFrame({
    "all planes": density(hits).values,
    "returned only": density(hits[hits["returned"]]).values,
}, index=sections)
print(table.round(2))
print("Most holes among returned planes:", table["returned only"].idxmax())
print("Fewest holes among returned planes:", table["returned only"].idxmin())
`;
