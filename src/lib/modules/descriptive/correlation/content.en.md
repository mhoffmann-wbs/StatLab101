<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Do two things move together? On hot days an ice-cream stand sells more, on cold days less. The **correlation
coefficient r** puts a number on this: +1 means the points lie perfectly on a rising line, −1 on a falling line,
and 0 means no _linear_ pattern at all.

Pick a target correlation ρ and look at the cloud it produces. The points are yours to move, and r follows
along.

<Simulation />

The second example, **Anscombe's quartet**, shows why you should always plot your data. Four datasets of 11 points
each share almost exactly the same means, variances, r (about 0.82) and regression line ŷ ≈ 3.0 + 0.5·x, so these
numbers alone cannot tell them apart. One is a clean linear trend, one is a curve, one is a line with a single
outlier, and in one a single point far to the right creates the whole trend.

<TryThis>

- Set ρ to **0.3**, **0.7** and **−0.9** in turn and compare the clouds with the reference pictures below the plot.
  From which value on do you clearly see a trend?
- Set ρ = **0**, choose n = **10** and press **New random run** a dozen times. How large can r get even though
  the true correlation is zero? Repeat with n = **100**.
- Set ρ = **0.6** and drag a single point into a far corner against the trend (for example hot day, almost no
  sales). How much does r change with n = **10**, and how much with n = **100**?
- Look at the U-shaped reference picture: the relationship is obvious, yet r is about 0. What does that tell you
  about what r measures?
- Watch the shaded quadrants while you drag a point from one quadrant into another. Which quadrants push r up,
  which push it down?
- Switch the example to **Anscombe's quartet**. Which of the four datasets is a good fit for a straight line, and
  for which would you not report r together with a regression line? Compare the stats lines, then the pictures.
- Load **dataset IV** and drag the single point at x = 19 downwards and upwards. Then drag it to x = 8, level with the
  others. What drives r in this dataset, and what happens to the line (and to r) when all points share the same x?

</TryThis>

## How r is calculated

For each point, look at how far it lies from the means, x̄ and ȳ. The dashed lines split the plot into four
quadrants. A point in the upper right or lower left has two deviations with the same sign, so their product is
positive. A point in the upper left or lower right has opposite signs, so the product is negative. r adds up
all these products and scales the result so that it always lies between −1 and +1:

<Formula tex={String.raw`r = \frac{\sum_{i=1}^{n} (x_i - \bar x)(y_i - \bar y)}{\sqrt{\sum_{i=1}^{n} (x_i - \bar x)^2 \cdot \sum_{i=1}^{n} (y_i - \bar y)^2}}, \qquad -1 \le r \le 1`} />

Because the formula measures how well the points follow a **straight line**, a curved pattern can have r ≈ 0.
Because it is built from squared deviations, one far-away point has a large pull, especially in a small sample.
And a high r says that two quantities move together, not that one causes the other: ice-cream sales and sunburns
both rise with the temperature. A later chapter connects r to covariance and regression.

**Takeaway:** r describes the strength and direction of a _linear_ association. Look at the scatter plot before
you trust the number, be wary of single extreme points and small samples, and do not read causation into it.
