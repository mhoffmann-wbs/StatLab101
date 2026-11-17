<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Many chance processes happen in two stages: first something decides which group a case belongs to, then the outcome
depends on the group. An online shop's visitors arrive through search, social media or the newsletter, and each channel
has its own purchase rate. A **tree diagram** draws this as branches: the first split is the channel, the second split is
buy or no buy. Two questions then answer themselves. What share of all visitors buys? And if you know that someone
bought, which channel did they most likely come from?

<Simulation />

Follow one path from the root to a leaf and **multiply** the probabilities on its branches. Search brings 50 % of the
visitors and 4 % of those buy, so 50 % × 4 % = 2 % of all visitors take the path “search, buy”. Several paths can end in
the same outcome: to get the total share who buy, **add** the paths that end in “buy”. Here that is 2 % + 0.3 % + 1.6 % =
3.9 %. The mosaic plot shows the same sum as an area: each column is as wide as its channel's share, the orange part is as
high as its purchase rate, and the orange area in total is the overall purchase rate.

The easiest way to read the tree is in **natural frequencies**. Picture 1,000 visitors: 500 come from search and 20 of
them buy, 300 come from social media and 3 buy, 200 come from the newsletter and 16 buy. That makes 39 buyers in total.
Now read the tree backwards: of these 39 buyers, 16 came from the newsletter, which is about 41 %, although the
newsletter brings only 20 % of the visitors. This reversal is [Bayes' theorem](../bayes/) in action.

<TryThis>

- Keep the defaults and find the three paths that end in “buy” in the tree. Multiply along each one and add them up. Do
  you get the P(buy) in the box below the mosaic plot?
- Move the **Purchase rate, Newsletter** slider to 0 %. The newsletter column of the mosaic plot loses its orange part
  and P(buy) drops. Who is now left among the buyers, and what happens to P(Newsletter | buy)?
- Raise the **Share from Newsletter** slider and watch the other two shares shrink in proportion. Does P(buy) go up or
  down, and why, given that the newsletter has the highest purchase rate?
- Set all three purchase rates to the same value, for example 5 %. P(buy) now equals that value, whatever the
  shares are, and the share of each channel among the buyers equals its share of the visitors. Why?
- Press **New random run** a few times and compare the simulated buyer counts with the numbers in brackets. The
  counts wobble, but the order of the channels among the buyers rarely changes.

</TryThis>

## From paths to the formulas

Multiplying along a path is the multiplication rule from conditional probability: the probability of reaching the
second branch is the probability of the first branch times the conditional probability on the second.

<Formula tex={String.raw`P(A_i \cap B) = P(A_i)\cdot P(B \mid A_i)`} />

If the first split covers every case exactly once (the events A₁, A₂, A₃ are disjoint and together certain), then B can
only happen through one of these paths. Adding them is the **law of total probability**:

<Formula tex={String.raw`P(B) = \sum_i P(A_i)\cdot P(B \mid A_i)`} />

As a check, the probabilities on the branches leaving any node add up to 1, and so do all the leaves together. Reading the
tree backwards means dividing one path by the sum of all paths that end in the same outcome:

<Formula tex={String.raw`P(A_i \mid B) = \frac{P(A_i)\cdot P(B \mid A_i)}{P(B)}`} />

**Takeaway:** In a tree, multiply along a path and add across paths that end in the same outcome. The total probability
of an outcome is a weighted average of its conditional probabilities, weighted by how big each group is. Divide one path
by that total, and you have the backwards view, which can look very different from the forward view.
