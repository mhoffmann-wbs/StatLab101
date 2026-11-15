<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

You cannot read 500 numbers at once, so you plot them. But every plot makes choices for you: a histogram has to
decide how wide its bars are, a smooth density curve how smooth it is, and a box plot keeps only five numbers.
Choose differently and the same data tell a different story.

Below are the response times of two web servers. Server A answers half of the requests from a fast cache and the
other half from a slower database. Server B has no such split. Play with the histogram first, then compare both
servers in four different views.

<Simulation />

<TryThis>

- With server A and the starting bin width of 30 ms you see two peaks. Raise the bin width to 150 ms: what is left of them?
  Now go down to 5 ms. Which bars show the shape, and which only show chance?
- Set the bin width to 80 ms and move **Bin start** slowly from 0 to 75 ms. The data do not change – does the
  picture?
- Move the bandwidth h to 150 ms, then to 3 ms. Tick **Show the true density** and look for the h that matches
  it best. Then press **Use rules of thumb**: how close does the rule get?
- Set n to 50 and tick **Show the single bumps**. The density curve is the sum of one small bell per request.
  What happens to the bells when you change h?
- In **Same data, four views**, look at the box plots: server A and server B look almost the same, and the table
  agrees. Now switch to the strip plot, the violin and the ECDF. Where do you see the two peaks of server A? In the
  ECDF, what does a peak look like, and what does the gap between them look like?
- Switch the histogram to server B, set n to 50 and the bin width to 10 ms, and press **New random run** a few
  times. Does server B sometimes seem to have several peaks too?

</TryThis>

## Bars and bumps

A **histogram** cuts the axis into bins of width w and counts the values in each. To make the bars comparable
with a density curve, the height is the count divided by n·w, so the bars have a total area of 1:

<Formula tex={String.raw`\text{height of a bar} = \frac{\text{values in the bin}}{n \cdot w}`} />

A **kernel density estimate** (KDE) replaces every value by a small normal bell with standard deviation h, the
**bandwidth**, and adds them up. φ is the density of the standard normal distribution:

<Formula tex={String.raw`\hat f(x) = \frac{1}{n\,h} \sum_{i=1}^{n} \varphi\!\left(\frac{x - x_i}{h}\right)`} />

A small w or h shows every random wiggle, a large one smooths real features away. Two common rules of thumb
choose them from the data, the Freedman–Diaconis rule for the bin width and Scott's rule for the bandwidth
(s is the standard deviation):

<Formula tex={String.raw`w = 2\,\text{IQR}\cdot n^{-1/3}, \qquad h = s \cdot n^{-1/5}`} />

Both rules assume a fairly simple shape with one peak. With two peaks, Scott's rule tends to smooth a little too
much, so treat them as a starting point, not as the answer.

A **box plot** shows only Q1, the median, Q3 and the whiskers. Very different shapes can share these numbers, as
servers A and B do. A **strip plot** shows every value, a **violin** is a mirrored density estimate, and the
**ECDF** (empirical cumulative distribution function) shows the share of values up to each point. The ECDF needs
no bin width and no bandwidth at all: a peak is where it climbs steeply, a gap is where it runs flat.

**Takeaway:** before you trust a summary, look at the data in more than one way. Try several bin widths and
bandwidths, and do not let a box plot be the only picture – it cannot show two peaks.
