<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

An outlier is a value far away from the rest. It can be a mistake – a typo, a broken sensor – or the most interesting
observation in your data. That is why you flag outliers, look at them, and only then decide what to do. Never delete
them blindly.

Below are 20 reaction times in milliseconds. A distracted participant or a typo (3,500 instead of 350) can produce an
extreme value. Two common rules decide what counts as an outlier, and the table shows which measures an outlier drags
along.

<Simulation />

<TryThis>

- Press **Add a typo**. Which of mean, median, standard deviation and IQR jump, and which hardly move? Compare the
  "All points" and "Without flagged" columns.
- Drag the typo back to 350 ms (or double-click it). Does the box plot still flag it? What happens to the mean?
- Press **Add a typo** three times and switch between the two rules. The box-plot rule flags all three, the z-score
  rule with k = 3 flags none: the extreme values inflate the mean and the standard deviation, so their own z-scores
  stay small. Lower k to 2 – now it flags them. Check the note under the chart.
- Press **Reset**. Drag the three slowest dots to about 560, 610 and 680 ms: a long right tail, typical for reaction
  times. The box-plot rule flags all three. Are these errors, or just slow but genuine trials?

</TryThis>

## Two rules

The **box-plot rule** (Tukey) flags every value beyond the fences, 1.5 IQR below the first or above the third quartile:

<Formula tex={String.raw`x < Q_1 - 1.5\,\mathrm{IQR} \quad\text{or}\quad x > Q_3 + 1.5\,\mathrm{IQR}, \qquad \mathrm{IQR} = Q_3 - Q_1`} />

The **z-score rule** measures how many standard deviations a value is from the mean and flags |z| above a threshold k,
often 3:

<Formula tex={String.raw`z = \frac{x - \bar{x}}{s}`} />

The quartiles barely care about a few extreme values, but x̄ and s are computed from every value, outliers included.
So an outlier pulls the mean towards itself and inflates s, which shrinks its own z-score. For a sample of n values, |z|
can never exceed (n − 1)/√n – about 4.25 for n = 20 – and with n ≤ 10 a threshold of 3 can never trigger at all.

The same effect explains the table: the mean and the standard deviation react strongly to an outlier, while the median
and the IQR hardly change.

## Takeaway

Flag, investigate, then decide. A flagged value is a question, not a verdict. When outliers are possible, report the
median and the IQR next to – or instead of – the mean and the standard deviation.
