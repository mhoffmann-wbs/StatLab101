export interface Params {
	prevalence: number;
	sensitivity: number;
	specificity: number;
}

export const python = ({ prevalence, sensitivity, specificity }: Params) => `import math
import numpy as np

prevalence = ${prevalence}     # P(condition): share of people who have it
sensitivity = ${sensitivity}   # P(positive | condition)
specificity = ${specificity}   # P(negative | no condition)

# Exact Bayes' theorem
p_pos = sensitivity * prevalence + (1 - specificity) * (1 - prevalence)
ppv = sensitivity * prevalence / p_pos                    # P(condition | positive)
npv = specificity * (1 - prevalence) / (1 - p_pos)        # P(no condition | negative)
print(f"P(condition | positive)    = {ppv:.2%}")
print(f"P(no condition | negative) = {npv:.2%}")

# Natural frequencies for 1,000 people (rounded to whole people)
def whole(x):  # round to whole people, ties go down
    return math.ceil(x - 0.5 - 1e-9)

n = 1000
with_cond = whole(n * prevalence)
without = n - with_cond
tp = whole(with_cond * sensitivity)
fn = with_cond - tp
tn = whole(without * specificity)
fp = without - tn
print(f"\\n{'':>16}{'positive':>10}{'negative':>10}{'total':>8}")
print(f"{'condition':>16}{tp:>10}{fn:>10}{with_cond:>8}")
print(f"{'no condition':>16}{fp:>10}{tn:>10}{without:>8}")
print(f"Of {tp + fp} positives, {tp} are true positives and {fp} are false positives.")

# Simulation: 100,000 random people confirm the exact result
rng = np.random.default_rng(seed=1)
m = 100_000
has = rng.random(m) < prevalence
positive = np.where(has, rng.random(m) < sensitivity, rng.random(m) > specificity)
print(f"\\nSimulated P(condition | positive)    = {has[positive].mean():.2%}")
print(f"Simulated P(no condition | negative) = {(~has[~positive]).mean():.2%}")
`;
