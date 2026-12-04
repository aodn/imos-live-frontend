import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { ISOBATH_LABEL_LAYER_ID, ISOBATH_LINE_LAYER_ID } from '@/constants';
import { NO_PRODUCTS_URL } from './utils/constants';
import { mapComponent } from './utils/mapComponent';

// Label placement depends on live Mapbox tiles, so it's unit-tested in
// src/hooks/layers/useIsobathLayer.spec.ts; here we cover the switch wiring.
const ISOBATH_LAYERS = [ISOBATH_LINE_LAYER_ID, ISOBATH_LABEL_LAYER_ID];

async function expectIsobathsVisible(page: Page) {
  for (const id of ISOBATH_LAYERS) await mapComponent.waitUntilLayerVisible(page, id);
}

async function expectIsobathsHidden(page: Page) {
  for (const id of ISOBATH_LAYERS) await mapComponent.waitUntilLayerNotLoaded(page, id);
}

test.describe('Isobaths', () => {
  test('are on by default and toggled by the Isobaths switch', async ({ page }) => {
    await page.goto(NO_PRODUCTS_URL);
    await expectIsobathsVisible(page);
    await expect(page).not.toHaveURL(/isobathsEnabled=/);

    await page.getByRole('menuitem', { name: 'Options' }).click();
    await expect(page.getByTestId('switch-isobathsEnabled')).toHaveAttribute(
      'aria-checked',
      'true',
    );

    await page.getByTestId('switch-isobathsEnabled').click();
    await expect(page.getByTestId('switch-isobathsEnabled')).toHaveAttribute(
      'aria-checked',
      'false',
    );
    await expectIsobathsHidden(page);
    await expect(page).toHaveURL(/isobathsEnabled=0/);

    await page.getByTestId('switch-isobathsEnabled').click();
    await expectIsobathsVisible(page);
    await expect(page).not.toHaveURL(/isobathsEnabled=/);
  });

  test('are restored as off from the URL', async ({ page }) => {
    await page.goto(`${NO_PRODUCTS_URL}&isobathsEnabled=0`);
    await expectIsobathsHidden(page);

    await page.getByRole('menuitem', { name: 'Options' }).click();
    await expect(page.getByTestId('switch-isobathsEnabled')).toHaveAttribute(
      'aria-checked',
      'false',
    );
  });

  test('stay visible after a map style change', async ({ page }) => {
    await page.goto(NO_PRODUCTS_URL);
    await expectIsobathsVisible(page);

    await page.getByRole('menuitem', { name: 'Maps' }).click();
    await page.getByRole('radio', { name: 'Dark map' }).check();

    await mapComponent.waitUntilIdle(page);
    await expectIsobathsVisible(page);
  });
});
