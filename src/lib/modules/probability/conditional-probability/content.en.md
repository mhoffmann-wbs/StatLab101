<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

“Most buyers use a phone” and “most phone users buy” sound alike, but they are different statements. The first one
starts from the buyers and asks how many of them are on mobile. The second one starts from the mobile visitors and
asks how many of them buy. A **conditional probability** makes this precise: P(A | B) is the probability of A if you
only look at the cases where B happened. In the table below, that means zooming into one row or column.

<Simulation />

<TryThis>

- Condition on **mobile** and read the share of buyers. Then condition on **bought** and read the share of mobile
  visitors. Both numbers describe the same 18 mobile buyers, but they answer different questions. Compare them with
  P(bought | mobile) and P(mobile | bought) in the formula box.
- Condition on **desktop**. Which is larger, P(bought | desktop) or P(bought | mobile)? How is that visible in the
  mosaic plot, where the orange segment is a different fraction of the two columns?
- Press **Make them independent**. The orange segments now have the same height in both columns, P(bought | mobile)
  equals P(bought), and conditioning on a device no longer changes the purchase share. Then condition on **bought**:
  the share of mobile visitors among the buyers is the same as among all visitors.
- Press **Reset**, then raise the mobile share to 90 % and keep the rates. Which of the conditional probabilities
  stay the same, and which change? Most buyers are now on mobile, even though only 3 % of the mobile visitors buy.

</TryThis>

## From a table to the formulas

The cells of the table are joint probabilities such as P(bought ∩ mobile), the chance that both happen. Conditioning
on B divides by the probability of B, which rescales the selected row or column so that it adds up to 100 % again:

<Formula tex={String.raw`P(A \mid B) = \frac{P(A \cap B)}{P(B)}`} />

Rearranged, this gives the multiplication rule for the probability that both events happen:

<Formula tex={String.raw`P(A \cap B) = P(B)\cdot P(A \mid B) = P(A)\cdot P(B \mid A)`} />

The two orders of conditioning share the numerator P(A ∩ B) but divide by different totals, so in general
P(A | B) ≠ P(B | A). (Bayes’ theorem is the rule that converts one into the other.)

Two events are **independent** when knowing one does not change the probability of the other:

<Formula tex={String.raw`P(A \mid B) = P(A) \iff P(A \cap B) = P(A)\cdot P(B)`} />

Here the events are independent exactly when both devices have the same purchase rate. Coin flips are independent:
the first flip does not change the chance of heads on the second. Drawing cards without replacement is not: the first
card changes what is left in the deck.

**Takeaway:** P(A | B) means “restrict to B and take the share of A”. It usually differs from P(B | A) and from P(A),
and A and B are independent exactly when conditioning on B leaves the probability of A unchanged.
