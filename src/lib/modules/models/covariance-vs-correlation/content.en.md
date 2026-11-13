<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Is a covariance of 233 large? You cannot tell: it is measured in °C · scoops, so it depends on whether you
count temperature in Celsius or Fahrenheit and sales in scoops or euros. The **correlation r** is the
covariance after removing the units, which is why it always lies between −1 and +1.

Change the units below. The cloud of points never moves, only the axis labels and the numbers do.

<Simulation />

<TryThis>

- Switch the temperature from **°C** to **°F**. By which factor does the covariance change, and what happens to r?
- Switch the sales from **scoops** to **€ revenue** (2.50 € per scoop) and then to **thousand €**. Compare the
  covariance with the table: by which factors does it change?
- Tick **Standardise both**. What are the units on the axes now, and how does cov(z_x, z_y) compare with r?
- With standardising on, switch the units. Does anything change at all?
- Press **New random run** a few times. Which of the two numbers changes from run to run, and which one stays
  comparable between different unit choices?

</TryThis>

## Covariance, units and standardising

The sample covariance averages the products of the deviations from the means (with n − 1 in the denominator):

<Formula tex={String.raw`\operatorname{cov}(x, y) = \frac{\sum_{i=1}^{n} (x_i - \bar x)(y_i - \bar y)}{n - 1}`} />

Its unit is the unit of x times the unit of y. Rescaling and shifting the variables changes it in a predictable
way: shifts (such as the +32 from °C to °F) drop out because only deviations from the mean count, while scale
factors multiply through:

<Formula tex={String.raw`\operatorname{cov}(a x + b,\; c y + d) = a \cdot c \cdot \operatorname{cov}(x, y)`} />

So °C → °F multiplies the covariance by 1.8, and scoops → € by 2.5. The correlation divides this by both
standard deviations, which carry the same factors, so they cancel:

<Formula tex={String.raw`r = \frac{\operatorname{cov}(x, y)}{s_x \, s_y} = \operatorname{cov}\!\left(\frac{x - \bar x}{s_x},\, \frac{y - \bar y}{s_y}\right)`} />

The right-hand side says that r is the covariance of the two z-scores. A z-score measures a value in standard
deviations from the mean, so it has no unit, and that is exactly what you see when you standardise.

**Takeaway:** the covariance tells you the direction of a relationship but its size depends on the units, so you
cannot compare it across variables or studies. Report the correlation r when you want a unit-free measure of how
strongly two variables move together.
