import { PRODUCT, PRODUCTS } from '@/constants';
import { expect, test } from './fixtures';
import { productEnabledURL } from './utils/constants';

const PRODUCT_ID = PRODUCT.GSLA_ANOMALY_SEA_LEVELS;

test.describe('Layers indicator', () => {
  // The indicator only renders below the `md` breakpoint.
  test.use({ viewport: { width: 390, height: 844 } });

  test('first click shows the close icon, second click removes the product', async ({ page }) => {
    await page.goto(productEnabledURL([PRODUCT_ID]));

    await page.getByRole('button', { name: `select${PRODUCT_ID}` }).click();
    const closeButton = page.getByRole('button', { name: `close${PRODUCT_ID}` });
    await expect(closeButton).toBeVisible();
    // The frosted gradient must not paint over the red armed background.
    await expect(closeButton).toHaveCSS('background-image', 'none');
    // Other tooltips (e.g. the slider date label) can be visible too, so match by product name.
    await expect(
      page.getByRole('tooltip').filter({ hasText: PRODUCTS[PRODUCT_ID].name }),
    ).toBeVisible();

    await closeButton.click();
    await expect(page.getByRole('button', { name: new RegExp(`${PRODUCT_ID}$`) })).toHaveCount(0);
  });

  test('clicking outside cancels the armed state', async ({ page }) => {
    await page.goto(productEnabledURL([PRODUCT_ID]));

    await page.getByRole('button', { name: `select${PRODUCT_ID}` }).click();
    await expect(page.getByRole('button', { name: `close${PRODUCT_ID}` })).toBeVisible();

    await page.mouse.click(300, 600);
    await expect(page.getByRole('button', { name: `select${PRODUCT_ID}` })).toBeVisible();
  });
});
