import {test, expect, type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import manifest from '../../data/cryptanalysis-public/manifest.json' with {type:'json'};
import variants from '../../data/cryptanalysis-public/variants.json' with {type:'json'};
import type {AnalysisResult} from '../../src/features/cryptanalysis/types';

test.use({locale:'en-US'});
const records=manifest.records.map(id=>JSON.parse(readFileSync(new URL('../../data/cryptanalysis-public/results/'+id+'.json',import.meta.url),'utf8')) as AnalysisResult)
  .filter(r=>r.experiment?.construction.type==='sponge_function');
const catalogs=['sha3','shake','keccak-hash'].map(id=>JSON.parse(readFileSync(new URL('../../data/cryptanalysis-public/result-families/'+id+'.json',import.meta.url),'utf8')));
const familyPoints=new Map<string,string[]>(catalogs.flatMap(c=>c.families.map((f:{id:string,points:{result_id:string}[]})=>[f.id,f.points.map(p=>p.result_id)] as [string,string[]])));
async function noOverflow(page:Page){
  await expect(page.locator('.katex-error')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width+1);
}
for(const family of ['sha3','shake','keccak-hash'])test(`${family} preserves every configuration in its own instance and computation section`,async({page})=>{
  test.setTimeout(90_000);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  for(const variant of variants.filter(v=>v.family===family)){
    await page.goto(`/#/cryptanalysis/ciphers/${family}/${variant.id}`);
    await expect(page.getByRole('heading',{level:1})).toHaveText(variant.name!);
    await page.getByRole('button',{name:'Expand all',exact:true}).click();
    const seen:string[]=[];
    for(const section of await page.locator('.a-result-section').all()){
      for(;;){
        for(const row of await section.locator('tr[data-record-ids],tr[data-model-id]').all()){
          const raw=await row.getAttribute('data-record-ids'), modelFamily=await row.getAttribute('data-family-id');
          const ids=raw ? raw.split(' ') : familyPoints.get(modelFamily!)!;
          expect(ids?.length).toBeGreaterThan(0);seen.push(...ids);
          const quantum=(await section.getAttribute('data-section-id'))!.startsWith('quantum-');
          for(const id of ids)expect(records.find(r=>r.id===id)!.setting.computation).toBe(quantum?'quantum':'classical');
        }
        const next=section.getByRole('button',{name:/^Next .* page$/});
        if(!await next.count()||!await next.isEnabled())break;
        await next.click();
      }
    }
    const expected=records.filter(r=>r.target.variant_ids.includes(variant.id)).map(r=>r.id).sort();
    expect(seen.sort()).toEqual(expected);expect(new Set(seen).size).toBe(seen.length);
    await expect(page.locator('[data-model-tag="q1"],[data-model-tag="q2"],[data-model-tag="qram"]')).toHaveCount(0);
    await noOverflow(page);
  }
  expect(errors).toEqual([]);
});

test('original-padding hashing is searchable under Hash without inheriting permutation results',async({page})=>{
  await page.goto('/#/cryptanalysis?primitive=hash_function&q=Keccak');
  await expect(page.getByRole('heading',{name:'Keccak (Original Padding)',exact:true})).toBeVisible();
  await page.goto('/#/cryptanalysis/ciphers/keccak/keccak-f-1600');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Keccak-f[1600]');
  await expect(page.locator('tr[data-record-ids],tr[data-model-id]')).toHaveCount(0);
  await noOverflow(page);
});

test('details expose exact digest length, public-function tags and source discrepancies',async({page})=>{
  test.setTimeout(60_000);
  for(const id of ['shake256-5r-collision-zhl2023-d1024-conditional','sha3-256-6r-collision-glst2022-quantum-hardware-family','sha3-256-5r-preimage-zhl2025-internal']){
    const record=records.find(r=>r.id===id)??records.find(r=>r.id.startsWith('sha3-256-5r-preimage-zhl2025'))!;
    await page.goto(`/#/cryptanalysis/results/${record.id}?variant=${record.target.variant_ids[0]}`);
    await expect(page.getByRole('heading',{level:1})).toBeVisible();
    await expect(page.locator('.a-experiment-summary').first()).toContainText(`${record.experiment!.output.bits}-bit full output`);
    if(record.setting.computation==='quantum'){
      await expect(page.locator('[data-model-tag="offline"]')).toBeVisible();
      await expect(page.locator('[data-model-tag="q1"],[data-model-tag="q2"],[data-model-tag="qram"]')).toHaveCount(0);
    }
    if(record.field_conflicts?.length)await expect(page.locator('.a-detail-badges .a-badge-warning')).toBeVisible();
    await expect(page.locator('.a-evidence-entry a').first()).toHaveAttribute('href',new RegExp('/sources/'+record.evidence[0].source_id));
    await noOverflow(page);
  }
  await page.setViewportSize({width:320,height:740});
  await page.goto('/#/cryptanalysis/ciphers/shake/shake128');
  await page.getByRole('button',{name:'Expand all',exact:true}).click();
  await noOverflow(page);
});

test('continued extraction exposes challenge scope, native stage costs and new source conflicts',async({page})=>{
  test.setTimeout(60_000);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  for(const id of [
    'keccak-hash-b800-r640-c160-d80-5r-preimage-lls2026-graph-ir5',
    'keccak-hash-224-4r-preimage-hly2021-zero-coefficient',
    'keccak-hash-384-4r-preimage-qzh2025-low-memory',
    'sha3-384-4r-collision-hbdm2022-sat-connector',
  ]){
    const record=records.find(r=>r.id===id)!;expect(record).toBeTruthy();
    await page.goto(`/#/cryptanalysis/results/${id}?variant=${record.target.variant_ids[0]}`);
    const heading=page.getByRole('heading',{level:1});
    await expect(heading).toBeVisible();
    await expect(heading.locator('.a-formula').first()).toHaveAttribute('data-native-expression',record.title!);
    // KaTeX includes MathML and a TeX annotation alongside its visible HTML.
    // Check the visible title once, without counting those accessibility copies.
    await expect.poll(()=>heading.evaluate(element=>{
      const visible=element.cloneNode(true) as HTMLElement;
      visible.querySelectorAll('.katex-mathml').forEach(node=>node.remove());
      return visible.textContent?.replace(/\s+/g,'');
    })).toBe(record.title!.replace(/\s+/g,''));
    await expect(page.locator('.a-experiment-summary').first()).toContainText(`${record.experiment!.output.bits}-bit full output`);
    await expect(page.locator('[data-source-expression]').filter({hasText:/./}).first()).toBeVisible();
    if(record.field_conflicts?.length)await expect(page.locator('.a-field-conflicts')).toBeVisible();
    await noOverflow(page);
  }
  for(const width of [200,400,800]){
    await page.goto(`/#/cryptanalysis/ciphers/keccak/keccak-f-${width}`);
    await expect(page.getByRole('heading',{level:1})).toHaveText(`Keccak-f[${width}]`);
    await expect(page.locator('tr[data-record-ids],tr[data-model-id]')).toHaveCount(0);
    await noOverflow(page);
  }
  await page.setViewportSize({width:320,height:740});
  await page.goto('/#/cryptanalysis/results/keccak-hash-b800-r640-c160-d80-5r-preimage-lls2026-graph-ir5?variant=keccak-hash-b800-r640-c160-d80');
  await expect(page.locator('#a-detail-heading')).toBeVisible();
  await noOverflow(page);
  await page.goto('/#/cryptanalysis/ciphers/keccak-hash/keccak-hash-b200-r40-c160-d160');
  await page.getByRole('button',{name:'Expand all',exact:true}).click();
  await noOverflow(page);expect(errors).toEqual([]);
});
