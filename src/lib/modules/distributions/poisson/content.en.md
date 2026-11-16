<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Customers walk up to a coffee-shop counter at random moments. Nobody coordinates them, yet on average
about the same number arrive every minute. Counting such **independent events at a constant average rate**
in a fixed interval gives a **Poisson distribution**, described by one number: the average rate λ.

Below you set λ, watch customers arrive on a timeline, and see how the number per minute piles up into a
distribution.

<Simulation />

The simulation has a second example, **football goals** (switch it at the top of the panel). Goals also fall at random moments at a roughly
constant rate, and about 2.8 per match is a typical average, which is the default here. Play single matches to see the goals on a 90-minute
timeline, or play a whole season of matches at once. Note that the share of goalless matches is e^(−λ) and that a few high-scoring matches
turn up even though the average stays below three. The numbers are a typical rate, not data from a specific league.

<TryThis>

- Set λ to **0.5** and press **Simulate 1,000 minutes**. Roughly how many minutes stay empty? Is the shape
  symmetric? Then set λ to **15**: what does the shape look like now?
- Compare the **simulated mean and variance** with λ for a few different values after simulating several
  thousand minutes. Do the two numbers stay close to each other?
- With λ = **3**, switch the calculator to P(X ≥ k) and set k = 6. How often do six or more customers arrive
  within one minute? Raise λ to **4**: what happens to that chance, and would you want a second barista?
- Press **Play** at λ = **3** and watch the timeline. The average rate never changes – why do some minutes
  have no customers at all while others bring six or more?
- _Football goals:_ keep λ = 2.8 and play a season of 306 matches. How many matches end goalless, and how close is that share to e^(−λ)?
- _Football goals:_ play a few single matches and look at the timeline. Do goals come at evenly spaced moments, or do they cluster? Then compare the share of matches with 5 or more goals with the theory.

</TryThis>

## The formula behind the bars

The probability of seeing exactly k arrivals in a minute is

<Formula tex={String.raw`P(X = k) = \frac{\lambda^k\, e^{-\lambda}}{k!}, \qquad k = 0, 1, 2, \dots`} />

Mean and variance of a Poisson distribution are the same number:

<Formula tex={String.raw`E[X] = \operatorname{Var}(X) = \lambda`} />

That is why the simulated mean and variance above end up so close to each other. For small λ the
distribution is piled up near zero and skewed to the right; for large λ it becomes nearly bell-shaped. The
waiting time between two customers is the other side of the same process: it follows an **exponential
distribution** with mean 1/λ minutes, which is exactly how the timeline draws the arrivals.

If counts of independent events are too spread out for mean = variance, the events are probably not
independent or the rate is not constant – a useful check on real data.

**Takeaway:** when events happen independently at a constant average rate λ, the count per interval is Poisson
with mean and variance both equal to λ – and the randomness of arrival times alone creates quiet and busy
stretches.
