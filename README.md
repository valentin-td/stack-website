# STACK — Site vitrine statique (`stack-app.fr`)

Site vitrine officiel 100 % statique (Vite Vanilla JS Multi-Page App) produisant un dossier `dist/` léger et pré-rendu pour **Render Static Site**.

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

- `VITE_APP_URL=https://app.stack-app.fr` — Lien `Connexion`
- `VITE_API_URL=https://app.stack-app.fr` — Base URL pour `POST /api/public/site/demo-request`

## Configuration Render Static Site

- **Build Command :** `npm ci && npm run build`
- **Publish Directory :** `dist`
- **Redirects / Rewrites (voir `public/_redirects`) :**
  - Source `/apercu/*` → Destination `https://app.stack-app.fr/apercu/:splat` → Action `Redirect (302)`
  - Source `/login` → Destination `https://app.stack-app.fr/` → Action `Redirect (302)`
