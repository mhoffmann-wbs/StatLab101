<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

You measure the resting heart rate of 12 people, then again after 8 weeks of training. You now have two columns of
numbers. Are they two independent samples? No: the second column is the first column, one more time. Some people have
a resting heart rate of 55, others of 85, and that difference between people is far larger than what training
does to any one of them.

An unpaired test does not know this. It sees two wide, overlapping clouds of values and concludes that the means
cannot be told apart. A paired test first subtracts each person from themselves. The big differences between people
cancel out, and what is left is each person's change, which is small but consistent.

Below you can switch the connecting lines on and off. Without them you see two clouds. With them you see 12 people
who nearly all moved down.

<Simulation />

<TryThis>

- Switch **Show pairs** off and on. Without the lines, can you tell by eye that the heart rates dropped? With the
  lines, how many people went down?
- Compare the two p-values at the default settings. The same 24 numbers give two different verdicts. Which analysis
  has the smaller standard error, and by what factor (see the last readout)?
- Drag **How different people are (SD)** to 0. Everyone now has the same base heart rate. What happens to the
  correlation, to the two standard errors and to the two p-values?
- Set **How different people are (SD)** to 15. Does the unpaired test get any chance of finding the effect? Does the
  paired test lose power?
- Set **True effect of training** to 0 and press **New random run** a few times. Both tests should find
  nothing. Is the paired test more likely to give a "significant" result by accident than the unpaired one?
- Set the effect to 0.5 or −10. For which effect sizes do the two tests start to agree?

</TryThis>

## The paired t-test is a one-sample test

Compute each person's change and forget the original columns:

<Formula tex={String.raw`d_i = \text{after}_i - \text{before}_i,\qquad t = \frac{\bar d}{s_d/\sqrt{n}},\qquad \text{df} = n - 1`} />

This is a one-sample t-test of the differences against 0. It has only n − 1 degrees of freedom, since there are
only n differences. The unpaired test has nearly twice as many, but it pays for them with a larger standard error.

The reason is the variance of a difference:

<Formula tex={String.raw`\operatorname{Var}(d) = \sigma^2_{\text{before}} + \sigma^2_{\text{after}} - 2\,\operatorname{cov}(\text{before},\text{after})`} />

The unpaired test effectively ignores the covariance term. When the same people are measured twice, before and
after are strongly correlated, the covariance is large and subtracting it removes most of the variance. That is the
same trick as in CUPED: use what you know about each unit's baseline to remove noise that has nothing to do with the
effect.

## When are data paired?

Data are paired when each value in one group has a natural partner in the other: the same person measured twice
(before and after), the same unit under two conditions, twins, matched pairs, the left and the right eye of one
patient. What matters is how the data were collected, not how they look.

Analysing paired data as unpaired is still valid, but it wastes power: the test is conservative and finds fewer real
effects. The reverse is wrong. If the groups are independent, for example two random sets of visitors in an A/B test,
there is no partner to subtract, and a paired test would make up a pairing that does not exist. It would also be
misleading to pair rows just because they happen to be in the same position in a table.

**Takeaway:** if the same units are measured twice, use the paired test. It looks at each unit's change, removes the
differences between units and finds effects that the unpaired test drowns in noise. The more strongly before and
after are correlated, the more you gain.
