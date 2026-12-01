import {readFileSync, readdirSync} from 'node:fs';
import {expect, test, type Page} from '@playwright/test';
import type {ProblemResult} from '../../src/features/cryptanalysis/problem-types';

test.use({locale: 'en-US'});
const root = new URL('../../data/cryptanalysis-public/problem-results/', import.meta.url);
const records = readdirSync(root).map(name => JSON.parse(readFileSync(new URL(name, root), 'utf8')) as ProblemResult).filter(r => r.schema_version === 2);
const route = (r: ProblemResult) => `/#/asymmetric-cryptanalysis/problems/${r.target.problem_id}/results/${r.id}`;
const lean = '[data-research-tag="lean"]';
const title = (r: ProblemResult) => r.presentation?.title ?? r.title;
async function healthy(page: Page) {
  await expect(page.locator('.katex-error')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
}

test('lattice algorithms and reductions have separate sections and result-scoped provenance', async ({page}) => {
  await page.goto('/#/asymmetric-cryptanalysis/problems/module-lwe');
  const moduleResults = records.filter(r => r.target.problem_id === 'module-lwe');
  for (const section of ['classical', 'quantum', 'reductions']) {
    const expected = moduleResults.filter(r => (r.result_kind === 'reduction' ? 'reductions' : r.setting.computation) === section).map(r => r.id).sort();
    await expect(page.locator('[data-problem-section="' + section + '"] [data-result-id]')).toHaveCount(expected.length);
    const actual = await page.locator('[data-problem-section="' + section + '"] [data-result-id]').evaluateAll(rows => rows.map(r => r.getAttribute('data-result-id')).sort());
    expect(actual).toEqual(expected);
  }
  await expect(page.getByRole('tab')).toHaveCount(0);
  const newest = page.locator('[data-result-id="mlwe-anthropic2026-theorem-9-1"]');
  for (const id of ['ai', 'preprint', 'lean']) await expect(newest.locator(`[data-research-tag="${id}"]`)).toHaveCount(1);
  const predecessor = page.locator('[data-result-id="mlwe-ls2015-search-decision-thm-4-7"]');
  await expect(predecessor.locator('.a-research-tags')).toHaveCount(0);
  await expect(page.locator('.hp-tag').filter({hasText: /^(Q1|Q2|qRAM)$/})).toHaveCount(0);
  await healthy(page);
});

test('all selected lattice statements have working details, expressions and scoped evidence', async ({page}) => {
  test.setTimeout(90_000);
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  for (const record of records) {
    await page.goto(route(record));
    await expect(page.getByRole('heading', {level: 1})).toHaveText(title(record));
    await expect(page).toHaveTitle(title(record) + ' · CryptoFrontierAtlas');
    await expect(page.getByRole('heading', {name: 'Evidence', exact: true})).toBeVisible();
    if (record.result_kind === 'reduction') {
      await expect(page.getByRole('heading', {name: 'Reduction Direction', exact: true})).toBeVisible();
      await expect(page.locator('main')).toContainText('not an unconditional attack');
    }
    await healthy(page);
  }
  expect(errors).toEqual([]);
});

test('both reduction endpoints link to one canonical result and cited sources link back', async ({page}) => {
  const record = records.find(r => r.id === 'gapsvp-lwe-anthropic2026-theorem-1-2')!;
  await page.goto('/#/asymmetric-cryptanalysis/problems/gap-svp');
  await expect(page.locator('.hp-reduction-links')).toBeVisible();
  await page.getByRole('link', {name: title(record), exact: true}).click();
  await expect(page).toHaveURL(new RegExp('/problems/lwe/results/' + record.id + '$'));
  await page.locator('.hp-detail .atlas-source-card h3 a').first().click();
  await expect(page.getByRole('heading', {name: 'Research Provenance', exact: true})).toBeVisible();
  await page.getByRole('link', {name: title(record), exact: true}).click();
  await expect(page.getByRole('heading', {level: 1})).toHaveText(title(record));
  await healthy(page);
});

test('AES chi-star shows partial Lean coverage without certifying the polynomial fingerprint', async ({page}) => {
  await page.goto('/#/cryptanalysis/results/aes128-7r-mobius-chi-star-nc2026?variant=aes-128');
  const tags = page.locator('.a-detail > .a-research-tags');
  await expect(tags.locator(lean)).toContainText('Lean · Partial');
  await tags.locator(lean).focus();
  await expect(tags.getByRole('tooltip').filter({hasText: 'not independently replayed'})).toBeVisible();
  await page.getByText('Formal Verification Scope', {exact: true}).click();
  await expect(page.locator('main')).toContainText('not the actual 13-byte prefix');
  await expect(page.locator('main')).toContainText('does not apply to the truncated table');
  await healthy(page);
  await page.goto('/#/cryptanalysis/results/aes128-7r-mobius-packed-pow-nc2026?variant=aes-128');
  await expect(page.locator('.a-detail > .a-research-tags').locator(lean)).toHaveCount(0);
  await expect(page.locator('.a-detail > .a-research-tags [data-research-tag="ai"]')).toHaveCount(1);
  await expect(page.locator('.a-detail > .a-research-tags [data-research-tag="preprint"]')).toHaveCount(1);
  await healthy(page);
});

test('research tags, long formulas and provenance remain contained at 320px', async ({page}) => {
  await page.setViewportSize({width: 320, height: 740});
  for (const id of ['mlwe-anthropic2026-theorem-9-1', 'sivp-lwe-anthropic2026-theorem-b', 'gapsvp-lwe-anthropic2026-theorem-1-2']) {
    await page.goto(route(records.find(r => r.id === id)!));
    await page.locator('.hp-detail > .hp-result-meta .a-research-tags').locator(lean).focus();
    await healthy(page);
  }
});
