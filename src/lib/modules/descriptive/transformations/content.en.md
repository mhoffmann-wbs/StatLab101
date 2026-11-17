<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Incomes, page load times, order values, follower counts: many real measurements are **right-skewed**. Most values
are small, a few are huge. The histogram turns into one tall bar next to the axis with a long, thin tail, the mean
sits far above the median, and a box plot flags a whole row of "outliers".

Often the cause is not a handful of strange values but the way the data come about: effects _multiply_ instead of
add. A big order is not 50 € more than a normal one, it is twice as big. The **logarithm** turns multiplying into
adding. It spreads out the many small values and pulls in the few big ones, and the result is often a roughly
symmetric hill. The **square root** works in the same direction, only more gently.

Below are 500 order values from an online shop. Switch the scale and watch what happens to the picture and to the
numbers.

<Simulation />

<TryThis>

- On the scale **None**, note the mean and the median. How far apart are they, and how many orders does the box
  plot flag as outliers?
- Switch to **Square root**. What happens to the skewness and to the number of outliers? Is the hill symmetric yet?
- Switch to **log10**. Compare mean and median, the skewness and the outliers once more. Which scale describes a
  "typical" order best?
- Look at **Back in euros**: where does the geometric mean land, near the arithmetic mean or near the median?
  Why can a few huge orders drag the arithmetic mean up but hardly move the geometric mean?
- Press **New random run** several times on the **log10** scale. How stable are the skewness and the number of
  outliers? Then look at the picture of the number line: how many euros does one step on the log line stand for
  between 1 and 10, and how many between 100 and 1,000?

</TryThis>

## When to transform, and what to say afterwards

A transformation is worth trying when the data are positive, strongly right-skewed and the effects are
multiplicative (prices, durations, counts of followers). Then a log scale often gives a plot you can read, summaries
that are not dominated by a few values, and, later, models whose residuals look much better. If values can be 0, the
log does not exist; a common workaround is log(x + 1), but the result then depends on the unit you measure in, so
use it with care.

The numbers on a log scale are hard to read, so translate them back. On the log10 scale a difference of 1 means
"×10", a difference of 0.3 means "about ×2". The mean of the logs, taken back with 10 to the power, is the
**geometric mean**. It is typically close to the median of a log-normal sample, not to the arithmetic mean:

<Formula tex={String.raw`\text{GM} = 10^{\,\overline{\log_{10} x}}`} />

**Skewness** measures the lopsidedness as the mean of the cubed z-scores. It is 0 for a symmetric sample, positive
with a long right tail, and negative with a long left tail:

<Formula tex={String.raw`\text{skew} = \frac{1}{n}\sum_{i=1}^{n}\left(\frac{x_i - \bar{x}}{s}\right)^{3}`} />

A transformation changes the scale, not the facts. A real error in the data is still an error after taking logs, and
an extreme order is still extreme, it just looks less so. Do not transform only to make a problem disappear: first
ask why the values are so spread out, then decide which scale answers your question.

**Takeaway:** if your data are positive and skewed because effects multiply, a log transform gives a symmetric,
readable picture. Report results back in the original units (geometric mean, ratios), and never use a transformation
to hide values you should have looked at.
