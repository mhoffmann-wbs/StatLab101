<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Two cities can have the same average temperature and still very different climates: one mild all year, the other
swinging between freezing winters and hot summers. The mean cannot tell them apart. You need a number for how far the
values typically lie from the mean.

Below, every day's distance from the mean is turned into a square: a day that is 3 minutes away gets a 3 × 3 square, a
day that is 6 minutes away gets one four times as large. The **variance** is the average area of these squares, and the
**standard deviation** is the side length of a square with that average area.

<Simulation />

<TryThis>

- Drag the far-right dot even further to the right. How much do the range, the standard deviation and the variance
  change, and which one reacts most strongly? Look at how large that one square gets.
- Press **Spread out (×1.5)**. The standard deviation is multiplied by 1.5. By what factor does the variance change?
  Then press **Bunch together (×⅔)** twice.
- Remove dots until only two are left and drag them onto the same value. What are the standard deviation and the
  variance now, and why?
- Look at the sum of the deviations in the table, then drag any dot somewhere else. Why is the sum always 0, and why does
  that make it useless as a measure of spread?
- Switch between dividing by n − 1 and by n. With 10 days the difference is small. Remove dots until only two or three
  remain: how big is it now?

</TryThis>

## From deviations to standard deviation

The sample variance and standard deviation are

<Formula tex={String.raw`s^2 = \frac{\sum_{i=1}^{n} (x_i - \bar{x})^2}{n-1}, \qquad s = \sqrt{s^2}`} />

Each term (xᵢ − x̄)² is the area of one square. Squaring makes every deviation positive, so values below and above the
mean no longer cancel (the plain deviations always add up to exactly 0), and it makes far-away points count much more:
twice the distance means four times the area. That is why a single extreme value can dominate the variance.

The variance is measured in squared units (minutes²), which is hard to interpret. Taking the square root brings you back
to minutes: s is the side of the "average square" and describes how far values typically lie from the mean.

Why n − 1? The deviations are measured from x̄, which is itself computed from the same data, so they are a little smaller
than the deviations from the true mean. Dividing by n − 1 instead of n corrects for this when the data are a sample.
The population version divides by n.

## Takeaway

The standard deviation is in the original units and says how far values typically are from the mean. It is sensitive to
extreme values, because squaring gives far-away points a lot of weight.
