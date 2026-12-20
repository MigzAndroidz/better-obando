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
    .replace(/^:::\w*[ \t]*$/gm, ' ')
    .replace(/^\s*[-*] \[[ xX]\]\s+/gm, ' ')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`>|#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 8000);
}

function writePage({ url, title, section, body }) {
  const relative = `${url.replace(/^\//, '').replace(/[#?=&]/g, '--')}.html`;
  const file = path.join(source, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta data-pagefind-meta="section[content]" content="${esc(section)}">
<meta data-pagefind-meta="route[content]" content="${esc(url)}">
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

/** Every English string in a bilingual `{ en: '…', fil: '…' }` data file. */
function englishStrings(text) {
  return [...text.matchAll(/\ben:\s*(?:'((?:[^'\\]|\\.)*)'|"([^"]*)")/g)].map(
    match => (match[1] ?? match[2]).replace(/\\'/g, "'")
  );
}

function indexBarangays() {
  const text = fs.readFileSync(
    path.join(root, 'src/data/barangays.ts'),
    'utf8'
  );
  const profiles = fs.readFileSync(
    path.join(root, 'src/data/barangayProfiles.ts'),
    'utf8'
  );
  const blurbFor = slug => {
    const key = slug.includes('-') ? `'${slug}'` : slug;
    const start = profiles.indexOf(`  ${key}: {`);
    if (start < 0) return '';
    const end = profiles.indexOf('\n  },', start);
    return englishStrings(profiles.slice(start, end)).join(' ');
  };
  const pattern =
    /name:\s*'([^']+)',\s*slug:\s*'([^']+)',[\s\S]*?description:\s*'([^']+)'/g;
  for (const match of text.matchAll(pattern)) {
    writePage({
      url: `/barangays/${match[2]}`,
      title: `Barangay ${match[1]}`,
      section: 'Barangays',
      body: `${blurbFor(match[2]) || match[3]} Obando Bulacan evacuation center barangay hall 2024 census population households PSGC`,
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

function indexDiscover() {
  const strings = englishStrings(
    fs.readFileSync(path.join(root, 'src/data/discover.ts'), 'utf8')
  );
  writePage({
    url: '/discover',
    title: 'Discover Obando: landmarks, fiesta, and history',
    section: 'Discover',
    body: `Photo guide to Obando, Bulacan. Obando Church, San Pascual Baylon Parish, National Shrine of Our Lady of Salambao, Museo de la Parroquia, Fertility Rites Monument, Plaza Magsaysay, Binuangan, Paco Tawiran fish ponds mangroves, Laureano R. Marquez Municipal Fish Port, Obando Public Market. Sayaw sa Obando fertility dance May 17 18 19 Santa Clara Salambao. History timeline. Photo credits Wikimedia Commons CC BY-SA. ${strings.join(' ')}`,
  });
  writePage({
    url: '/discover#fiesta',
    title: '3-day fiesta and fertility rites guide',
    section: 'Discover',
    body: 'Sayaw sa Obando fertility dance pista. May 17 San Pascual Baylon, May 18 Santa Clara, May 19 Nuestra Señora de Salambao. Mass, procession, fandango, Santa Clarang Pinong-Pino. Tips for devotees and visitors.',
  });
  writePage({
    url: '/discover#photo-credits',
    title: 'Photo credits',
    section: 'Discover',
    body: 'Photo credits and licenses for every image on Better Obando. Wikimedia Commons, Creative Commons Attribution-ShareAlike CC BY-SA 4.0 3.0.',
  });
}
indexDiscover();

const pages = [
  [
    '/',
    'Home',
    'Home',
    'Better Obando municipal services, Obando at a glance, barangays, tide watch, fiesta, history timeline, open data, and government of Obando, Bulacan.',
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
    'DPWH infrastructure dashboard',
    'Open data',
    'DPWH infrastructure and flood-control projects in Obando, Bulacan. Budget by year, category, and barangay. River walls, dikes, pumping stations, roads, buildings. Contractor, contract ID, status, progress, cost, Google Maps coordinates.',
  ],
  [
    '/transparency?tab=audits',
    'COA audits and municipal finances',
    'Open data',
    'Commission on Audit annual financial report. Revenue, expenses, surplus, audit opinion, findings, income class, per capita peer comparison.',
  ],
  [
    '/transparency?tab=budget',
    'National budget line items (GAA)',
    'Open data',
    'General Appropriations Act lines that name Obando. DBM budget, department, appropriation amounts by year.',
  ],
  [
    '/transparency?tab=procurement',
    'Procurement: PhilGEPS contract awards',
    'Open data',
    'PhilGEPS contract awards that mention Obando, Bulacan. Procuring entity, awardee, contract amount, award date, bid notices, BetterGov procurement.',
  ],
  [
    '/statistics',
    'Population and statistics',
    'Open data',
    'PSA 2024 Census of Population POPCEN Obando Bulacan PSGC 0301414000. Population 61,073, households, land area, density per square kilometer, urban population, growth since 2015 and 2020, barangay populations, age and sex, municipal finances.',
  ],
  [
    '/community-tools',
    'Community tools',
    'Community',
    'Modelled tide and weather, high tide and flood advisory, evacuation map, emergency hotlines, BetterGov hotlines directory, and the Obando fertility dance heritage guide. PAGASA NAMRIA MDRRMO.',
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
