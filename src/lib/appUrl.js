export const DEFAULT_APP_URL = 'https://stack-app.fr';

/**
 * Normalise une URL d'application ou d'API (ajoute https:// si absent,
 * retire le slash final, valide le protocole et retombe sur le fallback
 * uniquement si la valeur est vide ou invalide).
 *
 * @param {string|undefined|null} raw
 * @param {string} [fallback]
 * @returns {string}
 */
export function normalizeExternalUrl(raw, fallback = DEFAULT_APP_URL) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return fallback;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return fallback;
    }
    return parsed.href.replace(/\/+$/, '');
  } catch {
    return fallback;
  }
}

/**
 * Retourne l'URL normalisee de l'application STACK (VITE_APP_URL).
 * @returns {string}
 */
export function getAppUrl() {
  return normalizeExternalUrl(import.meta.env.VITE_APP_URL, DEFAULT_APP_URL);
}

/**
 * Retourne la base URL normalisee de l'API publique STACK (VITE_API_URL).
 * @returns {string}
 */
export function getApiUrl() {
  return normalizeExternalUrl(import.meta.env.VITE_API_URL, DEFAULT_APP_URL);
}

/**
 * Retourne l'URL optionnelle du simulateur public (VITE_DEMO_URL) ou chaine vide si non definie.
 * @returns {string}
 */
export function getDemoUrl() {
  const raw = String(import.meta.env.VITE_DEMO_URL || '').trim();
  if (!raw) return '';
  return normalizeExternalUrl(raw, '');
}

/**
 * Met a jour tous les liens Connexion ([data-app-link]) sur la page courante.
 * Garantit un href absolu valide et target="_self" sans jamais casser les liens.
 */
export function bindAppLinks(root = document) {
  const appUrl = getAppUrl();
  root.querySelectorAll('[data-app-link]').forEach((el) => {
    const subPath = String(el.dataset.appPath || '').trim();
    const fullUrl = subPath ? `${appUrl}${subPath.startsWith('/') ? subPath : `/${subPath}`}` : appUrl;
    el.setAttribute('href', fullUrl);
    if (!el.getAttribute('target')) {
      el.setAttribute('target', '_self');
    }
  });
}
