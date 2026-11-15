<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Roll a die and you get a face, not yet a number you can calculate with. A **random variable** closes that gap: it
assigns a number to every outcome of a random experiment. Call it X. For a die, X is the number of pips; for a lottery
ticket, X is the prize in euros.

The **distribution** of X lists the possible values together with their probabilities. Where would the bars balance if
they were weights on a ruler? That point is the **expected value** E[X]. It is the long-run average: play the game
again and again, and the average of all outcomes creeps towards it. It does not have to be a value X can actually take,
and for a die it is not.

The bars below are draggable. Reshape the distribution, press the play buttons and see where the average of your rounds
ends up.

<Simulation />

<TryThis>

- Fair die: E[X] is 3.5, yet no face shows 3.5. Play 1 round a few times, then 10,000 rounds. Which numbers do you
  see, and what does the average do?
- Switch to **Loaded die**. Where did the triangle move, and why? Drag the probability of the 1 up and watch the balance
  point.
- Pick **Lottery ticket**. The expected profit is negative, but play 100 rounds a few times: how often does the
  average profit look positive? What happens after 10,000 rounds?
- In **Custom**, put about half of the probability on 0 and half on 10. Then move all of it to the middle values 4, 5
  and 6. E[X] is almost the same in both cases. What happens to the standard deviation and the width of the band under
  the axis?
- Press **Play 10,000** and compare the thin orange marks with the bars. Then press Reset and play only 10 rounds:
  how closely do the marks match the bars now?
- Watch the line chart for a few runs with 10 rounds and with 10,000 rounds. After how many rounds does the average stay
  close to the dashed line?

</TryThis>

## Balance point and spread

The expected value adds up every value, weighted by its probability:

<Formula tex={String.raw`E[X] = \sum_x x \cdot P(X = x)`} />

The **variance** is the expected squared distance from E[X], and the **standard deviation** brings it back to the
units of X:

<Formula tex={String.raw`\mathrm{Var}(X) = \sum_x \bigl(x - E[X]\bigr)^2 \cdot P(X = x), \qquad \mathrm{sd}(X) = \sqrt{\mathrm{Var}(X)}`} />

<Formula inline tex={String.raw`E[X] = \tfrac{1}{6}(1 + 2 + \dots + 6) = 3.5`} /> for the fair die. For the ticket
with a price of 2 €, the expected profit is E[X] − 2, because the price is a fixed amount in every round.

The average of the outcomes you actually played, the **sample mean**, is itself random. Its distance to E[X] shrinks
as the number of rounds grows. This is the **Law of Large Numbers**: with enough rounds, the sample mean is practically
E[X]. Short runs can be far off – the ticket shows this clearly.

**Takeaway:** a random variable puts numbers on outcomes, and E[X] is the balance point of its distribution and the
value the average of many rounds settles on, even if no single round can show it. The standard deviation says how far
single rounds typically land from it.
