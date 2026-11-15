<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Before you compute anything, look at the shape of your data. Two datasets can share the same mean and standard
deviation and still look completely different – and then a single "typical value" can be misleading.

Below, the daily visitors of a web shop are simulated in four different shapes. All four are built to have the same mean
(500) and the same standard deviation (150). Only the shape changes.

<Simulation />

<TryThis>

- Select **Normal** and compare mean and median in the table. Now switch to **Right-skewed**. Which one is larger,
  and why does the long right tail pull the mean in that direction?
- Select **Two peaks**. The mean sits at 500 – but how many days are close to 500? Is the mean a "typical" value here?
- Click through all four shapes with n = 5,000. The mean and the standard deviation hardly change. What does that tell
  you about what the standard deviation can and cannot describe?
- Compare the IQR and the standard deviation across the shapes. Which shape has the widest middle half of the data
  relative to its standard deviation?
- Move n down to 20 and press **Draw sample** a few times. How reliably can you recognise the shape? Then go to
  5,000: how closely does the histogram follow the curve?

</TryThis>

## Measuring centre, spread and shape

The mean and the sample standard deviation are

<Formula tex={String.raw`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i, \qquad s = \sqrt{\frac{1}{n-1}\sum_{i=1}^{n} (x_i - \bar{x})^2}`} />

The mean is pulled towards extreme values, the **median** (the middle value when sorted) is not, and the **IQR**
(the distance between the 25th and the 75th percentile) describes the spread of the middle half of the data. To put a
number on asymmetry, the **skewness** is the average cubed standardised deviation:

<Formula tex={String.raw`g_1 = \frac{\frac{1}{n}\sum_{i=1}^{n} (x_i - \bar{x})^3}{\left(\frac{1}{n}\sum_{i=1}^{n} (x_i - \bar{x})^2\right)^{3/2}}`} />

It is about 0 for symmetric shapes, positive when the long tail points right and negative when it points left. Here the
right-skewed shape has a theoretical skewness of 2. For such shapes the mean lies above the median. A symmetric shape
has mean and median together – but, as the two-peaked shape shows, that does not make the mean a typical value. The
shown skewness is the sample version, so it varies from sample to sample, especially for small n.

## Takeaway

Always plot your data. The mean and the standard deviation alone can hide very different shapes, and for skewed data
the median often describes a typical day better than the mean.
