<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Your A/B test is over, and the report shows 20 metrics: conversion, revenue, clicks, bounce rate, page views and
more. One of them is "significant" with p = 0.03. Time to celebrate? Not yet. Each metric is a fresh lottery ticket,
and with a 5 % significance level every ticket has a 5 % chance to win by pure luck.

With 20 tickets, the chance that at least one of them wins is already 64 %. The more metrics or segments you
check, the more certain a false winner becomes. The experiment below tests many metrics at once. Most have no effect
at all, a few have a real lift. Look at the dots first, then switch on a correction.

<Simulation />

<TryThis>

- Set **Metrics with a real effect** to 0, keep the correction on **None** and press **New experiment** ten times.
  In how many experiments do you see at least one false winner? Then press **Run 500 experiments** and compare the
  FWER in the table with the theory line below it.
- Turn the real effects back on (3) and keep **None**. How many of your winners are real, how many false? Can you
  tell them apart in the chart? (Filled dots have a real effect, hollow ones none.)
- Set m = 50 with 3 real effects and run the long experiment for **None** and **Bonferroni**. What does Bonferroni
  do to the false winners, and what does it do to the power? Now lower the visitors to 1,000 and try again.
- Compare **Bonferroni** and **Holm** in the long run. Both keep the false winners under control – is there a
  difference in power? Why does Holm never do worse?
- Switch to **Benjamini–Hochberg**. Look at the FWER and the FDR columns: which one does it keep small, and which
  one is allowed to be higher than for Bonferroni? Look at the line: can a winner lie above it?
- Look at the p-value histogram of the long run. Why are the bars for "no effect" flat? Set the real effects to 0,
  then to 10: where does the pile appear?

</TryThis>

## Controlling the damage

With m independent tests of true null hypotheses, each at level α, the chance of at least one false positive is

<Formula tex={String.raw`P(\text{at least one false winner}) = 1 - (1-\alpha)^m`} />

For α = 0.05 this is 23 % for m = 5 and 64 % for m = 20. [Peeking](../peeking/) is a close relative: every look
is one more chance for a false winner. The looks at one running test are strongly related, though, so there the
rate grows more slowly than this formula. The same problem is behind the correction in the module on
[several variants](../multiple-variants/). Two goals are common:

**Family-wise error rate (FWER):** the chance of _at least one_ false winner. **Bonferroni** tests every metric at
α/m, so the adjusted p-value is p·m. **Holm** sorts the p-values, compares the smallest with α/m, the next with
α/(m − 1) and so on, and stops at the first miss:

<Formula tex={String.raw`p_{(k)} \le \frac{\alpha}{m-k+1}`} />

Holm controls the FWER just as well as Bonferroni, but finds at least as many real effects.

**False discovery rate (FDR):** the _expected share_ of false winners among all winners. **Benjamini–Hochberg**
sorts the p-values and finds the largest k with

<Formula tex={String.raw`p_{(k)} \le \frac{k}{m}\,\alpha`} />

The k smallest p-values are the winners. This allows a few false winners, as long as they are a small share of
all winners, and in return keeps a lot more power when m is large.

What should you do in practice? Decide on **one primary metric** before the test starts and judge the test on it
at the usual α. Treat all other metrics and segments as exploratory: look at them, but treat a lone "significant"
result as a hint for the next test, or correct for the whole family. Use Holm or Bonferroni when one false winner is
expensive, and Benjamini–Hochberg when you screen many candidates and can live with a small share of false leads.

**Takeaway:** the more metrics you check, the more likely one lights up by chance. Name your main metric in advance,
and correct for the rest – Bonferroni and Holm limit any false winner, Benjamini–Hochberg limits their share and
loses less power.
