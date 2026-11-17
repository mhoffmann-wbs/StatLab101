<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Bet €1 on every round. With probability p you win a euro, otherwise you lose one, so your balance goes up or down by 1 each
round. That wobbling line is a **random walk**. Now add two stopping points: you quit when you are broke (**ruin**) or when
you reach your target. The question is simple: how often do you get there before you go broke?

Even a perfectly fair game (p = ½) is not kind to a far-away target. Starting with €10 and aiming for €200, the walk
has to climb 190 steps before it falls 10, and that only happens with probability 10/200 = 5 %. Add a tiny house edge, like
red in European roulette (p = 18/37 ≈ 48.6 %), and the chance almost vanishes. Each single bet looks nearly fair, but
a small edge repeated over hundreds of rounds adds up, exactly as in the law of large numbers.

<Simulation />

<TryThis>

- Keep the roulette preset (start €10, target €20) and press **Play 1,000 games**. Which share reaches €20? The exact chance is about 36.8 %, not the 50 % a fair game gives. Is the gap between your result and the exact value small?
- Press **Fair coin**. Now the exact chance is start / target. Play 1,000 games and compare the share with the black marker. Then raise the target to 100 and play again. How does the chance change?
- Go back to **Roulette (red)**, set the target to 200 and press **Play 1,000 games**. How many games reach the target? Check the curve at the bottom: how much smaller is your p curve than the dashed fair line at €200?
- Press **Play 1 game** a few times and watch the dark line. Why does a path sometimes take much longer than the average number of rounds before it ends?
- Slide p from 40 % to 60 % with start €10 and target €20. How quickly does the chance change around 50 %? Tick **Logarithmic y-axis** to look at long-shot targets.

</TryThis>

**Why it is called a walk.** After each round your balance moves one step up or down. The expected change per bet is the
expected value of a random variable that is +1 with probability p and −1 otherwise: 2p − 1. For roulette that is
−1/37 ≈ −€0.027 per round. In a fair game it is exactly 0, and still the walk gets ruined with probability 1 − start / target.
Zero drift does not mean you reach any target you like, only that you do not drift away on average.

If you ever have a fixed budget and one goal, **bold play** (staking more per round) beats **timid play** in a game with
an edge against you, because fewer rounds mean less time for the edge to bite. Here every bet is €1, which is the timid
version.

## Key formulas

With r = (1 − p) / p, the chance to reach the target N from the starting money s before ruin is

<Formula tex={String.raw`P(\text{reach } N) = \begin{cases} \dfrac{s}{N} & p = \tfrac12 \\[2ex] \dfrac{1 - r^{s}}{1 - r^{N}} & \text{otherwise} \end{cases}`} />

and the expected number of rounds until the game ends is

<Formula tex={String.raw`E[\text{rounds}] = \begin{cases} s\,(N - s) & p = \tfrac12 \\[2ex] \dfrac{s}{1-2p} - \dfrac{N}{1-2p}\,P(\text{reach } N) & \text{otherwise} \end{cases}`} />

Both bars in the simulation compare your simulated results with these exact values.

**Takeaway.** A random walk with a small drift ends up in one place almost for sure, even though every single step is a
coin toss. A fair game gives you a target chance of start / target. A small edge against you shrinks that chance
dramatically as the target grows, simply because you take so many steps.
