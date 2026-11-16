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

Switch to **Drawing two cards** to see independence in a sequence. You draw two cards from a 52-card deck, A is “the
first card is an ace” and B is “the second card is an ace”. If you put the first card back and reshuffle, the second
draw is a fresh start, exactly like a second coin flip, and P(B | A) = P(B) = 4/52. If you keep the first card, the
deck changes: after an ace only 3 aces are left among 51 cards, so P(B | A) = 3/51 ≈ 5.9 %, while after a non-ace it
is 4/51 ≈ 7.8 %. The two draws are then dependent, even though P(B) is still 4/52 ≈ 7.7 % when you ignore the first
card.

Switch to **Monty Hall** for a classic case where the conditional probability is surprising. You pick one of three
doors, behind one of which is a car. The host, who knows where it is, opens a door with a goat and offers you a
switch. Staying wins with probability 1/3, switching with 2/3. Intuition says “two doors left, so 50:50”, but the
host’s choice is not random: he must avoid the car and your door. If your first pick was the car (1/3), he may leave
any goat door closed; if it was a goat (2/3), the car door is the one he has to leave closed. The door he leaves
closed therefore carries information, and conditioning on it moves the probability to 2/3. Raise the number of doors:
the host opens all but one other door, staying wins 1/n and switching (n − 1)/n.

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

- Switch to **Drawing two cards**, choose **with replacement** and condition on **first ace**. The share of aces
  second is about 4/52 ≈ 7.7 %, the same as with no condition. Now choose **without replacement**: the exact value
  drops to 3/51 ≈ 5.9 % and the verdict flips to “not independent”.
- Without replacement, press **Draw 1,000 new pairs** a few times with the condition **first ace**. About 7.7 % of
  the pairs have an ace second, but only about 5.9 % of those starting with an ace. Why is the simulated share still
  noisy around the exact value? (Only about 77 of the 1,000 pairs start with an ace, so the share rests on few pairs.)
- Switch to **Monty Hall** and play ten rounds by hand, always switching. Then ten rounds always staying. Compare
  your tallies, then press **+1,000 games** and compare with 1/3 and 2/3.
- Set the doors to **10**. Staying still wins 1/10, but switching now wins 9/10. Why does the host opening 8 doors
  make the last closed door so valuable?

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
