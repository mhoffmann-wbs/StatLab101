<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Roll two dice and add them up: 7 shows up far more often than 2 or 12. The reason is simple counting. Of the 36 equally likely combinations, six add up to 7, but only one adds up to 12. Probability is exactly this ratio – and rolling the dice many times lets you see it as a relative frequency.

<Simulation />

<TryThis>

- Choose **sum is 7** and count the highlighted cells in the grid. Then switch to **sum ≥ 10**. Which event has more favourable cells, and what do you expect from that?
- Roll **10** times. Is the relative frequency close to the theoretical value? Now roll **1,000** times. What changes in the chart?
- Choose **at least one six**. The grid shows 11 favourable cells. The complement – no six on either die – has 5 × 5 = 25 cells, so 1 − 25/36 = 11/36. Check that this matches.
- Choose **doubles** and compare it with **sum is 7**. Both have 6/36. Do both frequencies also end up in the same place?
- Look at the distribution of the sum below the chart. The dots form a triangle with its peak at 7 – how closely do the bars follow it after 100 rolls, and after 1,000?

</TryThis>

**Second example: playing cards.** Switch the example above to _Playing cards_. Now you draw one card from a well-shuffled deck of 52, put it back and reshuffle, so every draw is independent. The grid shows the whole deck – suits as rows, ranks as columns – and each card has probability 1/52. Counting favourable cards gives the probability, e.g. 13/52 = 1/4 for a heart.

<TryThis>

- Choose **red card or a king**. Count the favourable cards in the grid: 26 red cards plus 4 kings would be 30, but the two red kings are in both groups, so subtract them once: 26 + 4 − 2 = 28, and 28/52 = 7/13. Does the highlighted grid agree?
- Choose **ace** and draw **100** cards. How far is the relative frequency from 1/13 ≈ 7.7 %? Then press **Reset** and draw **1,000** cards ten times to reach 10,000 draws. The shaded band says that about 95 % of such frequencies lie within ±5.2 percentage points of 1/13 after 100 draws, but within ±0.5 after 10,000. Does your run fit?

</TryThis>

**Third example: coins.** Switch to _Coins_. Toss three fair coins together and write down the sequence, e.g. HHT. All 2<sup>3</sup> = 8 sequences are equally likely, so the grid lists them and you count favourable ones just as with the dice. Careful with "number of heads": it can be 0, 1, 2 or 3, but these four values are _not_ equally likely – 2 heads can happen as HHT, HTH or THH, while 0 heads is only TTT.

<TryThis>

- _Coins:_ Choose **exactly 2 heads**. Count the highlighted sequences: 3 of 8, so the probability is 3/8 – not 1/4, even though there are four possible head counts. Why does the count of heads not give equally likely outcomes?
- _Coins:_ Choose **at least 1 head** and toss **1,000** times. Only one sequence (TTT) is missing from the grid, so the probability is 1 − 1/8 = 7/8. Then set the number of coins to 4: what does the probability become?

</TryThis>

## Counting outcomes

When all outcomes are equally likely, the probability of an event A is the number of favourable outcomes divided by the number of all possible outcomes. For two dice there are 36 of them:

<Formula tex={String.raw`P(A) = \frac{|A|}{|\Omega|} = \frac{\text{favourable}}{\text{possible}}, \qquad P(\text{sum is } 7) = \frac{6}{36} = \frac{1}{6}`} />

Sometimes it is easier to count what does _not_ happen. This is the complement rule, and it gives the "at least one six" result from above:

<Formula tex={String.raw`P(\text{not } A) = 1 - P(A), \qquad P(\text{at least one six}) = 1 - \left(\tfrac{5}{6}\right)^2 = \tfrac{11}{36}`} />

An experiment gives you the _relative frequency_ instead: the event occurred _k_ times in _n_ rolls. With more and more rolls it settles at the probability (Law of Large Numbers):

<Formula tex={String.raw`h_n(A) = \frac{k}{n} \;\longrightarrow\; P(A) \quad (n \to \infty)`} />

The shaded band in the chart is the range in which about 95 % of such relative frequencies fall. It narrows as 1/√n.

**Takeaway:** A probability can be worked out by counting, without rolling a single die. The experiment does not replace the calculation – it confirms it, and the more rolls you make, the closer the two get. The same shape returns in the Central Limit Theorem, where sums of many dice form a bell curve.
