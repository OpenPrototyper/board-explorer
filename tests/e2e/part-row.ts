import type { Page } from '@playwright/test';

/** Opens a part's row in "Parts on the board", where its "Show on board" button is. Leaves an open row open. */
export async function openPartRow(page: Page, id: string): Promise<void> {
  const row = page.locator(`#part-${id} > details`);
  if (!(await row.evaluate((d) => (d as HTMLDetailsElement).open))) await row.locator('summary').first().click();
}
