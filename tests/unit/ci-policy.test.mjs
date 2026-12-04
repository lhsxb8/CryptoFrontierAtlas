import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';

const workflow = readFileSync(new URL('../../.github/workflows/ci.yml',import.meta.url),'utf8');

test('PR and main checks use pinned Actions and read-only default permissions', () => {
  assert.match(workflow,/^  pull_request:/m);
  assert.match(workflow,/^  push:\n    branches: \[main\]/m);
  assert.doesNotMatch(workflow,/pull_request_target|workflow_run/);
  assert.match(workflow,/^permissions:\n  contents: read\n/m);
  for (const [,action] of workflow.matchAll(/uses: ([^\s]+)/g)) assert.match(action,/^[\w-]+\/[\w-]+@[0-9a-f]{40}$/);
  assert.match(workflow,/persist-credentials: false/);
  for (const command of ['npm ci','npm audit','npm run check','npm run build','npm run check:release','npm run test:ui']) assert(workflow.includes(command),command);
});

test('the deployment job consumes the checked artifact with isolated permissions', () => {
  const [checks, deploy] = workflow.split(/^  deploy:\n/m);
  assert.ok(deploy);
  assert.match(deploy,/needs: check/);
  assert.match(deploy,/github\.event_name != 'pull_request'.*github\.ref == 'refs\/heads\/main'/);
  assert.match(deploy,/ATLAS_PAGES_ENABLED == 'true'/);
  assert.match(deploy,/pages: write\n      id-token: write/);
  assert.match(deploy,/name: github-pages/);
  assert.doesNotMatch(deploy,/npm |checkout@|setup-node@|run:/);
  assert.doesNotMatch(checks,/pages: write|id-token: write/);
  assert(checks.indexOf('npm run test:ui') < checks.indexOf('actions/upload-pages-artifact@'));
  assert(checks.indexOf('npm run check:publication') < checks.indexOf('actions/upload-pages-artifact@'));
});

test('source-only release tags validate version and identity independently of Pages', () => {
  assert.match(workflow, /tags: \['v\*'\]/);
  assert.match(workflow, /ATLAS_RELEASE_TAG:.*github\.ref_name/);
  assert.match(workflow, /name: Check publication identity\n\s+if: startsWith\(github.ref, 'refs\/tags\/v'\) \|\|/);
});

test('browser checks reserve time for reporter shutdown and diagnostic upload', () => {
  const checks = workflow.split(/^  deploy:\n/m)[0];
  const browserStep = checks.match(/      - name: Test desktop and mobile website\n([\s\S]*?)(?=      - name:)/)?.[1];
  const uploadStep = checks.match(/      - name: Upload browser test diagnostics\n([\s\S]*?)(?=      - name:)/)?.[1];
  assert.ok(browserStep);
  assert.ok(uploadStep);
  const jobMinutes = Number(checks.match(/^    timeout-minutes: (\d+)$/m)?.[1]);
  const browserMinutes = Number(browserStep.match(/timeout-minutes: (\d+)/)?.[1]);
  const suiteMinutes = Number(browserStep.match(/--global-timeout=(\d+)/)?.[1]) / 60_000;
  const uploadMinutes = Number(uploadStep.match(/timeout-minutes: (\d+)/)?.[1]);
  assert.ok(suiteMinutes >= 30, 'The complete desktop/mobile suite needs its own budget');
  assert.ok(browserMinutes >= suiteMinutes + 2, 'Reporters must finish before the step is killed');
  assert.ok(uploadMinutes > 0 && uploadMinutes <= 5, 'Diagnostic uploads must be bounded');
  assert.ok(jobMinutes >= browserMinutes + uploadMinutes + 5, 'Build and upload need job headroom');
  assert.match(checks, /^    name: Public checks$/m);
  assert.doesNotMatch(checks, /continue-on-error:|--(?:grep|grep-invert|max-failures|shard|pass-with-no-tests)\b/);
});

test('browser diagnostics survive test failure without uploading the workspace or bypassing publication checks', () => {
  const diagnostics = workflow.match(/      - name: Upload browser test diagnostics\n([\s\S]*?)(?=      - name:)/)?.[1];
  assert.ok(diagnostics);
  assert.match(workflow, /id: browser_tests/);
  assert.match(diagnostics, /if: \$\{\{ always\(\) && steps\.browser_tests\.outcome != 'skipped' \}\}/);
  assert.match(diagnostics, /uses: actions\/upload-artifact@[0-9a-f]{40}/);
  assert.match(diagnostics, /name: browser-tests-\$\{\{ github\.run_id \}\}-\$\{\{ github\.run_attempt \}\}/);
  assert.match(diagnostics, /path: \|\n            playwright-report\/\n            test-results\/\n          retention-days: 7\n/);
  assert.match(diagnostics, /if-no-files-found: warn/);
  assert.match(diagnostics, /include-hidden-files: false/);
  const pages = workflow.match(/      - name: Upload verified Pages artifact\n([\s\S]*?)(?=\n  deploy:)/)?.[1];
  assert.ok(pages);
  assert.doesNotMatch(pages, /always\(|failure\(|cancelled\(|continue-on-error:/);
});

test('routine dependency updates are grouped without disabling security updates or grouping major upgrades', () => {
  const dependabot = readFileSync(new URL('../../.github/dependabot.yml', import.meta.url), 'utf8');
  const ecosystems = dependabot.split(/^  - package-ecosystem: /m).slice(1);
  assert.equal(ecosystems.length, 2);
  for (const ecosystem of ecosystems) {
    assert.match(ecosystem, /^(npm|github-actions)\n/);
    assert.match(ecosystem, /interval: weekly/);
    assert.match(ecosystem, /open-pull-requests-limit: 2/);
    assert.match(ecosystem, /applies-to: version-updates/);
    assert.match(ecosystem, /patterns: \["\*"\]/);
    assert.match(ecosystem, /update-types: \[minor, patch\]/);
    assert.doesNotMatch(ecosystem, /ignore:|applies-to: security-updates|update-types:.*major/);
  }
});

test('the README prominently links to the configured repository website and issue forms', () => {
  const {repository} = JSON.parse(readFileSync(new URL('../../project.config.json', import.meta.url), 'utf8'));
  const readme = readFileSync(new URL('../../README.md', import.meta.url), 'utf8');
  const [owner, name] = new URL(repository).pathname.split('/').filter(Boolean);
  const introduction = readme.split('## ')[0];
  assert(introduction.includes(`**[Visit the Atlas](https://${owner}.github.io/${name}/)**`));
  assert(introduction.includes(`[Report an issue](${repository}/issues/new/choose)`));
});
