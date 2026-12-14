import {expect, type Page} from '@playwright/test';

export async function expectStructureOverview(page: Page) {
  const panel = page.locator('.atlas-structure');
  await expect(panel.getByRole('button', {name: 'Collapse structure', exact: true})).toHaveAttribute('aria-expanded', 'true');
  const image = panel.locator('.atlas-structure-image img');
  await expect(image).toBeVisible();
  await expect(image).toHaveAttribute('src', /--overview\.svg$/);
}

export async function expandSections(page: Page) {
  const button = page.getByRole('button', {name: 'Expand all', exact: true});
  await expect(button).toBeVisible();
  if (await button.isEnabled()) await button.click();
  await expect(page.locator('.a-result-section-toggle[aria-expanded=false]')).toHaveCount(0);
}

export async function showFilters(page: Page) {
  const toggle = page.locator('.a-mobile-filters');
  await expect(page.locator('.a-result-filters')).toBeVisible();
  if (await toggle.isVisible() && await toggle.getAttribute('aria-expanded') === 'false') await toggle.click();
}
