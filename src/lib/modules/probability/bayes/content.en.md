<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A hypothetical screening test for a rare condition is "95 % accurate": it flags 90 % of the people who have the
condition and clears 95 % of those who don't. You test positive. How likely is it that you really have the condition?
Most people say "about 90 %" or "95 %" – but the answer also depends on how common the condition is to begin with.

The easiest way to see it is to count people. Below, 1,000 people are tested; set the numbers and see who ends up where.
This is a made-up test for illustration, not medical advice.

<Simulation />

The simulation has a second example, a **spam filter** (switch it at the top of the panel). Some share of incoming e-mails is
spam, and a word such as "free" turns up in many spam e-mails but also in a few normal ones. An e-mail contains the word:
how likely is it spam? The logic is the same as with the test – base rate, then evidence – only the "positive result" is now
"contains the word". Switch to **Two words** to let the answer from the first word become the starting point for the second.

<TryThis>

- Start with the defaults (1 % prevalence, 90 % sensitivity, 95 % specificity). Of about 59 positive results, how many
  are true positives? Compare the filled squares with the filled circles in the highlighted group.
- Raise the prevalence to **20 %**. How does the probability after a positive test change, and why does the group of
  false positives shrink relative to the true positives?
- Back to the defaults. Which helps more: raising the specificity to **99.9 %** or raising the sensitivity to **99.9 %**?
- Press **Test again** after a positive result: the posterior becomes the new prevalence, as if a second independent
  test were done on the positives. Do it twice – how does the probability grow?
- Switch to **Test negative**. How reliable is a negative result at 1 % prevalence – and at 50 %?
- _Spam filter:_ keep the defaults (20 % spam, the word in 60 % of spam and 5 % of normal e-mails). Of the e-mails with the word, how many are spam? Now lower the base rate to 2 % – what happens to the false alarms?
- _Spam filter:_ switch to **Two words** and make both words fairly typical of spam. How far does the probability rise after the second word, and what does the independence assumption have to do with it?

</TryThis>

## Bayes' theorem

Let D mean "has the condition" and + "tests positive". The test tells us P(+ | D) (the **sensitivity**) and
P(− | ¬D) (the **specificity**, so P(+ | ¬D) = 1 − specificity). We want the reverse: P(D | +). Bayes' theorem turns one
into the other, using the **prevalence** P(D) as the starting point (the prior):

<Formula tex={String.raw`P(D \mid +) = \frac{P(+ \mid D)\,P(D)}{P(+ \mid D)\,P(D) + P(+ \mid \neg D)\,P(\neg D)}`} />

With natural frequencies this is just a ratio of counts: true positives divided by all positives. For the defaults,
0.9 · 0.01 / (0.9 · 0.01 + 0.05 · 0.99) ≈ 15.4 %. The denominator is the share of all people who test positive – and
when the condition is rare, most of them come from the large healthy group, even with a small false-positive rate.

The same logic gives the negative predictive value: P(¬D | −) = specificity · P(¬D) / P(−).

## Takeaway

A test result is evidence, not a verdict: how much it should move you depends on the base rate. Whenever you hear
"the test is 95 % accurate", ask how common the condition is.
