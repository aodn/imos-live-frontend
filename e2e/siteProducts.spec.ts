import { PRODUCT, SITE_CLUSTER_SOURCE_ID } from '@/constants';
import { expect, test } from './fixtures';
import { productEnabledURL } from './utils/constants';
import { mapComponent } from './utils/mapComponent';
import { ESTUARINE_MOORING_SITE, MOORING_SITE, WAVE_BUOYS } from './utils/mockSiteApi';

const SITE_PRODUCTS = [
  { product: PRODUCT.WAVE_BUOYS, site: WAVE_BUOYS.HOBARITO },
  { product: PRODUCT.MOORING_TIMESERIES_REALTIME, site: MOORING_SITE },
  {
    product: PRODUCT.MOORING_ESTUARINE_COASTAL_WATER_QUALITY_MONITORING_REALTIME_QC,
    site: ESTUARINE_MOORING_SITE,
  },
];

test.describe('Site products', () => {
  for (const { product, site } of SITE_PRODUCTS) {
    test(`${product} loads its sites from the mocked API`, async ({ page }) => {
      await page.goto(productEnabledURL([product]));

      await mapComponent.waitUntilSiteInSource(page, SITE_CLUSTER_SOURCE_ID, site.name);
    });
  }
});

test.describe('Site clusters', () => {
  // One clustered source for all site products, so nearby sites of any product group together.
  test('puts sites of every enabled product into the shared cluster source', async ({ page }) => {
    await page.goto(productEnabledURL(SITE_PRODUCTS.map(({ product }) => product)));

    for (const { site } of SITE_PRODUCTS) {
      await mapComponent.waitUntilSiteInSource(page, SITE_CLUSTER_SOURCE_ID, site.name);
    }
  });
});

test.describe('Site details panel', () => {
  for (const { product, site } of SITE_PRODUCTS) {
    test(`${product} opens its chart and latest observations when a site is clicked`, async ({
      page,
    }) => {
      await page.goto(productEnabledURL([product]));

      await mapComponent.waitUntilSiteInSource(page, SITE_CLUSTER_SOURCE_ID, site.name);
      await mapComponent.waitUntilIdle(page);

      // Retry the click: the layer's click handler can attach just after the source loads.
      await expect(async () => {
        await mapComponent.clickAtCoordinates(page, site.coordinates);
        await expect(page.getByTestId('site-chart-title')).toBeVisible({ timeout: 2000 });
      }).toPass();
      await expect(
        page.getByTestId('latest-observation-value').filter({ hasText: site.latestValue }),
      ).toBeVisible();
      await expect(page.getByTestId('site-chart-title')).toHaveText(site.name);
      // The range bar shows the visible range and marks the matching button.
      await expect(page.getByTestId('chart-range-label')).not.toBeEmpty();
      // The export menu sits in the header, not inside the chart.
      await page.getByTestId('chart-export-button').click();
      await expect(page.getByText('Download CSV')).toBeVisible();
      await expect(
        page.getByTestId('range-button').and(page.locator('[aria-pressed="true"]')),
      ).toHaveCount(1);

      // The header's close button closes the drawer.
      await page.getByRole('button', { name: 'close drawer', exact: true }).click();
      await expect(page.getByTestId('site-chart-title')).toHaveCount(0);
    });
  }
});
