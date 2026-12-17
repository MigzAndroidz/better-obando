import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const source = path.join(root, '.pagefind-source');

function esc(value) {
  return String(value).replace(/[&<>"]/g, char => {
    if (char === '&') return '&amp;';
    if (char === '<') return '&lt;';
    if (char === '>') return '&gt;';
    return '&quot;';
  });
}

function mdToText(markdown) {
  return markdown
    .replace(/^#\s+.+$/m, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`>|#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 8000);
}

function writePage({ url, title, section, body }) {
  const relative = `${url.replace(/^\//, '')}.html`;
  const file = path.join(source, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta data-pagefind-meta="section" content="${esc(section)}">
</head>
<body>
<main data-pagefind-body>
<p>${esc(section)}</p>
<h1 data-pagefind-ignore>${esc(title)}</h1>
<p>${esc(body)}</p>
</main>
</body>
</html>`
  );
}

function indexMarkdown(tree, section, prefix) {
  const dir = path.join(root, 'content', tree);
  if (!fs.existsSync(dir)) return 0;
  let count = 0;
  for (const category of fs.readdirSync(dir)) {
    const categoryDir = path.join(dir, category);
    if (!fs.statSync(categoryDir).isDirectory()) continue;
    for (const file of fs.readdirSync(categoryDir)) {
      if (!file.endsWith('.md')) continue;
      const markdown = fs.readFileSync(path.join(categoryDir, file), 'utf8');
      const heading = markdown.match(/^#\s+(.+)$/m);
      const slug = file.replace(/\.md$/, '');
      const title = heading ? heading[1].trim() : slug;
      writePage({
        url: `${prefix}/${category}/${slug}`,
        title,
        section,
        body: mdToText(markdown),
      });
      count += 1;
    }
  }
  return count;
}

function indexYamlCategories(file, section, prefix) {
  if (!fs.existsSync(file)) return;
  const text = fs.readFileSync(file, 'utf8');
  const pattern =
    /category:\s*'([^']+)'\s+slug:\s*'([^']+)'\s+description:\s*'([^']+)'/g;
  for (const match of text.matchAll(pattern)) {
    writePage({
      url: `${prefix}/${match[2]}`,
      title: match[1],
      section,
      body: match[3],
    });
  }
}

function indexBarangays() {
  const text = fs.readFileSync(
    path.join(root, 'src/data/barangays.ts'),
    'utf8'
  );
  const pattern =
    /name:\s*'([^']+)',\s*slug:\s*'([^']+)',[\s\S]*?description:\s*'([^']+)'/g;
  for (const match of text.matchAll(pattern)) {
    writePage({
      url: `/barangays/${match[2]}`,
      title: `Barangay ${match[1]}`,
      section: 'Barangays',
      body: `${match[3]} Obando Bulacan evacuation census population PSGC`,
    });
  }
  writePage({
    url: '/barangays',
    title: 'The 11 barangays of Obando',
    section: 'Barangays',
    body: 'Directory of Binuangan, Catanghalan, Hulo, Lawa, Paco, Pag-asa, Paliwas, Panghulo, Salambao, San Pascual, and Tawiran. Population, halls, hotlines, and evacuation centers.',
  });
}

function indexForms() {
  const text = fs.readFileSync(path.join(root, 'src/data/forms.ts'), 'utf8');
  const pattern =
    /title:\s*'([^']+)',\s*titleFil:\s*(?:'([^']*)'|"([^"]*)"),[\s\S]*?description:\s*'([^']+)'/g;
  const bits = ['Forms permits BPLO civil registry building senior PWD cedula'];
  for (const match of text.matchAll(pattern)) {
    bits.push(`${match[1]}. ${match[2] || match[3] || ''}. ${match[4]}`);
  }
  writePage({
    url: '/forms',
    title: 'Forms and permits',
    section: 'Forms',
    body: bits.join(' '),
  });
}

fs.rmSync(source, { recursive: true, force: true });
fs.mkdirSync(source, { recursive: true });

const services = indexMarkdown('services', 'Services', '/services');
const government = indexMarkdown('government', 'Government', '/government');
indexYamlCategories(
  path.join(root, 'src/data/services.yaml'),
  'Services',
  '/services'
);
indexYamlCategories(
  path.join(root, 'src/data/government.yaml'),
  'Government',
  '/government'
);
indexBarangays();
indexForms();

const pages = [
  [
    '/',
    'Home',
    'Home',
    'Better Obando municipal services, barangays, tide watch, and government of Obando, Bulacan.',
  ],
  [
    '/about',
    'About Better Obando',
    'About',
    'Independent civic portal for the Municipality of Obando, Bulacan.',
  ],
  [
    '/services',
    'Municipal services',
    'Services',
    'Permits, health, education, business, social welfare, waste, and disaster preparedness.',
  ],
  [
    '/government',
    'Government structure and officials',
    'Government',
    'Mayor, vice mayor, Sangguniang Bayan, and municipal offices of Obando.',
  ],
  [
    '/transparency',
    'Audits, budget, and DPWH projects',
    'Transparency',
    'COA audit revenue expenses opinion findings. National budget line items. DPWH projects contractor status amount coordinates Obando Bulacan.',
  ],
  [
    '/community-tools',
    'Community tools',
    'Community',
    'Modelled tide and weather, evacuation map, hotlines, and the Obando fertility dance. PAGASA NAMRIA.',
  ],
  [
    '/search',
    'Search',
    'Search',
    'Search services, barangays, forms, and government pages.',
  ],
];
for (const [url, title, section, body] of pages) {
  writePage({ url, title, section, body });
}

const bin = path.join(root, 'node_modules', '.bin', 'pagefind');
execFileSync(
  bin,
  [
    '--site',
    source,
    '--output-path',
    path.join(root, 'public', 'pagefind'),
    '--force-language',
    'en',
  ],
  { stdio: 'inherit' }
);

const dist = path.join(root, 'dist');
if (fs.existsSync(dist)) {
  fs.cpSync(
    path.join(root, 'public', 'pagefind'),
    path.join(dist, 'pagefind'),
    {
      recursive: true,
    }
  );
}

console.log(
  `Pagefind indexed ${services} service pages and ${government} government pages.`
);
