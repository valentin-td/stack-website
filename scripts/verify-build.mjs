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

const ogPublicPath = path.join(rootDir, 'public/og-stack-v2.png');
assert.ok(fs.existsSync(ogPublicPath), 'Image OpenGraph manquante : public/og-stack-v2.png');
assert.deepEqual(readPngSize(ogPublicPath), { width: 1200, height: 630 }, 'og-stack-v2.png doit mesurer 1200x630');
assert.ok(fs.statSync(ogPublicPath).size < 300 * 1024, 'og-stack-v2.png doit peser moins de 300 Ko');

const appleTouchPath = path.join(rootDir, 'public/apple-touch-icon.png');
assert.ok(fs.existsSync(appleTouchPath), 'Icone Apple Touch manquante : public/apple-touch-icon.png');
assert.deepEqual(readPngSize(appleTouchPath), { width: 180, height: 180 }, 'apple-touch-icon.png doit mesurer 180x180');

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
  'og-stack-v2.png',
  'og-stack.png',
  'assets/stack-client-mark.png',
  'assets/stack-client-mark.webp',
  'assets/atelier24-banner.webp',
  'assets/team/camille.webp',
  'assets/team/lucas.webp',
  'assets/team/sarah.webp',
  'assets/og-stack.png',
  'assets/t600-frame.png',
  'images/app/agenda-desktop.webp',
  'images/app/caisse-desktop.webp',
  'images/app/equipe-desktop.webp',
  'images/app/compta-desktop.webp'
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
  { label: 'Scellement art', regex: /scellement\s+art/i },
  { label: 'Sci Kleber', regex: /kl[ée]ber/i },
  { label: 'Fond de caisse 17436', regex: /17\s*436/ },
  { label: 'Dates de Noel 2026', regex: /2[56]\/12\/2026/ },
  { label: 'Telephones clients captures', regex: /0698765432|0633445566/ },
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
  { label: 'Controle Fiscal', regex: /contr[ôo]le\s+fiscal/i },
  { label: 'Note 4,0 / 5', regex: /4,0\s*\/\s*5/ },
  { label: 'Date 25 Dec', regex: /25\s*d[ée]c/i },
  { label: 'Bouton Desactiver le compte', regex: /d[ée]sactiver\s+le\s+compte/i },
  { label: 'Ancienne capture PNG tour', regex: /tour-(agenda|caisse|compta|equipe)\.png/i },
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
  'id="panel-agenda"',
  'id="panel-caisse"',
  'id="panel-compta"',
  'id="panel-equipe"',
  'id="tour-module-summary"',
  'ui-cal-allday-row',
  'data-capture-slot="agenda"',
  'ui-agenda-view',
  'ui-caisse-view',
  'ui-compta-view',
  'data-capture-slot="equipe"',
  'Nouveau Rendez-vous',
  'Clôture de Caisse',
  'data-spotlight',
  '/assets/stack-client-mark.webp',
  '/favicon.svg',
  '/favicon.ico',
  '/apple-touch-icon.png',
  '"@type": "AggregateOffer"',
  '"lowPrice": "49.17"',
  '"highPrice": "99.00"',
  'rel="canonical" href="https://site.stack-app.fr/"',
  'property="og:url" content="https://site.stack-app.fr/"',
  'property="og:title" content="STACK — Logiciel de caisse et gestion pour salons de coiffure"',
  'property="og:image" content="https://site.stack-app.fr/og-stack-v2.png"',
  'name="twitter:image" content="https://site.stack-app.fr/og-stack-v2.png"'
]) {
  assert.ok(indexHtml.includes(expected), `Element attendu (${expected}) absent de dist/index.html`);
}

// 10. Verification des informations legales obligatoires dans mentions-legales/index.html
const mentionsHtml = fs.readFileSync(path.join(distDir, 'mentions-legales/index.html'), 'utf8');
assert.ok(mentionsHtml.includes('130 737 240 00015'), 'SIRET reel manquant dans mentions-legales');
assert.ok(mentionsHtml.includes('https://site.stack-app.fr'), 'URL vitrine Option B manquante dans mentions-legales');
assert.ok(mentionsHtml.includes('https://stack-app.fr'), 'URL application Option B manquante dans mentions-legales');

// 11. Verification sitemap, robots & SEO technique (Option B)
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
assert.ok(sitemapXml.includes('<lastmod>'), 'sitemap.xml doit contenir des balises <lastmod>');

// Verification JSON-LD valide et balises SEO uniques sur les 4 pages publiques
const publicPages = [
  { file: 'index.html', canonical: 'https://site.stack-app.fr/' },
  { file: 'mentions-legales/index.html', canonical: 'https://site.stack-app.fr/mentions-legales/' },
  { file: 'cgv/index.html', canonical: 'https://site.stack-app.fr/cgv/' },
  { file: 'confidentialite/index.html', canonical: 'https://site.stack-app.fr/confidentialite/' }
];
const seenTitles = new Set();
const seenDescs = new Set();
for (const { file, canonical } of publicPages) {
  const html = fs.readFileSync(path.join(distDir, file), 'utf8');
  assert.ok(/<html\s+lang="fr"/i.test(html), `lang="fr" manquant dans dist/${file}`);
  assert.ok(html.includes('<meta name="robots" content="index, follow">'), `meta robots manquant dans dist/${file}`);
  assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`), `canonical exact manquant dans dist/${file}`);
  const t = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim();
  const d = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i)?.[1]?.trim();
  assert.ok(t && t.length >= 15 && t.length <= 75, `title hors plage SEO (${t?.length}) dans dist/${file}`);
  assert.ok(d && d.length >= 80 && d.length <= 165, `meta description hors plage SEO (${d?.length}) dans dist/${file}`);
  assert.equal(seenTitles.has(t), false, `title en doublon dans dist/${file}`);
  assert.equal(seenDescs.has(d), false, `meta description en doublon dans dist/${file}`);
  seenTitles.add(t);
  seenDescs.add(d);
}
const h1Matches = indexHtml.match(/<h1\b/gi) || [];
assert.equal(h1Matches.length, 1, `dist/index.html doit contenir exactement 1 <h1> (trouve ${h1Matches.length})`);
const jsonLdMatches = [...indexHtml.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
assert.ok(jsonLdMatches.length >= 2, 'index.html doit contenir au moins 2 blocs JSON-LD');
for (const m of jsonLdMatches) {
  assert.doesNotThrow(() => JSON.parse(m[1]), 'JSON-LD invalide dans dist/index.html');
}

console.log('OK — Tous les controles Scrollytelling Studio Option B (vrai logo, favicons, OG 1200x630, 5 pages HTML, 0 app.stack-app.fr, 0 Valentin/Strasbourg/tel sur vitrine, 0 prefixes 01·/02·/03·, tarifs, formatMontantFr, SEO/JSON-LD) ont reussi.');
