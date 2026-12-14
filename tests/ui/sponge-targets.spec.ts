import {expandSections} from '../helpers/analysis-browser';
import {test, expect, type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import manifest from '../../data/cryptanalysis-public/manifest.json' with {type:'json'};
import variants from '../../data/cryptanalysis-public/variants.json' with {type:'json'};
import type {AnalysisResult} from '../../src/features/cryptanalysis/types';

test.use({locale:'en-US'});

test('slice-merging predecessor shows native list costs and the padding conflict',async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  const id='keccak-hash-384-2r-preimage-kms2018-slice-merging';
  await page.goto(`/#/cryptanalysis/results/${id}?variant=keccak-hash-384`);
  await expect(page.getByRole('heading',{level:1})).toContainText('Keccak-384');
  await expect(page.locator('main')).toContainText('KMS18');
  await expect(page.locator('main')).toContainText('list operations');
  await expect(page.locator('main')).toContainText('list entries');
  await expect(page.locator('.a-field-conflicts')).toContainText('Final-padding lane differs between diagram and remark');
  await expect(page.locator('main')).toContainText('not complete-preimage success');
  const memory=page.locator('.a-resource-card').filter({has:page.getByRole('heading',{level:3,name:'Memory',exact:true})});
  await expect(memory.locator('.a-resource-note')).toContainText(/this is not[\s\S]*bytes or bits/);
  await expect(memory.locator('annotation').filter({hasText:'2^{87}'}).first()).toHaveText('2^{87}');
  await expect(page.locator('[data-model-tag="q1"],[data-model-tag="q2"],[data-model-tag="qram"]')).toHaveCount(0);
  await noOverflow(page);expect(errors).toEqual([]);
});

test('original-source nonlinear preimages retain native costs and visible conflicts',async({page})=>{
  test.setTimeout(90_000);
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  for(const [bits,rounds,code,needle] of [
    [384,2,'nonlinear','Printed gain exponent is inconsistent'],
    [384,4,'nonlinear','Original and later guessing exponents disagree'],
    [512,2,'columns134','linear system trials'],
    [512,3,'basic','first-block generation cost is not separately quantified'],
  ] as const){
    await page.goto(`/#/cryptanalysis/results/keccak-hash-${bits}-${rounds}r-preimage-raj2019-${code}?variant=keccak-hash-${bits}`);
    await expect(page.getByRole('heading',{level:1})).toContainText(`Keccak-${bits}`);
    await expect(page.locator('main')).toContainText(needle);
    await noOverflow(page);
  }
  await page.goto('/#/cryptanalysis/ciphers/keccak-hash/keccak-hash-512');
  await expandSections(page);
  const family=page.locator('[data-family-id="raj2019-keccak512-3r-linearization-choices"]');
  // Locate through the paginated algebraic section, without assuming a fixed row order.
  const section=page.locator('.a-result-section[data-section-id="algorithmic-algebraic"]');
  for(let i=0;i<20&&!await family.count();i++){
    const next=section.getByRole('button',{name:/^Next .* page$/});
    if(!await next.count()||!await next.isEnabled())break;
    await next.click();
  }
  await expect(family.first()).toBeVisible();await noOverflow(page);expect(errors).toEqual([]);
});

test('SAT tradeoffs and official contest results show exact outputs, costs and conflicts',async({page})=>{
  test.setTimeout(90_000);
  for(const [id,variant,needle] of [
    ['shake128-6r-collision-tsw2026-d160-constraints17','shake128','Table 13 connector cost differs'],
    ['shake256-5r-collision-tsw2026-d512','shake256','connector rebuilding must not be discarded'],
    ['keccak-hash-b400-r240-c160-d160-5r-collision-kolbl2026-three-block','keccak-hash-b400-r240-c160-d160','Displayed witness storage length'],
    ['keccak-hash-b1600-r1440-c160-d80-5r-preimage-kolbl2026-ir9','keccak-hash-b1600-r1440-c160-d80','table entries'],
  ]){
    await page.goto(`/#/cryptanalysis/results/${id}?variant=${variant}`);
    await expect(page.getByRole('heading',{level:1})).toBeVisible();
    await expect(page.locator('main')).toContainText(needle);
    await noOverflow(page);
  }
  await page.goto('/#/cryptanalysis/ciphers/shake/shake128');
  await expandSections(page);
  await expect(page.locator('[data-family-id="tsw2026-shake128-6r-d160-connector-tradeoff"]').first()).toBeVisible();
  await noOverflow(page);
});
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
    await expandSections(page);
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
    await expect(page.locator('[data-model-tag="q1"],[data-model-tag="q2"]')).toHaveCount(0);
    await noOverflow(page);
  }
  expect(errors).toEqual([]);
});

test('quantum and algebraic preimages expose model tags, solver budgets and source qualifications',async({page})=>{
  test.setTimeout(90_000);
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  for(const width of [1280,320]){
    await page.setViewportSize({width,height:800});
    for(const [id,variant,needle] of [
      ['sha3-224-4r-preimage-wlg2022-grover-rotational','sha3-224','Padded-message realization and rotational domain are unresolved'],
      ['sha3-512-4r-preimage-wlg2022-skw-rotational','sha3-512','Expected retries are not fixed-budget certainty'],
      ['keccak-hash-b800-r640-c160-d80-4r-preimage-wwf2021-crossbred-d3','keccak-hash-b800-r640-c160-d80','GPU-years'],
      ['shake256-4r-preimage-wwf2021-crossbred-d256','shake256','extension sentence supplies time only'],
      ['keccak-hash-384-4r-preimage-limy2020-algebraic','keccak-hash-384','Printed base-three typo'],
    ]){
      await page.goto(`/#/cryptanalysis/results/${id}?variant=${variant}`);
      await expect(page.getByRole('heading',{level:1})).toBeVisible();
      await expect(page.locator('main')).toContainText(needle);
      await expect(page.locator('[data-model-tag="q1"],[data-model-tag="q2"]')).toHaveCount(0);
      if(id.includes('wlg2022')){
        await expect(page.locator('[data-model-tag="offline"]')).toBeVisible();
        await expect(page.locator('[data-model-tag="qram"]')).toBeVisible();
        await expect(page.locator('.a-field-conflicts')).toBeVisible();
      }else await expect(page.locator('[data-model-tag="qram"]')).toHaveCount(0);
      await noOverflow(page);
    }
    await page.goto('/#/cryptanalysis/ciphers/sha3/sha3-384');
    await expandSections(page);
    await expect(page.locator('.a-result-section[data-section-id^="quantum-"] [data-model-tag="qram"]').first()).toBeVisible();
    await expect(page.locator('.a-result-section[data-section-id^="classical-"] [data-model-tag="qram"]')).toHaveCount(0);
    await noOverflow(page);
    await page.goto('/#/cryptanalysis/ciphers/keccak-hash/keccak-hash-b800-r640-c160-d80');
    await expandSections(page);
    await expect(page.locator('[data-family-id="wwf2021-keccak800-4r-preimage-mq-solvers"]').first()).toBeVisible();
    await noOverflow(page);
  }
  expect(errors).toEqual([]);
});

test('chronological publisher-source additions expose native costs and uncertainty in their own targets',async({page})=>{
  for (const [bits, rounds] of [[384, 2], [512, 2], [384, 3], [512, 3]]) {
    const id = `keccak-hash-${bits}-${rounds}r-preimage-hly2026-extra-linear`;
    await page.goto(`/#/cryptanalysis/results/${id}?variant=keccak-hash-${bits}`);
    await expect(page.getByRole('heading', {level: 1})).toContainText(`Keccak-${bits}`);
    await expect(page.locator('main')).toContainText('HLY26');
    await expect(page.locator('main')).toContainText('negligible');
    await expect(page.locator('main')).toContainText('guessing trials alone are not the final time');
    await expect(page.locator('.katex-error')).toHaveCount(0);
  }
});

test('chronological continuation separates weak targets, conflicting costs and shifted challenge outputs',async({page})=>{
  test.setTimeout(60_000);
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  for(const width of [1280,320]){
    await page.setViewportSize({width,height:800});
    for(const [id,variant,needle] of [
      ['shake128-6r-collision-zhl2026-d256-four-block','shake128','identical fourth blocks'],
      ['keccak-hash-512-4r-preimage-wwj2025-weak57','keccak-hash-512','57 fixed bits'],
      ['keccak-hash-384-4r-preimage-wwj2025-weak12','keccak-hash-384','First-block budget does not establish complete-attack success'],
      ['keccak-hash-b200-r40-c160-d80-2r-preimage-lhl2025-ir3','keccak-hash-b200-r40-c160-d80','both squeeze blocks'],
      ['keccak-hash-b400-r240-c160-d160-5r-collision-zhl2026-four-block','keccak-hash-b400-r240-c160-d160','Characteristic period differs from Table 7'],
    ]){
      await page.goto(`/#/cryptanalysis/results/${id}?variant=${variant}`);
      await expect(page.getByRole('heading',{level:1})).toBeVisible();
      await expect(page.locator('main')).toContainText(needle);
      const r=records.find(r=>r.id===id)!;
      await expect(page.locator('.a-experiment-summary').first()).toContainText(`${r.experiment!.output.bits}-bit full output`);
      if(r.field_conflicts?.length)await expect(page.locator('.a-field-conflicts')).toBeVisible();
      await noOverflow(page);
    }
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

test('new collision results expose exact intervals, stronger events and native timing limits',async({page})=>{
  test.setTimeout(60_000);
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  for(const [id,needle] of [
    ['sha3-384-5r-collision-ybl2026-refined-tida','harmonic-sampling model'],
    ['keccak-hash-b800-r640-c160-d160-6r-collision-ljy2026-ir14-single-block','Their timing scopes are not reconciled'],
    ['keccak-hash-b800-r640-c160-d160-5r-collision-ljy2026-ir0-two-block','not an established 800-bit full-state collision'],
    ['keccak-hash-b1600-r1440-c160-d160-6r-collision-ljy2026-ir18-single-block','only the two separately evidenced boundary windows'],
    ['keccak-hash-b1600-r1440-c160-d160-5r-collision-ljy2026-ir0-full-state','1600-bit internal-state equality'],
    ['keccak-hash-b200-r40-c160-d160-2r-collision-ljy2026-ir9-full-state','four 40-bit squeeze blocks'],
  ]){
    const record=records.find(r=>r.id===id)!;expect(record).toBeTruthy();
    await page.goto(`/#/cryptanalysis/results/${id}?variant=${record.target.variant_ids[0]}`);
    await expect(page.getByRole('heading',{level:1})).toBeVisible();
    await expect(page.locator('main')).toContainText(needle);
    await expect(page.locator('.a-experiment-summary').first()).toContainText(`${record.experiment!.output.bits}-bit full output`);
    await noOverflow(page);
  }
  expect(errors).toEqual([]);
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
  await expandSections(page);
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
  await expandSections(page);
  await noOverflow(page);expect(errors).toEqual([]);
});
