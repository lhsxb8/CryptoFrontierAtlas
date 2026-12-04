import {test, expect} from '@playwright/test';
import {readFileSync, readdirSync} from 'node:fs';

const questions = readdirSync('data/questions/problems').filter(file => file.endsWith('.json'))
  .sort().map(file => JSON.parse(readFileSync(`data/questions/problems/${file}`, 'utf8')));
const contextualQuestions = questions.filter(record => record.context);

test.use({locale: 'en-US'});

test('fixed-input collisions and direct XOR retain the actual success and cost models', async ({page}) => {
  await page.goto('/#/questions/aes-full-round-fixed-target-key-collision');
  await expect(page.locator('#setup-fixed-input-key-map')).toContainText('common output is free');
  await expect(page.locator('#setup-fixed-input-key-map')).toContainText('chooses both distinct keys');
  await page.goto('/#/questions/koelsch-f4-direct-xor');
  await expect(page.locator('#setup-direct-row-xor-cost')).toContainText('no sharing of intermediate sums');
  await expect(page.locator('#setup-direct-row-xor-cost')).toContainText('one common');
  await expect(page.locator('#setup-quadratic-subfield-blocks')).toContainText('upper bound');
});

test('quantum reading context preserves postselection and the partial smoothing inequality', async ({page}) => {
  await page.goto('/#/questions/bourgain-two-source-extractor-qma-security');
  await expect(page.locator('.conditions')).toBeVisible();
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-postselected-entangled-sources')).toContainText('not both');
  await expect(page.locator('#definition-qma-extraction-test')).toContainText('full trace norm');
  await page.goto('/#/questions/cq-hypothesis-testing-partial-min-entropy-comparison');
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-fixed-reference-hypothesis-testing')).toContainText('no optimization');
  const partial = page.locator('#definition-partial-smoothing-constraint');
  await expect(partial).toContainText('not equality of marginals');
  const math = (await partial.locator('annotation').allTextContents()).join('\n');
  expect(math).toContain('\\widetilde\\rho_E\\le\\rho_E');
});

test('source discrepancies remain visible instead of certifying an incomplete setup', async ({page}) => {
  for (const [id, phrase] of [
    ['carlet-13-7-7-layer-algebraic-immunity', 'retained formulation below is different'],
    ['irreducible-cyclic-authentication-substitution-probability', 'code-family parameters require reconciliation'],
    ['random-permutation-linear-capacity-chi-square', 'cannot be literal equality'],
  ]) {
    await page.goto(`/#/questions/${id}`);
    await expect(page.locator('.question-setup')).toHaveCount(0);
    await expect(page.locator('.conditions')).toBeVisible();
    await expect(page.locator('.formula-block')).toContainText(phrase);
    await expect(page.locator('.question-definitions')).not.toHaveAttribute('open');
  }
});

test('two Feistel sources retain their own branch conventions and diffusion is bidirectional', async ({page}) => {
  await page.goto('/#/questions/derbez-euler-expanded-equivalence');
  await expect(page.locator('#setup-oriented-pair-relabelling')).toContainText('odd branch using the even');
  await expect(page.locator('#setup-round-dependent-relabellings')).toContainText('one');
  await page.goto('/#/questions/derbez-gfn-38-40-branch-diffusion');
  await expect(page.locator('#setup-structural-union-recurrence')).toContainText('not to both');
  await expect(page.locator('#setup-two-direction-diffusion-round')).toContainText('Forward diffusion alone');
  await page.goto('/#/questions/bogdanov-dcufn-dplus1-active-sboxes');
  await expect(page.locator('#setup-optimal-diffusion-and-activity')).toContainText('cross-round restriction');
});

test('tampered seeds, endpoint weights and the APN sum keep their exact quantified domains', async ({page}) => {
  await page.goto('/#/questions/non-malleable-extractor-linear-t-entropy-lower-bound');
  await expect(page.locator('#setup-joint-tampering-experiment')).toContainText('need not be pairwise distinct');
  await page.goto('/#/questions/generalized-tu-deng-conjecture');
  await expect(page.locator('#setup-ordinary-binary-weight')).toContainText('second includes it');
  await page.goto('/#/questions/kaleyski-conjecture21-second-identity');
  await expect(page.locator('#setup-apn-ddt-all-rows')).toContainText('zero row is still defined');
  await expect(page.locator('#setup-cubic-reference-sum')).toContainText('6,78,222');
});

test('differential, distance and design contexts preserve the quantities being compared', async ({page}) => {
  await page.goto('/#/questions/boomerang-four-permutation-four-divisible-dimension');
  await expect(page.locator('#setup-standard-boomerang-table')).toContainText('Both differences must be nonzero');
  await expect(page.locator('#setup-standard-boomerang-table')).toContainText('at least one to equal four');
  await page.goto('/#/questions/gold-apn-distance-bound-tightness');
  await expect(page.locator('#setup-function-value-hamming-distance')).toContainText('regardless of how many of its bits differ');
  await expect(page.locator('#setup-gold-distance-bound')).toHaveAttribute('data-kind', 'proposition');
  await expect(page.locator('#setup-gold-distance-bound')).toContainText('at least one');
  await page.goto('/#/questions/differential-two-valued-nonaffine-steiner-design');
  await expect(page.locator('#setup-steiner-design-comparison')).toContainText('arbitrary incidence isomorphism');
  await page.goto('/#/questions/even-monomial-minimum-vanishing-flats');
  await expect(page.locator('#setup-vanishing-four-point-flats')).toContainText('Each unordered set is counted once');
  await expect(page.locator('#setup-inverse-orbit-benchmark')).toContainText('Frobenius');
});

test('unresolved source boundaries remain supplemental with their original conditions visible', async ({page}) => {
  const cases = [
    ['correlation-immunity-weight-2m-bound', 'recursive-immunity-target', 'includes'],
    ['derivative-imbalance-nbf-threshold', 'threshold-reading-boundary', 'cited antecedents'],
    ['fixed-ternary-gmmf-membership', 'ternary-trace-instance', 'no defining polynomial'],
    ['isotopic-shift-apn-infinite-family', 'isotopic-apn-criterion', 'does not repeat that restriction'],
    ['odd-characteristic-planar-monomial-classification', 'planar-family-reading-boundary', 'generally not a monomial'],
  ];
  for (const [id, block, text] of cases) {
    await page.goto(`/#/questions/${id}`);
    await expect(page.locator('.question-setup')).toHaveCount(0);
    await expect(page.locator('.conditions')).toBeVisible();
    await page.locator('.question-definitions summary').click();
    await expect(page.locator(`#definition-${block}`)).toContainText(text);
  }
});

test('isotopic tests retain the F4 intersection and nonzero-denominator condition', async ({page}) => {
  await page.goto('/#/questions/isotopic-shift-apn-infinite-family');
  await page.locator('.question-definitions summary').click();
  const criterion = page.locator('#definition-isotopic-apn-criterion');
  await expect(criterion).toHaveAttribute('data-kind', 'definition');
  await expect(criterion).toContainText('1.');
  await expect(criterion).toContainText('2.');
  await expect(criterion).toContainText('3.');
  const math = (await criterion.locator('annotation').allTextContents()).join('\n').replace(/\\allowbreak\s*/g, '');
  expect(math).toContain('\\mathbb F_4');
  expect(math).toContain('A(u,v)\\ne0');
  expect(math).toContain('B(u,v)/A(u,v)\\notin\\mathbb F_q^*');
  await expect(page.locator('#definition-subfield-coset-representatives')).toContainText('full multiplicities');
});

test('spectral completion and output parts keep their distinct component requirements', async ({page}) => {
  await page.goto('/#/questions/partial-disjoint-spectra-plateaued-extension');
  await expect(page.locator('#setup-plateaued-supports')).toContainText('not an affine subspace');
  await expect(page.locator('#setup-completion-by-realizable-spectra')).toContainText('does not require them to be nontrivial');
  await expect(page.locator('#setup-completion-by-realizable-spectra')).toContainText('realizable Walsh signs');
  await page.goto('/#/questions/no-bent-component-apn-construction');
  await expect(page.locator('#setup-nonbent-component-subspaces')).toContainText('counts subspaces');
  await expect(page.locator('#setup-two-output-parts')).toContainText('full');
  await expect(page.locator('#setup-two-output-parts')).toContainText('does not require every mixed component');
  await page.goto('/#/questions/vectorial-bent-above-half-planar-nonprojection');
  await expect(page.locator('#setup-planar-lift-and-output-projection')).toContainText('surjective');
  await expect(page.locator('#setup-planar-lift-and-output-projection')).toContainText('no such pair');
});

test('field and sequence contexts explicitly state the exceptional values and cyclic convention', async ({page}) => {
  await page.goto('/#/questions/perturbed-inverse-c-differential-bound-attainment');
  await expect(page.locator('#setup-totalized-perturbed-inverse')).toBeVisible();
  const math = (await page.locator('#setup-totalized-perturbed-inverse annotation').allTextContents()).join('\n');
  expect(math).toContain('H(1)=1');
  await expect(page.locator('#setup-multiplicative-difference-maximum')).toContainText('maximum includes');
  await page.goto('/#/questions/helleseth-exceptional-cyclotomic-cardinality');
  await expect(page.locator('#setup-cyclotomic-field-parameters')).toContainText('least positive exponent');
  await expect(page.locator('#setup-exceptional-cyclotomic-set')).toContainText('inversion is modulo');
  await page.goto('/#/questions/debruijn-linear-complexity-spectrum');
  await expect(page.locator('#setup-cyclic-words-and-linear-recurrences')).toContainText('crossing the period boundary');
  await page.goto('/#/questions/perfect-binary-sequence-beyond-period-four');
  await expect(page.locator('#setup-periodic-autocorrelation')).toContainText('least period');
});

test('twenty finite-field and sequence contexts fit narrow and zoomed reading widths', async ({page}) => {
  test.setTimeout(180_000);
  const ids = [
    'apn-four-uniform-nonlinearity-threshold', 'boomerang-four-permutation-four-divisible-dimension',
    'correlation-immunity-weight-2m-bound', 'cyclotomic-cubic-bent-noncubic-characterization',
    'debruijn-linear-complexity-spectrum', 'derivative-imbalance-nbf-threshold',
    'differential-two-valued-nonaffine-steiner-design', 'direct-sum-algebraic-immunity-characterization',
    'even-monomial-minimum-vanishing-flats', 'fixed-ternary-gmmf-membership',
    'gold-apn-distance-bound-tightness', 'helleseth-exceptional-cyclotomic-cardinality',
    'isotopic-shift-apn-infinite-family', 'no-bent-component-apn-construction',
    'odd-characteristic-planar-monomial-classification', 'odd-dimensional-boolean-maximum-nonlinearity',
    'partial-disjoint-spectra-plateaued-extension', 'perfect-binary-sequence-beyond-period-four',
    'perturbed-inverse-c-differential-bound-attainment', 'vectorial-bent-above-half-planar-nonprojection',
  ];
  for (const [width, zoom] of [[320, 1], [1440, 2]]) {
    await page.setViewportSize({width, height: 1000});
    for (const id of ids) {
      await page.goto(`/#/questions/${id}`);
      await page.locator('.question-definitions summary').click();
      await page.evaluate(async factor => {document.documentElement.style.zoom = String(factor); await document.fonts.ready;}, zoom);
      const overflows = await page.locator('.detail-main .math-display').evaluateAll(elements =>
        elements.filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
          .map(el => el.querySelector('annotation')?.textContent));
      expect(overflows, `${id} at ${width}px / zoom ${zoom}`).toEqual([]);
      await expect(page.locator('.katex-error')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
    }
  }
});

for (const record of contextualQuestions) test(`source-backed reading context: ${record.id}`, async ({page}) => {
  const {id} = record;
  const hasSetup = !!record.context.setup?.length;
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`/#/questions/${id}`);
  await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  await expect(page.locator('.detail-topbar time')).toHaveAttribute('datetime', record.status.last_reviewed);
  await expect(page.locator('.question-setup .question-reading-block')).toHaveCount(record.context.setup?.length ?? 0);
  expect(await page.locator('.detail-main > section > h2').allTextContents()).toEqual(
    expect.arrayContaining(['Question', 'Remaining Cases']));
  const headings = await page.locator('.detail-main > section > h2').allTextContents();
  if (hasSetup) expect(headings.slice(0, 2)).toEqual(['Setup', 'Question']);
  else {
    expect(headings[0]).toBe('Question');
    await expect(page.locator('.conditions')).toBeVisible();
    await expect(page.locator('.conditions li')).toHaveCount(record.scope.assumptions.length);
  }
  const details = page.locator('.question-definitions');
  await expect(details).not.toHaveAttribute('open');
  await expect(details.locator('summary')).toHaveText('Definitions & Notation');
  await expect(page.getByRole('tab')).toHaveCount(0);
  await details.locator('summary').click();
  await expect(details).toHaveAttribute('open');
  await expect(details.locator('.question-parameters li')).toHaveCount(record.scope.parameters.length);
  await expect(details.locator('.question-reading-block')).toHaveCount(
    (record.context.definitions?.length ?? 0) + (record.context.concept_ids?.length ?? 0) +
    (record.context.examples?.length ?? 0));
  for (const conceptId of record.context.concept_ids ?? []) await expect(page.locator(`#definition-${conceptId}`)).toBeVisible();
  const refs = page.locator('.question-reading-references a');
  expect(await refs.count()).toBeGreaterThan(0);
  for (const link of await refs.all()) {
    await expect(link).toHaveAttribute('href', /^https?:\/\//);
    await expect(link).toHaveAttribute('aria-label', /source \d+:/);
    await expect(link.locator('..').locator('.question-reference-edition')).not.toBeEmpty();
  }
  await expect(page.locator('.katex-error')).toHaveCount(0);
  const mathLayout = await page.locator('.detail-main').evaluate(root => {
    const inline = [...root.querySelectorAll<HTMLElement>('.math-inline')];
    const display = [...root.querySelectorAll<HTMLElement>('.math-display')].filter(el => el.getClientRects().length);
    return {
      inlineScrollers: inline.filter(el => {
        const style = getComputedStyle(el);
        return style.display !== 'inline' || style.overflowX !== 'visible' || style.overflowY !== 'visible';
      }).length,
      clippedDisplays: display.filter(el => {
        const formula = el.querySelector<HTMLElement>('.katex-html');
        if (!formula) return false;
        const box = el.getBoundingClientRect(), glyphs = formula.getBoundingClientRect();
        return glyphs.top < box.top - 1 || glyphs.bottom > box.bottom + 1;
      }).length,
    };
  });
  expect(mathLayout).toEqual({inlineScrollers: 0, clippedDisplays: 0});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
  // All progress and related links survive; source-statement history is folded.
  await expect(page.locator('.timeline-item')).toHaveCount(record.progress.length);
  await expect(page.locator('.relation-link')).toHaveCount(Object.values(record.relations).flat().length);
  await page.reload();
  await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  await expect(page.locator('.question-definitions')).not.toHaveAttribute('open');
  expect(page.url()).toContain(`#/questions/${id}`);
  expect(errors).toEqual([]);
});

test('a named proposition supplies its conditions and conclusion before the question', async ({page}) => {
  await page.goto('/#/questions/theorem8-outside-msharp-classification');
  const proposition = page.locator('#setup-base-bent-family');
  await expect(proposition).toHaveAttribute('data-kind', 'proposition');
  await expect(proposition.getByRole('heading', {level: 3})).toHaveText('Proposition — Base Bent Function and Its Dual');
  await expect(proposition.locator('.question-reading-body')).toContainText('is bent');
  await expect(proposition.locator('.question-reading-body')).not.toContainText('Proposition 1');
  await expect(proposition.locator('.question-reading-references')).toContainText('Proposition 1');
  await expect(page.locator('.formula-block')).not.toContainText(/Proposition 1|Theorem 8|source-admissible/);
  await expect(page.locator('.detail-main > section .conditions')).toHaveCount(0);
  await expect(page.locator('.question-definitions')).not.toHaveAttribute('open');
  await expect(page.locator('.tag-cloud')).not.toContainText('Proposition');
  await expect(page.getByRole('tab')).toHaveCount(0);
});

test('question equations fit narrow and zoomed reading widths without vertical clipping', async ({page}) => {
  for (const [width, zoom] of [[320, 1], [768, 1], [1440, 2]]) {
    await page.setViewportSize({width, height: 1000});
    await page.goto('/#/questions/theorem8-outside-msharp-classification');
    await page.locator('.question-definitions summary').click();
    await page.evaluate(async factor => {document.documentElement.style.zoom = String(factor); await document.fonts.ready;}, zoom);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
    const overflows = await page.locator('.question-setup .math-display').evaluateAll(elements => elements.filter(el =>
      el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1).map(el => el.textContent));
    expect(overflows).toEqual([]);
  }
});

test('long root criteria, probability bounds and count definitions fit a 320px reading width', async ({page}) => {
  await page.setViewportSize({width: 320, height: 1000});
  for (const id of ['two-round-medp-bound-universal-attainability', 'two-round-melp-bound-universal-attainability',
    'li-kaleyski-conjecture-6-root-freeness', 'li-kaleyski-conjecture-11-root-freeness',
    'nonlinear-bijection-sum-capture-extension']) {
    await page.goto(`/#/questions/${id}`);
    await page.locator('.question-definitions summary').click();
    await page.evaluate(() => document.fonts.ready);
    const overflowing = await page.locator('.detail-main .math-display').evaluateAll(elements =>
      elements.filter(element => element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1)
        .map(element => element.querySelector('annotation')?.textContent));
    expect(overflowing).toEqual([]);
    await expect(page.locator('.katex-error')).toHaveCount(0);
  }
});

test('shared and local definitions are searchable and back navigation retains the query', async ({page}) => {
  await page.goto('/#/questions');
  const query = 'may mix input and output';
  await page.getByRole('searchbox', {name: 'Search questions'}).fill(query);
  const matchingIds = questions.filter(record => record.context?.concept_ids?.includes('ccz-equivalence') ||
    [...record.context?.setup ?? [], ...record.context?.definitions ?? [], ...record.context?.examples ?? []]
      .some(block => `${block.title} ${block.body}`.toLowerCase().includes(query))).map(record => record.id);
  await expect(page.getByRole('heading', {level: 1})).toHaveText(`Questions · ${matchingIds.length}`);
  const targetId = 'relative-trace-apn-case-iv-ginverse-equivalence';
  const foundIds: string[] = [];
  let targetListURL = '';
  let targetPageStatus = '';
  const rows = page.locator('.record-row');
  const nextPage = page.getByRole('button', {name: 'Next page', exact: true});
  for (let index = 0; index < matchingIds.length; index++) {
    const ids = await rows.evaluateAll(elements => elements.map(element => element.getAttribute('data-record-id')!));
    expect(ids.length).toBeGreaterThan(0);
    foundIds.push(...ids);
    if (ids.includes(targetId)) {
      targetListURL = page.url();
      targetPageStatus = await page.locator('.pagination-status').innerText();
    }
    if (await nextPage.isDisabled()) break;
    await nextPage.click();
    await expect(rows.first()).not.toHaveAttribute('data-record-id', ids[0]);
  }
  expect(foundIds.sort()).toEqual(matchingIds.sort());
  expect(targetListURL).not.toBe('');
  await page.goto(targetListURL);
  const target = page.locator(`[data-record-id="${targetId}"]`);
  await target.click();
  await expect(page.locator('.question-setup')).toBeVisible();
  await page.getByRole('link', {name: 'Back to questions', exact: true}).click();
  await expect(page.getByRole('searchbox', {name: 'Search questions'})).toHaveValue(query);
  await expect(page.locator('.pagination-status')).toHaveText(targetPageStatus);
  await expect(target).toBeFocused();
  await page.getByRole('searchbox', {name: 'Search questions'}).fill('no oracle for the inner permutations');
  await expect(page.locator('.record-row')).toHaveCount(1);
  await expect(page.locator('.record-row')).toHaveAttribute('data-record-id', 'multi-round-clrw-adaptive-cca-frontier');
});

test('rotation-family setup preserves the complemented final factors', async ({page}) => {
  await page.goto('/#/questions/rotation-symmetric-bent-linearity-indices');
  const pair = page.locator('#setup-rotation-dual-pair');
  await expect(pair).toHaveAttribute('data-kind', 'proposition');
  await expect(pair.locator('.question-reading-body')).toContainText('complemented final factors');
  const formulas = await pair.locator('annotation').allTextContents();
  expect(formulas.join('\n')).toContain('\\bar x_j=x_j+1');
  expect(formulas.join('\n')).toContain('P_i(x)\\bar x_{i+m}');
  expect(formulas.join('\n')).toContain('P_i(x)\\bar x_{i+n-2}');
  await expect(page.locator('.formula-block')).not.toContainText('Eqs.');
});

test('periodic-sequence setup distinguishes shift classes from fixed phases', async ({page}) => {
  await page.goto('/#/questions/periodic-binary-nonlinear-complexity-distribution');
  const counting = page.locator('#setup-period-and-counting');
  await expect(counting).toBeVisible();
  await expect(counting).toContainText('least period');
  await expect(counting).toContainText('one class');
  await expect(counting).toContainText('fixed-starting-position count');
  const formulas = (await counting.locator('annotation').allTextContents()).join('\n')
    .replace(/\\allowbreak\s*/g, '');
  expect(formulas).toContain('n|P(n,c)|');
  await expect(page.locator('.formula-block')).toContainText('shift-equivalence classes');
});

test('expanded constructions, field models and code definitions fit a 320px reading width', async ({page}) => {
  test.setTimeout(60_000);
  await page.setViewportSize({width: 320, height: 1000});
  const ids = [
    'five-valued-construction1-ea-balanced', 'five-valued-vectorial-aofvs-even',
    'rotation-symmetric-bent-linearity-indices', 'rotation-symmetric-bent-multiple-three-msharp',
    'plateaued-nonaffine-indicator-preservation', 'almost-mm-four-to-one-mappings',
    'bent-function-count-fixed-linearity-index', 'ea-inequivalent-bent-four-concatenations',
    'remark-four-vectorial-bent-construction', 'self-orthogonal-theorem2-residual-weight-distribution',
    'ternary-vectorial-dual-bent-epsilon-minus-one', 'wang-heng-hb-residual-weight-distribution',
    'mesnager-wu-f21-boomerang-uniformity-307', 'koo-kwon-condition42-exact-four-uniformity',
  ];
  for (const id of ids) {
    await page.goto(`/#/questions/${id}`);
    await page.locator('.question-definitions summary').click();
    await page.evaluate(() => document.fonts.ready);
    const overflows = await page.locator('.detail-main .math-display').evaluateAll(elements =>
      elements.filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
        .map(el => el.querySelector('annotation')?.textContent));
    expect(overflows, id).toEqual([]);
    await expect(page.locator('.katex-error')).toHaveCount(0);
  }
});

test('completed affine-derivative context retains keyboard-accessible notation without extra tabs', async ({page}) => {
  await page.goto('/#/questions/carlet-13-3-14-affine-derivatives');
  await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  await expect(page.locator('.question-setup')).toBeVisible();
  await expect(page.locator('.question-setup .question-reading-block')).toHaveCount(2);
  await expect(page.getByRole('tab')).toHaveCount(0);
  const summary = page.locator('.question-definitions summary');
  await expect(summary).toHaveText('Definitions & Notation');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.question-definitions')).toHaveAttribute('open');
  await expect(page.locator('.question-notation')).toBeVisible();
  await expect(page.locator('.katex-error')).toHaveCount(0);
});

test('register and search contexts keep different counting and extension events separate', async ({page}) => {
  await page.goto('/#/questions/nfsr-degeneracy-subfamilies');
  const inclusion = page.locator('#setup-degeneracy-and-inclusion');
  await expect(inclusion).toContainText('some sequence');
  await expect(inclusion).toContainText('every output of this particular smaller register');
  await expect(page.locator('.formula-block')).toContainText('some output sequence');

  await page.goto('/#/questions/debruijn-partial-cycle-exact-qd');
  const families = page.locator('#setup-partial-function-families');
  await expect(families).toContainText('one cycle, not an acyclic graph');
  await expect(families).toContainText('not a success probability for a specified incoming partial function');
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-degree-coefficient-vectors')).toContainText('deterministically');

  await page.goto('/#/questions/debruijn-sparse-characteristic-density');
  await expect(page.locator('#setup-sparse-degree-cap')).toContainText('separately at every degree');
  await expect(page.locator('#setup-sparse-degree-cap')).toContainText('distinct characteristic functions');
});

test('source ambiguities remain supplemental with their original visible conditions', async ({page}) => {
  for (const id of ['apn-permutation-minimum-carlitz-rank', 'permutation-translates-linearized-threshold',
    'debruijn-partial-cycle-qmax-bound', 'debruijn-sparse-extension-failure']) {
    await page.goto(`/#/questions/${id}`);
    await expect(page.locator('.question-setup')).toHaveCount(0);
    await expect(page.locator('.conditions')).toBeVisible();
    await page.locator('.question-definitions summary').click();
    await expect(page.locator('.question-reading-block[data-kind="proposition"]')).toHaveCount(0);
    await expect(page.locator('.question-reading-references a').first()).toBeVisible();
  }
});

test('quadratic spread questions use the linear part of the ordinary derivative', async ({page}) => {
  await page.goto('/#/questions/quadratic-bent-derivative-kernel-spread-characterization');
  await expect(page.locator('#setup-quadratic-vectorial-bent')).toBeVisible();
  await expect(page.locator('#setup-linearized-derivative')).toContainText('generally affine');
  const formulas = (await page.locator('#setup-linearized-derivative annotation').allTextContents())
    .join('\n').replace(/\\allowbreak\s*/g, '');
  expect(formulas).toContain('+F(0)');
  expect(formulas).toContain('D_aF(x)+D_aF(0)');
  await expect(page.locator('.formula-block')).toContainText('not the zero fibre');
});

test('design, APN-template and partial-cycle formulas fit narrow and zoomed layouts', async ({page}) => {
  test.setTimeout(90_000);
  const ids = [
    'nfsr-cycle-structure-periods', 'nfsr-degeneracy-subfamilies',
    'bent-translation-design-two-transitivity', 'vectorial-bent-translation-design-isomorphism',
    'maiorana-mcfarland-derivative-spread-desarguesianity',
    'quadratic-bent-derivative-kernel-spread-characterization',
    'maximal-complete-permutation-space-nonlinear-member',
    'vectorial-bent-negabent-all-components-outside-mmsharp',
    'permutation-translates-linearized-threshold', 'general-fq2-apn-polynomial-template',
    'debruijn-partial-cycle-exact-qd', 'debruijn-sparse-characteristic-density',
  ];
  for (const [width, zoom] of [[320, 1], [1440, 2]]) {
    await page.setViewportSize({width, height: 1000});
    for (const id of ids) {
      await page.goto(`/#/questions/${id}`);
      await page.locator('.question-definitions summary').click();
      await page.evaluate(async factor => {
        document.documentElement.style.zoom = String(factor);
        await document.fonts.ready;
      }, zoom);
      const overflows = await page.locator('.detail-main .math-display').evaluateAll(elements =>
        elements.filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
          .map(el => el.querySelector('annotation')?.textContent));
      expect(overflows, `${id} at ${width}px / zoom ${zoom}`).toEqual([]);
      await expect(page.locator('.katex-error')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
    }
  }
});

test('readable legacy divergence formulas retain valid middle delimiters', async ({page}) => {
  await page.setViewportSize({width: 320, height: 1000});
  for (const id of ['quantum-pa-relative-entropy-low-rate-exponent', 'quantum-pa-sandwiched-renyi-low-rate-exponent']) {
    await page.goto(`/#/questions/${id}`);
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.locator('.formula-block .math-display .katex')).toHaveCount(1);
    await expect(page.locator('.katex-error')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
  }
});

test('LCD distance boundaries keep their source year and distinguish duals', async ({page}) => {
  await page.goto('/#/questions/binary-euclidean-lcd-codimension-seven');
  const boundary = page.locator('#setup-distance-three-or-four');
  await expect(boundary).toHaveAttribute('data-kind', 'proposition');
  await expect(boundary.getByRole('heading')).toContainText('2024');
  await expect(boundary).toContainText('subsequent claims');
  await expect(page.locator('#setup-euclidean-lcd')).toContainText('Euclidean dual');
  await page.goto('/#/questions/quaternary-hermitian-lcd-codimension-five');
  await expect(page.locator('#setup-hermitian-lcd')).toContainText('Conjugation');
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-hermitian-generator-test')).toContainText('squares each matrix entry');
});

test('APN spectral definitions distinguish zero differences and zero input masks', async ({page}) => {
  await page.goto('/#/questions/apn-gamma-linear-structures');
  await page.locator('.question-definitions summary').click();
  const gamma = page.locator('#definition-differential-spectrum-indicator');
  const formulas = (await gamma.locator('annotation').allTextContents()).join('\n')
    .replace(/\\allowbreak\s*/g, '');
  expect(formulas).toContain('\\gamma_F(0,b)=0');
  await expect(page.locator('#definition-structure-bent-hyperplane')).toContainText('zero-valued');
  await page.goto('/#/questions/apn-corollary3-walsh-condition');
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-component-walsh-nonlinearity')).toContainText('input mask');
  await expect(page.locator('#definition-repeated-walsh-maximum')).toContainText('input masks may be zero');
  await expect(page.locator('.formula-block')).not.toContainText('Corollary 3');
  await expect(page.locator('#definition-repeated-maximum-bound')).toHaveAttribute('data-kind', 'proposition');
});

test('five APN symmetry classes expose their matrices instead of only source numbers', async ({page}) => {
  await page.goto('/#/questions/apn-permutation-five-le-classes-nonexistence');
  await expect(page.locator('#setup-companion-matrix-convention')).toContainText('immediately below the diagonal');
  const cases = page.locator('#setup-five-canonical-matrices');
  // MathText preserves source line breaks; it does not parse Markdown lists.
  expect((await cases.innerText()).match(/^- Class \d+:/gm)).toEqual([
    '- Class 16:', '- Class 22:', '- Class 23:', '- Class 22:', '- Class 30:',
  ]);
  await expect(page.locator('#setup-prescribed-linear-symmetry')).toContainText('not CCZ classes of functions');
  const formulas = (await cases.locator('annotation').allTextContents()).join('\n')
    .replace(/\\allowbreak\s*/g, '');
  for (const matrix of ['I_2\\oplus C_5', 'I_1\\oplus C_3\\oplus C_3',
    'D_2\\oplus D_2\\oplus C_3', 'D_4\\oplus D_4', 'I_2\\oplus C_2\\oplus C_2\\oplus C_2']) {
    expect(formulas).toContain(matrix);
  }
});

test('unresolved dimension and representative conventions remain supplemental', async ({page}) => {
  for (const id of ['apn-full-algebraic-degree', 'quadratic-apn-fixed-space-extension-dependence',
    'apn-corollary3-walsh-condition', 'apn-gamma-linear-structures', 'apn-permutation-ccz-le-representative']) {
    await page.goto(`/#/questions/${id}`);
    await expect(page.locator('.question-setup')).toHaveCount(0);
    await expect(page.locator('.conditions')).toBeVisible();
    await page.locator('.question-definitions summary').click();
    await expect(page.locator('.question-reading-block')).not.toHaveCount(0);
  }
});

test('code, spectrum and graph-symmetry formulas fit narrow and zoomed layouts', async ({page}) => {
  test.setTimeout(90_000);
  const ids = [
    'binary-euclidean-lcd-codimension-seven', 'ternary-euclidean-lcd-codimension-six',
    'quaternary-hermitian-lcd-codimension-five', 'quadratic-apn-maximum-linearity-beyond-eight',
    'quadratic-apn-fixed-space-extension-dependence', 'apn-attainable-nonlinearity-values',
    'apn-bent-boolean-affine-space-maximum', 'apn-bent-component-affine-space-maximum',
    'apn-corollary3-walsh-condition', 'apn-full-algebraic-degree', 'apn-gamma-linear-structures',
    'apn-full-automorphism-nontriviality', 'apn-permutation-ccz-le-representative',
    'quadratic-function-ccz-le-automorphism-representative', 'apn-permutation-five-le-classes-nonexistence',
  ];
  for (const [width, zoom] of [[320, 1], [1440, 2]]) {
    await page.setViewportSize({width, height: 1000});
    for (const id of ids) {
      await page.goto(`/#/questions/${id}`);
      await page.locator('.question-definitions summary').click();
      await page.evaluate(async factor => {
        document.documentElement.style.zoom = String(factor);
        await document.fonts.ready;
      }, zoom);
      const overflows = await page.locator('.detail-main .math-display').evaluateAll(elements =>
        elements.filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
          .map(el => el.querySelector('annotation')?.textContent));
      expect(overflows, `${id} at ${width}px / zoom ${zoom}`).toEqual([]);
      await expect(page.locator('.katex-error')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
    }
  }
});

test('run contexts distinguish cyclic actions and averaged histograms', async ({page}) => {
  await page.goto('/#/questions/binary-run-sequence-dihedral-orbit-count');
  await expect(page.locator('#setup-binary-run-distribution')).toContainText('cross the boundary');
  await expect(page.locator('#setup-cyclic-and-reversal-actions')).toContainText('Neither action complements the bits');
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-known-cyclic-count')).toHaveAttribute('data-kind', 'proposition');

  await page.goto('/#/questions/run-sequence-tuple-multiplicity-limit-law');
  await expect(page.locator('.question-setup')).toHaveCount(0);
  await expect(page.locator('.formula-block')).toContainText('normalized average histogram');
  const histogram = (await page.locator('.formula-block annotation').allTextContents()).join('\n')
    .replace(/\\allowbreak\s*/g, '');
  expect(histogram).toContain('\\mathbb E[a_i(S)]');
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-tuple-histogram-and-average')).toContainText('additional questions');

  await page.goto('/#/questions/qary-run-sequence-cyclic-orbit-count');
  await expect(page.locator('.question-setup')).toHaveCount(0);
  await expect(page.locator('.conditions')).toBeVisible();
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-qary-runs-and-shifts')).toContainText('does not supply a nonbinary run-count table');
});

test('bent-complement contexts distinguish mask dimensions, extension coordinates and matrix sizes', async ({page}) => {
  await page.goto('/#/questions/vectorial-bent-maximal-component-extension-classification');
  await expect(page.locator('#setup-bent-components-and-masks')).toContainText('dimension assertion concerns the mask space');
  await expect(page.locator('#setup-nontrivial-square-extension')).toContainText('not automatically the bent complement');
  await expect(page.locator('#setup-nontrivial-square-extension')).toContainText('stronger conditions than nontriviality');

  await page.goto('/#/questions/maximal-bent-component-complement-half-variable');
  await expect(page.locator('#setup-common-half-variable-form')).toContainText('same');
  const half = (await page.locator('#setup-common-half-variable-form annotation').allTextContents()).join('\n')
    .replace(/\\allowbreak\s*/g, '');
  expect(half).toContain('H(x)=h(\\pi(x))+A(x)');

  await page.goto('/#/questions/do-matrix-space-semifield-classification');
  await expect(page.locator('.question-setup')).toHaveCount(0);
  await expect(page.locator('.conditions')).toBeVisible();
  await page.locator('.question-definitions summary').click();
  const matrix = (await page.locator('#definition-matrix-space-construction annotation').allTextContents()).join('\n')
    .replace(/\\allowbreak\s*/g, '');
  expect(matrix).toContain('m\\times m');
  expect(matrix).toContain('2m\\times2m');
  expect(matrix).toContain('B_i^{\\mathsf T}');
  await expect(page.locator('#definition-matrix-space-construction')).toContainText('need not be symmetric');
});

test('generalized bent duals retain the inner product, phase and nonunit scalar quantifier', async ({page}) => {
  await page.goto('/#/questions/nonweakly-regular-selfdual-gbent-existence');
  await expect(page.locator('#setup-generalized-walsh-transform')).toContainText('chosen inner product kept fixed');
  await expect(page.locator('#setup-dual-phase-and-regularity')).toContainText('not constant');
  await expect(page.locator('#setup-even-dimension-selfdual-target')).toContainText('both signs');
  await expect(page.locator('#setup-even-dimension-selfdual-target')).toContainText('One witness');
  const walsh = (await page.locator('#setup-generalized-walsh-transform annotation').allTextContents()).join('\n')
    .replace(/\\allowbreak\s*/g, '');
  expect(walsh).toContain('\\zeta_p^{-\\langle a,x\\rangle}');

  await page.goto('/#/questions/zpk-bent-dual-closure');
  await expect(page.locator('#setup-all-scalar-bentness')).toContainText('includes nonunits divisible');
  await expect(page.locator('#setup-all-scalar-bentness')).toContainText('not restricted to the units');
  await expect(page.locator('#setup-all-scalar-bentness')).toContainText('is insufficient');
  await expect(page.locator('.formula-block')).toContainText('positive input dimension');
});

test('quadrinomial definitions preserve conjugates and binary inverse degree', async ({page}) => {
  await page.goto('/#/questions/gamma0-quadrinomial-inverse-degree');
  await expect(page.locator('#setup-quadrinomial-and-conjugation')).toBeVisible();
  const polynomial = (await page.locator('#setup-quadrinomial-and-conjugation annotation').allTextContents()).join('\n')
    .replace(/\\allowbreak\s*/g, '');
  for (const term of ['c_0\\bar x^{2^k+1}', 'c_1\\bar x^{2^k}x', 'c_2\\bar x x^{2^k}', 'c_3x^{2^k+1}']) {
    expect(polynomial).toContain(term);
  }
  const conditions = (await page.locator('#setup-gamma-zero-admissibility annotation').allTextContents()).join('\n')
    .replace(/\\allowbreak\s*/g, '');
  expect(conditions).toContain('\\bar c_0c_1+\\bar c_2c_3');
  expect(conditions).toContain('\\bar\\theta_3/\\theta_1');
  expect(conditions).toContain('T(\\theta_2\\bar\\theta_2/\\theta_1^2)&=0');
  await expect(page.locator('#setup-inverse-algebraic-degree')).toContainText('square-free monomials');
  await expect(page.locator('#setup-inverse-algebraic-degree')).toContainText('not the ordinary degree');
  await expect(page.locator('.formula-block')).toContainText('experimentally observed');
});

test('the printed Gold exponent conflict is visible without opening the definitions', async ({page}) => {
  await page.goto('/#/questions/gamma0-quadrinomial-gold-affine-equivalence');
  await expect(page.locator('.question-setup')).toHaveCount(0);
  await expect(page.locator('.question-definitions')).not.toHaveAttribute('open');
  await expect(page.locator('.conditions')).toBeVisible();
  await expect(page.locator('.formula-block')).toContainText('unresolved notation conflict');
  await expect(page.locator('.formula-block')).toContainText('not a permutation');
  await page.locator('.question-definitions summary').click();
  const gold = page.locator('#definition-affine-equivalence-and-gold-exponent');
  await expect(gold).toContainText('no replacement exponent is assumed');
  const formulas = (await gold.locator('annotation').allTextContents()).join('\n')
    .replace(/\\allowbreak\s*/g, '');
  expect(formulas).toContain('3\\mid(2^k+1)');
  expect(formulas).toContain('\\gcd(2m,t)=2');
});

test('linear hashing defines fixed-code distributions, normalized norms and expected loss', async ({page}) => {
  await page.goto('/#/questions/linear-hashing-sublinear-renyi-symbol-loss');
  await expect(page.locator('#setup-random-linear-syndrome')).toContainText('selected code held fixed');
  await expect(page.locator('#setup-random-linear-syndrome')).toContainText('full-row-rank');
  const smoothness = page.locator('#setup-renyi-entropy-and-normalized-smoothness');
  await expect(smoothness).toContainText('subtraction of');
  const formulas = (await smoothness.locator('annotation').allTextContents()).join('\n')
    .replace(/\\allowbreak\s*/g, '');
  expect(formulas).toContain('q^{-m}\\sum_y');
  expect(formulas).toContain('\\|q^mP\\|_p-1');
  expect(formulas).toContain('\\mathbb E_C');
  await expect(page.locator('.formula-block')).toContainText('fixed');
  await expect(page.locator('.formula-block')).toContainText('uniformly in admissible');
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-linear-order-loss-bound')).toHaveAttribute('data-kind', 'proposition');
  await expect(page.locator('#definition-linear-order-loss-bound')).toContainText('Output length');

  await page.goto('/#/questions/linear-hashing-maximum-bucket-one-plus-o');
  await expect(page.locator('#setup-maximum-bucket-and-min-entropy')).toContainText('probability mass');
  await expect(page.locator('#setup-maximum-bucket-and-min-entropy')).toContainText('including exceptional codes');
  await expect(page.locator('.formula-block')).toContainText('expected maximum-bucket limit');
});

test('Reed–Muller background preserves the output-rate distinction and supplemental boundary', async ({page}) => {
  await page.goto('/#/questions/reed-muller-shannon-intrinsic-randomness');
  await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  await expect(page.locator('.question-setup')).toHaveCount(0);
  await expect(page.locator('.conditions')).toBeVisible();
  await expect(page.locator('.question-definitions')).not.toHaveAttribute('open');
  await expect(page.locator('.formula-block')).toContainText('channel and encoding model remains to be specified');
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-reed-muller-evaluation-code')).toContainText('evaluation vectors');
  await expect(page.locator('#definition-reed-muller-evaluation-code')).toContainText('syndrome-output rate');
  await expect(page.locator('#definition-bernoulli-source-and-kl-target')).toContainText('without dividing');
  await expect(page.locator('#definition-shannon-threshold-and-source-conventions')).toContainText('reverses the output-rate inequality');
  await expect(page.locator('#definition-reed-muller-evaluation-code a')).toHaveAttribute('href', /AMSS23\.pdf$/);
});

test('threshold contexts specify degree, equal shares and the deterministic uniformity experiment', async ({page}) => {
  for (const target of ['apn', 'power']) {
    await page.goto(`/#/questions/${target}-permutation-threshold-implementation-t-plus-one`);
    const sharing = page.locator('#setup-equal-share-threshold-map');
    await expect(sharing).toContainText('not a security or probing order');
    await expect(sharing).toContainText('same number of input and output shares');
    await expect(sharing).toContainText('no fresh random input');
    const requirements = page.locator('#setup-threshold-correctness-completeness-uniformity');
    await expect(requirements).toContainText('fixed index');
    await expect(requirements).toContainText('at least one whole input share');
    await expect(requirements).toContainText('bijection onto');
    await expect(page.locator('.formula-block')).toContainText('universal nonexistence');
    await expect(page.locator('.question-setup .conditions')).toHaveCount(0);
  }
  await page.goto('/#/questions/apn-permutation-threshold-implementation-t-plus-one');
  await expect(page.locator('#setup-nonlinear-apn-permutation')).toContainText('at most two solutions');
  await expect(page.locator('#setup-nonlinear-apn-permutation')).toContainText('nonlinear setting');
});

test('AONT contexts separate arbitrary priors, array multiplicities and support security', async ({page}) => {
  for (const id of ['combinatorial-aont-arbitrary-prior-entropy', 'asymmetric-aont-arbitrary-prior-entropy']) {
    await page.goto(`/#/questions/${id}`);
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
    await expect(page.locator('.question-setup')).toHaveCount(0);
    await expect(page.locator('.conditions')).toBeVisible();
    await expect(page.locator('.formula-block')).toContainText('convention for priors with zero masses remains unspecified');
    await page.locator('.question-definitions summary').click();
    await expect(page.locator('#definition-prior-and-observed-coordinates')).toContainText('dependent coordinates');
    await expect(page.locator('#definition-prior-and-observed-coordinates')).toContainText('zero-probability tuples');
    await expect(page.locator('#definition-perfect-and-weak-aont-security')).toContainText('Positive conditional entropy alone');
    await expect(page.locator('#definition-perfect-and-weak-aont-security')).toContainText('Covering alone does not give');
    await expect(page.locator('#definition-perfect-and-weak-aont-security')).toContainText('assumes a full-support input prior');
    await expect(page.locator('.formula-block')).toContainText(/support-based weak[ -]security/);
  }
  const asymmetric = page.locator('#definition-asymmetric-and-weak-aont-arrays');
  await expect(asymmetric).toContainText('at least once');
  await expect(asymmetric).toContainText('multiplicities may differ');
  const counts = (await asymmetric.locator('annotation').allTextContents()).join('\n')
    .replace(/\\allowbreak\s*/g, '');
  expect(counts).toContain('v^{t_o-t_i}');
  await page.goto('/#/questions/combinatorial-aont-arbitrary-prior-entropy');
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-combinatorial-aont-array')).toContainText('exactly once');
  await expect(page.locator('#definition-aont-independent-input-bound')).toContainText('mutually independent');
  await expect(page.locator('#definition-aont-independent-input-bound')).toContainText('independent of that block');
});

test('hashing, threshold and AONT formulas fit narrow and zoomed layouts', async ({page}) => {
  test.setTimeout(90_000);
  const ids = ['linear-hashing-maximum-bucket-one-plus-o', 'linear-hashing-sublinear-renyi-symbol-loss',
    'reed-muller-shannon-intrinsic-randomness', 'apn-permutation-threshold-implementation-t-plus-one',
    'power-permutation-threshold-implementation-t-plus-one', 'combinatorial-aont-arbitrary-prior-entropy',
    'asymmetric-aont-arbitrary-prior-entropy'];
  for (const [width, zoom] of [[320, 1], [1440, 2]]) {
    await page.setViewportSize({width, height: 1000});
    for (const id of ids) {
      await page.goto(`/#/questions/${id}`);
      await page.locator('.question-definitions summary').click();
      await page.evaluate(async factor => {
        document.documentElement.style.zoom = String(factor);
        await document.fonts.ready;
      }, zoom);
      const overflows = await page.locator('.detail-main .math-display').evaluateAll(elements =>
        elements.filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
          .map(el => el.querySelector('annotation')?.textContent));
      expect(overflows, `${id} at ${width}px / zoom ${zoom}`).toEqual([]);
      await expect(page.locator('.katex-error')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
    }
  }
});

test('bent-partition representatives retain balanced cell labels, common signs and the normal split', async ({page}) => {
  await page.goto('/#/questions/bent-partition-alternative-representative-equivalence');
  await expect(page.locator('#setup-bentness-and-partition-labels')).toContainText('Balance counts cells, not points');
  await expect(page.locator('#setup-component-duals-and-condition-a')).toContainText('one common sign');
  const fibers = page.locator('#setup-condition-a-fiber-partition');
  await expect(fibers).toHaveAttribute('data-kind', 'proposition');
  await expect(fibers).toContainText('exceptional fiber');
  const fiberMath = (await fibers.locator('annotation').allTextContents()).join('\n').replace(/\\allowbreak\s*/g, '');
  expect(fiberMath).toContain('A_{c_0}\\setminus U');
  await expect(page.locator('#setup-direct-sum-partition-construction')).toContainText('Their types may differ');
  const selector = page.locator('#setup-trace-selector-partition-construction');
  await expect(selector).toContainText('same type');
  await expect(selector).toContainText('may differ');
  await expect(selector).toContainText('Split that subspace from its containing fiber');
  const selectorMath = (await selector.locator('annotation').allTextContents()).join('\n').replace(/\\allowbreak\s*/g, '');
  expect(selectorMath).toContain('i_0=\\operatorname{Tr}_s^k(\\alpha e_0)');
  expect(selectorMath).toContain('f_0+\\operatorname{Tr}_s^k(\\beta e_0)');
  await expect(page.locator('#setup-fixed-input-representative-comparison')).toContainText('vary only admissible representatives');
  await expect(page.locator('.formula-block')).not.toContainText(/Section [IVX]+|Proposition \d|Theorem \d/);
  await expect(page.locator('.conditions')).toHaveCount(0);
});

test('four-family MM context retains cyclic indices and the full lifting scope as supplemental', async ({page}) => {
  await page.goto('/#/questions/bent-partition-sections-iii-vi-mm-separation');
  await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  await expect(page.locator('.question-setup')).toHaveCount(0);
  await expect(page.locator('.conditions')).toBeVisible();
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-four-family-lifting-scope')).toContainText('explicit subfamily');
  await expect(page.locator('#definition-four-family-lifting-scope')).toContainText('section-wide family');
  await expect(page.locator('#definition-ordinary-mm-membership')).toContainText('extended-affine equivalence');
  await expect(page.locator('#definition-ordinary-mm-membership')).toContainText('nonlinear balanced labelings');
  const sum = page.locator('#definition-direct-sum-partition-construction');
  const cyclic = page.locator('#definition-lp-packing-product-construction');
  await expect(sum).toContainText('addition in the finite field');
  await expect(cyclic).toContainText('integer indices are reduced modulo');
  const sumMath = (await sum.locator('annotation').allTextContents()).join('\n').replace(/\\allowbreak\s*/g, '');
  const cyclicMath = (await cyclic.locator('annotation').allTextContents()).join('\n').replace(/\\allowbreak\s*/g, '');
  expect(sumMath).toContain('B_{j-i}');
  expect(cyclicMath).toContain('B_{i+j}');
  const grouping = page.locator('#definition-grouped-selector-partitions');
  await expect(grouping).toContainText('Condition C');
  await expect(grouping).toContainText('In characteristic two');
  const groupingMath = (await grouping.locator('annotation').allTextContents()).join('\n').replace(/\\allowbreak\s*/g, '');
  expect(groupingMath).toContain('s<k\\le m');
  expect(groupingMath).not.toContain('m\\le n/2');
  await expect(page.locator('#definition-latin-square-pds-and-lp-packing')).toContainText('abelian group');
  await expect(page.locator('#definition-spread-lifting-coordinate-map')).toContainText('These branches avoid division by zero');
  await expect(page.locator('.formula-block')).toContainText('Settle all four values');
});

test('scheme isomorphism permits arbitrary vertex and relation relabeling', async ({page}) => {
  await page.goto('/#/questions/bent-partition-amorphic-scheme-isomorphism');
  await expect(page.locator('#setup-translation-scheme-and-fusion')).toContainText('Separate the origin');
  await expect(page.locator('#setup-translation-scheme-and-fusion')).toContainText('every such grouping');
  const isomorphism = page.locator('#setup-scheme-isomorphism-and-cell-equivalence');
  await expect(isomorphism).toContainText('vertex bijection need not be affine');
  await expect(isomorphism).toContainText('relation labels may be permuted');
  await expect(isomorphism).toContainText('only algebraic isomorphism');
  await expect(page.locator('.formula-block')).toContainText('different numbers of vertices or relations');
  await expect(page.locator('.formula-block')).not.toContainText(/Section [IVX]+|Proposition \d|Theorem \d/);
  await expect(page.locator('.conditions')).toHaveCount(0);
});

test('generalized-MM and dual-index contexts preserve their incomplete-setup boundaries', async ({page}) => {
  await page.goto('/#/questions/bent-partition-section-iv-generalized-mm-separation');
  await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  await expect(page.locator('.question-setup')).toHaveCount(0);
  await expect(page.locator('.conditions')).toBeVisible();
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-generalized-mm-membership-boundary')).toContainText('criterion has not been verified');
  await expect(page.locator('#definition-generalized-mm-membership-boundary')).toContainText('separately chosen value');

  await page.goto('/#/questions/vectorial-dual-bent-attainable-sigma-classification');
  await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  await expect(page.locator('.question-setup')).toHaveCount(0);
  await expect(page.locator('.conditions')).toBeVisible();
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-dual-index-permutation')).toContainText('component indices, not the input points');
  await expect(page.locator('#definition-dual-index-permutation')).toContainText('dual and basis must remain fixed');
  await expect(page.locator('#definition-condition-a-and-linear-index-changes')).toContainText('suitable change of dual');
  await expect(page.locator('#definition-condition-a-and-linear-index-changes')).toContainText('not a new nonlinear construction');
  await expect(page.locator('#definition-condition-a-and-linear-index-changes')).toContainText('retains supplemental context');
});

test('bent-partition formulas fit narrow and zoomed layouts', async ({page}) => {
  test.setTimeout(90_000);
  const ids = ['bent-partition-alternative-representative-equivalence', 'bent-partition-amorphic-scheme-isomorphism',
    'bent-partition-sections-iii-vi-mm-separation', 'bent-partition-section-iv-generalized-mm-separation',
    'vectorial-dual-bent-attainable-sigma-classification'];
  for (const [width, zoom] of [[320, 1], [1440, 2]]) {
    await page.setViewportSize({width, height: 1000});
    for (const id of ids) {
      await page.goto(`/#/questions/${id}`);
      await page.locator('.question-definitions summary').click();
      await expect(page.locator('.detail-main .question-reading-block').last()).toBeVisible();
      await page.evaluate(async factor => {
        document.documentElement.style.zoom = String(factor);
        await document.fonts.ready;
      }, zoom);
      const overflows = await page.locator('.detail-main .math-display').evaluateAll(elements =>
        elements.filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
          .map(el => el.querySelector('annotation')?.textContent));
      expect(overflows, `${id} at ${width}px / zoom ${zoom}`).toEqual([]);
      await expect(page.locator('.katex-error')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
    }
  }
});

test('degree contexts distinguish integer coefficients, inverse degree and homogeneous support', async ({page}) => {
  await page.goto('/#/questions/boolean-numerical-algebraic-degree-equality');
  await expect(page.locator('#setup-integer-and-binary-normal-forms')).toContainText('ordinary integer arithmetic');
  await expect(page.locator('#setup-integer-and-binary-normal-forms')).toContainText('including the zero function');
  await page.goto('/#/questions/carlet-composition-degree-bound-equality');
  const bound = page.locator('#setup-inverse-degree-composition-bound');
  await expect(bound).toHaveAttribute('data-kind', 'proposition');
  await expect(bound).toContainText('least integer at least');
  await expect(page.locator('#setup-vectorial-algebraic-degree')).toContainText('need not be bijective');
  for (const id of ['carlet-stability-op1', 'carlet-stability-op2']) {
    await page.goto(`/#/questions/${id}`);
    await expect(page.locator('#setup-top-degree-support-and-equivalence')).toContainText('modulo lower-degree functions');
    await expect(page.locator('#setup-top-degree-support-and-equivalence')).toContainText('distinct from literal affine equivalence');
  }
  await expect(page.locator('#setup-fast-points-and-full-support')).toContainText('every nonzero direction');
  await expect(page.locator('#setup-fast-point-exchange-condition')).toContainText('all outside coordinates');
});

test('partition contexts preserve all labelings, shared offsets and the inspected preprint edition', async ({page}) => {
  await page.goto('/#/questions/bent-partition-depth-power-of-p');
  await expect(page.locator('#setup-bentness-and-balanced-cell-labels')).toContainText('over cells, not their numbers of points');
  await expect(page.locator('#setup-weakly-regular-bent-partition')).toContainText('independent of the labeling');
  await expect(page.locator('#setup-wbp-depth-prime-power')).toHaveAttribute('data-kind', 'proposition');
  await expect(page.locator('.formula-block')).toContainText('not restricted to WBP');
  await expect(page.locator('.question-reading-references a').first()).toHaveAttribute('href', 'https://arxiv.org/abs/2509.16911v1');
  await expect(page.locator('.question-reference-edition').first()).toContainText('September 21, 2025');
  await page.goto('/#/questions/bent-partition-wbp-theorem4-converse');
  await expect(page.locator('#setup-vectorial-fibers-and-shared-dual-term')).toContainText('simultaneously');
  await expect(page.locator('#setup-vectorial-fibers-and-shared-dual-term')).toContainText('no requirement that');
  await expect(page.locator('#setup-shared-dual-term-sufficiency')).toContainText('proved sufficient direction');
});

test('M-subspace and P2 definitions distinguish dimension, global tests and the small-dimension boundary', async ({page}) => {
  await page.goto('/#/questions/fixed-degree-bent-maximal-msubspace-count');
  await expect(page.locator('#setup-maiorana-mcfarland-counting-family')).toContainText('not all bent functions');
  await expect(page.locator('#setup-maximal-dimension-m-subspaces')).toContainText('not their bases or affine translates');
  await expect(page.locator('#setup-maximal-dimension-m-subspaces')).toContainText('not merely maximal under inclusion');
  await page.goto('/#/questions/p2-inheritance-iv1-permutation');
  await expect(page.locator('.conditions')).toBeVisible();
  await expect(page.locator('.question-setup')).toHaveCount(0);
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-global-p2-property')).toContainText('every eligible');
  await expect(page.locator('#definition-global-p2-property')).toContainText('identically zero');
  await expect(page.locator('#definition-p2-small-dimension-boundary')).toContainText('vacuously');
  await expect(page.locator('#definition-p2-small-dimension-boundary')).toContainText('separate dimension-scope audit');
});

test('sequence contexts retain per-period errors, all-shift multiplicities and finite-word complexity', async ({page}) => {
  await page.goto('/#/questions/euler-quotient-pq2-k-error-linear-complexity');
  await expect(page.locator('#setup-euler-quotient-threshold-sequence')).toContainText('integer residue');
  await expect(page.locator('#setup-per-period-error-linear-complexity')).toContainText('smaller least period');
  await expect(page.locator('#setup-unmodified-linear-complexity')).toContainText('experimental evidence');
  await page.goto('/#/questions/euler-quotient-pq2-autocorrelation');
  await expect(page.locator('#setup-periodic-autocorrelation-and-distribution')).toContainText('converse need not hold');
  await expect(page.locator('.formula-block')).not.toContainText('equivalently');
  await page.goto('/#/questions/binary-niho-s4-even-cross-correlation-distribution');
  await expect(page.locator('#setup-niho-four-decimation-and-multiplicities')).toContainText('multiplicities sum');
  await expect(page.locator('.formula-block')).toContainText('gcd');
  await page.goto('/#/questions/periodic-nonlinear-complexity-shift-max-equality');
  await expect(page.locator('#setup-added-terms-and-shift-representatives')).toContainText('all tied maximizers qualify');
  await expect(page.locator('#setup-added-terms-and-shift-representatives')).toContainText('shifts remaining');
  await expect(page.locator('#setup-shift-complexity-known-bound')).toHaveAttribute('data-kind', 'proposition');
  await expect(page.locator('.formula-block')).toContainText('not its infinite periodic extension');
});

test('spectrum, historical-domain and lifting caveats remain supplemental with conditions visible', async ({page}) => {
  const checks: [string, string, string][] = [
    ['dobbertin-walsh-spectrum-conjecture-29', 'dobbertin-map-and-spectrum-conventions', 'not a multiplicity table'],
    ['helleseth-minus-one-cross-correlation-conjecture', 'minus-one-domain-boundary', 'degenerate parameter'],
    ['generalized-desarguesian-small-k-alternative-lifting', 'lp-lifting-scope-and-requirements', 'not a complete replacement'],
    ['lifted-lp-packing-nonsemifield-spread-provenance', 'lp-lifting-scope-and-requirements', 'full equivalence convention'],
    ['nonfield-semifield-lp-partition-lifting', 'smaller-k-and-nonfield-lifting', 'does not establish such a lift'],
    ['generalized-butterfly-approx-l-orbit-coverage', 'linear-actions-and-ccz-equivalence', 'smaller action'],
    ['generalized-butterfly-ccz-orbit-coverage', 'biprojective-polynomials-and-projective-roots', 'excluded powers of linear forms'],
  ];
  for (const [id, block, text] of checks) {
    await page.goto(`/#/questions/${id}`);
    await expect(page.locator('.conditions')).toBeVisible();
    await expect(page.locator('.question-setup')).toHaveCount(0);
    await page.locator('.question-definitions summary').click();
    await expect(page.locator(`#definition-${block}`)).toContainText(text);
  }
  await page.goto('/#/questions/dobbertin-walsh-spectrum-conjecture-29');
  await page.locator('.question-definitions summary').click();
  const math = (await page.locator('#definition-dobbertin-parity-dependent-value-sets annotation').allTextContents())
    .join('\n').replace(/\\allowbreak\s*/g, '');
  for (const term of ['m=2k-1', 'm=2k', 'k(k+1)', 'k(k+2)', '5k-2', '5k+1']) expect(math).toContain(term);
  await page.goto('/#/questions/even-dimensional-vectorial-maximum-nonlinearity');
  await expect(page.locator('#setup-even-dimensional-nonlinearity-target')).toContainText('no permutation, APN, quadratic or power-function restriction');
});

test('twenty further reading contexts fit 320px and 200-percent zoom without scroll boxes', async ({page}) => {
  test.setTimeout(180_000);
  const ids = [
    'generalized-desarguesian-small-k-alternative-lifting', 'lifted-lp-packing-nonsemifield-spread-provenance',
    'nonfield-semifield-lp-partition-lifting', 'bent-partition-depth-power-of-p', 'bent-partition-wbp-theorem4-converse',
    'boolean-numerical-algebraic-degree-equality', 'carlet-composition-degree-bound-equality',
    'carlet-stability-op1', 'carlet-stability-op2', 'fixed-degree-bent-maximal-msubspace-count', 'p2-inheritance-iv1-permutation',
    'generalized-butterfly-approx-l-orbit-coverage', 'generalized-butterfly-ccz-orbit-coverage',
    'dobbertin-walsh-spectrum-conjecture-29', 'even-dimensional-vectorial-maximum-nonlinearity',
    'binary-niho-s4-even-cross-correlation-distribution', 'helleseth-minus-one-cross-correlation-conjecture',
    'euler-quotient-pq2-autocorrelation', 'euler-quotient-pq2-k-error-linear-complexity',
    'periodic-nonlinear-complexity-shift-max-equality',
  ];
  for (const [width, zoom] of [[320, 1], [1440, 2]]) {
    await page.setViewportSize({width, height: 1000});
    for (const id of ids) {
      await page.goto(`/#/questions/${id}`);
      await page.locator('.question-definitions summary').click();
      await expect(page.locator('.detail-main .question-reading-block').last()).toBeVisible();
      await page.evaluate(async factor => {document.documentElement.style.zoom = String(factor); await document.fonts.ready;}, zoom);
      const overflows = await page.locator('.detail-main .math-display').evaluateAll(elements =>
        elements.filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
          .map(el => el.querySelector('annotation')?.textContent));
      expect(overflows, `${id} at ${width}px / zoom ${zoom}`).toEqual([]);
      await expect(page.locator('.katex-error')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
    }
  }
});

test('Even-Mansour contexts keep total work, key schedules and memory regimes distinct', async ({page}) => {
  await page.goto('/#/questions/four-round-even-mansour-memory-tradeoff');
  await expect(page.locator('#setup-known-plaintext-total-cost')).toContainText('including preprocessing');
  await expect(page.locator('#setup-four-round-memory-benchmarks')).toContainText('specific memory bottleneck');
  const math = (await page.locator('#setup-four-round-memory-benchmarks annotation').allTextContents()).join('\n');
  expect(math).toContain('[K_0,K_1,K_0,K_0,K_1]');
  await page.goto('/#/questions/xor-combination-even-mansour-schedule-attack');
  await expect(page.locator('#setup-xor-whitened-four-round-schedule')).toContainText('depends on both master keys');
  await page.goto('/#/questions/tweaked-sr-concurrent-multi-domain-security');
  await expect(page.locator('#setup-concurrent-domain-tweak-experiment')).toContainText('jointly across these slices');
  await expect(page.locator('#setup-concurrent-domain-tweak-experiment')).toContainText('not already that extension');
});

test('quantum OTP contexts separate receiver access and preserve the full trace-norm normalization', async ({page}) => {
  await page.goto('/#/questions/quantum-multiple-access-otp-general-eve-rate-region');
  await expect(page.locator('#setup-general-eavesdropper-rate-region')).toContainText('No assumption gives the receiver access');
  await expect(page.locator('#setup-quantum-reliability-and-secrecy')).toContainText('no factor');
  const math = (await page.locator('#setup-quantum-reliability-and-secrecy annotation').allTextContents()).join('\n');
  expect(math).toContain('\\vartheta(C)');
  expect(math).not.toContain('\\frac12');
  await page.goto('/#/questions/quantum-multiple-access-otp-one-shot-rate-region');
  await expect(page.locator('#setup-one-shot-conditional-message-region')).toContainText('conditional task');
  await expect(page.locator('#setup-one-shot-conditional-message-region')).toContainText('no vanishing-error assumption');
  await expect(page.locator('#setup-one-shot-conditional-message-region')).toContainText('inner bound alone');
});

test('source-specific attack and algebraic scope gaps remain supplemental and retain their conditions', async ({page}) => {
  const checks: [string, string, string][] = [
    ['pride-avr-linear-layer-cycle-optimum', 'pride-dependency-and-avr-benchmark', 'not a complete global machine model'],
    ['hard-to-invert-leakage-dense-bounded-simulation', 'hard-to-invert-antecedent-boundary', 'do not replace that antecedent'],
    ['simon-indirect-contradiction-boundary-extension', 'model-boundary-versus-cipher-boundary', 'all-key security theorem'],
    ['simon-larger-single-bit-id-priority', 'simon-comparison-target', 'cannot automatically be transferred'],
    ['quadratic-congruential-generator-lattice-recovery', 'quadratic-generator-antecedent', 'not a substitute'],
    ['unknown-coefficient-icg-lattice-recovery', 'unknown-coefficient-recovery-cases', 'cannot be reused unchanged'],
    ['gorodilova-ortho-derivative-degree', 'vector-degree-and-componentwise-degree', 'is stronger'],
    ['characteristic-three-inverse-linearized-permutation', 'characteristic-three-small-dimension-boundary', 'elementary example'],
  ];
  for (const [id, block, text] of checks) {
    await page.goto(`/#/questions/${id}`);
    await expect(page.locator('.question-setup')).toHaveCount(0);
    await expect(page.locator('.conditions')).toBeVisible();
    await page.locator('.question-definitions summary').click();
    await expect(page.locator(`#definition-${block}`)).toContainText(text);
  }
});

test('coding, entropy and APN-family definitions preserve their mathematical comparison domains', async ({page}) => {
  await page.goto('/#/questions/cryptographic-linear-code-distance-eight-instances');
  await page.locator('.question-definitions summary').click();
  await expect(page.locator('#definition-linear-layer-branch-numbers')).toContainText('need not be equal');
  await page.goto('/#/questions/ncbcp-final-transcript-min-entropy-simulation');
  await expect(page.locator('#setup-average-conditional-min-entropy')).toContainText('before taking the logarithm');
  await expect(page.locator('#setup-roundwise-simulation-benchmark')).toHaveAttribute('data-kind', 'proposition');
  await page.goto('/#/questions/dobbertin-apn-power-classification');
  await expect(page.locator('#setup-six-apn-power-families')).toContainText('two Niho rows are one family');
  await expect(page.locator('#setup-six-apn-power-families')).toContainText('does not classify all APN functions');
  await page.goto('/#/questions/non-gold-apn-monomial-ccz-ea-classification');
  await expect(page.locator('#setup-non-gold-ccz-class-target')).toContainText('at most two');
  await expect(page.locator('#setup-non-gold-ccz-class-target')).toContainText('not itself disprove');
});

test('twenty attack-model and algebraic contexts fit narrow and zoomed reading widths', async ({page}) => {
  test.setTimeout(180_000);
  const ids = [
    'four-round-even-mansour-memory-tradeoff', 'three-round-alternating-even-mansour-attack',
    'xor-combination-even-mansour-schedule-attack', 'full-security-worst-case-logarithmic-oblivious-shuffle',
    'tweaked-sr-concurrent-multi-domain-security', 'cryptographic-linear-code-distance-eight-instances',
    'pride-avr-linear-layer-cycle-optimum', 'hard-to-invert-leakage-dense-bounded-simulation',
    'ncbcp-final-transcript-min-entropy-simulation', 'simon-indirect-contradiction-boundary-extension',
    'simon-larger-single-bit-id-priority', 'quadratic-congruential-generator-lattice-recovery',
    'unknown-coefficient-icg-lattice-recovery', 'quantum-multiple-access-otp-general-eve-rate-region',
    'quantum-multiple-access-otp-one-shot-rate-region', 'general-high-degree-ea-recovery',
    'gorodilova-ortho-derivative-degree', 'characteristic-three-inverse-linearized-permutation',
    'non-gold-apn-monomial-ccz-ea-classification', 'dobbertin-apn-power-classification',
  ];
  for (const [width, zoom] of [[320, 1], [1440, 2]]) {
    await page.setViewportSize({width, height: 1000});
    for (const id of ids) {
      await page.goto(`/#/questions/${id}`);
      await page.locator('.question-definitions summary').click();
      await page.evaluate(async factor => {document.documentElement.style.zoom = String(factor); await document.fonts.ready;}, zoom);
      const overflows = await page.locator('.detail-main .math-display').evaluateAll(elements =>
        elements.filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
          .map(el => el.querySelector('annotation')?.textContent));
      expect(overflows, `${id} at ${width}px / zoom ${zoom}`).toEqual([]);
      await expect(page.locator('.katex-error')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
    }
  }
});

test('run, complement, generalized-dual and quadrinomial formulas fit narrow and zoomed layouts', async ({page}) => {
  test.setTimeout(90_000);
  const ids = [
    'binary-run-sequence-dihedral-orbit-count', 'qary-run-sequence-cyclic-orbit-count',
    'run-sequence-tuple-multiplicity-limit-law', 'do-matrix-space-semifield-classification',
    'maximal-bent-component-complement-half-variable', 'vectorial-bent-maximal-component-extension-classification',
    'nonweakly-regular-selfdual-gbent-existence', 'zpk-bent-dual-closure',
    'gamma0-quadrinomial-gold-affine-equivalence', 'gamma0-quadrinomial-inverse-degree',
  ];
  for (const [width, zoom] of [[320, 1], [1440, 2]]) {
    await page.setViewportSize({width, height: 1000});
    for (const id of ids) {
      await page.goto(`/#/questions/${id}`);
      await page.locator('.question-definitions summary').click();
      await page.evaluate(async factor => {
        document.documentElement.style.zoom = String(factor);
        await document.fonts.ready;
      }, zoom);
      const overflows = await page.locator('.detail-main .math-display').evaluateAll(elements =>
        elements.filter(el => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
          .map(el => el.querySelector('annotation')?.textContent));
      expect(overflows, `${id} at ${width}px / zoom ${zoom}`).toEqual([]);
      await expect(page.locator('.katex-error')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBeTruthy();
    }
  }
});
