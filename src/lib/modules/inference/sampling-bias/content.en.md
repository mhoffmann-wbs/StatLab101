<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

You want to know the average monthly net income in a city, so you ask people – but you ask the ones who are easy to
reach: students on a campus, or whoever answers an online survey. Those people are not a miniature copy of the city.
Below, a city of 10,000 adults with four groups lets you see what that does to your estimate.

<Simulation />

The **Survivorship bias** example switches the story: you can only examine what made it through. In the Second World War,
the statistician Abraham Wald looked at bomber planes that returned from missions, covered in bullet holes on the
fuselage and wings. The obvious idea was to add armour where the holes are. Wald saw the catch: the planes that were hit
in the engine or cockpit never came back, so the returned planes could not show those holes. The same trap sits in
modern advice built only on successful startups, apps that survived, or customers who did not cancel.

<TryThis>

- Keep **Random sample** at n = 100 and draw 200 samples. Compare the orange line (average of the estimates) with the
  dashed line (the true mean μ). How big is the bias?
- Switch to **Campus survey** at n = 100 and draw 200 samples. Look at the composition bars: which group fills most of
  the sample, and which way does the estimate move?
- Now set n = 2,000 for the campus survey and draw 200 samples again. Does the bias shrink? What does shrink?
- Try the **Online survey** and check the table: which groups are over- and which are under-represented compared with
  the population?
- A truly random sample is hard to get in real life, because you would need a list of everyone and each chosen person
  would have to answer. Why is that harder than it sounds?
- In **Survivorship bias**, keep "Returned planes only" and look at the plane and the two cards. Where would you add
  armour? Now switch to "All planes, including lost ones": where were the missing holes?
- Set the lethality of an engine or cockpit hit to its minimum (5 %), then raise it step by step. How do the bars for
  the returned planes change, and what happens to the bars for all planes?

</TryThis>

## Bias, variance and what n can fix

Each sample mean is an estimate of the true mean μ.
The **bias** of a sampling method is how far its estimates are off on average:

<Formula tex={String.raw`\text{bias} = \mathrm{E}[\bar x] - \mu`} />

The typical total error combines bias and the random scatter of the estimates (the variance), as the **mean squared error**:

<Formula tex={String.raw`\text{MSE} = \mathrm{E}\big[(\bar x - \mu)^2\big] = \text{bias}^2 + \operatorname{Var}(\bar x)`} />

A larger sample shrinks the variance part (roughly like 1/n), but the bias part does not depend on n at all. With a
random sample the bias is zero, so more data helps. With a biased method, a bigger n only gives you a tighter cluster
of estimates around the wrong value.

## Takeaway

More data cannot fix how the data was collected. This is why A/B tests assign visitors to A or B at random: random
assignment keeps the two groups comparable, so a difference between them is not just a difference in who ended up where.
