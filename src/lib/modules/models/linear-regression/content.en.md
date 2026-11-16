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

The simulation has a second example, **house prices** (switch it at the top of the panel). Prices do not grow by a fixed amount
per m² but by a fixed percentage, so the cloud curves upwards and fans out for large houses, and a straight line fits badly.
Switch the scale to **log(price)**: the relationship becomes a straight line with an even spread, and the slope now reads
as a percentage.

<TryThis>

- Set your line with the sliders so that it follows the cloud as closely as you can, then read the **SSE** of both
  lines. Can you get below the least-squares value? Press **Snap to best fit** and see how little is left to gain.
- Show the residuals of the best fit. Drag a point far to the right, to a spend of 20 k€, once far above the line
  and once far below it. How much do slope and R² change? Then do the same with a point in the middle of the x range.
- Remove points (double-click) until only **2** are left. R² is exactly 1 – why is that not impressive?
- Drag the points into a horizontal band. What happens to the slope and to R²?
- Press **New random run** a few times. The true relationship stays the same – how much do the fitted slope and
  intercept still wobble?

- _House prices:_ compare the residual plot on the **price** and the **log(price)** scale. Where does the spread grow on the raw scale, and what does the large-to-small ratio become after the log transform?
- _House prices:_ on the log scale, read the slope and the percentage per m². What would a 100 m² larger house cost relative to a similar one, and why is that not simply 100 times the percentage?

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

A model with a log-transformed outcome multiplies instead of adds. If ln(price) rises by b₁ per m², the price is multiplied by e^b₁ per m², a rise of about b₁ · 100 % for small b₁:

<Formula tex={String.raw`\ln(\text{price}) = b_0 + b_1 \cdot \text{area} \quad\Rightarrow\quad \text{price} = e^{b_0} \cdot \left(e^{b_1}\right)^{\text{area}}, \qquad \text{per extra m}^2\text{: } (e^{b_1} - 1) \cdot 100\,\%`} />

**Takeaway:** the least-squares line is the one straight line with the smallest sum of squared residuals. Its slope
describes an association, R² says how much of the variation it accounts for, and a single point far out in x can
pull the whole line towards it.
