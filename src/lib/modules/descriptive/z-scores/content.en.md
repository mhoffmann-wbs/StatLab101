<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Is 68 points a good result? It depends. In an exam where the class averages 60 it is a strong one, in an exam where the
class averages 75 it is not. A raw score means little without its distribution: you need to know where the middle is
and how far values typically stray from it.

The **z-score** answers both at once. It counts how many standard deviations a value lies above (positive) or below
(negative) the mean. Because the unit is "standard deviations" instead of points, minutes or euros, values from
completely different scales become comparable.

Below, you scored 68 points in a statistics exam and 81 in a language exam. The upper plots show the raw points of each
class, the lower plot puts both classes on one common z-axis.

<Simulation />

<TryThis>

- Compare the two raw results with the two z-scores. Which exam is relatively better, and does the raw score alone
  point to the same answer?
- Drag the language class dots closer together so that its standard deviation shrinks. What happens to your z-score
  for the language exam, although your 81 points stay the same?
- Move your statistics slider to the class mean. What z-score do you get, and where does your marker sit on the
  z-axis?
- Drag a single dot far away from its class. What happens to the mean and standard deviation, and how large is that
  student's z-score? Would you call it unusual?
- Compare the share of the class at or below you with Φ(z). They are close for a bell-shaped class. Drag the dots
  into a lopsided pile: does Φ(z) still match?

</TryThis>

## From a value to a z-score

<Formula tex={String.raw`z = \frac{x - \bar{x}}{s}`} />

The numerator shifts the value so that the mean becomes 0, the denominator rescales so that one standard deviation
becomes 1. Applied to a whole data set, this gives a new data set with mean 0 and standard deviation 1. This is why the
two classes in the lower plot are centred on the same line and have the same width.

How to read a z-score: z = 0 is exactly average, z = +1 is one standard deviation above, z = −2 two below. **If the
data are roughly bell-shaped**, about 68 % of the values lie within ±1 and about 95 % within ±2, so z = 2 is already
unusual and the share of values below is about Φ(z), the standard normal distribution function (see the normal
distribution module). That is the "if normal" readout. The "share of class at or below you" counts the actual class
instead and needs no such assumption.

Standardising only shifts and rescales; it does **not change the shape** of the distribution. A skewed distribution
stays skewed, and z-scores do not make data normal. For a skewed class the rule of thumb with Φ(z) can be off, while the
actual share remains correct.

Where else z-scores appear: the common outlier rule flags values with |z| &gt; 3 (see the outliers module), and the
correlation coefficient is the average product of the two standardised variables (see the correlation modules).

## Takeaway

A z-score says how many standard deviations a value is from the mean. It puts values from different scales on a common
footing, so you can compare them. It keeps the shape of the distribution, and it only translates into a percentile
reliably when the data are roughly normal.
