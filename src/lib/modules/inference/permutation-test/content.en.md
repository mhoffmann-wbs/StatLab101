<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Suppose the design a visitor saw made no difference at all. Then the labels "A" and "B" are just stickers: each
visitor would have stayed on the page for the same time whichever sticker they got. If that is true, any other way of
handing out the eight A stickers and eight B stickers among the 16 visitors was just as likely.

So do exactly that: pool the 16 times, deal out the labels again at random, and compute the difference between the
groups. Repeat it thousands of times. The differences you collect show what chance alone produces – a null
distribution built from your own data. The p-value is the share of shuffles that give a difference at least as
extreme as the one you actually saw. No bell curve is assumed anywhere.

Below are the times on page of 16 visitors. Shuffle once and look at the third row, then let the computer do it 1,000
times.

<Simulation />

<TryThis>

- Press **Shuffle once** a few times. The values never change, only the colours. How does the difference B − A of a shuffle
  compare with the observed one? Is a shuffle ever larger?
- Press **Shuffle 1,000×** and read the permutation p-value. How many shuffles were at least as extreme as the
  observed difference? Press it again: how much does the p-value still move?
- Compare the permutation p-value with the Welch t-test. They answer the same question in different ways – are they close?
- Drag the largest B value (95 s) to 120 s. Then switch between **Difference in means** and **Difference in
  medians**. Which one reacts to this single far-out visitor, and which hardly notices?
- Drag the B dots into the middle of the A dots until the groups overlap. What happens to the observed difference and
  to the p-value? Then move them apart again.
- Switch between **two-sided**, **B &gt; A** and **B &lt; A**. Which bars are highlighted in each case, and why does the
  p-value roughly halve for the matching one-sided alternative?

</TryThis>

## Counting the shuffles

Let R be the number of shuffles and k the number of them whose difference is at least as extreme as the observed
one. The observed split of the data is itself one possible split, so it counts as well:

<Formula tex={String.raw`p = \frac{k + 1}{R + 1}`} />

For a two-sided test, k is counted in the direction of the observed difference, and the p-value is twice the smaller
of the two one-sided values (at most 1). With 16 visitors in two groups of 8 there are only
<Formula inline tex={String.raw`\binom{16}{8} = 12\,870`} /> different splits. You could list all of them, and the p-value
would be exact. Random shuffling is a shortcut that approximates this exact value, and with more shuffles the
approximation gets steadier.

The statistic is up to you. The test above uses the difference in means or in medians, but anything that you can
compute for two groups works – a trimmed mean, a ratio, a difference in the 90th percentile. That is the strength of
the permutation test: it needs no formula for the distribution of the statistic, and it works for small samples and
skewed data like these times on page.

It has one assumption: under the null hypothesis, the labels must be **exchangeable**. In an A/B test with
randomised assignment this is true by construction, because a coin decided who saw which design. If the groups
differ in some other way (for example, A was shown in the morning and B in the evening), shuffling the labels does not
answer your question.

**Takeaway:** if the group labels would not matter under the null hypothesis, shuffle them. The shuffled differences
are your null distribution, and the share of shuffles at least as extreme as your result is the p-value – with no
assumption about the shape of the data.
