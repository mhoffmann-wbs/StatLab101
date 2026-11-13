<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Every morning you open the dashboard of your running A/B test. Today B is "significant" – so you stop the test and
ship it. Sounds sensible, but there is a catch: every look is another chance for chance to push the p-value below
the line, and the p-value wanders up and down while the data come in.

To see how bad it gets, the experiments here are **A/A tests**: both groups have exactly the same conversion rate,
so every "winner" is a false alarm.

<Simulation />

<TryThis>

- Run **200 experiments** with the defaults and compare "only at the end" with "every day". How many false
  winners does each produce?
- Switch to **every week**. Does it help? Does it fix the problem? The experiments stay the same – only the way
  you look at them changes.
- Make the test **longer** (e.g. 56 days) and then shorter (7 days). What happens to the rate with daily looks?
- In the p-value chart, count the lines that cross α at some point but end above it. Those are the experiments
  that an honest analyst would never call a winner.
- Look at the lower chart: how many looks does it take to double the false-positive rate?

</TryThis>

## Why looking often hurts

If you test once at α = 5 %, the chance of a false positive is 5 %. If you look **k** times and stop at the first
significant result, the chance of at least one false positive is, for _independent_ looks:

<Formula tex={String.raw`P(\text{false winner}) = 1 - (1-\alpha)^k`} />

With k = 20 that would already be 64 %. The looks are not independent – today's data contain yesterday's – so the
real rate is lower. As you can see in the simulation, it still keeps climbing with every additional look.

What helps: fix the **sample size** in advance (see the module on sample size and power) and analyse once at the
end. If you really need to look along the way, use methods built for it – _group-sequential_ designs with
alpha-spending, other sequential tests, or a much stricter threshold for every look.

**Takeaway:** decide on the sample size and the analysis time before you start – and stick to it.
