import {expect, test} from '@playwright/test';
import progress from '../../data/ai-progress.json' with {type: 'json'};

test.use({locale: 'en-US'});
const sorted = [...progress].sort((a, b) => b.date.localeCompare(a.date));
const sameDay = sorted.filter(item => item.date === '2026-12-13');

test('the latest headlines precede the covers and open the selected paper', async ({page}) => {
  await page.goto('/#/');
  const lead = page.locator('.atlas-portal-heading + .progress-lead');
  await expect(lead.locator('.progress-cover')).toHaveAttribute('href', '#/ai-progress');
  await expect(page.locator('.progress-lead + .atlas-portal-grid .is-primary')).toHaveCount(3);
  await expect(lead.locator('time')).toHaveCount(new Set(sorted.slice(0, 2).map(p => p.date)).size);
  const headline = lead.locator('.progress-headlines a[lang="en"]').nth(1);
  await expect(headline).toHaveAttribute('href', '#/ai-progress?entry=' + sorted[1].id);
  await headline.focus();
  await page.keyboard.press('Enter');
  const item = page.locator('#progress-' + sorted[1].id);
  await expect(item.locator('.progress-claim')).toBeFocused();
  await expect(item.locator('cite')).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(item.locator('cite')).toBeHidden();
  await expect(page).toHaveURL(/#\/ai-progress$/);
});

test('same-day papers share a date and retain individual tags, bibliography and links', async ({page}) => {
  await page.goto('/#/ai-progress');
  const day = page.locator('.progress-day').filter({has: page.locator('time[datetime="2026-12-13"]')});
  await expect(day).toHaveCount(1);
  expect(sameDay.length).toBeGreaterThan(1);
  await expect(day.getByRole('article')).toHaveCount(sameDay.length);
  await expect(day.locator('.progress-stamp')).toContainText(sameDay.length + ' papers');
  for (const paper of sameDay) {
    const row = day.locator('#progress-' + paper.id);
    await row.locator('.progress-claim').click();
    await expect(row.locator('cite')).toBeVisible();
    await expect(row.locator('.progress-tool')).toHaveText(paper.tools);
    await expect(row.getByRole('link', {name: 'Paper', exact: true})).toHaveAttribute('href', /^https:\/\//);
    await expect(row.getByRole('link', {name: 'View in Atlas'})).toHaveCount(paper.source_id ? 1 : 0);
    await expect(row).not.toContainText(/AI Contribution|Evidence|Accepted|Theorem\s+\d/i);
  }
  await expect(page.locator('.progress-bibliography:visible')).toHaveCount(1);
  await expect(page.locator('.progress-stamp time[datetime="2026-11-01"]')).toHaveCount(0);
  await expect(page.locator('.katex-error')).toHaveCount(0);
});

test('filters preserve multi-selection and restore results after a search without matches', async ({page}) => {
  await page.goto('/#/ai-progress');
  const area = page.getByRole('group', {name: 'Research area'});
  const tools = page.getByRole('combobox', {name: 'AI tools'});
  await area.getByText('Symmetric', {exact: true}).click();
  await area.getByText('Asymmetric', {exact: true}).click();
  await tools.selectOption('Anthropic');
  await tools.selectOption('OpenAI');
  await page.getByLabel('With Atlas records').check();
  await page.reload();
  const expected = progress.filter(p => p.source_id && p.domains.some(d => ['symmetric', 'asymmetric'].includes(d))
    && p.tools.some(tool => ['OpenAI', 'Anthropic'].includes(tool)));
  await expect(page.locator('.progress-item')).toHaveCount(expected.length);
  await expect(area.locator('[aria-pressed=true]')).toHaveCount(2);
  await expect(page.locator('.progress-active .progress-tool')).toHaveCount(2);
  await page.locator('.progress-topic').first().click();
  await expect(page).toHaveURL(/topic=/);
  await page.getByRole('searchbox').fill('synthetic-unmatched-title');
  await expect(page.locator('.atlas-empty')).toContainText('No matching papers');
  await page.locator('.atlas-empty button').click();
  await expect(page.locator('.progress-item')).toHaveCount(progress.length);
  await expect(page).toHaveURL(/#\/ai-progress$/);
});

test('English and Chinese layouts keep dates and links readable at narrow widths', async ({page}) => {
  await page.goto('/#/ai-progress');
  for (const lang of ['en', 'zh-CN']) {
    if (lang === 'zh-CN') {
      await page.getByRole('button', {name: 'Language', exact: true}).click();
      await page.getByRole('button', {name: '简体中文'}).click();
      await page.keyboard.press('Escape');
      await expect(page.locator('main h1')).toHaveText('AI 密码研究进展');
      await expect(page.locator('.progress-stamp time[datetime="2026-12-13"]')).toHaveText('12月13日');
    }
    await expect(page.locator('article')).toHaveCount(progress.length);
    for (const width of [320, 375, 768, 1351, 1440]) {
      await page.setViewportSize({width, height: 900});
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
      expect(await page.locator('.progress-claim, .progress-links, .progress-tags').evaluateAll(elements =>
        elements.every(e => e.scrollWidth <= e.clientWidth + 1))).toBe(true);
    }
  }
});
