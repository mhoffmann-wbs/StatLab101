<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Revenue per user is one of the most common A/B test metrics – but the data looks nothing like a bell curve. Most users
buy nothing, a few spend a little, and a handful spend a lot. Yet the standard tool for comparing two averages, the
**t-test**, still works well. The reason is the **Central Limit Theorem**: even if single values are very skewed, the
_mean_ of many of them is approximately normally distributed, and the t-test only compares means.

Run an experiment below and look at the order values of the buyers. Then use the repetition to check whether the test
can be trusted.

<Simulation />

<TryThis>

- Look at the **median** revenue per user. Why is it €0 for both groups, and why is it useless for judging the
  experiment? Which number does the test use instead?
- Set the uplift to **0 %** and press **Run experiment** many times. How often does the result come out significant?
  Then press **Repeat 1,000 experiments** to count properly.
- Set **n = 50** and **σ = 1.5**, then repeat 1,000 experiments. The false-positive rate is far _below_ 5 %, and the
  histogram does not follow the curve. With only two or three buyers per group the test is not behaving as advertised –
  it becomes too cautious and will rarely detect a real uplift either. Some runs even have no valid test. Now try
  **n = 2,000** with σ = 0.8: the rate is close to 5 %.
- Back to the default settings with +10 % order value: how many users per group do you need before the experiment
  detects the uplift in most runs? Compare this with the conversion-rate tests – the revenue metric is much noisier.

</TryThis>

## How the test works

The **Welch t-test** divides the difference of the group means by its standard error. It does not assume that both
groups have the same spread:

<Formula tex={String.raw`t = \frac{\bar x_B - \bar x_A}{\sqrt{\dfrac{s_A^2}{n_A} + \dfrac{s_B^2}{n_B}}}`} />

Without a true difference, t follows approximately a t distribution with the Welch–Satterthwaite degrees of freedom:

<Formula tex={String.raw`\mathrm{df} = \frac{\bigl(s_A^2/n_A + s_B^2/n_B\bigr)^2}{\dfrac{(s_A^2/n_A)^2}{n_A-1} + \dfrac{(s_B^2/n_B)^2}{n_B-1}}`} />

The confidence interval for the difference is

<Formula tex={String.raw`(\bar x_B - \bar x_A) \pm t_{1-\alpha/2,\,\mathrm{df}} \cdot \sqrt{\frac{s_A^2}{n_A} + \frac{s_B^2}{n_B}}`} />

The more skewed the data and the fewer the users, the worse the normal approximation of the mean – and the less the
t distribution describes what really happens.

**Takeaway:** with enough users, the t-test handles skewed revenue data well. Be careful with small samples and
extreme outliers: then the false-positive rate can be far off 5 % (here too low, so the test also loses power) – and an
A/A check like the one above shows you.
