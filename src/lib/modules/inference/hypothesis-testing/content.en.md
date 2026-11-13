<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A significance test works like a court case: the defendant is presumed innocent until the evidence is very unlikely
under that assumption. Here the "defendant" is a bakery's claim that its loaves weigh 500 g on average. You weigh a
few loaves and ask: if the claim were true, how surprising would this sample be?

You set the true mean weight yourself, so you know the truth. The test does not – it only sees the sample.

<Simulation />

<TryThis>

- Set the true mean to 500 g and press **Weigh a new sample** many times. How often do you reject H₀ at α = 0.05?
  Each of those rejections is a false alarm.
- Set the true mean to 496 g and compare n = 5 with n = 80. Why does the larger sample reject much more often?
- Switch H₁ to **μ &lt; 500**. Find a sample where the one-sided test rejects but the two-sided one does not. Why does the
  direction of H₁ have to be chosen _before_ you see the data?
- Set α = 0.01. The rejection region shrinks – what happens to false alarms, and what happens to missed differences?
- With the two-sided test, compare the confidence interval with the decision over several samples. Is 500 g ever
  inside the interval when H₀ is rejected?

</TryThis>

## The formulas behind the steps

The test statistic measures how far the sample mean lies from the claimed value, in units of the standard error:

<Formula tex={String.raw`t = \frac{\bar x - \mu_0}{s/\sqrt{n}}`} />

If H₀ is true, t follows a t distribution with n − 1 degrees of freedom. The p-value is the probability, under H₀, of
a t at least as extreme as the observed one:

<Formula tex={String.raw`p_{\text{two-sided}} = P\bigl(|T| \ge |t|\bigr), \qquad p_{\text{one-sided}} = P(T \le t)`} />

Rejecting H₀ when p &lt; α is the same as rejecting when t falls in the rejection region beyond the critical value, for
example |t| &gt; t<sub>1−α/2, n−1</sub> in the two-sided case. The (1 − α) confidence interval for μ excludes μ₀
exactly in those cases.

A rejected H₀ means: this sample would be unusual if the claim were true. It can still be a false alarm, and a
non-rejection can still be a missed difference – the next module, Type I & II errors and power, shows how often.

**Takeaway:** "Do not reject H₀" is not proof that H₀ is true. Absence of evidence is not evidence of absence – with a
small sample, even a clearly underweight bakery can get away with it.
