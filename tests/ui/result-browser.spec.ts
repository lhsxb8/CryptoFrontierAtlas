import {test, expect, type Page} from '@playwright/test';
import {expandSections, expectStructureOverview, showFilters} from '../helpers/analysis-browser';
import {surfaceResult} from '../helpers/attack-surface-fixtures.mjs';
import {resultFixture} from '../helpers/result-model-fixtures.mjs';

test.use({locale: 'en-US'});
const base = '/#/cryptanalysis/ciphers/aes/aes-128';
const matrix = '/#/cryptanalysis/coverage?variant=aes-128';
const artifact = /\/analysis-[a-f0-9]{64}\.json$/;
const counts = '.a-list-toolbar [role=status]';

async function synthetic(page: Page, results: ReturnType<typeof surfaceResult>[], families: object[] = []) {
  await page.route(artifact, async route => {
    const data = await (await route.fetch()).json();
    data.results = results;
    data.compactResults = [];
    data.familyCatalogs = [{families, excluded_results: []}];
    data.coverage = null;
    data.aiProgress = [];
    data.sources = [{...data.sources[0], id: 'synthetic-model-source', title: 'Synthetic test fixture', citation_label: 'Syn26'}];
    await route.fulfill({json: data});
  });
}

test('each matrix cell opens the exact cost, goal or variable-round ID set', async ({page}) => {
  const variable = surfaceResult({id: 'synthetic-variable'});
  variable.target = resultFixture({theorem: true}).target;
  const shared = surfaceResult({id: 'synthetic-shared', method: 'mitm'});
  shared.target.variant_ids.push('aes-192');
  const property = surfaceResult({structural: true});
  const fixed = surfaceResult();
  await synthetic(page, [fixed, shared, variable, property]);
  for (const goal of ['', 'key_recovery', 'structural_property']) {
    const url = matrix + (goal ? '&goal=' + goal : '');
    await page.goto(url);
    const cells = page.locator('.atlas-coverage-matrix a');
    const structural = goal === 'structural_property';
    await expect(cells).toHaveCount(structural ? 1 : 2);
    await expect(page.locator('.atlas-scope-summary')).toContainText(structural ? '1 configuration' : '3 configurations');
    for (const [index, expected] of (structural ? [[property.id]] : [[fixed.id, shared.id], [variable.id]]).entries()) {
      const cell = cells.nth(index);
      await expect(cell).toHaveText(String(expected.length));
      await cell.click();
      const params = new URLSearchParams(page.url().split('?')[1]);
      expect(params.get('result_scope')).toBe(goal ? null : 'cost');
      expect(params.get('goal')).toBe(goal || null);
      expect(params.get('scope')).toBe(index ? 'variable' : null);
      await expect(page.locator(counts)).toContainText(expected.length + ' configuration');
      await expandSections(page);
      expect(await page.locator('tr[data-record-id]').evaluateAll(rows => rows.map(row => row.getAttribute('data-record-id')).sort())).toEqual(expected.sort());
      if (!goal && !index) {
        await page.reload();
        await expect(page.locator(counts)).toHaveText('2 configurations · 2 groups');
        await page.getByRole('button', {name: 'Remove Result scope: Costs only'}).click();
        await expect(page.locator(counts)).toHaveText('3 configurations · 3 groups');
        await expect(page).toHaveURL(/key_model=single_secret_key&rounds=6$/);
      }
      await page.goto(url);
    }
  }
});

test('the active page and original link survive collapse, back, forward and explicit return', async ({page}) => {
  const points = Array.from({length: 52}, (_, i) => surfaceResult({id: 'synthetic-point-' + i}));
  await synthetic(page, [...points, surfaceResult({method: 'mitm'})]);
  await page.goto(base);
  const section = page.locator('#result-section-algorithmic-differential');
  const toggle = section.locator('.a-result-section-toggle');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.a-result-section-body :is(table, tr, .katex)')).toHaveCount(0);
  await expectStructureOverview(page);
  await page.getByRole('tab', {name: 'Round & Key Schedule'}).click();
  await toggle.click();
  await section.getByRole('button', {name: /^Next/}).click();
  const rows = section.locator('.a-attack-row');
  await expect(rows).toHaveCount(24);
  await rows.first().getByRole('checkbox').check();
  await rows.first().locator('.a-attack-detail-toggle').click();
  await toggle.click();
  await expect(section.locator('table, tr, .katex')).toHaveCount(0);
  await toggle.click();
  await expect(section.locator('.a-attack-detail-row')).toHaveCount(1);
  await expect(rows.first().getByRole('checkbox')).toBeChecked();
  const link = rows.nth(8).locator('.a-result-title');
  const offset = await link.evaluate(element => {
    element.scrollIntoView({block: 'center'});
    return element.getBoundingClientRect().top;
  });
  const id = await rows.nth(8).getAttribute('data-record-id');
  await link.click();
  await expect(page.locator('.a-detail-topbar')).toBeVisible();
  await page.goBack();
  for (const explicit of [false, true]) {
    if (explicit) {
      await page.goForward();
      await page.locator('.a-detail-topbar .a-back-link').click();
    }
    await expect(link).toBeFocused();
    await expect(rows.nth(8)).toHaveAttribute('data-record-id', id!);
    await expect.poll(() => link.evaluate((el, top) => Math.abs(el.getBoundingClientRect().top - top), offset)).toBeLessThan(3);
    await expect(section.locator('.a-pagination')).toContainText('25–48 / 52');
    await expect(section.locator('.a-attack-detail-row')).toHaveCount(1);
    await expect(page.getByRole('tab', {name: 'Round & Key Schedule'})).toHaveAttribute('aria-selected', 'true');
  }
  await page.getByRole('button', {name: 'Collapse structure'}).click();
  await page.locator('#a-compare-results').click();
  await page.locator('.a-compare .a-back-link').click();
  await expect(page.locator('#a-compare-results')).toBeFocused();
  await expect(page.getByRole('button', {name: 'Show structure'})).toHaveAttribute('aria-expanded', 'false');
  await expect(section.locator('.a-pagination')).toContainText('25–48 / 52');
  await showFilters(page);
  await page.getByRole('combobox', {name: 'Sort'}).selectOption('title');
  await expect(section.locator('.a-pagination')).toContainText('1–24 / 52');
  await expect(page.getByRole('button', {name: 'Show structure'})).toHaveAttribute('aria-expanded', 'false');
  await page.goBack();
  await expect(section.locator('.a-pagination')).toContainText('25–48 / 52');
  await page.getByRole('link', {name: 'AES-192', exact: true}).click();
  await expect(page.locator('.a-selection-bar')).toHaveCount(0);
  await expect(page.locator('.atlas-structure-image img')).toBeVisible();
});

test('group choices and secondary evidence links restore while a stale revision starts fresh', async ({page}) => {
  const points = ['synthetic-a', 'synthetic-b'].map(id => surfaceResult({id}));
  const family = {id: 'synthetic-pair', title: 'Synthetic parameter family', construction: 'Synthetic pair', evidence: [],
    parameters: [{name: 'n', meaning: 'Synthetic choice', domain: '1 or 2'}],
    points: points.map(({id}, i) => ({result_id: id, values: {n: i + 1}}))};
  await synthetic(page, [...points, surfaceResult({method: 'mitm'})], [family]);
  await page.goto(base);
  await expect(page.locator(counts)).toHaveText('3 configurations · 2 groups');
  const toggle = page.locator('#result-section-algorithmic-differential .a-result-section-toggle');
  await toggle.click();
  const choice = page.locator('.a-attack-choice');
  await choice.selectOption('synthetic-b');
  await page.locator('.a-attack-detail-toggle').click();
  await toggle.click();
  await expect(choice).toHaveCount(0);
  await toggle.click();
  await expect(choice).toHaveValue('synthetic-b');
  const link = page.locator('.a-attack-point-details a[href*="/results/synthetic-b?"]');
  await link.click();
  await page.locator('.a-detail-topbar .a-back-link').click();
  await expect(link).toBeFocused();
  await expect(choice).toHaveValue('synthetic-b');
  await page.evaluate(() => {
    const state = history.state;
    state.atlasList.scope = 'stale-revision';
    history.replaceState(state, '');
  });
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('main h1')).toBeFocused();
});

test('the overview opens in view and a jump brings search, counts and the first group into view in both languages', async ({page, isMobile}) => {
  const width = isMobile ? 375 : 1440;
  await page.setViewportSize({width, height: isMobile ? 812 : 900});
  await page.goto(base);
  const first = page.locator('.a-result-section-toggle').first();
  await expect(first).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expectStructureOverview(page);
  await expect(page.locator('.atlas-structure-image img')).toBeInViewport();
  for (const zh of [false, true]) {
    if (zh) {
      await page.getByRole('button', {name: 'Language', exact: true}).click();
      await page.getByRole('button', {name: '简体中文', exact: true}).click();
      await page.keyboard.press('Escape');
    }
    await page.getByRole('button', {name: zh ? '跳至分析结果' : 'Jump to results'}).click();
    await expect(page.locator('#a-analysis-results')).toBeFocused();
    await expect(page.locator(counts)).toContainText(zh ? '个配置点' : 'configurations');
    await expect(page.getByRole('searchbox', {name: zh ? '搜索分析结果' : 'Search analysis results'})).toBeInViewport({ratio: 1});
    await expect(page.locator(counts)).toBeInViewport({ratio: 1});
    await expect(first).toBeInViewport({ratio: 1});
    await expect(page.locator('.a-result-section-body[hidden] :is(table, tr, .katex)')).toHaveCount(0);
    if (isMobile) await expect(page.getByRole('button', {name: zh ? '筛选 (0)' : 'Filters (0)'})).toHaveAttribute('aria-expanded', 'false');
  }
  await first.click();
  for (const narrow of [320, 768]) {
    await page.setViewportSize({width: narrow, height: 800});
    await expect(page.locator('.katex-error')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(narrow);
  }
});
