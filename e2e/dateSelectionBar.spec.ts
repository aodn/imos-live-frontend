import { expect, test } from './fixtures';
import { NO_PRODUCTS_URL } from './utils/constants';
import { waitForStable } from './utils/waitForStable';

test.describe('Date selection bar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(NO_PRODUCTS_URL);
  });

  test('User can collapse the bar to a small button and bring it back', async ({ page }) => {
    const slider = page.getByRole('slider', { name: 'point handle' });
    const nextDate = page.getByRole('button', { name: 'Next date' });
    await expect(slider).toBeVisible();

    await page.getByRole('button', { name: 'Shrink date slider' }).click();

    // Only the restore button remains, stuck to the left edge of the map area.
    const restore = page.getByRole('button', { name: 'Expand date slider' });
    await expect(restore).toBeVisible();
    // Inert: the hidden controls can't take focus.
    await nextDate.focus();
    await expect(nextDate).not.toBeFocused();
    await expect(slider).toBeHidden();
    await waitForStable(restore);
    const buttonBox = await restore.boundingBox();
    const mapBox = await page.locator('.mapboxgl-map').boundingBox();
    expect(buttonBox?.x).toBeCloseTo(mapBox!.x, 0);

    await restore.click();
    await expect(nextDate).toBeVisible();
    await expect(slider).toBeVisible();
    await expect(page.getByRole('button', { name: 'Shrink date slider' })).toBeVisible();
  });

  test('Time unit dropdown stays open while the cursor moves onto its options', async ({
    page,
  }) => {
    const trigger = page.locator('button[aria-haspopup="listbox"]');
    await trigger.hover();
    const monthOption = page.getByText('month', { exact: true });
    await expect(monthOption).toBeVisible();

    // Move in small steps like a real cursor, so any gap between trigger and menu is crossed.
    const from = (await trigger.boundingBox())!;
    const to = (await monthOption.boundingBox())!;
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 30 });
    await expect(monthOption).toBeVisible();

    await monthOption.click();
    await expect(trigger).toHaveText(/month/i);
  });
});
