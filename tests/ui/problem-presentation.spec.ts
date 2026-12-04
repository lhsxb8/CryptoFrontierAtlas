import {readFileSync, readdirSync} from 'node:fs';
import {expect, test, type Page} from '@playwright/test';
import type {ProblemResult} from '../../src/features/cryptanalysis/problem-types';

test.use({locale: 'en-US'});
const directory = new URL('../../data/cryptanalysis-public/problem-results/', import.meta.url);
const records = readdirSync(directory).map(name => JSON.parse(readFileSync(new URL(name, directory), 'utf8')) as ProblemResult);
const quasiPolynomialIds = ['mlwe-anthropic2026-theorem-9-1', 'msis-anthropic2026-theorem-da', 'sivp-anthropic2026-theorem-bb'];
const quasiPolynomialRecords = records.filter(r => quasiPolynomialIds.includes(r.id));
const moduleAlgorithmIds = ['msis-youmans2026-theorem-5', 'mlwe-youmans2026-theorem-7', 'mlwe-youmans2026-theorem-8', 'mlwe-ghh2026-theorem-8-4', 'sis-del2025-theorem-4-1'];
const base = '/#/asymmetric-cryptanalysis/problems/';
async function healthy(page: Page) {
  await expect(page.locator('.katex-error')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
}

test('all hard-problem configurations keep their resources and evidence without theorem badges', async ({page}) => {
  test.setTimeout(90_000);
  for (const problemId of new Set(records.map(r => r.target.problem_id))) {
    await page.goto(base + problemId);
    const scoped = records.filter(r => r.target.problem_id === problemId);
    await expect(page.locator('.hp-table [data-result-id]')).toHaveCount(scoped.length);
    await expect(page.locator('.hp-tag').filter({hasText: /^Theorem$/})).toHaveCount(0);
    await expect(page.getByRole('tab')).toHaveCount(0);
    for (const record of scoped) {
      const row = page.locator(`[data-result-id="${record.id}"]`);
      await expect(row.locator('.hp-result-title')).toHaveText(record.presentation?.title ?? record.title);
      await expect(row.locator('.hp-conditions li')).toHaveCount(record.presentation!.conditions.length);
      for (const dimension of Object.keys(record.resources)) await expect(row.locator(`[data-resource="${dimension}"]`)).toHaveCount(1);
      for (const resource of Object.values(record.resources)) if (resource.reported !== null) {
        const block = page.locator(`[data-result-id="${record.id}"], [data-formulas-for="${record.id}"]`);
        const expressions = await block.locator('[data-source-expression]').evaluateAll(elements => elements.map(e => e.getAttribute('data-source-expression')));
        expect(expressions).toContain(resource.reported);
      }
    }
    await healthy(page);
  }
});

test('quasi-polynomial headlines remain paired with rank conditions and exact source bounds', async ({page}) => {
  expect(quasiPolynomialRecords).toHaveLength(3);
  for (const record of quasiPolynomialRecords) {
    await page.goto(base + record.target.problem_id);
    const row = page.locator(`[data-result-id="${record.id}"]`);
    await expect(row.locator('.hp-complexity-summary')).toHaveCount(1);
    await expect(row.locator('.hp-complexity-summary')).toContainText('Quasi-Polynomial in n');
    await expect(row.locator('.hp-complexity-summary')).toContainText('polylogarithmic');
    await expect(row.locator('.hp-complexity-summary')).toContainText('input bit length');
    const block = page.locator(`[data-result-id="${record.id}"], [data-formulas-for="${record.id}"]`);
    await expect(block.locator('.a-resource-qualifier').filter({hasText: 'Upper bound'})).toBeVisible();
    await expect(row.locator('[data-resource="memory"]')).toContainText('Not reported');
    if (record.id.startsWith('mlwe-')) await expect(row.locator('.hp-guarantee-note')).toContainText('vacuous');
    else await expect(row.locator('.hp-guarantee-note')).toContainText('explicit failure');
    await healthy(page);
  }
});

test('subexponential module and SIS results retain qualified summaries and complete memory bounds', async ({page}) => {
  const subexponential = records.filter(r => moduleAlgorithmIds.includes(r.id));
  expect(subexponential).toHaveLength(5);
  for (const record of subexponential) {
    await page.goto(base + record.target.problem_id);
    const row = page.locator('[data-result-id="' + record.id + '"]');
    await expect(row.locator('.hp-complexity-summary')).toContainText('Subexponential in n');
    await expect(row.locator('.hp-complexity-summary')).toContainText(record.presentation!.time_summary!.condition);
    await expect(row.locator('[data-resource="memory"]')).not.toContainText('Not reported');
    await expect(row.locator('[data-research-tag="lean"]')).toHaveCount(0);
    await healthy(page);
  }
});

test('Module-SIVP self-reduction displays its oracle cost and source conflicts without a direct-solver headline', async ({page}) => {
  const record = records.find(r => r.id === 'sivp-dbptw2025-theorem-1')!;
  await page.goto(base + 'sivp');
  const row = page.locator('[data-result-id="' + record.id + '"]');
  await expect(row.locator('.hp-complexity-summary')).toHaveCount(0);
  await expect(row.locator('[data-resource="oracle_calls"]')).toHaveCount(1);
  await expect(row).toContainText('Source Conflict');
  await expect(row.locator('.hp-conditions')).toContainText('ERH');
  await page.goto(base + 'sivp/results/' + record.id);
  await expect(page.locator('.hp-conflict')).toHaveCount(record.field_conflicts!.length);
  await expect(page.locator('.hp-detail')).toContainText('per iteration');
  await expect(page.locator('[data-research-tag="lean"]')).toHaveCount(0);
  await healthy(page);
});

test('algorithms, reductions and computations use distinct column meanings', async ({page}) => {
  await page.goto(base + 'module-lwe');
  await expect(page.locator('[data-problem-section="quantum"] thead th')).toHaveText(['Paper / Method', 'Problem & Conditions', 'Complexity & Resources', 'Guarantee']);
  await expect(page.locator('[data-problem-section="reductions"] thead th')).toHaveText(['Paper / Reduction', 'From → To', 'Reduction Overhead', 'Conditions & Guarantee']);
  const reductions = records.filter(r => r.target.problem_id === 'module-lwe' && r.result_kind === 'reduction');
  await expect(page.locator('[data-problem-section="reductions"] .hp-tag')).toHaveText(reductions.map(() => 'Classical Reduction'));
  await page.goto(base + 'integer-factorization');
  await expect(page.locator('[data-problem-section="records"] thead th')).toHaveText(['Paper / Implementation', 'Instance & Environment', 'Time & Memory', 'Outcome']);
  const computation = page.locator('[data-result-id="if-cuda-mpqs-rsa155-2026"]');
  await expect(computation.locator('.hp-environment')).toContainText('64 NVIDIA H100');
  await expect(computation.locator('.hp-environment')).toContainText('v1.0.5');
  await expect(computation.locator('.hp-cost').first()).toHaveAttribute('data-resource', 'wall_time');
  await expect(computation.locator('.hp-outcome')).toContainText('Source-Reported Outcome');
  await expect(computation.locator('.hp-success')).toHaveCount(0);
  await expect(page.locator('[data-result-id="if-pilatte-unconditional-v3"] [data-resource="logical_qubits"]')).toContainText('Logical Qubits');
  await expect(page.locator('[data-result-id="if-harvey-hittmeir-large-order-v2"] [data-resource="memory"]')).not.toContainText('Not reported');
  await healthy(page);
});

test('resource details precede parameters and retain proof scope without theorem badges', async ({page}) => {
  const record = quasiPolynomialRecords[0];
  await page.goto(base + record.target.problem_id + '/results/' + record.id);
  await expect(page.getByRole('heading', {name: 'Parameters', exact: true})).toBeVisible();
  const headings = await page.locator('.hp-detail > section > h2').allTextContents();
  expect(headings.indexOf('Resources')).toBeLessThan(headings.indexOf('Target & Model'));
  expect(headings.indexOf('Resources')).toBeLessThan(headings.indexOf('Parameters'));
  await expect(page.locator('.hp-detail')).toContainText('Proved in the Cited Source');
  await expect(page.locator('.hp-tag').filter({hasText: /^Theorem$/})).toHaveCount(0);
  await expect(page.locator('.hp-result-meta [data-research-tag="lean"]')).toBeVisible();
  await expect(page.locator('.hp-complexity-summary')).toContainText('polylogarithmic');
  await healthy(page);
});

test('reduction guarantees retain complete math and scroll oversized atoms within their own paragraph', async ({page}) => {
  test.setTimeout(90_000);
  await page.setViewportSize({width: 320, height: 900});
  const reductions = records.filter(r => r.reduction);
  expect(reductions.length).toBeGreaterThan(0);
  for (const record of reductions) {
    await page.goto(base + record.target.problem_id + '/results/' + record.id);
    const guarantee = page.locator('.hp-reduction > p').last();
    await expect(guarantee).toBeVisible();
    const tokens = record.reduction!.guarantee.match(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/g) ?? [];
    const expected = tokens.map(token => token.startsWith('$$') || token.startsWith('\\') ? token.slice(2, -2) : token.slice(1, -1));
    await expect(guarantee.locator('annotation[encoding="application/x-tex"]')).toHaveText(expected);
    await healthy(page);
  }
  const guarantee = page.locator('.hp-reduction > p').last();
  // Synthetic future expression: containment must not depend on this corpus's current lengths.
  const scroll = await guarantee.evaluate(element => {
    const atom = document.createElement('span');
    atom.textContent = 'Synthetic indivisible mathematical atom';
    atom.style.cssText = 'display:inline-block;width:1600px';
    element.append(atom);
    element.scrollLeft = element.scrollWidth;
    return {left: element.scrollLeft, overflow: getComputedStyle(element).overflowX};
  });
  expect(scroll.overflow).toBe('auto');
  expect(scroll.left).toBeGreaterThan(0);
  await healthy(page);
});

test('long formulas remain single, visible expressions across viewport changes without route changes', async ({page}) => {
  await page.goto(base + 'integer-factorization');
  const url = page.url();
  for (const width of [1440, 768, 320, 1440]) {
    await page.setViewportSize({width, height: 900});
    await expect(page.locator('.hp-table [data-result-id]')).toHaveCount(records.filter(r => r.target.problem_id === 'integer-factorization').length);
    for (const record of records.filter(r => r.target.problem_id === 'integer-factorization')) {
      const expressions = page.locator(`[data-result-id="${record.id}"] [data-source-expression], [data-formulas-for="${record.id}"] [data-source-expression]`);
      await expect(expressions).toHaveCount(Object.values(record.resources).filter(resource => resource.reported !== null).length);
    }
    const jump = page.getByRole('button', {name: 'Full Expression ↓', exact: true}).first();
    if (await jump.count()) {
      await jump.click();
      await expect(page).toHaveURL(url);
      await expect(page.locator('.hp-wide-resource:focus')).toHaveCount(1);
    }
    await healthy(page);
  }
});
