<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

"The average page load time is 600 ms" sounds fine – and hides the one visit in a hundred that waits several
seconds. Web teams therefore report **percentiles**: the 90th percentile (p90) is the load time that 90 % of
visits stay below, the 99th (p99) is the one that 99 % stay below.

Move the slider and watch the threshold travel through 200 simulated page loads. Everything faster than the
threshold is blue, the rest orange. The box plot below summarises the same data by its **quartiles**.

<Simulation />

<TryThis>

- Set p to **50**. This is the median: about half of the visits are faster. Read the number off the readout and
  check it against the table.
- Which percentile marks the fastest 10 % of visits? Which marks the slowest 1 %? Look at the cumulative chart:
  how does the curve show that the slowest 1 % are spread over a long stretch of the axis?
- Set p to **99** and switch between **20** and **2,000** visits, pressing **New random run** a few times each.
  With 20 visits, how many are slower than p99? How much does p99 jump from run to run compared with 2,000
  visits?
- Read Q1 and Q3 off the box plot and compute the IQR yourself. Compare with the table. Then compare the mean
  with the median: which is larger, and why?

</TryThis>

## From share to value

The **p-quantile** is the value below which a share p of the data lies. Percentiles are quantiles written in
percent: the 90th percentile is the 0.9-quantile. Quartiles split the sorted data into four parts of equal size:

<Formula tex={String.raw`Q_1 = x_{0.25}, \qquad \text{median} = x_{0.5}, \qquad Q_3 = x_{0.75}`} />

With sorted values x₍₀₎ ≤ … ≤ x₍ₙ₋₁₎, the position of the p-quantile is (n − 1)·p. If that position falls
between two values, the result is interpolated linearly between them (the default of NumPy):

<Formula tex={String.raw`h = (n-1)\,p, \qquad x_p = x_{(\lfloor h \rfloor)} + (h - \lfloor h \rfloor)\,\bigl(x_{(\lfloor h \rfloor + 1)} - x_{(\lfloor h \rfloor)}\bigr)`} />

Other software uses slightly different rules for the position, so small samples can give slightly different
quartiles. The **interquartile range** is the width of the middle half of the data:

<Formula tex={String.raw`\text{IQR} = Q_3 - Q_1`} />

The box plot draws exactly this: the box runs from Q1 to Q3, the line inside marks the median. Here the whiskers
reach from the smallest to the largest value; how to treat extreme values specially is the topic of the outliers
module. The cumulative chart shows the same idea from the other side: a percentile reads the curve from the
share on the vertical axis to the value on the horizontal axis.

Percentiles of small samples are unstable. With 20 values, p99 lies between the two largest ones, so a single
slow visit decides it.

**Takeaway:** a percentile tells you the value below which a given share of the data lies. For skewed data such
as load times, the median, quartiles and upper percentiles describe the typical and the slow cases much better
than the mean – but the more extreme the percentile, the more data you need to estimate it reliably.
