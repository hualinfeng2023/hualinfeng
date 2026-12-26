import { verifyCaseLoading } from './verify-case-loading.mjs';
import { mkdir, readFile, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, '.lighthouse');
const port = 4173;
const baseUrl = `http://127.0.0.1:${port}`;

async function waitForPreview() {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${baseUrl}/zh`);
      if (response.ok) return;
    } catch {
      // The Vite preview server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  throw new Error('Vite preview did not become ready within 30 seconds.');
}

async function audit(profile) {
  // A successful response is not sufficient: the SPA fallback also returns
  // 200 but lacks both the case content and its route-specific preloads.
  const { pathname } = new URL(profile.url);
  const response = await fetch(profile.url);
  const html = await response.text();
  const expected = await readFile(path.join(root, 'dist', pathname, 'index.html'), 'utf8');
  if (!response.ok || html !== expected) throw new Error('Wrong preview document for ' + pathname);
  console.log(profile.name, 'verified HTML', pathname);
  const destination = path.join(output, `${profile.name}.json`);
  const args = [
    profile.url,
    '--only-categories=performance,accessibility,seo',
    '--output=json',
    `--output-path=${destination}`,
    '--quiet',
    '--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage',
    ...profile.flags,
  ];
  const process = spawn(path.join(root, 'node_modules/.bin/lighthouse'), args, { cwd: root, stdio: 'inherit' });
  const [exitCode] = await once(process, 'exit');
  if (exitCode !== 0) throw new Error(`Lighthouse ${profile.name} exited with ${exitCode}.`);
  const report = JSON.parse(await readFile(destination, 'utf8'));
  const categories = report.categories;
  const metric = (key) => Math.round(report.audits[key].numericValue);
  const breakdown = report.audits['lcp-breakdown-insight']?.details?.items ?? [];
  const node = breakdown.find((item) => item.type === 'node');
  console.log(profile.name, 'LCP element', node?.selector, 'FCP (ms)', metric('first-contentful-paint'), 'CLS', report.audits['cumulative-layout-shift'].numericValue);
  console.log(profile.name, 'LCP (ms)', metric('largest-contentful-paint'), 'TBT (ms)', metric('total-blocking-time'));
  if (profile.lcpBudget) {
    const reads = report.audits['network-requests'].details.items;
    if (!reads.some((row) => row.url.includes('/assets/CopilotDashboard-') && row.statusCode === 200)) {
      throw new Error('The interactive case did not load its dashboard after the static opening.');
    }
    console.log('Initial network', reads.filter((row) => row.url.startsWith(baseUrl)).slice(0, 9).map((row) => [new URL(row.url).pathname, row.priority, row.transferSize]));
    const metrics = report.audits.metrics.details.items[0];
    console.log('Trace FCP / LCP (ms)', metrics.observedFirstContentfulPaint, metrics.observedLargestContentfulPaint);
  }
  if (profile.lcpBudget && metric('largest-contentful-paint') > profile.lcpBudget) {
    throw new Error(profile.name + ' exceeded ' + profile.lcpBudget + ' ms LCP.');
  }
  for (const [name, minimum] of Object.entries({ accessibility: 0.9, seo: 0.9, performance: 0.55 })) {
    if (categories[name].score < minimum) {
      throw new Error(`${profile.name} ${name} score ${categories[name].score} is below ${minimum}.`);
    }
  }
  console.log(`${profile.name}: performance ${categories.performance.score}, accessibility ${categories.accessibility.score}, SEO ${categories.seo.score}`);
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
const preview = spawn('npm', ['run', 'preview', '--', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { cwd: root, stdio: 'ignore' });
try {
  await waitForPreview();
  await verifyCaseLoading(baseUrl);
  await audit({ name: 'mobile-home', url: `${baseUrl}/zh`, flags: [] });
  await audit({ name: 'tablet-case-deep-link', lcpBudget: 2500, url: `${baseUrl}/zh/work/manufacturing-copilot`, flags: ['--form-factor=desktop', '--screenEmulation.width=768', '--screenEmulation.height=1024', '--screenEmulation.deviceScaleFactor=1', '--screenEmulation.mobile=false'] });
  await audit({ name: 'desktop-case-deep-link', url: `${baseUrl}/en/work/briefing-agent`, flags: ['--preset=desktop'] });
} finally {
  preview.kill('SIGTERM');
}
