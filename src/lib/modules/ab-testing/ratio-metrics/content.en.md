<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

You randomise **users**: each person lands in A or B and stays there. But the metric you care about is counted per
**session**: click-through rate = clicks / sessions. It is tempting to treat every session as one independent
coin flip and run the usual two-proportion test with n = number of sessions.

That is wrong. Sessions of the same user belong together: some users click all the time, others never do, and some
come back ten times while others come once. A user with many sessions and a high personal click rate pushes the
whole group's rate up on their own. Your real sample size is closer to the number of **users** than the number of
sessions, so the naive standard error is too small and a test with no real difference "wins" far too often.

The simulation below runs **A/A tests**. Every user has a personal click-through rate around 10 %, with a
number of sessions of at least 1 (average set by the slider). The slider "how different users are" controls how much
the personal rates vary – at the left, everybody clicks with the same probability.

<Simulation />

<TryThis>

- Move "how different users are" all the way to **all alike** and run 1,000 experiments. Both analyses now agree
  and sit near 5 %. Why does the user-level clustering stop mattering?
- Move it to **very different** and run again. How often does the naive test cry wolf now? Compare the three
  bars in the standard-error chart.
- Set the average to **1 session per user**. Then every user is one session, sessions are independent, and the
  problem disappears – even when users differ.
- Go back to the defaults and raise the average to **10 sessions**. Does the naive error get better or worse?
- Raise **users per group** to 5,000. Does a bigger sample fix the naive test? (Hint: look at the
  false-positive rate, not at the p-value.)

</TryThis>

## Why it happens: clusters

A user's sessions behave like a cluster. The more alike the sessions of one user are, and the more sessions a
user has, the less new information each additional session brings. Survey statisticians call the inflation of the
variance the _design effect_. With an average of m sessions per user and a correlation ρ between two sessions of
the same user, it is roughly

<Formula tex={String.raw`\text{design effect} \approx 1 + (m-1)\,\rho`} />

and the standard error is too small by a factor of its square root. At ρ = 0 (all users alike) or m = 1 (one
session each) the effect is 1: no problem. At ρ = 0.3 and m = 4 it is about 1.9, so the naive standard error
is only ~73 % of the truth and the false-positive rate climbs to roughly 15 %.

The rule: **analyse on the unit you randomised.** Users were assigned to groups, so users are the independent
observations.

## The delta method

The metric is a ratio of sums, with y<sub>i</sub> the clicks and x<sub>i</sub> the sessions of user i:

<Formula tex={String.raw`\hat R = \sum y_i / \sum x_i`} />

Both the top and the bottom are random, and they are correlated
(more sessions, more clicks). The delta method – a first-order Taylor expansion of the ratio – gives its variance
from per-user totals:

<Formula
tex={String.raw`\operatorname{Var}(\hat R) \approx \frac{s_y^2 - 2\hat R\, s_{xy} + \hat R^2 s_x^2}{n\,\bar x^2}`}
/>

Here s<sub>y</sub>², s<sub>x</sub>² and s<sub>xy</sub> are the sample variances and the covariance of the per-user clicks and
sessions, and n is the number of **users**. For two groups, add the two variances and divide the difference by
the square root of the sum, as in any z-test. A user-level bootstrap (resample whole users, never single sessions)
gives nearly the same answer without the algebra.

## Simulation model

For each user: sessions = 1 + Poisson(m − 1); personal click-through rate ~ Beta with mean 10 % and
concentration κ = α + β (the slider moves κ from 1,000 down to 2; ρ = 1/(κ + 1) is the correlation between two
sessions of the same user); clicks ~ Binomial(sessions, personal rate). Group B is drawn from exactly the same
distribution as group A.

**Takeaway:** if you randomise users, sessions are not independent observations. Compute ratio metrics from
per-user totals with the delta method (or a user-level bootstrap), and your A/A false-positive rate returns to
the promised 5 %.
