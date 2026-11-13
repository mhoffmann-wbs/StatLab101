import { describe, it } from 'vitest';
import { linearRegression } from './regression.ts';
import { expectClose } from './testing.ts';

// Reference values from statsmodels OLS (see git history for the generating snippet).
const x1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const x2 = [2.1, 1.9, 3.5, 3.9, 5.2, 5.8, 7.1, 8.3, 8.7, 10.4];
const y = [3.1, 4.9, 7.2, 8.1, 11.5, 12.2, 14.8, 16.1, 19.4, 20.2];

describe('linearRegression', () => {
	it('matches statsmodels for one predictor', () => {
		const r = linearRegression([x1], y);
		[1.0600000000000005, 1.9436363636363632].forEach((c, i) => expectClose(r.coefficients[i], c));
		[0.38362702846605684, 0.061827093831753374].forEach((s, i) =>
			expectClose(r.standardErrors[i], s)
		);
		[0.024556906293004173, 1.140571283474815e-9].forEach((p, i) =>
			expectClose(r.pValues[i], p, 1e-8, 1e-15)
		);
		expectClose(r.rSquared, 0.9919699887298595);
		expectClose(r.sigma, 0.5615724675975812);
		expectClose(r.residuals[0], 0.09636363636363621);
	});

	it('matches statsmodels for two nearly collinear predictors', () => {
		const r = linearRegression([x1, x2], y);
		[1.0331477262371287, 1.889828670372733, 0.056730155837053875].forEach((c, i) =>
			expectClose(r.coefficients[i], c, 1e-8)
		);
		[0.47803390331785056, 0.49771956269824136, 0.5201125402856435].forEach((s, i) =>
			expectClose(r.standardErrors[i], s, 1e-8)
		);
		[0.06748390415785753, 0.006741308655981805, 0.9162056027551165].forEach((p, i) =>
			expectClose(r.pValues[i], p, 1e-7)
		);
		expectClose(r.rSquared, 0.9919836130216693);
	});
});
