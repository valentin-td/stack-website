import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  formatMontantFr,
  formatEuroFr,
  formatPhoneFr,
  isValidPhoneFr
} from '../src/lib/format.js';
import { buildSalonQrSvg } from '../src/lib/qr.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

// 1. Verifications unitaires formatage Safari iOS & QR SVG
assert.equal(formatMontantFr(4032), '4\u00A0032', 'formatMontantFr(4032) doit utiliser un espace insecable');
assert.equal(formatMontantFr(49.17, 2), '49,17');
assert.equal(formatMontantFr(57.5, 2), '57,50');
assert.equal(formatMontantFr(0, 2), '0,00');
assert.equal(formatEuroFr(1250), '1\u00A0250\u00A0€');
assert.equal(formatPhoneFr('0612345678'), '06 12 34 56 78');
assert.equal(formatPhoneFr('+33612345678'), '06 12 34 56 78');
assert.equal(isValidPhoneFr('06 12 34 56 78'), true);
assert.equal(isValidPhoneFr('06 12 34'), false);

const qrSvg = buildSalonQrSvg('Atelier 24');
assert.ok(qrSvg.startsWith('<svg') && qrSvg.endsWith('</svg>'), 'buildSalonQrSvg doit produire un SVG valide');

// 2. Build Vite MPA
execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });

// 3. Verification de presence des 4 pages HTML + fichiers SEO + assets
const requiredFiles = [
  'index.html',
  'mentions-legales/index.html',
  'cgv/index.html',
  'confidentialite/index.html',
  'robots.txt',
  'sitemap.xml',
  '_redirects',
  'assets/t600-frame.png',
  'assets/tour/tour-agenda.png',
  'assets/tour/tour-caisse.png',
  'assets/tour/tour-compta.png',
  'assets/tour/tour-equipe.png'
];

for (const relPath of requiredFiles) {
  const fullPath = path.join(distDir, relPath);
  assert.ok(fs.existsSync(fullPath), `Fichier attendu absent dans dist/ : ${relPath}`);
}

// 4. Collecte de tous les fichiers texte generes dans dist/
function collectTextFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTextFiles(full));
    } else if (/\.(html|js|css|xml|txt)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const textFiles = collectTextFiles(distDir);
assert.ok(textFiles.length >= 6, 'dist/ doit contenir les pages HTML, CSS, JS et fichiers SEO');

// 5. Garde-fous stricts : zero concurrent, zero NF525 / LNE / 286 CGI, zero placeholder, zero emoji
const forbiddenPatterns = [
  { label: 'Planity', regex: /planity/i },
  { label: 'Treatwell', regex: /treatwell/i },
  { label: 'Kiute', regex: /kiute/i },
  { label: 'NF525', regex: /nf\s*525/i },
  { label: 'LNE', regex: /\blne\b/i },
  { label: '286 CGI', regex: /286\s*(,\s*i-3[°o]?\s*bis\s*)?(du\s*)?cgi/i },
  { label: 'Placeholder legal', regex: /\[À COMPLÉTER/i },
  { label: 'Emoji', regex: /\p{Extended_Pictographic}/u }
];

for (const file of textFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const rel = path.relative(distDir, file);
  for (const { label, regex } of forbiddenPatterns) {
    assert.equal(
      regex.test(content),
      false,
      `Contenu interdit (${label}) detecte dans dist/${rel}`
    );
  }
}

// 6. Verification des tarifs exacts dans index.html
const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
for (const tariff of ['49,17', '590', '57,50', '690', '82,50', '990']) {
  assert.ok(
    indexHtml.includes(tariff),
    `Tarif attendu (${tariff}) absent de dist/index.html`
  );
}

// 7. Verification des informations legales reelles dans mentions-legales/index.html
const mentionsHtml = fs.readFileSync(path.join(distDir, 'mentions-legales/index.html'), 'utf8');
assert.ok(mentionsHtml.includes('130 737 240 00015'), 'SIRET reel manquant dans mentions-legales');
assert.ok(mentionsHtml.includes('32 rue du Goujon, 67000 Strasbourg'), 'Adresse professionnelle manquante dans mentions-legales');
assert.ok(mentionsHtml.includes('https://stack-app.fr'), 'URL vitrine manquante dans mentions-legales');
assert.ok(mentionsHtml.includes('https://app.stack-app.fr'), 'URL application manquante dans mentions-legales');

// 8. Verification sitemap & robots
const robotsTxt = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');
assert.ok(robotsTxt.includes('https://stack-app.fr/sitemap.xml'), 'robots.txt doit pointer vers sitemap.xml');

const sitemapXml = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
for (const url of [
  'https://stack-app.fr/',
  'https://stack-app.fr/mentions-legales/',
  'https://stack-app.fr/cgv/',
  'https://stack-app.fr/confidentialite/'
]) {
  assert.ok(sitemapXml.includes(`<loc>${url}</loc>`), `URL manquante dans sitemap.xml : ${url}`);
}

console.log('OK — Tous les controles stack-website (MPA 4 pages, SEO, formatMontantFr, tarifs, garde-fous) ont reussi.');
