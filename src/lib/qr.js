/**
 * Generateur local 100% deterministe d'un motif QR vectoriel SVG haute nettete (21x21)
 * pour l'ecran d'accueil du T600 Cameleon, sans aucune dependance ni requete externe.
 */

function fnv1aHash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function isFinderModule(r, c, size) {
  const inTopLeft = r < 8 && c < 8;
  const inTopRight = r < 8 && c >= size - 8;
  const inBottomLeft = r >= size - 8 && c < 8;
  return inTopLeft || inTopRight || inBottomLeft;
}

function finderDark(localR, localC) {
  if (localR === 7 || localC === 7) return false;
  if (localR === 0 || localR === 6 || localC === 0 || localC === 6) return true;
  if (localR >= 2 && localR <= 4 && localC >= 2 && localC <= 4) return true;
  return false;
}

/**
 * Retourne un fragment <svg> net et deterministe pour un nom de salon donne.
 *
 * @param {string} seedText
 * @param {{ dark?: string, light?: string }} [colors]
 * @returns {string}
 */
export function buildSalonQrSvg(seedText, { dark = '#0B0B0C', light = '#FFFFFF' } = {}) {
  const size = 21;
  const quiet = 2;
  const total = size + quiet * 2;
  const seed = String(seedText || 'atelier-24').trim().toLowerCase() || 'atelier-24';

  let state = fnv1aHash(seed) || 0x243f6a88;
  const nextBit = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) & 1;
  };

  const rects = [];

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      let darkCell = false;

      if (r < 8 && c < 8) {
        darkCell = finderDark(r, c);
      } else if (r < 8 && c >= size - 8) {
        darkCell = finderDark(r, size - 1 - c);
      } else if (r >= size - 8 && c < 8) {
        darkCell = finderDark(size - 1 - r, c);
      } else if (r === 6 || c === 6) {
        darkCell = (r + c) % 2 === 0;
      } else if (r === size - 8 && c === 8) {
        darkCell = true;
      } else if (!isFinderModule(r, c, size)) {
        const bit = nextBit();
        const mask = ((r * c) % 2 + ((r * c) % 3)) % 2 === 0 ? 1 : 0;
        darkCell = (bit ^ mask) === 1;
      }

      if (darkCell) {
        rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`);
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="QR code de reservation du salon"><rect width="${total}" height="${total}" fill="${light}" rx="1.5"/><g fill="${dark}">${rects.join('')}</g></svg>`;
}
