import {expectStructureOverview} from '../helpers/analysis-browser';
import {test, expect} from '@playwright/test';
import catalog from '../../data/primitives/catalog.json' with {type: 'json'};
import diagrams from '../../data/primitives/diagrams.json' with {type: 'json'};
import analysisVariants from '../../data/cryptanalysis-public/variants.json' with {type: 'json'};
import {titleCaseLabel} from '../../src/app/interface-labels';

test.use({locale: 'en-US'});

// Bound each test to one family so catalog growth cannot turn coverage into a
// single long-running test. Both browser projects still visit every instance.
for (const definition of diagrams.diagrams.filter(d => d.review.status === 'source_checked')) {
  test(`${definition.family_id}: all structure views and exact instance downloads load`, async ({page, request}) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const target of [definition.family_id, ...definition.instance_ids]) {
      const suffix = target === definition.family_id ? '' : '/' + target;
      const family = catalog.primitives.find(p => p.id === definition.family_id)!;
      const domain = catalog.categories.find(c => c.id === family.category)!.domain;
      const prefix = domain === 'asymmetric' ? '/asymmetric-cryptanalysis/algorithms' : '/cryptanalysis/ciphers';
      await page.goto(`/#${prefix}/${definition.family_id}${suffix}`);
      const panel = page.locator('.atlas-structure');
      // Families with analyses keep their existing default-instance route.
      const defaultInstance = analysisVariants.find(v => v.family === target);
      const renderedTarget = defaultInstance?.id ?? target;
      await expect(panel).toHaveAttribute('data-structure-target', renderedTarget);
      await expectStructureOverview(page);
      for (const view of definition.views) {
        if (definition.views.length > 1) await panel.getByRole('tab', {name: titleCaseLabel(view.label.en), exact: true}).click({timeout: 10_000});
        else await expect(panel.getByRole('tab')).toHaveCount(0);
        const image = panel.locator('.atlas-structure-image img');
        await expect(image).toHaveAttribute('src', new RegExp(`${renderedTarget}--${view.id}\\.svg$`));
        await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
        const compact = view.id === 'overview' && 'compact_template' in definition && page.viewportSize()!.width <= 760;
        const displayedFile = `${renderedTarget}--${compact ? 'overview-compact' : view.id}.svg`;
        expect(await image.evaluate((img: HTMLImageElement) => new URL(img.currentSrc).pathname.split('/').pop())).toBe(displayedFile);
        if (view.id === 'overview') {
          expect(await panel.locator('.atlas-structure-image').evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
        }
        await expect(panel.locator('figcaption')).toContainText(view.caption.en);
        const tex = await panel.getByRole('link', {name: 'Download LaTeX', includeHidden: true}).getAttribute('href');
        const response = await request.get(tex!);
        expect(response.ok()).toBe(true);
        const source = await response.text();
        expect(source).toContain(`% Target: ${renderedTarget}; view: ${view.id}`);
        expect(source).toContain('\\begin{tikzpicture}');
        expect(source).not.toMatch(/^% layout:/m);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
    }
    expect(errors).toEqual([]);
  });
}

test('published structure metadata covers every checked instance and registered view', async ({request}) => {
  const response = await request.get('/atlas-diagrams.json');
  const metadata = await response.json();
  expect(metadata.manifest.assets).toHaveLength(diagrams.diagrams.reduce((sum, d) =>
    sum + (d.instance_ids.length + 1) * (d.views.length + ('compact_template' in d ? 1 : 0)), 0));
  for (const instance of catalog.instances) {
    const binding = diagrams.diagrams.find(d => d.instance_ids.includes(instance.id));
    expect(binding).toBeDefined();
    expect(metadata.manifest.assets.some((a: {target_id: string; view_id: string}) =>
      a.target_id === instance.id && a.view_id === 'overview')).toBe(binding!.review.status === 'source_checked');
  }
});

test('structure tabs, collapse, modal, keyboard focus and downloads are usable', async ({page, request}) => {
  await page.goto('/#/cryptanalysis/ciphers/aes/aes-256');
  const panel = page.locator('.atlas-structure');
  await expectStructureOverview(page);
  await expect(panel.locator('.atlas-structure-heading').getByRole('button', {name: 'Enlarge diagram'})).toBeVisible();
  await expect(panel.locator('figcaption strong')).toHaveText('Fig. 1');
  await panel.getByRole('tab', {name: 'Encryption', exact: true}).focus();
  await page.keyboard.press('ArrowRight');
  await expect(panel.getByRole('tab', {name: 'Round & Key Schedule'})).toBeFocused();
  await expect(panel.getByRole('tab', {name: 'Round & Key Schedule'})).toHaveAttribute('aria-selected', 'true');
  await expect(panel.locator('figcaption strong')).toHaveText('Fig. 2');
  await panel.getByRole('button', {name: 'Enlarge diagram'}).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('img')).toHaveAttribute('src', /aes-256--detail\.svg$/);
  await dialog.getByRole('button', {name: 'Zoom in', exact: true}).click();
  await expect(dialog.locator('.atlas-structure-zoom')).toHaveClass(/is-zoomed/);
  const download = await dialog.getByRole('link', {name: 'Download LaTeX'}).getAttribute('href');
  const source = await (await request.get(download!)).text();
  expect(source).toContain('\u005cnewcommand{\u005cAtlasKeyBits}{256}');
  expect(source).toContain('\u005cnewcommand{\u005cAtlasKeyWords}{8}');
  expect(source).toContain('\u005cbegin{tikzpicture}');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(panel.getByRole('button', {name: 'Enlarge diagram'})).toBeFocused();
  await panel.getByRole('button', {name: 'Collapse structure'}).click();
  await expect(panel.getByRole('tab')).toHaveCount(0);
  await panel.getByRole('button', {name: 'Show structure'}).click();
  await expect(panel.getByRole('tab', {name: 'Round & Key Schedule'})).toHaveAttribute('aria-selected', 'true');
  await panel.locator('summary').click();
  await expect(panel).toContainText(definitionLocator('aes'));
  await expect(panel.getByRole('link', {name: 'Daemen and Rijmen', exact: false})).toBeVisible();
});

function definitionLocator(id: string) { return diagrams.diagrams.find(d => d.family_id === id)!.locator; }

test('single-view structures keep accessible enlargement in the heading without an empty toolbar', async ({page}) => {
  await page.goto('/#/asymmetric-cryptanalysis/algorithms/xdh/x25519');
  const panel = page.locator('.atlas-structure');
  await expect(panel).toHaveClass(/is-single-view/);
  await expect(panel.locator('.atlas-structure-toolbar, [role=tablist]')).toHaveCount(0);
  const enlarge = panel.getByRole('button', {name: 'Enlarge diagram', exact: true});
  await expect(panel.locator('.atlas-structure-heading').getByRole('button', {name: 'Enlarge diagram'})).toBeVisible();
  await enlarge.click();
  await expect(page.getByRole('dialog').locator('img')).toHaveAttribute('src', /x25519--overview\.svg$/);
  await page.keyboard.press('Escape');
  await expect(enlarge).toBeFocused();
  await panel.getByRole('button', {name: 'Collapse structure', exact: true}).click();
  await expect(enlarge).toHaveCount(0);
  await panel.getByRole('button', {name: 'Show structure', exact: true}).click();
  await expect(enlarge).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
});

test('instance selection changes exact bindings and family views use one shared diagram', async ({page}) => {
  await page.goto('/#/cryptanalysis/ciphers/sha2');
  await expect(page.locator('.atlas-structure')).toHaveCount(1);
  await expect(page.locator('.atlas-structure')).toHaveAttribute('data-structure-target', 'sha2');
  await expect(page.locator('.atlas-instance-table tbody tr')).toHaveCount(catalog.instances.filter(i => i.family_id === 'sha2').length);
  await page.goto('/#/cryptanalysis/ciphers/sha3');
  await expect(page.locator('.atlas-structure')).toHaveCount(1);
  await expect(page.locator('.atlas-instance-table')).toHaveCount(0);
  const instances = page.getByRole('navigation', {name: 'Cipher instances'});
  await expect(instances.getByRole('link')).toHaveCount(analysisVariants.filter(v => v.family === 'sha3').length);
  await instances.getByRole('link', {name: 'SHA3-256', exact: true}).click();
  await expect(page.locator('.atlas-structure')).toHaveAttribute('data-structure-target', 'sha3-256');
  await expectStructureOverview(page);
  await expect(page.locator('.atlas-structure-parameters')).toContainText('1088 bits');
  await page.getByRole('button', {name: 'Collapse structure'}).click();
  await expect(page.getByRole('button', {name: 'Show structure'})).toHaveAttribute('aria-expanded', 'false');
  await instances.getByRole('link', {name: 'SHA3-512', exact: true}).click();
  await expect(page.locator('.atlas-structure')).toHaveAttribute('data-structure-target', 'sha3-512');
  await expectStructureOverview(page);
  await expect(page.locator('.atlas-structure-parameters')).toContainText('576 bits');
  await expect(page.locator('.atlas-structure-image img')).toHaveAttribute('src', /sha3-512--overview/);
});

test('narrow Chinese pages preserve layout and expose figure controls', async ({page}) => {
  await page.setViewportSize({width: 320, height: 700});
  await page.goto('/#/cryptanalysis/ciphers/ascon-aead/ascon-aead128');
  await page.getByRole('button', {name: 'Language', exact: true}).click();
  await page.getByRole('button', {name: '简体中文', exact: true}).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', {name: '结构', exact: true})).toBeVisible();
  await expect.poll(() => page.locator('.atlas-structure-image img').evaluate((image: HTMLImageElement) => image.currentSrc)).toMatch(/overview-compact\.svg$/);
  await page.getByRole('tab', {name: '置换轮函数', exact: true}).click();
  await expect(page.locator('.atlas-structure figcaption')).toContainText('五个 64 比特状态字');
  await expect(page.locator('.atlas-structure figcaption strong')).toHaveText('图 2');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  await page.getByRole('button', {name: '放大结构图'}).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', {name: '放大结构图'})).toBeFocused();
});
