<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A p-value answers one question: could this difference plausibly be chance? It does not say whether the difference is
large or small. With enough data even a tiny, irrelevant difference becomes "highly significant", and with too few data
a big one can slip through.

To describe how big a difference is, you need an **effect size**. The most common one for two groups is **Cohen's d**:
the difference of the means in units of the standard deviation. Because d has no unit, it is comparable across
experiments. For two bell curves with the same spread it also translates into everyday numbers: how much the curves
overlap, and how often a random user of B beats a random user of A.

Below, version A of an app and a new version B are compared by the minutes users spend in the app per day. Drag B's
dot or use the slider for the true effect, then draw samples and watch how the p-value reacts to n while the effect stays
the same.

<Simulation />

<TryThis>

- Set the true effect d to 0.2, then 0.5, then 0.8 (drag the dot of B or use the slider). Read the overlap and the
  probability that a random B beats a random A. Would you call 0.2 "visible" in the picture?
- Set d to 0.05 and n to 20,000, then press **Draw samples** a few times. The p-value is usually far below
  0.001, so the result is "highly significant". How much do the two curves still overlap?
- Set d to 0.8 and n to 10, and draw several times. How often is the p-value above 0.05, although the effect is
  large? Compare the observed d with the true one.
- With the standard deviation of 20 minutes, how many minutes per day is d = 0.2? Would a product team care about
  that difference?
- Pick d = 0.3 and look at the table **Same effect, different n**. Which column stays roughly the same, and which one
  collapses? Press **Draw samples** to see how much each row varies.
- Set d to 0 and draw samples at n = 20,000. Does a significant p-value ever show up? How often would you expect it?

</TryThis>

## Cohen's d and what it means

Cohen's d is the difference of the two group means (B − A) divided by the pooled standard deviation:

<Formula tex={String.raw`d = \frac{\bar x_B - \bar x_A}{s_p}, \qquad s_p = \sqrt{\frac{(n_A-1)\,s_A^2 + (n_B-1)\,s_B^2}{n_A + n_B - 2}}`} />

If both groups are normally distributed with the same standard deviation and the true means are d standard deviations
apart, then three intuitive numbers follow, with Φ the cumulative distribution function of the standard normal:

<Formula tex={String.raw`\text{overlap} = 2\,\Phi\!\left(-\tfrac{|d|}{2}\right), \qquad P(B > A) = \Phi\!\left(\tfrac{d}{\sqrt 2}\right), \qquad U_3 = \Phi(d)`} />

The overlap is the area both curves share, P(B &gt; A) is the chance that a randomly chosen B beats a randomly chosen
A, and U3 is the share of B above the mean of A. These formulas assume normal distributions with equal standard
deviations; for skewed data they are only a rough guide. Cohen's labels 0.2 (small), 0.5 (medium) and 0.8 (large)
are conventions from psychology, not laws of nature. A d of 0.05 can be worth a lot for a product with millions of
users, and a d of 0.8 can be irrelevant for the question you actually have.

So report the effect size with a confidence interval next to the p-value. The interval shows the range of effects
that fit your data. And decide in advance which size of effect would matter: that number is the input of the
[sample size calculation](../../ab-testing/sample-size/).

**Takeaway:** "significant" means "distinguishable from chance", not "large". Always ask how big the effect is, measure it
with an effect size and a confidence interval, and judge it against the smallest difference that would matter to you.
