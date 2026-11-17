<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

If you knew the true standard deviation σ, a sample mean divided by its standard error σ/√n would follow the normal distribution exactly. In practice you do not know σ. You plug in the standard deviation s of your own sample, and s changes from sample to sample. A small sample sometimes underestimates σ by a lot, and then the ratio explodes. The result still looks like a bell, but with **heavier tails**: extreme values happen more often than the normal curve says. This is the **t-distribution**, first worked out by William Gosset, a brewer at Guinness who published as "Student".

Below, samples of size n are drawn from a normal population with μ = 0 and σ = 1. Each sample gives a z value (using the known σ) and a t value (using its own s). Start with n = 5 and compare the shaded tail of the t curve with the 5 % that the normal curve promises.

<Simulation />

<TryThis>

- Leave n = 5 and read the theory box: how large is P(|T| &gt; 1.96)? Then press **Draw 1,000 samples** a few times. Does the share of |t| &gt; 1.96 settle near that number, while the share of |z| &gt; 1.96 stays near 5 %?
- Move n down to 2, so df = 1. How wide must the interval be to catch 95 % of the t values? Look at the critical value and at how many t values fall outside ±6.
- Move n up step by step to 10, 20 and 30. Watch the critical value in the table fall towards 1.96 and the t curve merge with the normal curve. From which n on would you not care about the difference?
- Pick n = 10 and draw several thousand samples. The critical value is 2.26, so a 95 % interval x̄ ± 1.96·s/√n would be too narrow. About what share of samples would it miss the true mean μ?
- Compare the histograms of t and z at n = 3. Both are centred at 0. What differs: the centre, the spread, or the tails?

</TryThis>

## The t statistic and its critical value

Standardising a sample mean with the estimated standard deviation gives

<Formula tex={String.raw`T = \frac{\bar{X} - \mu}{S/\sqrt{n}} \sim t_{n-1}`} />

The t-distribution has one parameter, the degrees of freedom df = n − 1 (one is "used up" by estimating the mean when computing s). It is symmetric around 0, and as df grows it approaches the standard normal distribution. For a 95 % confidence interval you use the critical value t<sub>0.975, n−1</sub> in place of 1.96:

<Formula tex={String.raw`\bar{x} \;\pm\; t_{0.975,\,n-1}\cdot \frac{s}{\sqrt{n}}`} />

The same critical values are used in t-tests: a test statistic is called significant at the 5 % level when |t| exceeds t<sub>0.975, df</sub>.

**Takeaway:** when you estimate σ from a small sample, the extra uncertainty in s makes extreme standardised means more likely than the normal curve says. The t-distribution accounts for this with heavier tails, so intervals must be wider (2.26 instead of 1.96 at n = 10, 12.71 at n = 2). By about n = 30 the difference is small, and for large n it disappears.
