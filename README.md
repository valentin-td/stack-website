# STACK — Site vitrine statique (`site.stack-app.fr`)

Site vitrine officiel 100 % statique (Vite Vanilla JS Multi-Page App) produisant un dossier `dist/` léger et pré-rendu pour **Render Static Site** (Option B : site sur `https://site.stack-app.fr`, application sur `https://stack-app.fr`).

## Développement local

```bash
npm install
npm run dev
```

## Build & Vérification

```bash
npm run build
npm test
```

## Variables d'environnement (`.env.example`)

- `VITE_APP_URL=https://stack-app.fr` — Lien `Connexion` (injecté au build et au runtime)
- `VITE_API_URL=https://stack-app.fr` — Base URL pour `POST /api/public/site/demo-request`

## Visuels réels optionnels (Section « Pourquoi j'ai bâti STACK »)

- `public/assets/founder.jpg` — Photo portrait/atelier réelle (remplace automatiquement la carte monogramme si déposée)
- `public/assets/t600-counter.jpg` — Photo réelle du T600 posé au comptoir (remplace le rendu châssis dans la carte atelier si déposée)

## Configuration Render Static Site

- **Build Command :** `npm ci && npm run build`
- **Publish Directory :** `dist`
- **Redirects / Rewrites (voir `public/_redirects`) :**
  - Source `/apercu/*` → Destination `https://stack-app.fr/apercu/:splat` → Action `Redirect (302)`
  - Source `/login` → Destination `https://stack-app.fr/` → Action `Redirect (302)`
