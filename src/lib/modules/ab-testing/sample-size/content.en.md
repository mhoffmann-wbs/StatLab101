<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A test that is too small will probably miss a real improvement; a test that is too large wastes weeks of
traffic. The way out is to decide the sample size **before** you start – it depends on the baseline rate, on the
smallest effect you still care about (the **minimum detectable effect**, MDE), on the significance level α and on
the **power**: the chance that the test finds the effect if it really exists.

Set your numbers below. The first chart shows how power grows with the sample size, the second shows what a test
of this size can – and cannot – detect.

<Simulation />

<TryThis>

- Halve the MDE from **10 %** to **5 %** (relative). How many times larger does the sample become? Does it match
  the factor 4 from the formula below?
- Compare a baseline of **2 %** with one of **20 %** for the same relative MDE of 10 %. Which one needs more users,
  and why?
- Raise the power from **80 %** to **95 %**. How much extra traffic is the added certainty worth?
- Press **Check by simulation**. Is the share of significant experiments close to the calculated power? Start a
  few **new random runs** and see how much the result varies.
- Look at the second chart: what is the power if the true effect is only half of your MDE?

</TryThis>

## How the sample size is calculated

For the two-proportion z-test with the same number of users **n** in each group, the normal approximation gives:

<Formula tex={String.raw`n = \frac{\left(z_{1-\alpha/2}\,\sqrt{2\,\bar p\,(1-\bar p)} + z_{1-\beta}\,\sqrt{p_1(1-p_1) + p_2(1-p_2)}\right)^2}{(p_2 - p_1)^2}, \qquad \bar p = \frac{p_1 + p_2}{2}`} />

Here p₁ is the baseline rate, p₂ = p₁ + MDE the rate you want to detect, α the significance level and
**power = 1 − β**. The z-values are quantiles of the standard normal distribution; for a one-sided test
z₁₋α/₂ becomes z₁₋α. The simulation uses the same model, so the two numbers should agree up to chance.

The difference p₂ − p₁ sits **squared** in the denominator. That is the whole story of this module.

## Takeaway

The required sample grows with 1/MDE²: detecting half the effect costs four times the traffic. So agree on a
realistic MDE up front, calculate the sample size, and run the test until you have reached it – stopping early
whenever the p-value looks good brings back the problem from the simulator.
