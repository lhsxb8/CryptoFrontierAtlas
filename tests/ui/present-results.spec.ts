import {expandSections, expectStructureOverview} from '../helpers/analysis-browser';
import {test, expect, type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import catalog from '../../data/cryptanalysis-public/result-families/present.json' with {type:'json'};
import type {AnalysisResult} from '../../src/features/cryptanalysis/types';

test.use({locale:'en-US'});
const records=[...catalog.standalone_result_ids,...catalog.families.flatMap(f=>f.points.map(p=>p.result_id))].map(id=>JSON.parse(readFileSync(new URL('../../data/cryptanalysis-public/results/'+id+'.json',import.meta.url),'utf8')) as AnalysisResult);
async function noOverflow(page:Page){
  await expect(page.locator('.katex-error')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width+1);
}

test('PRESENT preserves both instance definitions and every applicable result without duplication',async({page})=>{
  test.setTimeout(60_000);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  for(const bits of [80,128]){
    const variant=`present-${bits}`;
    await page.goto(`/#/cryptanalysis/ciphers/present/${variant}`);
    await expect(page.locator('.atlas-structure')).toHaveAttribute('data-structure-target',variant);
    await expectStructureOverview(page);
    await expect(page.locator('.atlas-structure-parameters dl')).toHaveText(`Key material${bits} bitsBlock size64 bitsRounds31`);
    await expect(page.locator('.atlas-catalog-empty')).toHaveCount(0);
    await expandSections(page);
    const seen:string[]=[];
    for(const section of await page.locator('.a-result-section').all()){
      for(;;){
        seen.push(...await section.locator('tr[data-record-id]').evaluateAll(rows=>rows.flatMap(r=>(r.getAttribute('data-record-ids')||r.getAttribute('data-record-id')!).split(' '))));
        const next=section.getByRole('button',{name:/^Next .* page$/});
        if(!await next.count()||!await next.isEnabled())break;
        await next.click();
      }
    }
    expect(seen.sort()).toEqual(records.filter(r=>r.target.variant_ids.includes(variant)).map(r=>r.id).sort());
    expect(new Set(seen).size).toBe(seen.length);
    await expect(page.locator('[data-result-collection="quantum"],[data-attack-surface="side_channel"],[data-attack-surface="fault_injection"]')).toHaveCount(0);
    await expect(page.getByText('Weak-key restriction',{exact:true})).toHaveCount(0);
    const full=page.locator('[data-record-id="present-31r-known-key-bpw2015"]');
    await expect(full.locator('[data-label="Setting"]')).toContainText('Known-key');
    await expect(full.locator('[data-label="Goal"]')).toContainText('Distinguisher');
    await noOverflow(page);
  }
  expect(errors).toEqual([]);
});

test('PRESENT family bookmark opens its first analysed instance with both navigation links',async({page})=>{
  await page.goto('/#/cryptanalysis/ciphers/present');
  await expect(page.getByRole('heading',{level:1})).toHaveText('PRESENT-80');
  await expect(page.locator('.atlas-structure')).toHaveAttribute('data-structure-target','present-80');
  await page.getByRole('link',{name:'PRESENT-128',exact:true}).click();
  await expect(page.getByRole('heading',{level:1})).toHaveText('PRESENT-128');
  await expect(page.locator('.atlas-structure')).toHaveAttribute('data-structure-target','present-128');
  await expect(page.getByRole('link',{name:'PRESENT-80',exact:true})).toBeVisible();
});

test('PRESENT result details expose cost/success scope and exact source navigation',async({page})=>{
  test.setTimeout(60_000);
  for(const [id,needle] of [
    ['present80-12r-integral-filter-blp2026-d60','not 42 recovered independent master-key bits'],
    ['present-13r-differential-linear-hde2024','not decision success'],
    ['present-6r-zc-cluster-hgse2024','not a general nonexistence proof'],
    ['present-31r-known-key-bpw2015','not secret-key recovery success'],
    ['present-27r-known-key-bpw2015','rounded, not a proof of certainty'],
    ['present-5r-active-sboxes-bklpprsv2007','not a hull bound'],
    ['present80-26r-linear-fn2020-d61p1','not statistically independent'],
    ['present-31r-multiple-known-key-bpw2015','not secret-key recovery success'],
  ]){
    await page.goto(`/#/cryptanalysis/results/${id}?variant=present-80`);
    await expect(page.getByRole('heading',{level:1})).toBeVisible();
    await expect(page.locator('main')).toContainText(needle);
    await expect(page.getByRole('heading',{name:'Source Evidence',exact:true})).toBeVisible();
    await noOverflow(page);
  }
  await page.locator('.a-evidence-entry h3 a').first().click();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Source Details');
  await expect(page.locator('.atlas-source-card')).toContainText('SHA-256');
  await noOverflow(page);
});

test('PRESENT-128 preserves coupled tradeoffs, source storage conflict and unquantified prose success',async({page})=>{
  await page.goto('/#/cryptanalysis/ciphers/present/present-128?q=present128-28r-linear-fn2020-family');
  await expandSections(page);
  for(const id of ['present128-28r-linear-fn2020-d64','present128-28r-linear-fn2020-d63p5']){
    await expect(page.locator(`[data-record-id="${id}"]`)).toBeVisible();
  }
  await noOverflow(page);
  await page.goto('/#/cryptanalysis/results/present128-28r-linear-fn2020-d63p5?variant=present-128');
  await expect(page.locator('main')).toContainText('does not explicitly restate a per-point success probability');
  await expect(page.locator('main')).toContainText('Source memory arithmetic discrepancy');
  await expect(page.locator('main')).toContainText('84.169925');
  await noOverflow(page);
});

test('new PRESENT entries distinguish conditional full-round models, complete recovery and source clarification',async({page})=>{
  test.setTimeout(60_000);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  for(const [id,variant,needles] of [
    ['present128-31r-linear-nhw2026-d64','present-128',['not an observed full-size recovery rate','54.496667%']],
    ['present128-30r-linear-nhw2026-d63p9','present-128',['not a total peak bound']],
    ['present80-13r-integral-blnpv2026','present-80',['heuristic wrong-key filter','complete master-key recovery']],
    ['present80-29r-linear-wlw2024-d63p93','present-80',['not invalidated','2143 per multiplication']],
  ] as const){
    await page.goto(`/#/cryptanalysis/results/${id}?variant=${variant}`);
    await expect(page.getByRole('heading',{level:1})).toBeVisible();
    for(const text of needles)await expect(page.locator('main')).toContainText(text);
    if(id.includes('nhw2026')){
      const math=page.locator('main annotation[encoding="application/x-tex"]');
      await expect(math.filter({hasText:String.raw`c_{\mathrm{ver}} = 1`}).first()).toHaveCount(1);
      if(id.endsWith('d63p9'))await expect(math.filter({hasText:String.raw`\left\lfloor 2^{63.9}\right\rfloor`}).first()).toHaveCount(1);
    }
    await noOverflow(page);
  }
  await page.getByRole('link',{name:/BFT26/}).first().click();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Source Details');
  await expect(page.locator('main')).toContainText('Accurate Parameter Estimates');
  await noOverflow(page);expect(errors).toEqual([]);
});
