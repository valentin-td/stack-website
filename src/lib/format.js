/**
 * Formate un montant au format francais garanti identique sur Safari iOS, Chrome et Node
 * sans dependre de Intl.NumberFormat (qui omet le separateur de milliers a 4 chiffres sur iOS).
 * Utilise l'espace insecable standard (\u00A0).
 *
 * @param {number|string} valeur
 * @param {number} [decimales=0]
 * @returns {string}
 */
export function formatMontantFr(valeur, decimales = 0) {
  const num = Number(valeur);
  const safeNum = Number.isFinite(num) ? num : 0;
  const prec = Number.isInteger(decimales) && decimales >= 0 ? decimales : 0;
  const neg = safeNum < 0;
  const fixed = Math.abs(safeNum).toFixed(prec);
  const [intPart, decPart] = fixed.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  const sign = neg && Number(fixed) > 0 ? '-' : '';
  return prec > 0 ? `${sign}${formattedInt},${decPart}` : `${sign}${formattedInt}`;
}

/**
 * Formate un montant en euros avec espace insecable.
 *
 * @param {number|string} valeur
 * @param {number} [decimales=0]
 * @returns {string}
 */
export function formatEuroFr(valeur, decimales = 0) {
  return `${formatMontantFr(valeur, decimales)}\u00A0€`;
}

/**
 * Normalise un numero de telephone francais en 10 chiffres (0XXXXXXXXX).
 *
 * @param {string} raw
 * @returns {string}
 */
export function extractFrenchDigits(raw) {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.startsWith('0033') && digits.length >= 13) {
    digits = `0${digits.slice(4)}`;
  } else if (digits.startsWith('33') && digits.length >= 11) {
    digits = `0${digits.slice(2)}`;
  }
  return digits.slice(0, 10);
}

/**
 * Formate un numero francais en paires separees d'espaces (06 12 34 56 78).
 *
 * @param {string} raw
 * @returns {string}
 */
export function formatPhoneFr(raw) {
  const digits = extractFrenchDigits(raw);
  const groups = digits.match(/.{1,2}/g);
  return groups ? groups.join(' ') : '';
}

/**
 * Verifie si un numero francais comporte exactement 10 chiffres valides (01..09).
 *
 * @param {string} raw
 * @returns {boolean}
 */
export function isValidPhoneFr(raw) {
  const digits = extractFrenchDigits(raw);
  return /^0[1-9]\d{8}$/.test(digits);
}

/**
 * Produit un slug propre pour l'apercu d'URL sur le T600.
 *
 * @param {string} name
 * @returns {string}
 */
export function slugifySalon(name) {
  const normalized = String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28);
  return normalized || 'atelier-24';
}
