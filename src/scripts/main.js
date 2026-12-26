import {
  formatMontantFr,
  formatEuroFr,
  formatPhoneFr,
  isValidPhoneFr
} from '../lib/format.js';
import { bindAppLinks, getApiUrl, getDemoUrl } from '../lib/appUrl.js';

const API_URL = getApiUrl();
const DEFAULT_SALON_NAME = 'Atelier 24';

const COMPTA_STEPS = [
  {
    time: '21:45 · Avant',
    title: 'Fini les soirées à recompter et pointer',
    desc: 'Entre tickets TPE, acomptes et espèces, vérifier la caisse mangeait votre soirée. STACK relie chaque encaissement à la source.'
  },
  {
    time: '19:30 · Clôture Z',
    title: 'Les trois flux tombent juste sur 0,00\u00A0€ d’écart',
    desc: 'Carte bancaire, acomptes en ligne et espèces se réconcilient en direct. Un tap suffit pour valider la clôture sans calculatrice.'
  },
  {
    time: '1er du mois · 08:00',
    title: 'Votre comptable reçoit tout sans que vous y pensiez',
    desc: 'Chaque début de mois, bilan PDF et export FEC partent seuls vers votre cabinet comptable. Rien à télécharger, rien à oublier.'
  }
];

const GOOGLE_STEPS = [
  {
    time: 'Départ · 5e position',
    title: 'Des clients ravis qui oublient de laisser un avis',
    desc: 'La majorité de vos clients sortent enchantés mais n’ouvrent jamais Google chez eux. Votre fiche reste sous-exposée.',
    rank: 5,
    rankLabel: '5e position',
    rating: 4.3,
    reviews: 34,
    targetSlot: 4,
    anonSlots: [0, 1, 2, 3],
    anonRanks: [1, 2, 3, 4],
    mode: 'rank'
  },
  {
    time: 'Progression · 2e position',
    title: 'Les avis récents font grimper votre note chaque semaine',
    desc: 'En prenant le pouls juste après l’encaissement, votre volume d’avis authentiques décolle et vous dépassez les fiches voisines.',
    rank: 2,
    rankLabel: '2e position',
    rating: 4.7,
    reviews: 112,
    targetSlot: 1,
    anonSlots: [0, 2, 3, 4],
    anonRanks: [1, 3, 4, 5],
    mode: 'rank'
  },
  {
    time: 'En tête · 1re position',
    title: 'Votre salon passe en haut des recherches locales',
    desc: 'Note solide et avis récents en continu : vous captez les nouveaux clients du quartier directement depuis Google, sans commission.',
    rank: 1,
    rankLabel: '1re position',
    rating: 4.9,
    reviews: 186,
    targetSlot: 0,
    anonSlots: [1, 2, 3, 4],
    anonRanks: [2, 3, 4, 5],
    mode: 'rank'
  },
  {
    time: 'Écoute à chaud',
    title: 'Un dialogue direct avec chaque client qui sort du fauteuil',
    desc: 'Les clients ravis publient sur Google en 1 tap. Un client mitigé accède à un retour privé pour rattraper la relation en interne.',
    rank: 1,
    rankLabel: '1re position',
    rating: 4.9,
    reviews: 186,
    targetSlot: 0,
    anonSlots: [1, 2, 3, 4],
    anonRanks: [2, 3, 4, 5],
    mode: 'loop'
  }
];

const TOUR_SCREENS = [
  {
    key: 'agenda',
    windowTitle: 'STACK — Agenda',
    highlights: [
      '<strong>Vue par collaborateur\u00A0:</strong> filtrez votre équipe en un tap ou bloquez une absence.',
      '<strong>Acomptes anti-lapin\u00A0:</strong> chaque réservation en ligne sécurisée verrouille le créneau.',
      '<strong>Rappels SMS automatiques\u00A0:</strong> envoyés 24\u00A0h avant sous le nom de votre salon.'
    ]
  },
  {
    key: 'caisse',
    windowTitle: 'STACK — Caisse',
    highlights: [
      '<strong>Acompte déjà déduit\u00A0:</strong> le reste à payer exact part sur le T600 en un tap.',
      '<strong>Revente produits &amp; stocks\u00A0:</strong> ajoutez un soin, le stock se met à jour seul.',
      '<strong>Tickets &amp; fidélité\u00A0:</strong> historique client et cartes cadeaux synchronisés.'
    ]
  },
  {
    key: 'compta',
    windowTitle: 'STACK — Comptabilité',
    highlights: [
      '<strong>Clôture Z à 0,00\u00A0€ d’écart\u00A0:</strong> CB, acomptes et espèces rapprochés sans tableur.',
      '<strong>Pilotage en direct\u00A0:</strong> chiffre d’affaires, dépenses et marge visibles à l’instant.',
      '<strong>Envoi comptable auto\u00A0:</strong> bilan PDF + export FEC transmis chaque 1er à 08:00.'
    ]
  },
  {
    key: 'equipe',
    windowTitle: 'STACK — Équipe',
    highlights: [
      '<strong>Performances individuelles\u00A0:</strong> suivez CA prestations et revente par collaborateur.',
      '<strong>Primes &amp; export paie\u00A0:</strong> calcul automatique sans feuille Excel en fin de mois.',
      '<strong>Accès PIN dédiés\u00A0:</strong> droits sur-mesure, absences et pointeuse en Premium.'
    ]
  }
];

const PRICING_DATA = {
  annuel: {
    essentiel: {
      price: formatMontantFr(49.17, 2),
      unit: '\u00A0€/mois',
      subline: `Facturé ${formatEuroFr(590)}/an en une fois`
    },
    pro: {
      price: formatMontantFr(57.5, 2),
      unit: '\u00A0€/mois',
      subline: `Facturé ${formatEuroFr(690)}/an · 2 mois offerts`
    },
    premium: {
      price: formatMontantFr(82.5, 2),
      unit: '\u00A0€/mois',
      subline: `Facturé ${formatEuroFr(990)}/an · 2 mois offerts`
    }
  },
  mensuel: {
    essentiel: {
      price: formatMontantFr(49.17, 2),
      unit: '\u00A0€/mois',
      subline: `Facturation annuelle uniquement · ${formatEuroFr(590)}/an`
    },
    pro: {
      price: formatMontantFr(69, 0),
      unit: '\u00A0€/mois',
      subline: 'Facturation mensuelle · Engagement 12 mois'
    },
    premium: {
      price: formatMontantFr(99, 0),
      unit: '\u00A0€/mois',
      subline: 'Facturation mensuelle · Engagement 12 mois'
    }
  }
};

const PLAN_LABELS = {
  essentiel: 'Essentiel',
  pro: 'Pro',
  premium: 'Premium'
};

const appState = {
  activeTourIndex: 0,
  billingMode: 'annuel',
  selectedPlan: null,
  updateRoiUi: null,
  renderModalPlanBar: null,
  openDemoModal: null,
  applyBilling: null
};

const scrollSyncers = [];
let stableViewportWidth = window.innerWidth || 390;
let stableViewportHeight = window.innerHeight || 800;
const widthResizeCallbacks = [];

function onWidthResize(cb) {
  if (typeof cb === 'function') widthResizeCallbacks.push(cb);
}

function initStableViewportWatcher() {
  const handleResize = (force = false) => {
    const curW = window.innerWidth || stableViewportWidth;
    if (!force && Math.abs(curW - stableViewportWidth) <= 2) {
      // Ignore les simples variations verticales de la barre d'adresse iOS Safari
      return;
    }
    stableViewportWidth = curW;
    stableViewportHeight = window.innerHeight || stableViewportHeight;
    widthResizeCallbacks.forEach((cb) => cb());
  };
  window.addEventListener('resize', () => handleResize(false), { passive: true });
  window.addEventListener('orientationchange', () => {
    window.setTimeout(() => handleResize(true), 120);
  }, { passive: true });
}

function safeFocus(el) {
  if (!el || typeof el.focus !== 'function') return;
  try {
    el.focus({ preventScroll: true });
  } catch {
    el.focus();
  }
}

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isDesktopSplit() {
  return window.innerWidth >= 1024;
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function computeInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'A2';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function bindImageFallbacks() {
  document.querySelectorAll('img[data-fallback-parent]').forEach((img) => {
    const markFallback = () => {
      const target = img.closest(img.dataset.fallbackParent);
      if (target) target.classList.add('is-fallback');
    };
    img.addEventListener('error', markFallback);
    if (img.complete && img.naturalWidth === 0) markFallback();
  });
}

/* Scroll fluide uniquement au clic sur ancre (zéro scroll-behavior: smooth sur html) */
function initSmoothAnchors() {
  document.querySelectorAll('a[data-smooth-anchor]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href') || '';
      if (!href.startsWith('#')) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const top = Math.max(0, target.getBoundingClientRect().top + (window.scrollY || 0) - 72);
      window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });
  });
}

/* Lien optionnel vers futur simulateur public via VITE_DEMO_URL (masqué par défaut) */
function initOptionalDemoLink() {
  const demoUrl = getDemoUrl();
  const link = document.getElementById('optional-demo-link');
  if (!link) return;
  if (demoUrl) {
    link.href = demoUrl;
    link.hidden = false;
  } else {
    link.hidden = true;
  }
}

/* Reflet lumineux directionnel sur T600 & carte Pro (desktop uniquement) */
function initDesktopSpotlights() {
  if (prefersReducedMotion()) return;
  if (!window.matchMedia || !window.matchMedia('(hover: hover)').matches) return;
  document.querySelectorAll('[data-spotlight]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
      card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
    });
  });
}

/* --------------------------------------------------------------------------
   ACTE 1 — Masquage double bouton Hero / Navbar + micro-animation Hero
   -------------------------------------------------------------------------- */
function initHeroVisibilityAndIntro() {
  const heroCta = document.getElementById('hero-cta-primary');
  if (heroCta && typeof window.IntersectionObserver === 'function') {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          document.body.classList.toggle('hero-cta-visible', entry.isIntersecting);
        });
      },
      { threshold: 0.15 }
    );
    io.observe(heroCta);
  } else {
    document.body.classList.remove('hero-cta-visible');
  }

  const heroGap = document.getElementById('hero-gap-figure');
  if (heroGap && !prefersReducedMotion()) {
    const finalLabel = `${formatEuroFr(0, 2)} d'écart`;
    const startVal = 18.4;
    const duration = 360;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      if (p >= 1) {
        heroGap.textContent = finalLabel;
        return;
      }
      const eased = 1 - Math.pow(1 - p, 3);
      const val = startVal * (1 - eased);
      heroGap.textContent = `${formatEuroFr(val < 0.05 ? 0 : val, 2)} d'écart`;
      window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  }
}

/* --------------------------------------------------------------------------
   Moteur Scroll 60 fps (passive: true + rAF)
   -------------------------------------------------------------------------- */
function initScrollEngine() {
  const progressBar = document.getElementById('scroll-progress-bar');
  const navLinks = Array.from(document.querySelectorAll('[data-nav-section]'));
  const sections = navLinks
    .map((link) => ({
      id: link.dataset.navSection,
      link,
      el: document.getElementById(link.dataset.navSection)
    }))
    .filter((entry) => entry.el);

  const heroCards = Array.from(document.querySelectorAll('[data-parallax]'));
  const watermark = document.getElementById('footer-watermark');

  let ticking = false;

  function frame() {
    ticking = false;
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const vh = isDesktopSplit() ? (window.innerHeight || stableViewportHeight) : stableViewportHeight;
    const maxScroll = document.documentElement.scrollHeight - vh;

    if (progressBar && maxScroll > 0) {
      progressBar.style.transform = `scaleX(${clamp(scrollY / maxScroll, 0, 1).toFixed(4)})`;
    }

    const offset = scrollY + 160;
    let activeId = null;
    for (const sec of sections) {
      if (offset >= sec.el.offsetTop && offset < sec.el.offsetTop + sec.el.offsetHeight) {
        activeId = sec.id;
        break;
      }
    }
    sections.forEach((sec) => {
      sec.link.classList.toggle('is-active', sec.id === activeId);
      if (sec.id === activeId) sec.link.setAttribute('aria-current', 'true');
      else sec.link.removeAttribute('aria-current');
    });

    if (!prefersReducedMotion() && isDesktopSplit() && scrollY < 900) {
      heroCards.forEach((card) => {
        const speed = Number(card.dataset.parallax) || 0;
        card.style.transform = `translate3d(0, ${Math.round(scrollY * speed * -0.22)}px, 0)`;
      });
    } else if (heroCards.length > 0) {
      heroCards.forEach((card) => {
        if (card.style.transform) card.style.transform = '';
      });
    }

    if (watermark && !prefersReducedMotion()) {
      const rect = watermark.getBoundingClientRect();
      const vis = clamp((vh - rect.top) / 260, 0, 1);
      watermark.style.transform = `translate3d(0, ${Math.round((1 - vis) * 14)}px, 0)`;
    }

    if (!prefersReducedMotion()) {
      scrollSyncers.forEach((sync) => sync());
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(frame);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onWidthResize(onScroll);
  frame();
}

function initMobileNav() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  const backdrop = document.getElementById('mobile-nav-backdrop');
  if (!toggleBtn || !drawer) return;

  function closeDrawer() {
    drawer.hidden = true;
    if (backdrop) backdrop.hidden = true;
    document.body.classList.remove('mobile-nav-open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-label', 'Ouvrir le menu de navigation');
  }

  function openDrawer() {
    drawer.hidden = false;
    if (backdrop) backdrop.hidden = false;
    document.body.classList.add('mobile-nav-open');
    toggleBtn.setAttribute('aria-expanded', 'true');
    toggleBtn.setAttribute('aria-label', 'Fermer le menu de navigation');
  }

  toggleBtn.addEventListener('click', () => {
    if (drawer.hidden) openDrawer();
    else closeDrawer();
  });

  if (backdrop) backdrop.addEventListener('click', closeDrawer);
  drawer.querySelectorAll('a, button').forEach((el) => el.addEventListener('click', closeDrawer));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) {
      closeDrawer();
      safeFocus(toggleBtn);
    }
  });

  onWidthResize(() => {
    if (window.innerWidth >= 768 && !drawer.hidden) closeDrawer();
  });
}

/* Effet Apple : révélation progressive de texte au scroll + titres masqués */
function initAppleTextReveal() {
  const headings = Array.from(document.querySelectorAll('.heading-reveal'));
  if (prefersReducedMotion() || typeof window.IntersectionObserver !== 'function') {
    headings.forEach((h) => h.classList.add('is-revealed'));
  } else {
    const hIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            hIo.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    headings.forEach((h) => hIo.observe(h));
  }

  const blocks = Array.from(document.querySelectorAll('[data-apple-reveal]'));
  if (blocks.length === 0 || prefersReducedMotion()) return;

  const entries = blocks
    .map((el) => {
      const rawText = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!rawText) return null;
      el.setAttribute('aria-label', rawText);
      const words = rawText.split(' ');
      const frag = document.createDocumentFragment();
      const spans = words.map((word, idx) => {
        const span = document.createElement('span');
        span.className = 'apple-word';
        span.setAttribute('aria-hidden', 'true');
        span.textContent = idx < words.length - 1 ? `${word} ` : word;
        frag.appendChild(span);
        return span;
      });
      el.textContent = '';
      el.appendChild(frag);
      return { el, spans };
    })
    .filter(Boolean);

  function syncAppleWords() {
    const vh = isDesktopSplit() ? (window.innerHeight || stableViewportHeight) : stableViewportHeight;
    entries.forEach(({ el, spans }) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > vh + 80) {
        spans.forEach((s) => { s.style.opacity = '0.16'; });
        return;
      }
      if (rect.bottom < -80) {
        spans.forEach((s) => { s.style.opacity = '1'; });
        return;
      }
      // Démarre dès l'entrée (96% vh) et atteint 100% net dès ~62% de la hauteur d'écran
      const startY = vh * 0.96;
      const endY = vh * 0.62;
      const progress = clamp((startY - rect.top) / Math.max(88, startY - endY), 0, 1);
      const total = spans.length;
      const spread = 0.24;
      for (let i = 0; i < total; i += 1) {
        const wordStart = (i / total) * (1 - spread);
        const local = clamp((progress - wordStart) / spread, 0, 1);
        spans[i].style.opacity = (0.18 + local * 0.82).toFixed(3);
      }
    });
  }

  scrollSyncers.push(syncAppleWords);
  syncAppleWords();
}

/* Contrôleur hybride : 2 colonnes PC (>= 1024px) / piste svh mobile calée sur sticky top: 68px */
function bindHybridScrolly({ runwayEl, chapters, progressEl, stepCount, thresholds, onStep }) {
  if (!runwayEl) return { jumpToStep: () => {} };
  let manualLockUntil = 0;

  function resolveStep(progress) {
    for (let i = 0; i < thresholds.length; i += 1) {
      if (progress < thresholds[i]) return i;
    }
    return stepCount - 1;
  }

  function syncFromScroll() {
    if (Date.now() < manualLockUntil) return;
    const rect = runwayEl.getBoundingClientRect();
    const vh = isDesktopSplit() ? (window.innerHeight || stableViewportHeight) : stableViewportHeight;

    if (isDesktopSplit() && chapters.length === stepCount) {
      if (rect.bottom < 0 || rect.top > vh) return;
      const focusY = vh * 0.42;
      let bestIdx = 0;
      let bestDist = Infinity;
      chapters.forEach((ch, idx) => {
        const cr = ch.getBoundingClientRect();
        const dist = Math.abs((cr.top + cr.height * 0.5) - focusY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      const scrollable = Math.max(1, runwayEl.offsetHeight - vh);
      const progress = clamp((68 - rect.top) / scrollable, 0, 1);
      if (progressEl) {
        progressEl.style.transform = `scaleX(${Math.max(0.05, progress).toFixed(4)})`;
      }
      onStep(bestIdx);
      return;
    }

    // Mode Mobile / Tablette (< 1024px) : vh figé contre les resizes barre d'adresse iOS Safari
    const scrollable = Math.max(1, runwayEl.offsetHeight - vh);
    const progress = clamp((68 - rect.top) / scrollable, 0, 1);
    if (progressEl) {
      progressEl.style.transform = `scaleX(${Math.max(0.04, progress).toFixed(4)})`;
    }
    onStep(resolveStep(progress));
  }

  function jumpToStep(idx) {
    const target = clamp(Number(idx) || 0, 0, stepCount - 1);
    const vh = isDesktopSplit() ? (window.innerHeight || stableViewportHeight) : stableViewportHeight;
    if (prefersReducedMotion()) {
      onStep(target);
      if (progressEl) progressEl.style.transform = `scaleX(${((target + 1) / stepCount).toFixed(4)})`;
      return;
    }

    if (isDesktopSplit() && chapters[target]) {
      manualLockUntil = Date.now() + 700;
      onStep(target);
      if (progressEl) progressEl.style.transform = `scaleX(${((target + 1) / stepCount).toFixed(4)})`;
      const cr = chapters[target].getBoundingClientRect();
      const targetY = Math.max(0, Math.round(cr.top + (window.scrollY || 0) - vh * 0.32));
      window.scrollTo({ top: targetY, behavior: 'smooth' });
      return;
    }

    manualLockUntil = Date.now() + 650;
    onStep(target);
    const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
    const runwayTop = runwayEl.getBoundingClientRect().top + scrollY;
    const scrollable = Math.max(1, runwayEl.offsetHeight - vh);
    const prevBound = target === 0 ? 0 : thresholds[target - 1];
    const nextBound = target === stepCount - 1 ? 1 : thresholds[target];
    const midProgress = (prevBound + nextBound) * 0.5;
    if (progressEl) progressEl.style.transform = `scaleX(${Math.max(0.04, midProgress).toFixed(4)})`;
    const targetY = Math.max(0, Math.round(runwayTop - 68 + midProgress * scrollable));
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }

  scrollSyncers.push(syncFromScroll);
  return { jumpToStep, syncFromScroll };
}

/* --------------------------------------------------------------------------
   ACTE 2 — Comptabilité automatisée (3 étapes, atterrissage garanti 0,00 € <= 300ms)
   -------------------------------------------------------------------------- */
function initComptaScrolly() {
  const runwayEl = document.getElementById('compta-runway');
  const chapters = Array.from(document.querySelectorAll('[data-compta-chapter]'));
  const progressFill = document.getElementById('compta-progress-fill');
  const scenes = Array.from(document.querySelectorAll('[data-compta-scene]'));
  const dotBtns = Array.from(document.querySelectorAll('[data-compta-goto]'));
  const gapEl = document.getElementById('compta-gap-counter');

  const stepTimeEl = document.getElementById('compta-step-time');
  const stepTitleEl = document.getElementById('compta-step-title');
  const stepDescEl = document.getElementById('compta-step-desc');
  const stepCountEl = document.getElementById('compta-step-count');

  if (!runwayEl || scenes.length === 0) return;

  const amtMap = {
    'compta-total': formatEuroFr(1250, 2),
    'compta-cb': formatEuroFr(850, 2),
    'compta-acompte': formatEuroFr(262.5, 2),
    'compta-especes': formatEuroFr(137.5, 2)
  };
  Object.entries(amtMap).forEach(([id, txt]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  });

  let activeStep = -1;
  let counterRaf = null;
  let counterGuard = null;
  let animRunId = 0;

  function cancelGapAnim() {
    animRunId += 1;
    if (counterRaf) {
      window.cancelAnimationFrame(counterRaf);
      counterRaf = null;
    }
    if (counterGuard) {
      window.clearTimeout(counterGuard);
      counterGuard = null;
    }
    if (gapEl) {
      gapEl.textContent = `${formatEuroFr(0, 2)} d'écart`;
    }
  }

  function animateGapToZero() {
    cancelGapAnim();
    if (!gapEl) return;
    const finalLabel = `${formatEuroFr(0, 2)} d'écart`;
    // Sur mobile ou prefers-reduced-motion : affichage instantané 0,00 € garanti (jamais figé à une valeur intermédiaire)
    if (prefersReducedMotion() || !isDesktopSplit()) {
      gapEl.textContent = finalLabel;
      return;
    }
    const runId = animRunId;
    const startVal = 28.4;
    const duration = 160;
    const t0 = performance.now();
    const tick = (now) => {
      if (runId !== animRunId) return;
      const p = Math.min(1, (now - t0) / duration);
      if (p >= 1) {
        gapEl.textContent = finalLabel;
        counterRaf = null;
        return;
      }
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = startVal * (1 - eased);
      gapEl.textContent = `${formatEuroFr(cur < 0.05 ? 0 : cur, 2)} d'écart`;
      counterRaf = window.requestAnimationFrame(tick);
    };
    counterRaf = window.requestAnimationFrame(tick);
    counterGuard = window.setTimeout(() => {
      if (runId === animRunId) {
        if (counterRaf) window.cancelAnimationFrame(counterRaf);
        counterRaf = null;
        gapEl.textContent = finalLabel;
      }
    }, duration + 20);
  }

  function setStep(idx) {
    const target = clamp(Number(idx) || 0, 0, COMPTA_STEPS.length - 1);
    if (target === activeStep) return;
    const dirClass = target >= activeStep ? 'scene-dir-next' : 'scene-dir-prev';
    activeStep = target;

    cancelGapAnim();

    chapters.forEach((ch) => {
      ch.classList.toggle('is-active', Number(ch.dataset.comptaChapter) === target);
    });
    scenes.forEach((sc) => {
      const show = Number(sc.dataset.comptaScene) === target;
      sc.hidden = !show;
      sc.classList.remove('scene-dir-next', 'scene-dir-prev');
      if (show && !prefersReducedMotion()) {
        void sc.offsetWidth;
        sc.classList.add(dirClass);
      }
    });
    dotBtns.forEach((btn) => {
      btn.setAttribute('aria-selected', Number(btn.dataset.comptaGoto) === target ? 'true' : 'false');
    });

    const meta = COMPTA_STEPS[target];
    if (stepTimeEl) stepTimeEl.textContent = meta.time;
    if (stepTitleEl) stepTitleEl.textContent = meta.title;
    if (stepDescEl) stepDescEl.textContent = meta.desc;
    if (stepCountEl) stepCountEl.textContent = `${target + 1} / ${COMPTA_STEPS.length}`;

    if (target === 1) {
      animateGapToZero();
    }
  }

  const controller = bindHybridScrolly({
    runwayEl,
    chapters,
    progressEl: progressFill,
    stepCount: 3,
    thresholds: [0.22, 0.62],
    onStep: setStep
  });

  dotBtns.forEach((btn) => btn.addEventListener('click', () => controller.jumpToStep(btn.dataset.comptaGoto)));
  chapters.forEach((ch) => ch.addEventListener('click', () => controller.jumpToStep(ch.dataset.comptaChapter)));

  setStep(0);
  if (prefersReducedMotion() && progressFill) {
    progressFill.style.transform = 'scaleX(0.3333)';
  }
}

/* --------------------------------------------------------------------------
   ACTE 3 — Visibilité locale Google (4 étapes strictes, 0 valeur bloquée)
   -------------------------------------------------------------------------- */
function initGoogleScrolly() {
  const runwayEl = document.getElementById('google-runway');
  const chapters = Array.from(document.querySelectorAll('[data-google-chapter]'));
  const progressFill = document.getElementById('google-progress-fill');
  const dotBtns = Array.from(document.querySelectorAll('[data-google-goto]'));
  const rankView = document.getElementById('google-rank-view');
  const loopView = document.getElementById('google-loop-view');

  const profileCard = document.getElementById('google-profile-card');
  const scoreNum = document.getElementById('google-score-num');
  const starsFill = document.getElementById('google-stars-fill');
  const reviewsCount = document.getElementById('google-reviews-count');
  const rankPill = document.getElementById('google-rank-pill');
  const movingRow = document.getElementById('google-moving-row');
  const rowPos = document.getElementById('google-row-pos');
  const rowRating = document.getElementById('google-row-rating');
  const anonRows = Array.from(document.querySelectorAll('[data-anon-row]'));

  const stepTimeEl = document.getElementById('google-step-time');
  const stepTitleEl = document.getElementById('google-step-title');
  const stepDescEl = document.getElementById('google-step-desc');
  const stepCountEl = document.getElementById('google-step-count');

  if (!runwayEl || !rankView || !loopView) return;

  let activeStep = -1;
  let curRating = 4.3;
  let curReviews = 34;
  let scoreRaf = null;
  let scoreGuard = null;
  let animRunId = 0;

  function getRowHeight() {
    return window.innerWidth < 1024 ? 39 : 43;
  }

  function applyRankChrome(state) {
    if (rankPill) {
      rankPill.textContent = state.rankLabel;
      rankPill.classList.toggle('is-first', state.rank === 1);
    }
    if (profileCard) {
      profileCard.classList.toggle('is-winner', state.rank === 1);
    }
    if (rowPos) rowPos.textContent = `#${state.rank}`;
  }

  function applyScoreNumbers(ratingVal, reviewsVal) {
    const ratingStr = formatMontantFr(ratingVal, 1);
    if (scoreNum) scoreNum.textContent = ratingStr;
    if (starsFill) starsFill.style.width = `${(ratingVal / 5) * 100}%`;
    if (reviewsCount) reviewsCount.textContent = `(${Math.round(reviewsVal)} avis)`;
    if (rowRating) rowRating.textContent = `${ratingStr} ★`;
  }

  function applyRowPositions(state) {
    const rh = getRowHeight();
    if (movingRow) {
      movingRow.style.transform = `translate3d(0, ${state.targetSlot * rh}px, 0)`;
      movingRow.classList.toggle('is-winner', state.rank === 1);
    }
    anonRows.forEach((row, idx) => {
      const slot = state.anonSlots[idx] ?? idx;
      const rankNum = state.anonRanks[idx] ?? idx + 1;
      row.style.transform = `translate3d(0, ${slot * rh}px, 0)`;
      const posEl = row.querySelector('.google-row-pos');
      if (posEl) posEl.textContent = `#${rankNum}`;
    });
  }

  function animateMetricsTo(state) {
    animRunId += 1;
    if (scoreRaf) {
      window.cancelAnimationFrame(scoreRaf);
      scoreRaf = null;
    }
    if (scoreGuard) {
      window.clearTimeout(scoreGuard);
      scoreGuard = null;
    }
    // Toujours synchroniser instantanément les badges de rang et positions (source de vérité unique)
    applyRankChrome(state);

    // Sur mobile (< 1024px) ou reduced-motion : mise à jour atomique instantanée sans désynchro rAF
    if (prefersReducedMotion() || !isDesktopSplit()) {
      curRating = state.rating;
      curReviews = state.reviews;
      applyScoreNumbers(state.rating, state.reviews);
      return;
    }
    const runId = animRunId;
    const fromRating = curRating;
    const fromReviews = curReviews;
    const toRating = state.rating;
    const toReviews = state.reviews;
    const duration = 170;
    const t0 = performance.now();

    const tick = (now) => {
      if (runId !== animRunId) return;
      const p = Math.min(1, (now - t0) / duration);
      if (p >= 1) {
        curRating = toRating;
        curReviews = toReviews;
        applyScoreNumbers(toRating, toReviews);
        scoreRaf = null;
        return;
      }
      const eased = 1 - Math.pow(1 - p, 3);
      curRating = fromRating + (toRating - fromRating) * eased;
      curReviews = fromReviews + (toReviews - fromReviews) * eased;
      applyScoreNumbers(curRating, curReviews);
      scoreRaf = window.requestAnimationFrame(tick);
    };
    scoreRaf = window.requestAnimationFrame(tick);
    scoreGuard = window.setTimeout(() => {
      if (runId === animRunId) {
        if (scoreRaf) window.cancelAnimationFrame(scoreRaf);
        scoreRaf = null;
        curRating = toRating;
        curReviews = toReviews;
        applyScoreNumbers(toRating, toReviews);
      }
    }, duration + 20);
  }

  function setStep(idx) {
    const target = clamp(Number(idx) || 0, 0, GOOGLE_STEPS.length - 1);
    if (target === activeStep) return;
    activeStep = target;

    const state = GOOGLE_STEPS[target];

    chapters.forEach((ch) => {
      ch.classList.toggle('is-active', Number(ch.dataset.googleChapter) === target);
    });
    dotBtns.forEach((btn) => {
      btn.setAttribute('aria-selected', Number(btn.dataset.googleGoto) === target ? 'true' : 'false');
    });

    if (state.mode === 'loop') {
      animRunId += 1;
      if (scoreRaf) { window.cancelAnimationFrame(scoreRaf); scoreRaf = null; }
      if (scoreGuard) { window.clearTimeout(scoreGuard); scoreGuard = null; }
      curRating = state.rating;
      curReviews = state.reviews;
      applyRankChrome(state);
      applyRowPositions(state);
      applyScoreNumbers(state.rating, state.reviews);
      rankView.hidden = true;
      loopView.hidden = false;
    } else {
      rankView.hidden = false;
      loopView.hidden = true;
      applyRowPositions(state);
      animateMetricsTo(state);
    }

    if (stepTimeEl) stepTimeEl.textContent = state.time;
    if (stepTitleEl) stepTitleEl.textContent = state.title;
    if (stepDescEl) stepDescEl.textContent = state.desc;
    if (stepCountEl) stepCountEl.textContent = `${target + 1} / ${GOOGLE_STEPS.length}`;
  }

  const controller = bindHybridScrolly({
    runwayEl,
    chapters,
    progressEl: progressFill,
    stepCount: 4,
    thresholds: [0.20, 0.44, 0.70],
    onStep: setStep
  });

  dotBtns.forEach((btn) => btn.addEventListener('click', () => controller.jumpToStep(btn.dataset.googleGoto)));
  chapters.forEach((ch) => ch.addEventListener('click', () => controller.jumpToStep(ch.dataset.googleChapter)));

  onWidthResize(() => {
    const curState = GOOGLE_STEPS[Math.max(0, activeStep)] || GOOGLE_STEPS[0];
    applyRowPositions(curState);
  });

  const initState = GOOGLE_STEPS[0];
  applyRankChrome(initState);
  applyRowPositions(initState);
  applyScoreNumbers(initState.rating, initState.reviews);
  setStep(0);
  if (prefersReducedMotion() && progressFill) {
    progressFill.style.transform = 'scaleX(0.25)';
  }
}

/* --------------------------------------------------------------------------
   ACTE 4 — iPhone fidèle Atelier 24 (filtres + sélection dynamique), T600, Captures
   -------------------------------------------------------------------------- */
function initIphoneClientPreview() {
  const stepButtons = Array.from(document.querySelectorAll('[data-iphone-step]'));
  const panels = Array.from(document.querySelectorAll('[data-iphone-panel]'));
  const gotoTriggers = Array.from(document.querySelectorAll('[data-iphone-goto]'));
  const catButtons = Array.from(document.querySelectorAll('[data-a24-cat]'));
  const serviceRows = Array.from(document.querySelectorAll('[data-a24-service]'));
  const stylistButtons = Array.from(document.querySelectorAll('[data-a24-stylist]'));
  const dayButtons = Array.from(document.querySelectorAll('[data-a24-day]'));
  const slotButtons = Array.from(document.querySelectorAll('[data-a24-slot]'));
  if (stepButtons.length === 0 || panels.length === 0) return;

  let currentStep = 0;
  let pickedService = {
    name: 'Shampoing, coupe & brushing',
    duration: '60\u00A0min',
    price: 55
  };
  let pickedStylist = 'Sans préférence';
  let pickedDay = 'Jeu 16';
  let pickedSlot = '14:00';

  function syncPickedServiceUi() {
    const deposit = Math.round(pickedService.price * 0.3 * 100) / 100;
    const rest = Math.round((pickedService.price - deposit) * 100) / 100;
    document.querySelectorAll('[data-a24-picked-name]').forEach((el) => {
      el.textContent = pickedService.name;
    });
    document.querySelectorAll('[data-a24-picked-duration]').forEach((el) => {
      el.textContent = pickedService.duration;
    });
    document.querySelectorAll('[data-a24-picked-price]').forEach((el) => {
      el.textContent = formatEuroFr(pickedService.price, 2);
    });
    document.querySelectorAll('[data-a24-picked-deposit]').forEach((el) => {
      el.textContent = formatEuroFr(deposit, 2);
    });
    document.querySelectorAll('[data-a24-picked-rest]').forEach((el) => {
      el.textContent = formatEuroFr(rest, 2);
    });
    document.querySelectorAll('[data-a24-picked-stylist]').forEach((el) => {
      el.textContent = pickedStylist;
    });
    document.querySelectorAll('[data-a24-picked-day]').forEach((el) => {
      el.textContent = pickedDay;
    });
    document.querySelectorAll('[data-a24-picked-slot]').forEach((el) => {
      el.textContent = pickedSlot;
    });
  }

  function setStep(idx, animate = true) {
    const target = clamp(Number(idx) || 0, 0, panels.length - 1);
    const direction = target >= currentStep ? 'slide-next' : 'slide-prev';
    currentStep = target;

    stepButtons.forEach((btn) => {
      btn.setAttribute('aria-selected', Number(btn.dataset.iphoneStep) === target ? 'true' : 'false');
    });

    panels.forEach((panel) => {
      const isMatch = Number(panel.dataset.iphonePanel) === target;
      panel.hidden = !isMatch;
      panel.setAttribute('aria-hidden', isMatch ? 'false' : 'true');
      panel.classList.remove('slide-next', 'slide-prev', 'is-active');
      if (isMatch) {
        panel.classList.add('is-active');
        if (animate && !prefersReducedMotion()) {
          void panel.offsetWidth;
          panel.classList.add(direction);
        }
      }
    });
  }

  catButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.a24Cat || 'all';
      catButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      serviceRows.forEach((row) => {
        row.hidden = cat !== 'all' && row.dataset.cat !== cat;
      });
    });
  });

  serviceRows.forEach((row) => {
    const pick = () => {
      serviceRows.forEach((r) => r.classList.toggle('is-selected', r === row));
      pickedService = {
        name: row.dataset.name || 'Shampoing, coupe & brushing',
        duration: (row.dataset.duration || '60 min').replace(' ', '\u00A0'),
        price: Number(row.dataset.price) || 55
      };
      syncPickedServiceUi();
      setStep(1, true);
    };
    const chooseBtn = row.querySelector('.a24-choose-btn');
    if (chooseBtn) {
      chooseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        pick();
      });
    }
    row.addEventListener('click', pick);
  });

  stylistButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      pickedStylist = btn.dataset.a24Stylist || 'Sans préférence';
      stylistButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      syncPickedServiceUi();
    });
  });

  dayButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      pickedDay = btn.dataset.a24Day || 'Jeu 16';
      dayButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      syncPickedServiceUi();
    });
  });

  slotButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      pickedSlot = btn.dataset.a24Slot || '14:00';
      slotButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      syncPickedServiceUi();
    });
  });

  stepButtons.forEach((btn) => btn.addEventListener('click', () => setStep(btn.dataset.iphoneStep, true)));
  gotoTriggers.forEach((el) => {
    el.addEventListener('click', () => setStep(el.dataset.iphoneGoto, true));
  });

  syncPickedServiceUi();
  setStep(0, false);
}

function initInteractiveT600() {
  const stage = document.getElementById('t600-stage');
  const tapBtn = document.getElementById('t600-tap-btn');
  const nextBar = document.getElementById('t600-next-bar');
  if (!stage || !tapBtn) return;

  const states = Array.from(stage.querySelectorAll('[data-t600-state]'));
  const starBtns = Array.from(stage.querySelectorAll('[data-t600-rate]'));
  const replayBtns = Array.from(stage.querySelectorAll('[data-t600-replay]'));
  let timers = [];

  function clearTimers() {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
  }

  function showState(name) {
    states.forEach((el) => {
      el.hidden = el.dataset.t600State !== name;
    });
  }

  function setLitStars(count) {
    starBtns.forEach((btn) => {
      btn.classList.toggle('is-lit', Number(btn.dataset.t600Rate) <= count);
    });
  }

  function triggerPaidProgressBar() {
    if (!nextBar) return;
    nextBar.classList.remove('is-running');
    void nextBar.offsetWidth;
    nextBar.classList.add('is-running');
  }

  tapBtn.addEventListener('click', () => {
    clearTimers();
    if (prefersReducedMotion()) {
      showState('paid');
      timers.push(window.setTimeout(() => showState('pulse'), 750));
      return;
    }
    showState('nfc');
    timers.push(
      window.setTimeout(() => {
        showState('paid');
        triggerPaidProgressBar();
        timers.push(
          window.setTimeout(() => {
            setLitStars(0);
            showState('pulse');
          }, 750)
        );
      }, 500)
    );
  });

  starBtns.forEach((btn) => {
    const rating = Number(btn.dataset.t600Rate) || 5;
    btn.addEventListener('mouseenter', () => setLitStars(rating));
    btn.addEventListener('focus', () => setLitStars(rating));
    btn.addEventListener('click', () => {
      clearTimers();
      setLitStars(rating);
      showState(rating >= 4 ? 'google' : 'private');
    });
  });

  const starPicker = stage.querySelector('.t600-star-picker');
  if (starPicker) {
    starPicker.addEventListener('mouseleave', () => setLitStars(0));
  }

  replayBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      clearTimers();
      setLitStars(0);
      if (nextBar) nextBar.classList.remove('is-running');
      showState('panier');
    });
  });

  showState('panier');
}

function initTourGallery() {
  const tabList = document.getElementById('tour-tabs');
  const indicator = document.getElementById('tour-tab-indicator');
  const windowTitleEl = document.getElementById('app-window-title');
  const highlightsList = document.getElementById('tour-highlights-list');
  if (!tabList) return;

  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[data-tour-panel]'));

  function positionIndicator(activeTab) {
    if (!indicator || !activeTab) return;
    const listRect = tabList.getBoundingClientRect();
    const tabRect = activeTab.getBoundingClientRect();
    indicator.style.width = `${tabRect.width}px`;
    indicator.style.transform = `translateX(${tabRect.left - listRect.left + tabList.scrollLeft}px)`;
  }

  function activateTab(key) {
    const idx = Math.max(0, TOUR_SCREENS.findIndex((s) => s.key === key));
    const screen = TOUR_SCREENS[idx];
    appState.activeTourIndex = idx;

    let activeBtn = null;
    tabs.forEach((btn) => {
      const selected = btn.dataset.tourTab === screen.key;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
      if (selected) activeBtn = btn;
    });

    panels.forEach((panel) => {
      const match = panel.dataset.tourPanel === screen.key;
      panel.hidden = !match;
      panel.classList.toggle('is-active', match);
    });

    if (windowTitleEl) windowTitleEl.textContent = screen.windowTitle;
    if (highlightsList) {
      highlightsList.innerHTML = screen.highlights.map((item) => `<li>${item}</li>`).join('');
    }
    positionIndicator(activeBtn);
  }

  tabs.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tourTab));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const next = tabs[(idx + dir + tabs.length) % tabs.length];
        activateTab(next.dataset.tourTab);
        safeFocus(next);
      }
    });
  });

  activateTab('agenda');
  requestAnimationFrame(() => {
    const cur = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
    if (cur) positionIndicator(cur);
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      const cur = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
      if (cur) positionIndicator(cur);
    });
  }
  onWidthResize(() => {
    const cur = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
    if (cur) positionIndicator(cur);
  });
}

/* Micro-interactions des 4 vues studio STACK (Agenda, Caisse + qty, Compta Bézier, Équipe switcher) */
function initProductUiInteractions() {
  // 1. Agenda : filtre par collaborateur
  const filterBtns = Array.from(document.querySelectorAll('[data-agenda-filter]'));
  const rdvCards = Array.from(document.querySelectorAll('[data-agenda-rdv]'));
  const countEl = document.getElementById('ui-agenda-count');
  const staffDisplayNames = {
    camille: 'Camille',
    chloe: 'Chloé',
    lucas: 'Lucas',
    sarah: 'Sarah'
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const staff = btn.dataset.agendaFilter || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      let matchCount = 0;
      rdvCards.forEach((card) => {
        const match = staff === 'all' || card.dataset.staff === staff;
        card.classList.toggle('is-dimmed', !match);
        card.classList.toggle('is-highlighted', staff !== 'all' && match);
        if (match) matchCount += 1;
      });
      if (countEl) {
        countEl.textContent = staff === 'all'
          ? '11 RDV aujourd\u2019hui'
          : `${matchCount} créneaux · ${staffDisplayNames[staff] || ''}`;
      }
    });
  });

  // 2. Caisse : 6 tuiles cliquables, catégories, contrôles quantité (− 1 +), modes paiement, T600
  const POS_CATALOG = {
    coupe: { name: 'Shampoing, coupe & brushing', meta: 'Prestation · 60\u00A0min', price: 55 },
    balayage: { name: 'Balayage signature & soin', meta: 'Prestation · 150\u00A0min', price: 145 },
    coloration: { name: 'Coloration racines & brushing', meta: 'Prestation · 90\u00A0min', price: 78 },
    masque: { name: 'Masque 200\u00A0ml', meta: 'Stock \u22121 auto', price: 36 },
    soin: { name: 'Soin nutritif 250\u00A0ml', meta: 'Stock \u22121 auto', price: 32 },
    huile: { name: 'Huile brillante 100\u00A0ml', meta: 'Stock \u22121 auto', price: 28 }
  };

  const ticketQty = { coupe: 1, soin: 1 };
  const ticketLinesEl = document.getElementById('ui-ticket-lines');
  const subtotalValEl = document.getElementById('ui-ticket-subtotal-val');
  const totalValEl = document.getElementById('ui-ticket-total-val');
  const payBtn = document.getElementById('ui-caisse-pay-btn');
  const itemBtns = Array.from(document.querySelectorAll('[data-caisse-item]'));
  const modeBtns = Array.from(document.querySelectorAll('[data-caisse-mode]'));
  const catBtns = Array.from(document.querySelectorAll('[data-pos-cat]'));
  const kindBtns = Array.from(document.querySelectorAll('[data-pos-kind]'));
  const tileCards = Array.from(document.querySelectorAll('[data-pos-cat-item]'));

  let payMode = 't600';
  let sendTimer = null;

  function renderCaisseTicket() {
    let subtotal = 0;
    const keys = Object.keys(POS_CATALOG).filter((k) => (ticketQty[k] || 0) > 0);
    if (keys.length === 0) {
      ticketQty.coupe = 1;
      keys.push('coupe');
    }

    if (ticketLinesEl) {
      ticketLinesEl.innerHTML = keys
        .map((key) => {
          const item = POS_CATALOG[key];
          const qty = ticketQty[key];
          const lineTotal = item.price * qty;
          subtotal += lineTotal;
          return `
            <div class="ui-ticket-row" data-ticket-line="${key}">
              <strong class="ui-ticket-row-title">${item.name}</strong>
              <div class="ui-ticket-row-foot">
                <span class="ui-ticket-row-meta">${item.meta}</span>
                <div class="ui-ticket-row-right">
                  <div class="ui-qty-ctrl" aria-label="Quantité pour ${item.name}">
                    <button type="button" class="ui-qty-btn" data-qty-dec="${key}" aria-label="Retirer un exemplaire">&minus;</button>
                    <span class="ui-qty-val tnum">${qty}</span>
                    <button type="button" class="ui-qty-btn" data-qty-inc="${key}" aria-label="Ajouter un exemplaire">+</button>
                  </div>
                  <span class="ui-ticket-price tnum nowrap">${formatEuroFr(lineTotal, 2)}</span>
                </div>
              </div>
            </div>
          `;
        })
        .join('');
    } else {
      keys.forEach((k) => { subtotal += POS_CATALOG[k].price * ticketQty[k]; });
    }

    const rest = Math.max(0, subtotal - 16.5);
    const formattedRest = formatEuroFr(rest, 2);

    if (subtotalValEl) subtotalValEl.textContent = formatEuroFr(subtotal, 2);
    if (totalValEl) totalValEl.textContent = formattedRest;

    Object.keys(POS_CATALOG).forEach((key) => {
      const qty = ticketQty[key] || 0;
      const badge = document.querySelector(`[data-tile-badge="${key}"]`);
      if (badge) badge.textContent = qty > 0 ? `${qty}×` : '+';
      document.querySelectorAll(`[data-caisse-item="${key}"]`).forEach((card) => {
        card.classList.toggle('is-added', qty > 0);
        card.setAttribute('aria-pressed', qty > 0 ? 'true' : 'false');
      });
    });

    if (payBtn && !payBtn.classList.contains('is-sent')) {
      const prefix = payMode === 't600'
        ? 'Encaisser sur T600'
        : payMode === 'especes'
          ? 'Encaisser en espèces'
          : payMode === 'cheque'
            ? 'Encaisser par chèque'
            : 'Encaisser par carte cadeau';
      payBtn.innerHTML = `${prefix} · <span id="ui-caisse-btn-amount" class="tnum nowrap">${formattedRest}</span>`;
    }
  }

  if (ticketLinesEl) {
    ticketLinesEl.addEventListener('click', (e) => {
      const dec = e.target.closest('[data-qty-dec]');
      const inc = e.target.closest('[data-qty-inc]');
      if (dec) {
        const key = dec.dataset.qtyDec;
        const next = Math.max(0, (ticketQty[key] || 0) - 1);
        if (next === 0) delete ticketQty[key];
        else ticketQty[key] = next;
        renderCaisseTicket();
      } else if (inc) {
        const key = inc.dataset.qtyInc;
        ticketQty[key] = Math.min(9, (ticketQty[key] || 0) + 1);
        renderCaisseTicket();
      }
    });
  }

  itemBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.caisseItem;
      if (!key || !POS_CATALOG[key]) return;
      if ((ticketQty[key] || 0) > 0) {
        delete ticketQty[key];
      } else {
        ticketQty[key] = 1;
      }
      renderCaisseTicket();
    });
  });

  function applyPosFilter(cat) {
    catBtns.forEach((b) => {
      const active = b.dataset.posCat === cat;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    tileCards.forEach((card) => {
      card.hidden = cat !== 'all' && card.dataset.posCatItem !== cat;
    });
  }

  catBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyPosFilter(btn.dataset.posCat || 'all'));
  });

  kindBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.posKind || 'all';
      kindBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      applyPosFilter(kind === 'revente' ? 'revente' : 'all');
    });
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      payMode = btn.dataset.caisseMode || 't600';
      modeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderCaisseTicket();
    });
  });

  if (payBtn) {
    payBtn.addEventListener('click', () => {
      if (sendTimer) window.clearTimeout(sendTimer);
      payBtn.classList.add('is-sent');
      payBtn.textContent = payMode === 't600'
        ? 'Envoyé au T600 ✓'
        : 'Encaissement validé ✓';
      sendTimer = window.setTimeout(() => {
        payBtn.classList.remove('is-sent');
        renderCaisseTicket();
        sendTimer = null;
      }, 1800);
    });
  }

  renderCaisseTicket();

  // 3. Compta : toggle courbe Bézier cubique lisse (12 mois | 30 jours)
  const chartBtns = Array.from(document.querySelectorAll('[data-compta-range]'));
  const linePath = document.getElementById('ui-compta-line');
  const areaPath = document.getElementById('ui-compta-area');
  const dotEl = document.getElementById('ui-compta-dot');
  const haloEl = document.getElementById('ui-compta-dot-halo');
  const axisEl = document.getElementById('ui-compta-axis');
  const yAxisEl = document.getElementById('ui-chart-yaxis');
  const peakEl = document.getElementById('ui-chart-peak');

  const COMPTA_CHARTS = {
    '12m': {
      line: 'M 10 98 C 75 94, 120 74, 185 64 C 245 54, 290 78, 355 62 C 425 46, 480 34, 548 16',
      area: 'M 10 98 C 75 94, 120 74, 185 64 C 245 54, 290 78, 355 62 C 425 46, 480 34, 548 16 L 548 124 L 10 124 Z',
      dotX: '548',
      dotY: '16',
      axis: ['Jan', 'Avr', 'Juil', 'Oct', 'Déc'],
      yAxis: ['8\u00A0k€', '4\u00A0k€', '0\u00A0€'],
      peakHtml: `Déc. · <strong>${formatEuroFr(8108, 0)}</strong>`
    },
    '30d': {
      line: 'M 10 88 C 90 80, 155 58, 230 66 C 305 74, 385 44, 465 36 C 505 32, 528 26, 548 20',
      area: 'M 10 88 C 90 80, 155 58, 230 66 C 305 74, 385 44, 465 36 C 505 32, 528 26, 548 20 L 548 124 L 10 124 Z',
      dotX: '548',
      dotY: '20',
      axis: ['Sem. 1', 'Sem. 2', 'Sem. 3', 'Sem. 4'],
      yAxis: ['2,5\u00A0k€', '1,2\u00A0k€', '0\u00A0€'],
      peakHtml: `Sem. 4 · <strong>${formatEuroFr(2140, 0)}</strong>`
    }
  };

  chartBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.comptaRange === '30d' ? '30d' : '12m';
      const data = COMPTA_CHARTS[key];
      chartBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (linePath) linePath.setAttribute('d', data.line);
      if (areaPath) areaPath.setAttribute('d', data.area);
      const htmlDot = document.getElementById('ui-compta-dot-html');
      if (htmlDot) {
        htmlDot.style.left = `${((Number(data.dotX) / 560) * 100).toFixed(2)}%`;
        htmlDot.style.top = `${((Number(data.dotY) / 144) * 100).toFixed(2)}%`;
      }
      if (dotEl) {
        dotEl.setAttribute('cx', data.dotX);
        dotEl.setAttribute('cy', data.dotY);
      }
      if (haloEl) {
        haloEl.setAttribute('cx', data.dotX);
        haloEl.setAttribute('cy', data.dotY);
      }
      if (peakEl) peakEl.innerHTML = data.peakHtml;
      if (yAxisEl) yAxisEl.innerHTML = data.yAxis.map((v) => `<span>${v}</span>`).join('');
      if (axisEl) {
        axisEl.innerHTML = data.axis
          .map((lbl, i) => `<span${i === data.axis.length - 1 ? ' class="is-active"' : ''}>${lbl}</span>`)
          .join('');
      }
    });
  });

  // 4. Équipe : sélecteur collaborateur dynamique (Camille / Lucas / Sarah)
  const TEAM_PROFILES = {
    camille: {
      name: 'Camille Laurent',
      role: 'Directrice Artistique',
      avatar: '/assets/team/camille.webp',
      contract: '35\u00A0h · PIN actif',
      rdv: '25 RDV',
      rdvSub: '+4 ce mois',
      ca: formatEuroFr(2446, 0),
      caSub: '36\u00A0% du CA',
      rating: '4,9\u00A0/\u00A05',
      ratingSub: '18 avis',
      hours: 'Mar – Sam · 09:30 – 19:00',
      prestaTxt: '60\u00A0%',
      prestaW: '60%',
      prodTxt: '40\u00A0%',
      prodW: '40%',
      rates: '12\u00A0% presta · 15\u00A0% prod',
      primeTotal: formatEuroFr(293.5, 2)
    },
    lucas: {
      name: 'Lucas Morel',
      role: 'Barbier & Styliste',
      avatar: '/assets/team/lucas.webp',
      contract: '35\u00A0h · PIN actif',
      rdv: '34 RDV',
      rdvSub: '+6 ce mois',
      ca: formatEuroFr(1890, 0),
      caSub: '28\u00A0% du CA',
      rating: '4,8\u00A0/\u00A05',
      ratingSub: '24 avis',
      hours: 'Mar – Sam · 10:00 – 19:30',
      prestaTxt: '72\u00A0%',
      prestaW: '72%',
      prodTxt: '28\u00A0%',
      prodW: '28%',
      rates: '10\u00A0% presta · 15\u00A0% prod',
      primeTotal: formatEuroFr(215.5, 2)
    },
    sarah: {
      name: 'Sarah Benali',
      role: 'Experte Couleur & Balayage',
      avatar: '/assets/team/sarah.webp',
      contract: '35\u00A0h · PIN actif',
      rdv: '21 RDV',
      rdvSub: '+3 ce mois',
      ca: formatEuroFr(2680, 0),
      caSub: '36\u00A0% du CA',
      rating: '4,9\u00A0/\u00A05',
      ratingSub: '21 avis',
      hours: 'Mar – Sam · 09:30 – 18:30',
      prestaTxt: '68\u00A0%',
      prestaW: '68%',
      prodTxt: '32\u00A0%',
      prodW: '32%',
      rates: '12\u00A0% presta · 15\u00A0% prod',
      primeTotal: formatEuroFr(347.3, 2)
    }
  };

  const teamBtns = Array.from(document.querySelectorAll('[data-team-member]'));
  teamBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = TEAM_PROFILES[btn.dataset.teamMember];
      if (!m) return;
      teamBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      const av = document.getElementById('ui-team-avatar');
      if (av) { av.src = m.avatar; av.alt = `Portrait de ${m.name}`; }
      setTxt('ui-team-name', m.name);
      setTxt('ui-team-role', m.role);
      setTxt('ui-team-contract', m.contract);
      setTxt('ui-team-rdv', m.rdv);
      setTxt('ui-team-rdv-sub', m.rdvSub);
      setTxt('ui-team-ca', m.ca);
      setTxt('ui-team-ca-sub', m.caSub);
      setTxt('ui-team-rating', m.rating);
      setTxt('ui-team-rating-sub', m.ratingSub);
      setTxt('ui-team-hours', m.hours);
      setTxt('ui-team-act-presta', m.prestaTxt);
      setTxt('ui-team-act-prod', m.prodTxt);
      setTxt('ui-team-rates', m.rates);
      setTxt('ui-team-prime-total', m.primeTotal);
      const bp = document.getElementById('ui-team-bar-presta');
      const bpr = document.getElementById('ui-team-bar-prod');
      if (bp) bp.style.width = m.prestaW;
      if (bpr) bpr.style.width = m.prodW;
    });
  });
}

/* --------------------------------------------------------------------------
   ACTE 5 — Simulateur Rentabilité & Tarifs
   -------------------------------------------------------------------------- */
function initRoiSimulator() {
  const lapinsInput = document.getElementById('roi-lapins');
  const ticketInput = document.getElementById('roi-ticket');
  const lapinsOut = document.getElementById('roi-lapins-val');
  const ticketOut = document.getElementById('roi-ticket-val');
  const yearlyValOut = document.getElementById('roi-yearly-val');
  const monthlyOut = document.getElementById('roi-monthly');
  const proCadenceOut = document.getElementById('roi-pro-cadence');
  const proCostOut = document.getElementById('roi-pro-cost');
  const netOut = document.getElementById('roi-net');
  const breakevenOut = document.getElementById('roi-breakeven');
  const barCost = document.getElementById('roi-bar-cost');
  const barGain = document.getElementById('roi-bar-gain');
  if (!lapinsInput || !ticketInput) return;

  function updateRangeFill(input) {
    const min = Number(input.min) || 0;
    const max = Number(input.max) || 100;
    const val = Number(input.value) || min;
    input.style.setProperty('--range-pct', `${((val - min) / (max - min)) * 100}%`);
  }

  function updateRoi() {
    const lapins = clamp(Number(lapinsInput.value) || 2, 1, 12);
    const ticket = clamp(Number(ticketInput.value) || 55, 30, 120);
    const monthly = lapins * ticket;
    const yearly = monthly * 12;
    const isMonthly = appState.billingMode === 'mensuel';
    const proCost = isMonthly ? 69 : 57.5;
    const net = monthly - proCost;
    const breakevenCount = Math.max(1, Math.ceil(proCost / ticket));

    updateRangeFill(lapinsInput);
    updateRangeFill(ticketInput);

    if (lapinsOut) lapinsOut.textContent = `${lapins}\u00A0RDV`;
    if (ticketOut) ticketOut.textContent = formatEuroFr(ticket, 0);
    if (yearlyValOut) yearlyValOut.textContent = `+${formatEuroFr(yearly, 0)}`;
    if (monthlyOut) monthlyOut.textContent = `${formatEuroFr(monthly, 0)}/mois`;
    if (proCadenceOut) proCadenceOut.textContent = isMonthly ? 'Mensuel' : 'Annuel';
    if (proCostOut) proCostOut.textContent = `${formatEuroFr(proCost, isMonthly ? 0 : 2)}/mois`;
    if (netOut) {
      const sign = net >= 0 ? '+' : '';
      netOut.textContent = `${sign}${formatEuroFr(net, 2)}/mois`;
    }
    if (breakevenOut) {
      breakevenOut.textContent = breakevenCount === 1
        ? 'Rentabilisé dès le 1er rendez-vous sauvé'
        : `Rentabilisé dès le ${breakevenCount}e rendez-vous sauvé`;
    }

    const maxRef = Math.max(proCost, monthly, 160);
    if (barCost) {
      barCost.style.width = `${clamp((proCost / maxRef) * 100, 12, 100).toFixed(1)}%`;
    }
    if (barGain) {
      barGain.style.width = `${clamp((monthly / maxRef) * 100, 14, 100).toFixed(1)}%`;
    }
  }

  appState.updateRoiUi = updateRoi;
  lapinsInput.addEventListener('input', updateRoi);
  ticketInput.addEventListener('input', updateRoi);
  updateRoi();
}

function initPricingAndBillingToggle() {
  const toggleWrap = document.getElementById('billing-toggle');
  const slider = document.getElementById('billing-slider');
  const toggleButtons = Array.from(document.querySelectorAll('[data-billing-mode]'));
  const priceRows = Array.from(document.querySelectorAll('[data-price-anim]'));
  const planCtas = Array.from(document.querySelectorAll('[data-select-plan]'));

  function positionBillingSlider(activeBtn) {
    if (!toggleWrap || !slider || !activeBtn) return;
    const wrapRect = toggleWrap.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    slider.style.width = `${btnRect.width}px`;
    slider.style.transform = `translateX(${btnRect.left - wrapRect.left - 4}px)`;
  }

  function applyBilling(mode, animate = false) {
    const safeMode = PRICING_DATA[mode] ? mode : 'annuel';
    appState.billingMode = safeMode;
    const data = PRICING_DATA[safeMode];

    let activeBtn = null;
    toggleButtons.forEach((btn) => {
      const pressed = btn.dataset.billingMode === safeMode;
      btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      if (pressed) activeBtn = btn;
    });
    positionBillingSlider(activeBtn);

    if (animate && !prefersReducedMotion()) {
      priceRows.forEach((row) => {
        row.classList.remove('is-switching');
        void row.offsetWidth;
        row.classList.add('is-switching');
      });
    }

    Object.entries(data).forEach(([planKey, values]) => {
      const priceEl = document.querySelector(`[data-plan-price="${planKey}"]`);
      const unitEl = document.querySelector(`[data-plan-unit="${planKey}"]`);
      const subEl = document.querySelector(`[data-plan-subline="${planKey}"]`);
      if (priceEl) priceEl.textContent = values.price;
      if (unitEl) unitEl.textContent = values.unit;
      if (subEl) subEl.textContent = values.subline;
    });

    if (typeof appState.updateRoiUi === 'function') appState.updateRoiUi();
    if (typeof appState.renderModalPlanBar === 'function') appState.renderModalPlanBar();
  }

  toggleButtons.forEach((btn) => btn.addEventListener('click', () => applyBilling(btn.dataset.billingMode, true)));

  planCtas.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (typeof appState.openDemoModal === 'function') {
        appState.openDemoModal({ plan: btn.dataset.selectPlan, triggerEl: btn });
      }
    });
  });

  appState.applyBilling = applyBilling;

  /* Bascule noire fluide au survol sur desktop (>= 1024px & hover: hover), retour sur Pro au mouseleave */
  const pricingGrid = document.getElementById('pricing-grid');
  const planCards = pricingGrid ? Array.from(pricingGrid.querySelectorAll('[data-plan-card]')) : [];
  const defaultProCard = pricingGrid ? pricingGrid.querySelector('[data-plan-card="pro"]') : null;

  function setFeaturedCard(targetCard) {
    if (!targetCard || planCards.length === 0) return;
    planCards.forEach((card) => {
      card.classList.toggle('is-featured', card === targetCard);
    });
  }

  function isDesktopHoverPricing() {
    return window.innerWidth >= 1024 && window.matchMedia && window.matchMedia('(hover: hover)').matches;
  }

  if (pricingGrid && defaultProCard) {
    planCards.forEach((card) => {
      card.addEventListener('mouseenter', () => {
        if (isDesktopHoverPricing()) setFeaturedCard(card);
      });
      card.addEventListener('focusin', () => {
        if (isDesktopHoverPricing()) setFeaturedCard(card);
      });
    });

    pricingGrid.addEventListener('mouseleave', () => {
      if (isDesktopHoverPricing()) setFeaturedCard(defaultProCard);
    });

    pricingGrid.addEventListener('focusout', (e) => {
      if (isDesktopHoverPricing() && !pricingGrid.contains(e.relatedTarget)) {
        setFeaturedCard(defaultProCard);
      }
    });

    onWidthResize(() => {
      if (!isDesktopHoverPricing()) setFeaturedCard(defaultProCard);
    });
  }

  applyBilling('annuel', false);
  requestAnimationFrame(() => {
    const active = toggleButtons.find((b) => b.getAttribute('aria-pressed') === 'true');
    if (active) positionBillingSlider(active);
  });
  onWidthResize(() => {
    const active = toggleButtons.find((b) => b.getAttribute('aria-pressed') === 'true');
    if (active) positionBillingSlider(active);
  });
}

/* --------------------------------------------------------------------------
   MODALE DE DÉMO STUDIO
   -------------------------------------------------------------------------- */
function initDemoModal() {
  const modal = document.getElementById('demo-modal');
  const backdrop = document.getElementById('demo-modal-backdrop');
  const closeBtn = document.getElementById('demo-modal-close');
  const planBar = document.getElementById('modal-plan-bar');
  const planSummaryText = document.getElementById('modal-plan-summary-text');
  const planClear = document.getElementById('modal-plan-clear');
  const planPills = Array.from(document.querySelectorAll('#modal-plan-bar [data-demo-plan]'));
  const cadencePills = Array.from(document.querySelectorAll('#modal-plan-bar [data-demo-cadence]'));

  if (!modal || !closeBtn) return;

  let lastTrigger = null;

  function renderModalPlanBar() {
    if (!planBar) return;
    if (!appState.selectedPlan) {
      planBar.hidden = true;
      return;
    }
    planBar.hidden = false;
    const effectiveCadence = appState.selectedPlan === 'essentiel' ? 'annuel' : appState.billingMode;
    const cadenceLabel = effectiveCadence === 'mensuel' ? 'Mensuel' : 'Annuel';
    if (planSummaryText) {
      planSummaryText.textContent = `${PLAN_LABELS[appState.selectedPlan] || 'Pro'} · ${cadenceLabel}`;
    }
    planPills.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.demoPlan === appState.selectedPlan);
    });
    cadencePills.forEach((btn) => {
      const isEssentielMensuel = appState.selectedPlan === 'essentiel' && btn.dataset.demoCadence === 'mensuel';
      btn.disabled = isEssentielMensuel;
      btn.classList.toggle('is-active', btn.dataset.demoCadence === effectiveCadence);
    });
  }

  function getFocusableElements() {
    return Array.from(
      modal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => !el.hidden && el.offsetParent !== null);
  }

  function openDemoModal({ plan = null, triggerEl = null } = {}) {
    lastTrigger = triggerEl || document.activeElement;
    appState.selectedPlan = plan || null;
    renderModalPlanBar();

    modal.hidden = false;
    const sw = window.innerWidth - document.documentElement.clientWidth;
    if (sw > 0) document.body.style.paddingRight = `${sw}px`;
    document.body.style.overflow = 'hidden';

    window.setTimeout(() => {
      const firstInput = document.getElementById('modal-nom-salon');
      const formEl = document.getElementById('modal-demo-form');
      if (firstInput && formEl && !formEl.hidden) {
        safeFocus(firstInput);
      } else {
        safeFocus(closeBtn);
      }
    }, 60);
  }

  function closeDemoModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    safeFocus(lastTrigger);
  }

  appState.renderModalPlanBar = renderModalPlanBar;
  appState.openDemoModal = openDemoModal;

  document.querySelectorAll('[data-open-demo-modal]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      openDemoModal({ plan: null, triggerEl: trigger });
    });
  });

  planPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.selectedPlan = btn.dataset.demoPlan;
      renderModalPlanBar();
    });
  });

  cadencePills.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!btn.disabled && typeof appState.applyBilling === 'function') {
        appState.applyBilling(btn.dataset.demoCadence, true);
      }
    });
  });

  if (planClear) {
    planClear.addEventListener('click', () => {
      appState.selectedPlan = null;
      renderModalPlanBar();
    });
  }

  closeBtn.addEventListener('click', closeDemoModal);
  if (backdrop) backdrop.addEventListener('click', closeDemoModal);

  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDemoModal();
      return;
    }
    if (e.key === 'Tab') {
      const focusables = getFocusableElements();
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        safeFocus(last);
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        safeFocus(first);
      }
    }
  });
}

/* --------------------------------------------------------------------------
   ACTE 6 — Copie e-mail & Formulaire API strict
   -------------------------------------------------------------------------- */
function initCopyButtons() {
  document.querySelectorAll('[data-copy-value]').forEach((btn) => {
    let timer = null;
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copyValue || '';
      if (!value) return;
      let ok = false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(value);
          ok = true;
        }
      } catch { ok = false; }
      if (!ok) {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { ok = document.execCommand('copy'); } catch { ok = false; }
        document.body.removeChild(ta);
      }
      if (ok) {
        btn.textContent = 'Copié';
        btn.classList.add('is-copied');
        if (timer) window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          btn.textContent = 'Copier';
          btn.classList.remove('is-copied');
        }, 1800);
      }
    });
  });
}

function bindSharedDemoForm(form) {
  const container = form.parentElement;
  const nomInput = form.querySelector('input[name="nom_salon"]');
  const villeInput = form.querySelector('input[name="ville"]');
  const telInput = form.querySelector('input[name="telephone"]');
  const hpInput = form.querySelector('input[name="website"]');
  const submitBtn = form.querySelector('[data-form-submit]');
  const errorBox = form.querySelector('[data-form-error]');
  const fallbackAlert = form.querySelector('[data-form-fallback]');
  const fallbackMailto = form.querySelector('[data-form-mailto]');
  const confirmCard = container ? container.querySelector('[data-form-confirm]') : null;
  const confirmSalon = confirmCard ? confirmCard.querySelector('[data-confirm-salon]') : null;
  const confirmTel = confirmCard ? confirmCard.querySelector('[data-confirm-tel]') : null;

  if (!nomInput || !villeInput || !telInput || !submitBtn) return;

  telInput.addEventListener('input', () => {
    telInput.value = formatPhoneFr(telInput.value);
    telInput.classList.remove('is-invalid');
  });

  [nomInput, villeInput].forEach((input) => {
    input.addEventListener('input', () => {
      input.classList.remove('is-invalid');
      if (errorBox) errorBox.textContent = '';
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (errorBox) errorBox.textContent = '';
    if (fallbackAlert) fallbackAlert.hidden = true;

    const nom_salon = nomInput.value.trim();
    const ville = villeInput.value.trim();
    const telephone = formatPhoneFr(telInput.value);
    const website = hpInput ? hpInput.value : '';

    telInput.value = telephone;

    if (nom_salon.length < 2) {
      nomInput.classList.add('is-invalid');
      if (errorBox) errorBox.textContent = 'Indiquez le nom de votre salon.';
      safeFocus(nomInput);
      return;
    }

    if (ville.length < 2) {
      villeInput.classList.add('is-invalid');
      if (errorBox) errorBox.textContent = 'Indiquez la ville de votre salon.';
      safeFocus(villeInput);
      return;
    }

    if (!isValidPhoneFr(telephone)) {
      telInput.classList.add('is-invalid');
      if (errorBox) errorBox.textContent = 'Saisissez un numéro de téléphone français à 10 chiffres (ex. 06 12 34 56 78).';
      safeFocus(telInput);
      return;
    }

    const originalLabel = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours...';

    try {
      const response = await fetch(`${API_URL}/api/public/site/demo-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({ nom_salon, ville, telephone, website })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.ok === false) {
        if (response.status === 400 || response.status === 429) {
          if (errorBox) errorBox.textContent = data.erreur || 'Vérifiez vos informations puis réessayez.';
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
          return;
        }
        throw new Error(data.erreur || `HTTP ${response.status}`);
      }

      form.hidden = true;
      const modalPlanBar = document.getElementById('modal-plan-bar');
      if (form.id === 'modal-demo-form' && modalPlanBar) modalPlanBar.hidden = true;
      if (confirmSalon) confirmSalon.textContent = nom_salon;
      if (confirmTel) confirmTel.textContent = telephone;
      if (confirmCard) confirmCard.hidden = false;
    } catch {
      if (fallbackMailto) {
        const subject = encodeURIComponent(`Demande de démo STACK — ${nom_salon} (${ville})`);
        const body = encodeURIComponent(
          `Bonjour,\n\nJe souhaite planifier une démonstration de 15 minutes.\nSalon : ${nom_salon}\nVille : ${ville}\nTéléphone : ${telephone}\n`
        );
        fallbackMailto.href = `mailto:contact@stack-app.fr?subject=${subject}&body=${body}`;
      }
      if (fallbackAlert) fallbackAlert.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
}

function initAllDemoForms() {
  document.querySelectorAll('form[data-demo-form]').forEach(bindSharedDemoForm);
}

document.addEventListener('DOMContentLoaded', () => {
  initStableViewportWatcher();
  bindAppLinks(document);
  bindImageFallbacks();
  initSmoothAnchors();
  initOptionalDemoLink();
  initDesktopSpotlights();
  initHeroVisibilityAndIntro();
  initMobileNav();
  initComptaScrolly();
  initGoogleScrolly();
  initAppleTextReveal();
  initScrollEngine();
  initIphoneClientPreview();
  initInteractiveT600();
  initTourGallery();
  initProductUiInteractions();
  initRoiSimulator();
  initDemoModal();
  initPricingAndBillingToggle();
  initCopyButtons();
  initAllDemoForms();
});
