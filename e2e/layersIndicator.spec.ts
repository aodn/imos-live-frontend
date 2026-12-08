import { PRODUCT, PRODUCTS } from '@/constants';
import { expect, test } from './fixtures';
import { productEnabledURL } from './utils/constants';
import { mapComponent } from './utils/mapComponent';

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

  test('tapping the map while armed only cancels, without opening a popup', async ({ page }) => {
    await page.goto(productEnabledURL([PRODUCT_ID]));
    await mapComponent.waitUntilIdle(page);

    await page.getByRole('button', { name: `select${PRODUCT_ID}` }).click();
    await expect(page.getByRole('button', { name: `close${PRODUCT_ID}` })).toBeVisible();

    // Same click that opens a popup when nothing is armed.
    await mapComponent.clickAtCoordinates(page, [150.0, -30.0]);
    await expect(page.getByRole('button', { name: `select${PRODUCT_ID}` })).toBeVisible();
    await expect(page.getByLabel('Current value from coordinates')).not.toBeVisible();

    // The next tap behaves normally.
    await mapComponent.openPopup(page);
  });
});
