<script>
	import Simulation from './Simulation.svelte';
	import TryThis from '#lib/ui/TryThis.svelte';
	import Formula from '#lib/ui/Formula.svelte';
</script>

Does more advertising go with more sales? Each dot is one week: how much was spent on ads and how much was sold.
**Linear regression** draws the straight line that describes this cloud best. "Best" has a precise meaning: the
line for which the sum of the squared vertical misses, the _residuals_, is as small as possible.

Move the sliders to draw a line of your own and compare its squared error with the least-squares line. You can also
drag the points.

<Simulation />

<TryThis>

- Set your line with the sliders so that it follows the cloud as closely as you can, then read the **SSE** of both
  lines. Can you get below the least-squares value? Press **Snap to best fit** and see how little is left to gain.
- Show the residuals of the best fit. Drag a point far to the right, to a spend of 20 k€, once far above the line
  and once far below it. How much do slope and R² change? Then do the same with a point in the middle of the x range.
- Remove points (double-click) until only **2** are left. R² is exactly 1 – why is that not impressive?
- Drag the points into a horizontal band. What happens to the slope and to R²?
- Press **New random run** a few times. The true relationship stays the same – how much do the fitted slope and
  intercept still wobble?

</TryThis>

## The least-squares line

The line is ŷ = b₀ + b₁x. For each point, the residual is the vertical distance yᵢ − ŷᵢ between the point and the
line. Squaring makes all misses positive and punishes large ones more. Least squares picks b₀ and b₁ so that
the sum of squares, the SSE, is as small as possible, and there is a closed-form answer:

<Formula tex={String.raw`b_1 = \frac{\operatorname{cov}(x, y)}{s_x^2} = r \cdot \frac{s_y}{s_x}, \qquad b_0 = \bar y - b_1 \bar x`} />

<Formula tex={String.raw`\text{SSE} = \sum_{i=1}^{n} (y_i - \hat y_i)^2, \qquad R^2 = 1 - \frac{\text{SSE}}{\text{SST}} = r^2, \qquad \text{SST} = \sum_{i=1}^{n} (y_i - \bar y)^2`} />

The slope b₁ is the change in predicted sales per 1 k€ more advertising. The intercept b₀ is the prediction at a
spend of 0, which can lie far outside the data. The line always passes through the point of means (x̄, ȳ).
R² compares the SSE with the SST, the squared misses you would have if you predicted ȳ for every week. So it is the
share of the variance of y that the line accounts for. In simple regression it equals r². Points far from x̄ have
high leverage and can tilt the line, since the slope depends on cov(x, y).

**Takeaway:** the least-squares line is the one straight line with the smallest sum of squared residuals. Its slope
describes an association, R² says how much of the variation it accounts for, and a single point far out in x can
pull the whole line towards it.
