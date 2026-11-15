<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Some outcomes are yes or no: did the visitor buy something, did the email get opened, did the customer cancel? Code them
as 1 and 0 and the average of that column is a probability. What you want to predict is exactly that: the probability
of a "yes" for a given value of x, here the minutes spent on a shop's site.

A straight line is a poor model for this. It happily predicts "probabilities" below 0 and above 1, and it keeps
climbing at the same pace even when the chance of a purchase has long since flattened out. Logistic regression bends the
line into an S: the probability rises slowly at first, fastest around the middle, and levels off towards 0 and 1 but
never reaches them. Equivalently, the **log-odds** of buying are a straight line in x. The curve is found by maximum
likelihood: pick the coefficients that make the data you saw as likely as possible. There is no closed formula, so the
computer iterates.

Below are 30 visitors. Compare the S-curve with the straight line, then fit a curve yourself.

<Simulation />

<TryThis>

- Tick **Compare with a straight line**. What does it predict at 0 and at 20 minutes? Why can't these numbers be
  probabilities?
- Tick **Fit it yourself** and set b₀ and b₁ until your curve follows the data. Watch the log-likelihood: how close can
  you get to the maximum? Then press **Show best fit** and see how far off you were.
- Drag a buyer from the right all the way to the far left. How do the curve and the odds ratio react? Which single
  dots have the most pull on the curve?
- Read the odds ratio per minute. If e^b₁ = 1.6, what does that mean in words? Check it against the
  per 5 minutes value: why is that not simply 5 × 1.6?
- Move the buyers to the right and the non-buyers to the left until no dot of one class sits among the other class.
  What happens to the curve and to the message on the right? Then drag a single dot back across the gap.
- Where is the 50 % point? Move the **Predict at** slider to it and check that the probability is 50 %. Press **New data**
  a few times: how much does that point wander, even though the true model stays the same?

</TryThis>

## The S-curve and the odds

The model gives the probability of a "yes" for a given x:

<Formula tex={String.raw`p(x) = \frac{1}{1 + e^{-(b_0 + b_1 x)}}`} />

Rearranged, it says that the log-odds are linear in x. The odds are p / (1 − p), for example 3 to 1 for p = 0.75:

<Formula tex={String.raw`\log\frac{p(x)}{1 - p(x)} = b_0 + b_1 x`} />

So b₁ is the change in log-odds per extra minute, and exponentiating gives the **odds ratio**: each extra minute
multiplies the odds by

<Formula tex={String.raw`e^{b_1}`} />

An odds ratio of 1.6 means the odds go from, say, 1 to 1 to 1.6 to 1. That is a factor on the odds, not on the
probability: from p = 0.5 the probability goes to 0.62, and from p = 0.9 only to 0.94. The effect of one minute on the
probability depends on where you start, which is why the curve is steepest in the middle. An odds ratio of 1 means no
effect, and below 1 the odds fall.

The coefficients maximise the **likelihood**, the probability of the observed 0s and 1s under the curve (y is 1 or 0):

<Formula tex={String.raw`L(b_0, b_1) = \prod_{i=1}^{n} p(x_i)^{y_i}\,\bigl(1 - p(x_i)\bigr)^{1 - y_i}`} />

In practice you maximise its logarithm, a sum, which is the number shown in the simulation. The log-likelihood is
always negative, and closer to 0 is better. The standard errors come from how sharply the likelihood peaks. If one class
lies entirely to one side of the other, the likelihood keeps increasing as the curve gets steeper, so no finite best
fit exists.

The model gives probabilities and nothing else. Turning them into a yes/no prediction needs a threshold, and 50 % is a
choice, not part of the model. The point where p = 0.5 is x = −b₀ / b₁, and a different threshold, for example because a
missed buyer is costlier than a wasted offer, moves it.

**Takeaway:** for a yes/no outcome, model the probability with an S-curve whose log-odds are linear in x. Fit it by
maximum likelihood, read e^b₁ as the factor on the odds per unit of x (not on the probability), and remember that the
50 % cut-off is your decision, not the model's.
