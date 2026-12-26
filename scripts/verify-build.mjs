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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

// 1. Verifications unitaires formatage Safari iOS & telephone FR
assert.equal(formatMontantFr(4032), '4\u00A0032', 'formatMontantFr(4032) doit utiliser un espace insecable');
assert.equal(formatMontantFr(49.17, 2), '49,17');
assert.equal(formatMontantFr(57.5, 2), '57,50');
assert.equal(formatMontantFr(0, 2), '0,00');
assert.equal(formatEuroFr(1250), '1\u00A0250\u00A0€');
assert.equal(formatPhoneFr('0612345678'), '06 12 34 56 78');
assert.equal(formatPhoneFr('+33612345678'), '06 12 34 56 78');
assert.equal(isValidPhoneFr('06 12 34 56 78'), true);
assert.equal(isValidPhoneFr('06 12 34'), false);

// 2. Verification des dimensions propres des PNG (OG + logo + favicons + 8 tour)
function readPngSize(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `PNG invalide : ${filePath}`);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const ogPublicPath = path.join(rootDir, 'public/assets/og-stack.png');
assert.ok(fs.existsSync(ogPublicPath), 'Image OpenGraph manquante : public/assets/og-stack.png');
assert.deepEqual(readPngSize(ogPublicPath), { width: 1200, height: 630 }, 'og-stack.png doit mesurer 1200x630');

const appleTouchPath = path.join(rootDir, 'public/apple-touch-icon.png');
assert.ok(fs.existsSync(appleTouchPath), 'Icone Apple Touch manquante : public/apple-touch-icon.png');
assert.deepEqual(readPngSize(appleTouchPath), { width: 180, height: 180 }, 'apple-touch-icon.png doit mesurer 180x180');

const expectedTourSizes = {
  'tour-agenda.png': { width: 1380, height: 907 },
  'tour-caisse.png': { width: 1380, height: 909 },
  'tour-compta.png': { width: 1380, height: 901 },
  'tour-equipe.png': { width: 1110, height: 740 },
  'tour-agenda-mobile.png': { width: 868, height: 750 },
  'tour-caisse-mobile.png': { width: 560, height: 877 },
  'tour-compta-mobile.png': { width: 840, height: 532 },
  'tour-equipe-mobile.png': { width: 840, height: 552 }
};

for (const [fileName, exp] of Object.entries(expectedTourSizes)) {
  const fullPath = path.join(rootDir, 'public/assets/tour', fileName);
  assert.ok(fs.existsSync(fullPath), `Capture manquante : ${fileName}`);
  const actual = readPngSize(fullPath);
  assert.deepEqual(
    actual,
    exp,
    `Dimensions inattendues pour ${fileName} : attendu ${exp.width}x${exp.height}, obtenu ${actual.width}x${actual.height}`
  );
}

// 3. Build Vite MPA
execSync('npm run build', { cwd: rootDir, stdio: 'inherit' });

// 4. Verification de presence des 5 pages HTML, vrai logo, favicons, OG, SEO et assets
const htmlPages = [
  'index.html',
  'mentions-legales/index.html',
  'cgv/index.html',
  'confidentialite/index.html',
  '404.html'
];

const requiredFiles = [
  ...htmlPages,
  'robots.txt',
  'sitemap.xml',
  '_redirects',
  'favicon.svg',
  'favicon.ico',
  'favicon-32x32.png',
  'apple-touch-icon.png',
  'assets/stack-client-mark.png',
  'assets/atelier24-banner.webp',
  'assets/og-stack.png',
  'assets/t600-frame.png',
  'assets/tour/tour-agenda.png',
  'assets/tour/tour-caisse.png',
  'assets/tour/tour-compta.png',
  'assets/tour/tour-equipe.png',
  'assets/tour/tour-agenda-mobile.png',
  'assets/tour/tour-caisse-mobile.png',
  'assets/tour/tour-compta-mobile.png',
  'assets/tour/tour-equipe-mobile.png'
];

for (const relPath of requiredFiles) {
  const fullPath = path.join(distDir, relPath);
  assert.ok(fs.existsSync(fullPath), `Fichier attendu absent dans dist/ : ${relPath}`);
}

// 5. Verification des liens Connexion ([data-app-link]) sur les 5 pages HTML
for (const page of htmlPages) {
  const html = fs.readFileSync(path.join(distDir, page), 'utf8');
  const appLinks = html.match(/<a\b[^>]*\bdata-app-link\b[^>]*>/gi) || [];
  assert.ok(appLinks.length >= 1, `Aucun lien data-app-link trouve dans dist/${page}`);
  for (const tag of appLinks) {
    const hrefMatch = tag.match(/\bhref="([^"]*)"/i);
    assert.ok(hrefMatch, `Attribut href manquant sur lien data-app-link dans dist/${page}`);
    const href = hrefMatch[1].trim();
    assert.notEqual(href, '', `Lien Connexion vide dans dist/${page}`);
    assert.notEqual(href, '#', `Lien Connexion mort (#) dans dist/${page}`);
    assert.equal(href.includes('app.stack-app.fr'), false, `Lien Connexion pointe encore vers app.stack-app.fr dans dist/${page}`);
    assert.match(href, /^https?:\/\/[^/\s]+/i, `Lien Connexion invalide (${href}) dans dist/${page}`);
  }
}

// 6. Collecte de tous les fichiers texte generes dans dist/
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
assert.ok(textFiles.length >= 7, 'dist/ doit contenir les pages HTML, CSS, JS et fichiers SEO');

// 7. Garde-fous globaux sur tout dist/
const globalForbiddenPatterns = [
  { label: 'Ancienne URL app.stack-app.fr', regex: /app\.stack-app\.fr/i },
  { label: 'Numero de telephone 07 67 43 77 53', regex: /07\s*67\s*43\s*77\s*53|33767437753/i },
  { label: 'Lien WhatsApp', regex: /wa\.me/i },
  { label: 'Lien tel:', regex: /\btel:/i },
  { label: 'Lien sms:', regex: /\bsms:/i },
  { label: 'Planity', regex: /planity/i },
  { label: 'Booksy', regex: /booksy/i },
  { label: 'Sweb', regex: /\bsweb\b/i },
  { label: 'Treatwell', regex: /treatwell/i },
  { label: 'Kiute', regex: /kiute/i },
  { label: 'NF525', regex: /nf\s*525/i },
  { label: 'LNE', regex: /\blne\b/i },
  { label: '286 CGI', regex: /286\s*(,\s*i-3[°o]?\s*bis\s*)?(du\s*)?cgi/i },
  { label: 'Placeholder legal', regex: /\[À COMPLÉTER/i },
  { label: 'Coche 0 SMS', regex: /✓\s*0\s*SMS/i },
  { label: 'Emoji', regex: /\p{Extended_Pictographic}/u }
];

for (const file of textFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const rel = path.relative(distDir, file);
  for (const { label, regex } of globalForbiddenPatterns) {
    assert.equal(
      regex.test(content),
      false,
      `Contenu interdit (${label}) detecte dans dist/${rel}`
    );
  }
}

// 8. Garde-fous specifiques sur dist/index.html (zero Valentin, zero Strasbourg, zero prefixes 01 · / 02 · / 03 ·, zero hotspot + overlay)
const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const indexForbiddenPatterns = [
  { label: 'Valentin', regex: /valentin/i },
  { label: 'Strasbourg', regex: /strasbourg/i },
  { label: 'Maison Eclat', regex: /maison\s+[ée]clat/i },
  { label: '6 rue de la fouchere', regex: /fouchere/i },
  { label: 'Note 3,6', regex: /\b3,6\b/ },
  { label: 'Prefixe 01 ·', regex: /01\s*·/ },
  { label: 'Prefixe 02 ·', regex: /02\s*·/ },
  { label: 'Prefixe 03 ·', regex: /03\s*·/ },
  { label: 'Prefixe 04 ·', regex: /04\s*·/ },
  { label: 'Prefixe 05 ·', regex: /05\s*·/ },
  { label: 'Bouton hotspot + en overlay', regex: /hotspot-pin|data-hotspot-id/i },
  { label: 'Bouton Etape suivante', regex: /Étape suivante/i },
  { label: 'Ancienne carte HTML mobile-ui-preview', regex: /mobile-ui-preview/i }
];

for (const { label, regex } of indexForbiddenPatterns) {
  assert.equal(
    regex.test(indexHtml),
    false,
    `Contenu interdit (${label}) detecte dans dist/index.html`
  );
}

// 8b. Verifier absence de scroll-behavior: smooth global en CSS (previent les accrochages iOS Safari)
const cssFiles = textFiles.filter((f) => /\.css$/i.test(f));
assert.ok(cssFiles.length >= 1, 'Aucun fichier CSS genere dans dist/');
for (const cssFile of cssFiles) {
  const cssContent = fs.readFileSync(cssFile, 'utf8');
  assert.equal(
    /scroll-behavior\s*:\s*smooth/i.test(cssContent),
    false,
    `scroll-behavior: smooth interdit dans ${path.relative(distDir, cssFile)} (conflit inertie iOS)`
  );
}

// 9. Verification Option B, vrai logo, favicons, contact, tarifs exacts et inclusions dans dist/index.html
for (const tariff of ['49,17', '590', '57,50', '690', '82,50', '990']) {
  assert.ok(indexHtml.includes(tariff), `Tarif attendu (${tariff}) absent de dist/index.html`);
}
for (const expected of [
  'contact@stack-app.fr',
  'Tout Essentiel inclus',
  'Tout Pro inclus',
  'SMS en option',
  'id="compta-runway"',
  'id="google-runway"',
  'id="demo-modal"',
  'Réserver une démo',
  'id="modal-demo-form"',
  'id="demo-form"',
  'id="t600-tap-btn"',
  'id="t600-next-bar"',
  'id="roi-breakeven"',
  'id="roi-bar-cost"',
  'id="roi-bar-gain"',
  'Reprise de vos clients incluse',
  'En tête',
  '"@type": "FAQPage"',
  'Instrument Serif',
  'serif-accent',
  'data-apple-reveal',
  'data-plan-card="pro"',
  'closing-sheet',
  'atelier24-banner.webp',
  '24 rue des Archives, 75004 Paris',
  'Shampoing, coupe',
  'Confirmer votre réservation',
  'Chiffrement SSL 256 bits',
  'Avec qui',
  'tour-frame',
  'data-spotlight',
  '/assets/stack-client-mark.png',
  '/favicon.svg',
  '/favicon.ico',
  '/apple-touch-icon.png',
  'rel="canonical" href="https://site.stack-app.fr/"',
  'property="og:url" content="https://site.stack-app.fr/"',
  'property="og:image" content="https://site.stack-app.fr/assets/og-stack.png"'
]) {
  assert.ok(indexHtml.includes(expected), `Element attendu (${expected}) absent de dist/index.html`);
}

// 10. Verification des informations legales obligatoires dans mentions-legales/index.html
const mentionsHtml = fs.readFileSync(path.join(distDir, 'mentions-legales/index.html'), 'utf8');
assert.ok(mentionsHtml.includes('130 737 240 00015'), 'SIRET reel manquant dans mentions-legales');
assert.ok(mentionsHtml.includes('https://site.stack-app.fr'), 'URL vitrine Option B manquante dans mentions-legales');
assert.ok(mentionsHtml.includes('https://stack-app.fr'), 'URL application Option B manquante dans mentions-legales');

// 11. Verification sitemap & robots (Option B)
const robotsTxt = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');
assert.ok(robotsTxt.includes('https://site.stack-app.fr/sitemap.xml'), 'robots.txt doit pointer vers https://site.stack-app.fr/sitemap.xml');

const sitemapXml = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
for (const url of [
  'https://site.stack-app.fr/',
  'https://site.stack-app.fr/mentions-legales/',
  'https://site.stack-app.fr/cgv/',
  'https://site.stack-app.fr/confidentialite/'
]) {
  assert.ok(sitemapXml.includes(`<loc>${url}</loc>`), `URL manquante dans sitemap.xml : ${url}`);
}

console.log('OK — Tous les controles Scrollytelling Studio Option B (vrai logo, favicons, OG 1200x630, 5 pages HTML, 0 app.stack-app.fr, 0 Valentin/Strasbourg/tel sur vitrine, 0 prefixes 01·/02·/03·, tarifs, formatMontantFr) ont reussi.');
