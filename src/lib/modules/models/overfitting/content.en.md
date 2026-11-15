<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

A more flexible model can always follow the data it was trained on more closely. A polynomial of degree n − 1 goes
through every one of n points, so on the training data it makes no error at all. But the points are the true
relationship plus noise, and a model that hits every point has learned the noise as well.

That is **overfitting**. What matters is not how well a model describes the data you already have, but how well it
predicts data it has never seen. A model that is too simple misses the real pattern (**underfitting**). A model that
is too flexible chases the noise, and its curve changes wildly from one sample to the next.

Below, the visitors of a website per hour follow a smooth curve over the day, plus noise. You fit a polynomial to a
small training set and check it on a separate test set from the same process.

<Simulation />

<TryThis>

- Compare degree 0, 1 and 3. Which of them is too stiff for the daily pattern, and how do you see it in the
  training error already?
- Set n to 15 and the degree to 14. The curve passes through every training point and the training RMSE is close to 0. What happens to the test RMSE?
- Move the degree from 0 to 15 and watch the second chart. At which degree is the test error lowest? Is it the
  same as the best degree for the training error?
- Raise n to 60 and look again for the best degree. Now lower n to 10. Where does the best degree move?
- Tick **Show fits from 10 other training samples** and compare degree 1 with degree 12. At degree 1 the thin curves
  agree with each other but miss the truth. At degree 12 they scatter all over the place. This is bias against
  variance.
- Raise the noise to 40, then lower it to 2. How does the best degree change, and why does a noisy sample
  invite overfitting?

</TryThis>

## Measuring it, and what to do about it

The error on a data set is usually reported as the root mean squared error, the typical size of a prediction miss in the unit of the data:

<Formula tex={String.raw`\text{RMSE} = \sqrt{\frac{1}{m}\sum_{i=1}^{m}\left(y_i - \hat y_i\right)^2}`} />

Computed on the training data it only ever gets smaller as the model gets more flexible. Computed on the test data it first
falls and then rises again, a U shape. The lowest point of the U is the sweet spot.

The reason is a trade-off. The expected squared error on new data splits into three parts:

<Formula tex={String.raw`\text{expected test error} = \text{bias}^2 + \text{variance} + \text{noise}`} />

**Bias** is the systematic miss of a model that is too simple: even with endless data a straight line would not
follow a curve. **Variance** is how much the fitted curve changes from one training sample to the next, which is
large for a flexible model. The **noise** is the part of the data nobody can predict. More flexibility lowers the
bias and raises the variance.

In practice:

- Judge a model on data it has not seen: keep a **hold-out test set**, or use **cross-validation**, which splits the
  data into several parts and lets each one play the test set in turn.
- Do not choose the model by its training error. It always favours the most flexible model.
- Among models with similar test error, prefer the **simplest** one. It is easier to explain and usually more stable.
- More data allows more complexity: the best degree grows as n grows. Noisier data calls for simpler models.

**Takeaway:** a model that fits your data perfectly has probably learned the noise. Test it on data it has not seen,
and pick the simplest model that does well there.
