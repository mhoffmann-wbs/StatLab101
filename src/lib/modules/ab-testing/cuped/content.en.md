<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Take a metric such as the minutes a user watches per week. Most of its variation has nothing to do with your experiment:
heavy users were heavy before the test too, light users were light. That variation is **noise** for the comparison, and
it makes the confidence interval wide.

But you often know something about every user from _before_ the experiment. If you measured the same metric in the
weeks before the test, you can predict a large part of each user's value and subtract it. This is called **CUPED**
(Controlled-experiment Using Pre-Experiment Data). Each user's value becomes "minutes during the test, corrected for
how much they usually watch". The groups are still compared by their means, but the leftover noise is smaller.

Each dot below is one user: minutes before the test on the x axis, minutes during the test on the y axis. The line is
the pooled trend. Switch the plot to the adjusted values to see the cloud flatten, then compare the two analyses.

<Simulation />

<TryThis>

- With the default settings, press **New random run** several times. The CUPED interval is always narrower than the raw
  one, and the estimate usually lands closer to the true effect. How often does only CUPED reach significance?
- Set **ρ = 0**. The adjustment now finds nothing to remove: θ is near 0 and the two intervals are almost identical.
  Then move ρ to **0.9** and watch the variance reduction and the number of users you need.
- Press **Repeat 200 experiments** at the default settings. Both histograms are centred on the true effect (neither
  analysis is biased), but the CUPED one is narrower. Compare the share of significant results: this is the power gain.
- Set the true effect to **0** and repeat 200 experiments. About 5 % of results are significant for _both_ analyses –
  CUPED does not create more false positives, it only removes noise.
- Look at the readout for 80 % power. With ρ = 0.7, how many fewer users do you need? Compare with 1 − ρ².

</TryThis>

## Why it works

CUPED subtracts the part of the metric that the pre-period value predicts. With the pre-experiment value x and the
metric y during the test:

<Formula tex={String.raw`y^{\text{cuped}}_i = y_i - \theta\,(x_i - \bar x), \qquad \theta = \frac{\operatorname{Cov}(x, y)}{\operatorname{Var}(x)}`} />

This θ is exactly the slope of the regression line in the plot. It is computed once from the pooled data of both groups,
so both groups are adjusted in the same way. Because of randomisation, the average pre-period value is the same in
both groups apart from chance, so subtracting θ·(x − x̄) does not shift the difference in means. It only removes noise
that is unrelated to the treatment. With correlation ρ between before and during, the variance of the group means
shrinks to

<Formula tex={String.raw`\operatorname{Var}\bigl(\bar Y_{\text{cuped}}\bigr) = \operatorname{Var}\bigl(\bar Y\bigr)\,(1 - \rho^2)`} />

so the standard error shrinks by a factor √(1 − ρ²) and you need only (1 − ρ²) times as many users for the same power.
With ρ = 0.7 that is about half, with ρ = 0.9 only a fifth.

## What to watch out for

- **The covariate must not be affected by the treatment.** Data from before the experiment is safe. If x is measured
  _during_ the test and B changes it, you subtract part of the real effect and bias the result.
- **Only a correlated covariate helps.** For ρ close to 0 you gain nothing (but lose nearly nothing either). Metrics
  with high user-level stability, such as time spent or spend per user, work best.
- **New users have no history.** A common choice is to give them x = the mean of x, so their value is left unchanged by
  the adjustment.
- **It is regression adjustment.** CUPED gives the same estimate as a linear regression of y on the group indicator and
  the pre-period value (ANCOVA). Several covariates work the same way.

**Takeaway:** if you have a pre-experiment measurement that correlates with your metric, subtract its predictable part.
The estimate stays unbiased, the interval shrinks by √(1 − ρ²), and you reach the same power with (1 − ρ²) times the
users – or detect smaller effects with the users you have.
