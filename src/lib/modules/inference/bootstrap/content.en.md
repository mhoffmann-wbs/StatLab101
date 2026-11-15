<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

You have one sample of delivery times and you want to know how much its median would wobble if you could repeat the
whole sampling. For a mean there is a formula for that. For a median or a 90th percentile there is no simple one.

The **bootstrap** gets around this with a trick: treat your sample as a stand-in for the population. Draw n values
from it **with replacement**, so some values appear twice and others not at all, and compute the statistic on this
**resample**. Do that thousands of times. The spread of these numbers shows how much the statistic wobbles, and the
middle 95 % of them is an interval for it.

Below is one sample of delivery times from a population you can reveal later. Draw a single resample first to see
what one looks like, then draw many.

<Simulation />

<TryThis>

- Press **Draw 1 resample**. Which values were picked more than once, and which not at all? On average about a
  third of the values are left out. Press it a few times: how much does the statistic move?
- Press **Draw 1,000** with the median selected. Read the bootstrap standard error and the 95 % interval in the
  table. Then press **New sample**, draw 1,000 again and compare: how much do both change from one sample to the
  next?
- Select the **Mean** and draw 1,000 resamples. The percentile interval and the t-interval are two different
  recipes. How close are they at n = 30? And at n = 200?
- Select the **Median** and set n to 10. The histogram looks jumpy and gappy. Why? A resample of 10 values can only
  produce a few different medians, because the median is always one of the original values or the mean of two.
  Raise n to 100 and watch the gaps fill.
- Tick **Compare with new samples from the population**. The orange outline is what really happens when you draw
  fresh samples. Is the bootstrap histogram about as wide? Is it centred in the same place? Press **New sample** a
  few times: the bootstrap histogram follows your sample, the orange one stays put.
- Select the **90th percentile** at n = 30, then at n = 200. With few values, the largest ones decide everything.
  How does the bootstrap interval compare with the orange outline in each case?

</TryThis>

## From resamples to an interval

Draw B resamples, each of size n and with replacement, and compute the statistic θ* on each one. The **bootstrap standard error** is simply the standard deviation of these
replicates:

<Formula tex={String.raw`\widehat{\text{SE}}_{\text{boot}} = \sqrt{\frac{1}{B-1} \sum_{b=1}^{B} \left(\hat\theta^*_b - \bar{\theta}^*\right)^2}`} />

The **percentile interval** takes the quantiles of the replicates. For a confidence level of 1 − α, such as 95 %,
cut off α/2 on each side:

<Formula tex={String.raw`\left[\; q_{\alpha/2}(\hat\theta^*),\; q_{1-\alpha/2}(\hat\theta^*) \;\right]`} />

That is the simplest of several bootstrap intervals. Others correct for skewness and bias, and they matter when
the sample is small. The bootstrap also has hard limits: it only knows your sample. If the sample is biased, the
resamples are biased in the same way. If it is tiny, it misses what the population holds in its tails. And the
histogram is always centred on your sample statistic, not on the true value: the bootstrap estimates how much the
statistic wobbles, not where the truth lies.

**Takeaway:** the bootstrap lets your one sample play the population. Resample it, recompute the statistic and
read the spread of the results as the standard error. It works for statistics without a formula, but it cannot
repair a biased or very small sample.
