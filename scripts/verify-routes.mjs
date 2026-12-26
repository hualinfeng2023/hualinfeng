import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const manifest = JSON.parse(await readFile(path.join(root, 'src/content/route-manifest.json'), 'utf8'));
const siteUrl = manifest.siteUrl.replace(/\/$/, '');

async function required(file) {
  try {
    await access(file);
  } catch {
    throw new Error(`Missing build output: ${path.relative(root, file)}`);
  }
}

for (const route of manifest.routes) {
  const file = path.join(dist, route.path.replace(/^\//, ''), 'index.html');
  await required(file);
  const html = await readFile(file, 'utf8');
  const resume = route.locale === 'zh' ? 'resume-linfeng-hua-zh.pdf' : 'resume-linfeng-hua.pdf';
  if (!html.includes(`href="/${resume}"`)) throw new Error(`Wrong résumé on ${route.path}`);
  if (route.kind === 'home') {
    const pdf = await readFile(path.join(dist, resume));
    if (pdf.subarray(0, 5).toString() !== '%PDF-') throw new Error(`Invalid résumé: ${resume}`);
    if (!html.includes('Sympo') || !html.includes('Copilot')) throw new Error(`No featured work on ${route.path}`);
  }
  const canonical = `${siteUrl}${route.path}`;
  if (!html.includes(`<title>${route.title}</title>`)) throw new Error(`Missing title for ${route.path}`);
  if (!html.includes(`<link rel="canonical" href="${canonical}" />`)) throw new Error(`Missing canonical for ${route.path}`);
  if (!html.includes(`<meta property="og:url" content="${canonical}" />`)) throw new Error(`Missing OG URL for ${route.path}`);
  if (!html.includes('hreflang="x-default"')) throw new Error(`Missing x-default alternate for ${route.path}`);
  if (!html.includes(`<meta property="og:locale" content="${route.locale === 'en' ? 'en_US' : 'zh_CN'}" />`)) throw new Error(`Missing OG locale for ${route.path}`);
  const jsonLd = html.match(/<script id="route-jsonld" type="application\/ld\+json">([^<]*)<\/script>/);
  const graph = jsonLd ? JSON.parse(jsonLd[1])['@graph'] ?? [] : [];
  const person = graph.find((node) => node['@type'] === 'Person');
  if (!person?.jobTitle || !person?.worksFor) throw new Error(`Missing Person structured data for ${route.path}`);
  if (!html.includes('id="prerendered-content"')) throw new Error(`Missing readable static content for ${route.path}`);
  if (html.includes('请启用 JavaScript')) throw new Error(`JavaScript-only fallback remains on ${route.path}`);
  if (route.kind === 'work' && !html.includes(route.locale === 'zh' ? '>问题<' : '>Problem<')) {
    throw new Error(`Missing case summary for ${route.path}`);
  }
  if (route.projectId === 'manufacturing-copilot') {
    const opening = html.match(/<div class="pd-opening">([\s\S]+?)<\/div>/)?.[1] ?? '';
    await required(path.join(dist, 'case-entry.js'));
    if (!html.includes('data-case-entry="/assets/index-') || !html.includes('<template id="case-modules">') ||
        !html.includes('data-case-styles') || !html.includes('id="case-opening-styles"') ||
        !html.includes('class="pd-readable"') || !opening.includes('<h1 ') ||
        !opening.includes('pd-subtitle') || opening.includes('pd-rise') ||
        html.includes('rel="modulepreload" crossorigin href="/assets/CopilotDashboard-')) {
      throw new Error('Missing visible first paint or premature dashboard preload for ' + route.path);
    }
  }
  if (route.kind === 'work' && !html.includes('rel="modulepreload" crossorigin href="/assets/ProjectDetail-')) {
    throw new Error(`Case view would load in a second network round trip on ${route.path}`);
  }
}

const sitemap = await readFile(path.join(dist, 'sitemap.xml'), 'utf8');
for (const route of manifest.routes) {
  if (!sitemap.includes(`${siteUrl}${route.path}`)) throw new Error(`Missing sitemap entry for ${route.path}`);
}

console.log(`Verified ${manifest.routes.length} prerendered routes, readable static content, and sitemap entries.`);
