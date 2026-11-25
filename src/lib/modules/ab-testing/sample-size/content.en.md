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

### Why online calculators disagree

Sample size calculators all use this idea but differ in the details, so they give slightly different numbers for
the same inputs. The most common difference: which rate goes into the variance under H₀. The formula above uses the
pooled rate p̄, which matches the z-test you run at the end. Some calculators (Evan Miller's, for example) use only
the baseline rate p₁. If the variant should convert better and the rates are below 50 %, p₁ has the smaller variance,
so they ask for fewer users. Switch **Variance under H0 from** to _baseline rate only_ to compare.

<TryThis>

- Set the baseline to **2 %** and the MDE to **20 %** (relative), then switch the variance under H0 between _pooled
  rate_ and _baseline rate only_. How many users per group does the shortcut save?
- With _baseline rate only_, press **Check by simulation**. The simulation runs the pooled z-test you would use at the
  end. Does it still reach 80 % power?

</TryThis>

## More than two versions

With an A/B/C test, every visitor still lands in exactly one group, so each group gets only a third of the traffic.
If nothing else changed, the users per group would stay the same and only the duration would grow – by a factor of
k/2 for k groups. But every variant is compared with A, so you now run k − 1 tests. If each of them uses α, the chance
of at least one false alarm rises well above α (see [multiple testing](../multiple-testing/)). The **Bonferroni
correction** tests each comparison at α/(k − 1) instead – and a stricter α needs **more users per group** as well. So
more versions cost you twice: the traffic is split, and each group has to grow.

<TryThis>

- Set the **number of versions** to **3** (A/B/C). By what factor does the duration grow? How much of that comes from splitting the
  traffic, and how much from the correction?
- Go up to **5** versions with Bonferroni. Then switch the correction to _none_: how much faster is the test, and how
  high does the chance of a false alarm climb?

</TryThis>

## Another metric: revenue per user

Not every test counts conversions. If you compare the **revenue per user**, the metric is continuous and you need
the standard deviation σ of revenue instead of a baseline rate. Revenue is skewed – most users spend nothing, a few
spend a lot – so σ is often larger than the mean. Switch the **Example** above to _Revenue per user_ and watch how
many users that noise costs. Capping extreme orders (winsorising) lowers σ and shrinks the test.

<TryThis>

- In the revenue example, cut the standard deviation from **20 €** to **10 €**. By what factor does the sample shrink?
- Keep σ at 20 € and ask for an MDE of **2,5 %** instead of **5 %** (relative). What happens to n, and how long would
  the test run at 5,000 visitors a day?

</TryThis>

For two means with the same number of users **n** per group and a common standard deviation σ:

<Formula tex={String.raw`n = \frac{2\,(z_{1-\alpha/2} + z_{1-\beta})^2\,\sigma^2}{\delta^2}`} />

with δ the difference in means you want to detect. The sample size grows with (σ/δ)²: a noisier metric or a smaller
effect both get expensive fast.

## Takeaway

The required sample grows with 1/MDE²: detecting half the effect costs four times the traffic. So agree on a
realistic MDE up front, calculate the sample size, and run the test until you have reached it – stopping early
whenever the p-value looks good brings back the problem from the simulator. Every extra version costs more than its
share of the traffic, so test only the variants you really believe in.
