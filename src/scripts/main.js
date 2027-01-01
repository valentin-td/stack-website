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
    desc: 'CB, acomptes et espèces étaient vérifiés à la main. STACK relie chaque encaissement à la source.'
  },
  {
    time: '19:30 · Clôture Z',
    title: 'Les trois flux tombent juste sur 0,00\u00A0€ d’écart',
    desc: 'Carte, acomptes et espèces se réconcilient en direct. Un tap valide votre clôture sans calculatrice.'
  },
  {
    time: '1er du mois · 08:00',
    title: 'Votre comptable reçoit tout sans que vous y pensiez',
    desc: 'Chaque 1er du mois, bilan PDF et export FEC partent seuls vers votre cabinet comptable.'
  }
];

const GOOGLE_STEPS = [
  {
    time: 'Départ · 5e position',
    title: 'Des clients ravis qui oublient de laisser un avis',
    desc: 'Vos clients sortent ravis mais oublient Google une fois rentrés. Votre fiche reste sous-exposée.',
    rank: 5,
    posShort: '5e',
    statusText: 'Hors Top 3',
    statusClass: 'is-outside',
    zoomStep: 0,
    rating: 4.3,
    reviews: 34,
    rowGain: '',
    kpiGain: 'Base',
    targetSlot: 4,
    anonSlots: [0, 1, 2, 3],
    anonRanks: [1, 2, 3, 4],
    mode: 'rank'
  },
  {
    time: 'Progression · 2e position',
    title: 'Les avis récents font grimper votre note chaque semaine',
    desc: 'En sollicitant le client après le passage en caisse, vos avis décollent et dépassent vos voisins.',
    rank: 2,
    posShort: '2e',
    statusText: 'Top 3 local',
    statusClass: 'is-top3',
    zoomStep: 1,
    rating: 4.7,
    reviews: 112,
    rowGain: '+78',
    kpiGain: '+78\u00A0avis',
    targetSlot: 1,
    anonSlots: [0, 2, 3, 4],
    anonRanks: [1, 3, 4, 5],
    mode: 'rank'
  },
  {
    time: 'En tête · 1re position',
    title: 'Votre salon passe en haut des recherches locales',
    desc: 'Note solide et avis récents : vous captez les clients du quartier depuis Google, sans commission.',
    rank: 1,
    posShort: '1re',
    statusText: '1re position',
    statusClass: 'is-first',
    zoomStep: 2,
    rating: 4.9,
    reviews: 186,
    rowGain: '+152',
    kpiGain: '+152\u00A0avis',
    targetSlot: 0,
    anonSlots: [1, 2, 3, 4],
    anonRanks: [2, 3, 4, 5],
    mode: 'rank'
  },
  {
    time: 'Écoute à chaud',
    title: 'Un dialogue direct avec chaque client qui sort du fauteuil',
    desc: 'Client ravi : accès Google en 1 tap. Client mitigé : retour privé transmis au gérant en interne.',
    rank: 1,
    posShort: '1re',
    statusText: '1re position',
    statusClass: 'is-first',
    zoomStep: 2,
    rating: 4.9,
    reviews: 186,
    rowGain: '+152',
    kpiGain: '+152\u00A0avis',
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
    summary: 'Planning équipe, temps de pose et créneaux sans conflit.',
    alt: 'Capture de l\u2019écran Agenda de STACK Pro',
    highlights: [
      'Vue par collaborateur et bande dédiée aux absences',
      'Acomptes en ligne qui verrouillent chaque créneau',
      'Rappels SMS envoyés 24\u00A0h avant sous le nom du salon'
    ]
  },
  {
    key: 'caisse',
    windowTitle: 'STACK — Caisse',
    summary: 'Encaissement comptoir en 3 taps, panier mixte et TPE intégré.',
    alt: 'Capture de l\u2019écran Caisse de STACK Pro',
    highlights: [
      'Acompte déjà déduit, montant envoyé directement au T600',
      'Paiement mixte carte, espèces, chèque ou carte cadeau',
      'Déstockage automatique et ticket SMS ou e-mail'
    ]
  },
  {
    key: 'equipe',
    windowTitle: 'STACK — Équipe',
    summary: 'Horaires, commissions automatiques, absences et relevés de paie.',
    alt: 'Capture de l\u2019écran Équipe de STACK Pro',
    highlights: [
      'CA prestations, revente et volume horaire par collaborateur',
      'Calcul automatique des primes et export paie CSV / PDF',
      'Pointeuse PIN, absences et accès dédiés par profil'
    ]
  },
  {
    key: 'compta',
    windowTitle: 'STACK — Comptabilité',
    summary: 'Suivi du chiffre d\u2019affaires, dépenses, clôture Z et exports FEC.',
    alt: 'Capture de l\u2019écran Comptabilité de STACK Pro',
    highlights: [
      'Résultat net et marge suivis en direct sans tableur',
      'Clôture Z journalière rapprochée carte, acomptes et espèces',
      'Bilan PDF et export FEC transmis automatiquement au comptable'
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
      price: formatMontantFr(590, 0),
      unit: '\u00A0€/an',
      subline: `Soit ${formatEuroFr(49.17, 2)}/mois · Règlement en 1 fois`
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
  const applyVhStable = () => {
    document.documentElement.style.setProperty('--vh-stable', `${(stableViewportHeight * 0.01).toFixed(4)}px`);
  };
  applyVhStable();

  const handleResize = (force = false) => {
    const curW = window.innerWidth || stableViewportWidth;
    if (!force && Math.abs(curW - stableViewportWidth) <= 2) {
      // Ignore les simples variations verticales de la barre d'adresse iOS Safari
      return;
    }
    stableViewportWidth = curW;
    stableViewportHeight = window.innerHeight || stableViewportHeight;
    applyVhStable();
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
        spans.forEach((s) => { s.style.opacity = '0.28'; });
        return;
      }
      if (rect.bottom < -80) {
        spans.forEach((s) => { s.style.opacity = '1'; });
        return;
      }
      // Base lisible 0.28 et 100% net dès ~68% de la hauteur d'écran
      const startY = vh * 0.98;
      const endY = vh * 0.68;
      const progress = clamp((startY - rect.top) / Math.max(84, startY - endY), 0, 1);
      const total = spans.length;
      const spread = 0.22;
      for (let i = 0; i < total; i += 1) {
        const wordStart = (i / total) * (1 - spread);
        const local = clamp((progress - wordStart) / spread, 0, 1);
        spans[i].style.opacity = (0.28 + local * 0.72).toFixed(3);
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
      manualLockUntil = Date.now() + 950;
      onStep(target);
      if (progressEl) progressEl.style.transform = `scaleX(${((target + 1) / stepCount).toFixed(4)})`;
      const cr = chapters[target].getBoundingClientRect();
      const targetY = Math.max(0, Math.round(cr.top + (window.scrollY || 0) - vh * 0.40 + cr.height * 0.15));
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
   ACTE 2 — Comptabilité automatisée (3 étapes, transition chiffrée, PDF/FEC)
   -------------------------------------------------------------------------- */
function initComptaScrolly() {
  const runwayEl = document.getElementById('compta-runway');
  const chapters = Array.from(document.querySelectorAll('[data-compta-chapter]'));
  const progressFill = document.getElementById('compta-progress-fill');
  const scenes = Array.from(document.querySelectorAll('[data-compta-scene]'));
  const dotBtns = Array.from(document.querySelectorAll('[data-compta-goto]'));
  const jump1930Btn = document.getElementById('compta-jump-1930');

  const totalEl = document.getElementById('compta-total');
  const cbEl = document.getElementById('compta-cb');
  const acompteEl = document.getElementById('compta-acompte');
  const especesEl = document.getElementById('compta-especes');
  const gapEl = document.getElementById('compta-gap-counter');

  const fecDocBtns = Array.from(document.querySelectorAll('[data-fec-doc]'));
  const fecPreviewText = document.getElementById('fec-preview-text');

  const stepTimeEl = document.getElementById('compta-step-time');
  const stepTitleEl = document.getElementById('compta-step-title');
  const stepDescEl = document.getElementById('compta-step-desc');
  const stepCountEl = document.getElementById('compta-step-count');

  if (!runwayEl || scenes.length === 0) return;

  const FINAL_TOTAL = 1250;
  const FINAL_CB = 850;
  const START_TOTAL = 1221.6;
  const START_CB = 821.6;
  const START_GAP = 28.4;

  const FEC_PREVIEWS = {
    pdf: `Aperçu PDF · CA ${formatEuroFr(31240, 2)} · TVA ${formatEuroFr(5206.67, 2)} · 26 clôtures Z à ${formatEuroFr(0, 2)} d'écart`,
    fec: 'Aperçu FEC · 342 écritures équilibrées · Journaux CA, Banque & Caisse · Prêt à importer'
  };

  function setFinalReconcileValues() {
    if (totalEl) totalEl.textContent = formatEuroFr(FINAL_TOTAL, 2);
    if (cbEl) cbEl.textContent = formatEuroFr(FINAL_CB, 2);
    if (acompteEl) acompteEl.textContent = formatEuroFr(262.5, 2);
    if (especesEl) especesEl.textContent = formatEuroFr(137.5, 2);
    if (gapEl) gapEl.textContent = `${formatEuroFr(0, 2)} d'écart`;
  }
  setFinalReconcileValues();

  // Sélecteur interactif PDF / FEC (Étape 3 / 3)
  function selectFecDoc(docKey) {
    const key = docKey === 'fec' ? 'fec' : 'pdf';
    fecDocBtns.forEach((btn) => {
      const isActive = btn.dataset.fecDoc === key;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    if (fecPreviewText) {
      fecPreviewText.textContent = FEC_PREVIEWS[key];
    }
  }

  fecDocBtns.forEach((btn) => {
    btn.addEventListener('click', () => selectFecDoc(btn.dataset.fecDoc));
  });
  selectFecDoc('pdf');

  let activeStep = -1;
  let counterRaf = null;
  let counterGuard = null;
  let animRunId = 0;

  function cancelReconcileAnim() {
    animRunId += 1;
    if (counterRaf) {
      window.cancelAnimationFrame(counterRaf);
      counterRaf = null;
    }
    if (counterGuard) {
      window.clearTimeout(counterGuard);
      counterGuard = null;
    }
    setFinalReconcileValues();
  }

  function animateReconcile() {
    cancelReconcileAnim();
    if (prefersReducedMotion()) {
      setFinalReconcileValues();
      return;
    }
    const runId = animRunId;
    const duration = 540;
    const t0 = performance.now();

    const applyFrame = (p) => {
      if (p >= 1) {
        setFinalReconcileValues();
        return;
      }
      const eased = 1 - Math.pow(1 - p, 3);
      const curTotal = START_TOTAL + (FINAL_TOTAL - START_TOTAL) * eased;
      const curCb = START_CB + (FINAL_CB - START_CB) * eased;
      const curGap = START_GAP * (1 - eased);
      if (totalEl) totalEl.textContent = formatEuroFr(curTotal, 2);
      if (cbEl) cbEl.textContent = formatEuroFr(curCb, 2);
      if (gapEl) {
        gapEl.textContent = curGap < 0.05
          ? `${formatEuroFr(0, 2)} d'écart`
          : `\u2212${formatEuroFr(curGap, 2)} d'écart`;
      }
    };

    applyFrame(0);

    const tick = (now) => {
      if (runId !== animRunId) return;
      const p = Math.min(1, (now - t0) / duration);
      applyFrame(p);
      if (p >= 1) {
        counterRaf = null;
        return;
      }
      counterRaf = window.requestAnimationFrame(tick);
    };
    counterRaf = window.requestAnimationFrame(tick);
    counterGuard = window.setTimeout(() => {
      if (runId === animRunId) {
        if (counterRaf) window.cancelAnimationFrame(counterRaf);
        counterRaf = null;
        setFinalReconcileValues();
      }
    }, duration + 30);
  }

  function setStep(idx) {
    const target = clamp(Number(idx) || 0, 0, COMPTA_STEPS.length - 1);
    if (target === activeStep) return;
    const dirClass = target >= activeStep ? 'scene-dir-next' : 'scene-dir-prev';
    activeStep = target;

    cancelReconcileAnim();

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
      const isSelected = Number(btn.dataset.comptaGoto) === target;
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      btn.setAttribute('tabindex', isSelected ? '0' : '-1');
    });

    const meta = COMPTA_STEPS[target];
    if (stepTimeEl) stepTimeEl.textContent = meta.time;
    if (stepTitleEl) stepTitleEl.textContent = meta.title;
    if (stepDescEl) stepDescEl.textContent = meta.desc;
    if (stepCountEl) stepCountEl.textContent = `${target + 1} / ${COMPTA_STEPS.length}`;
    if (progressFill) {
      progressFill.style.transform = `scaleX(${(target + 1) / COMPTA_STEPS.length})`;
    }

    if (target === 1) {
      animateReconcile();
    }
  }

  const controller = bindHybridScrolly({
    runwayEl,
    chapters,
    progressEl: null,
    stepCount: 3,
    thresholds: [0.22, 0.62],
    onStep: setStep
  });

  dotBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => controller.jumpToStep(btn.dataset.comptaGoto));
    btn.addEventListener('keydown', (ev) => {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
      ev.preventDefault();
      const nextIdx = ev.key === 'ArrowRight'
        ? (idx + 1) % dotBtns.length
        : (idx - 1 + dotBtns.length) % dotBtns.length;
      const nextBtn = dotBtns[nextIdx];
      if (nextBtn) {
        nextBtn.focus({ preventScroll: true });
        controller.jumpToStep(nextBtn.dataset.comptaGoto);
      }
    });
  });

  if (jump1930Btn) {
    jump1930Btn.addEventListener('click', () => controller.jumpToStep(1));
  }

  chapters.forEach((ch) => ch.addEventListener('click', () => controller.jumpToStep(ch.dataset.comptaChapter)));

  setStep(0);
}

/* --------------------------------------------------------------------------
   ACTE 3 — Visibilité locale Google (Carte SVG + Top 3 + Impact 3 KPI + Écoute Y)
   -------------------------------------------------------------------------- */
function initGoogleScrolly() {
  const runwayEl = document.getElementById('google-runway');
  const chapters = Array.from(document.querySelectorAll('[data-google-chapter]'));
  const progressFill = document.getElementById('google-progress-fill');
  const dotBtns = Array.from(document.querySelectorAll('[data-google-goto]'));
  const rankView = document.getElementById('google-rank-view');
  const loopView = document.getElementById('google-loop-view');

  const statusBadge = document.getElementById('google-status-badge');
  const mapCamera = document.getElementById('google-map-camera');
  const targetPin = document.getElementById('google-target-pin');
  const pinScore = document.getElementById('google-pin-score');
  const mapPins = Array.from(document.querySelectorAll('#google-mini-map [data-salon-id]'));

  const movingRow = document.getElementById('google-moving-row');
  const rowPos = document.getElementById('google-row-pos');
  const rowSub = document.getElementById('google-row-sub');
  const rowGain = document.getElementById('google-row-gain');
  const rowRating = document.getElementById('google-row-rating');
  const anonRows = Array.from(document.querySelectorAll('[data-anon-row]'));
  const allRows = Array.from(document.querySelectorAll('.google-list-track [data-salon-id]'));

  const kpiPos = document.getElementById('google-kpi-pos');
  const kpiScore = document.getElementById('google-kpi-score');
  const kpiGain = document.getElementById('google-kpi-gain');

  const pulseStars = Array.from(document.querySelectorAll('[data-pulse-star]'));
  const pulseBadge = document.getElementById('pulse-rating-badge');
  const pulseYWrap = document.getElementById('pulse-y-wrap');
  const pulseBranchGoogle = document.getElementById('pulse-branch-google');
  const pulseBranchPrivate = document.getElementById('pulse-branch-private');
  const pulseConsequence = document.getElementById('pulse-consequence');
  const pulseConsequenceText = document.getElementById('pulse-consequence-text');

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

  // Sélection / survol bidirectionnel carte <-> classement
  let selectedSalonId = null;
  let hoveredSalonId = null;

  function renderHighlight() {
    const activeId = hoveredSalonId || selectedSalonId;
    mapPins.forEach((pin) => {
      const id = pin.dataset.salonId;
      const isHi = Boolean(activeId && id === activeId);
      pin.classList.toggle('is-highlighted', isHi);
      pin.setAttribute('aria-pressed', selectedSalonId === id ? 'true' : 'false');
    });
    allRows.forEach((row) => {
      const id = row.dataset.salonId;
      const isHi = Boolean(activeId && id === activeId);
      row.classList.toggle('is-highlighted', isHi);
    });
  }

  function toggleSalonSelection(id) {
    selectedSalonId = selectedSalonId === id ? null : id;
    hoveredSalonId = null;
    renderHighlight();
  }

  const canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;

  mapPins.forEach((pin) => {
    const id = pin.dataset.salonId;
    pin.addEventListener('click', () => toggleSalonSelection(id));
    if (canHover) {
      pin.addEventListener('mouseenter', () => {
        hoveredSalonId = id;
        renderHighlight();
      });
      pin.addEventListener('mouseleave', () => {
        if (hoveredSalonId === id) {
          hoveredSalonId = null;
          renderHighlight();
        }
      });
    }
  });

  allRows.forEach((row) => {
    const id = row.dataset.salonId;
    row.addEventListener('click', () => toggleSalonSelection(id));
    row.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        toggleSalonSelection(id);
      }
    });
    if (canHover) {
      row.addEventListener('mouseenter', () => {
        hoveredSalonId = id;
        renderHighlight();
      });
      row.addEventListener('mouseleave', () => {
        if (hoveredSalonId === id) {
          hoveredSalonId = null;
          renderHighlight();
        }
      });
    }
  });

  // Coordonnées exactes en pixels des 5 emplacements autour de la ligne "TOP 3 GOOGLE"
  function getSlotYs() {
    return window.innerWidth < 1024
      ? [0, 39, 78, 133, 172]
      : [0, 43, 86, 146, 189];
  }

  function applyRankChrome(state) {
    if (statusBadge) {
      statusBadge.textContent = state.statusText;
      statusBadge.classList.remove('is-outside', 'is-top3', 'is-first');
      statusBadge.classList.add(state.statusClass);
    }
    if (mapCamera) {
      mapCamera.dataset.zoomStep = String(state.zoomStep);
    }
    if (targetPin) {
      targetPin.classList.remove('is-stage-0', 'is-stage-1', 'is-stage-2');
      targetPin.classList.add(`is-stage-${state.zoomStep}`);
    }
    if (rowPos) rowPos.textContent = `#${state.rank}`;
    if (rowGain) {
      if (state.rowGain) {
        rowGain.textContent = state.rowGain;
        rowGain.hidden = false;
      } else {
        rowGain.hidden = true;
      }
    }
    if (kpiPos) {
      kpiPos.textContent = state.posShort;
      kpiPos.classList.toggle('is-emerald', state.rank === 1);
    }
    if (kpiGain) {
      kpiGain.textContent = state.kpiGain;
      kpiGain.classList.toggle('is-emerald', Boolean(state.rowGain));
    }
  }

  function applyScoreNumbers(ratingVal, reviewsVal) {
    const ratingStr = formatMontantFr(ratingVal, 1);
    const revInt = Math.round(reviewsVal);
    if (rowSub) rowSub.textContent = `À 120 m · ${revInt} avis`;
    if (rowRating) {
      rowRating.innerHTML = `<span class="google-row-val">${ratingStr}</span> <span class="google-star-gold" aria-hidden="true">★</span>`;
    }
    if (pinScore) {
      pinScore.innerHTML = `${ratingStr} <span class="google-star-gold" aria-hidden="true">★</span>`;
    }
    if (kpiScore) {
      kpiScore.innerHTML = `${ratingStr} <span class="google-star-gold" aria-hidden="true">★</span> · ${revInt}`;
    }
  }

  function applyRowPositions(state) {
    const slotYs = getSlotYs();
    if (movingRow) {
      const y = slotYs[state.targetSlot] ?? 0;
      movingRow.style.transform = `translate3d(0, ${y}px, 0)`;
      movingRow.classList.toggle('is-top3', state.rank <= 3 && state.rank > 1);
      movingRow.classList.toggle('is-winner', state.rank === 1);
    }
    anonRows.forEach((row, idx) => {
      const slot = state.anonSlots[idx] ?? idx;
      const rankNum = state.anonRanks[idx] ?? idx + 1;
      const y = slotYs[slot] ?? 0;
      row.style.transform = `translate3d(0, ${y}px, 0)`;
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
    const duration = 180;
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

  // Étape 4 / 4 : Prise de pouls interactive (1 à 5 ★ + connecteur en Y)
  function applyPulseRating(ratingVal) {
    const rating = clamp(Number(ratingVal) || 5, 1, 5);
    const isPositive = rating >= 4;

    pulseStars.forEach((btn) => {
      const val = Number(btn.dataset.pulseStar);
      btn.classList.toggle('is-lit', val <= rating);
      btn.classList.toggle('is-picked', val === rating);
      btn.setAttribute('aria-checked', val === rating ? 'true' : 'false');
    });

    if (pulseBadge) {
      pulseBadge.innerHTML = `${rating} / 5 <span class="google-star-gold" aria-hidden="true">★</span>`;
      pulseBadge.classList.toggle('is-positive', isPositive);
      pulseBadge.classList.toggle('is-care', !isPositive);
    }

    if (pulseYWrap) {
      pulseYWrap.classList.toggle('is-left', isPositive);
      pulseYWrap.classList.toggle('is-right', !isPositive);
    }

    if (pulseBranchGoogle) {
      pulseBranchGoogle.classList.toggle('is-active', isPositive);
      pulseBranchGoogle.classList.toggle('is-dim', !isPositive);
    }
    if (pulseBranchPrivate) {
      pulseBranchPrivate.classList.toggle('is-active', !isPositive);
      pulseBranchPrivate.classList.toggle('is-dim', isPositive);
    }

    if (pulseConsequence) {
      pulseConsequence.classList.toggle('is-positive', isPositive);
      pulseConsequence.classList.toggle('is-care', !isPositive);
    }
    if (pulseConsequenceText) {
      pulseConsequenceText.textContent = isPositive
        ? 'Fiche Google ouverte en 1 tap · Avis publié en moins de 20\u00A0s'
        : 'Alerte instantanée dans votre espace · Rappel client possible le jour même';
    }
  }

  pulseStars.forEach((btn) => {
    btn.addEventListener('click', () => applyPulseRating(btn.dataset.pulseStar));
  });
  if (pulseBranchGoogle) {
    pulseBranchGoogle.addEventListener('click', () => applyPulseRating(5));
  }
  if (pulseBranchPrivate) {
    pulseBranchPrivate.addEventListener('click', () => applyPulseRating(2));
  }
  applyPulseRating(5);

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
    if (progressFill) {
      const pct = (target + 1) / GOOGLE_STEPS.length;
      progressFill.style.transform = `scaleX(${pct})`;
    }
  }

  const controller = bindHybridScrolly({
    runwayEl,
    chapters,
    progressEl: null,
    stepCount: 4,
    thresholds: [0.24, 0.50, 0.76],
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
  const summaryEl = document.getElementById('tour-module-summary');
  const highlightsList = document.getElementById('tour-highlights-list');
  const mobilePanHint = document.getElementById('tour-mobile-pan-hint');
  const mobileFullscreenBtn = document.getElementById('tour-mobile-fullscreen-btn');
  if (!tabList) return;

  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[data-tour-panel]'));
  const capturesManifest = typeof __STACK_APP_CAPTURES__ !== 'undefined' ? __STACK_APP_CAPTURES__ : {};

  // Position de focus initiale par onglet sur mobile (< 768 px)
  const TOUR_MOBILE_FOCUS = {
    agenda: { mode: 'left', ratio: 0 },
    caisse: { mode: 'right', ratio: 1 },
    equipe: { mode: 'center', ratio: 0.44 },
    compta: { mode: 'left', ratio: 0 }
  };

  function computeTargetScrollLeft(key, scroller) {
    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const cfg = TOUR_MOBILE_FOCUS[key] || { mode: 'left', ratio: 0 };
    if (cfg.mode === 'right') return maxScroll;
    if (cfg.mode === 'center') return Math.round(maxScroll * cfg.ratio);
    return 0;
  }

  function updatePanFades(panel) {
    if (!panel) return;
    const scroller = panel.querySelector('.tour-pan-scroller');
    const fadeLeft = panel.querySelector('.tour-pan-fade.is-left');
    const fadeRight = panel.querySelector('.tour-pan-fade.is-right');
    if (!scroller || !fadeLeft || !fadeRight) return;
    const isMobile = window.innerWidth < 768;
    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    if (!isMobile || maxScroll <= 2) {
      fadeLeft.classList.remove('is-visible');
      fadeRight.classList.remove('is-visible');
      return;
    }
    fadeLeft.classList.toggle('is-visible', scroller.scrollLeft > 4);
    fadeRight.classList.toggle('is-visible', scroller.scrollLeft < maxScroll - 4);
  }

  function applyMobileFocus(panel) {
    if (!panel || panel.hidden) return;
    const scroller = panel.querySelector('.tour-pan-scroller');
    if (!scroller) return;
    if (window.innerWidth >= 768) {
      scroller.scrollLeft = 0;
      updatePanFades(panel);
      return;
    }
    scroller.scrollLeft = computeTargetScrollLeft(panel.dataset.tourPanel, scroller);
    updatePanFades(panel);
  }

  function updateMobileBar(activePanel) {
    if (!mobilePanHint) return;
    const hasCapture = Boolean(activePanel && activePanel.classList.contains('has-capture'));
    mobilePanHint.hidden = !hasCapture;
  }

  // Montage des captures PC HD (public/images/app/*-desktop.webp) dans une visionneuse focus glissable
  panels.forEach((panel) => {
    const key = panel.dataset.tourPanel;
    const capture = key ? capturesManifest[key] : null;
    const slot = panel.querySelector('[data-capture-slot]');
    const replica = panel.querySelector('.ui-canvas');
    const screen = TOUR_SCREENS.find((s) => s.key === key);
    if (!slot || !capture || !capture.desktop) return;

    const stage = document.createElement('div');
    stage.className = 'tour-pan-stage';

    const fadeLeft = document.createElement('div');
    fadeLeft.className = 'tour-pan-fade is-left';
    fadeLeft.setAttribute('aria-hidden', 'true');

    const fadeRight = document.createElement('div');
    fadeRight.className = 'tour-pan-fade is-right';
    fadeRight.setAttribute('aria-hidden', 'true');

    const scroller = document.createElement('div');
    scroller.className = 'tour-pan-scroller';

    const img = document.createElement('img');
    img.src = capture.desktop;
    img.alt = screen?.alt || `Aperçu ${key} STACK`;
    img.className = 'tour-capture-img';
    img.width = 1920;
    img.height = 1156;
    img.loading = 'eager';
    img.decoding = 'async';
    img.draggable = false;

    img.addEventListener('load', () => {
      if (!panel.hidden) {
        applyMobileFocus(panel);
      }
    });
    img.addEventListener('error', () => {
      slot.hidden = true;
      slot.innerHTML = '';
      if (replica) replica.hidden = false;
      panel.classList.remove('has-capture');
      if (!panel.hidden) updateMobileBar(panel);
    });

    scroller.addEventListener('scroll', () => updatePanFades(panel), { passive: true });
    scroller.appendChild(img);
    stage.appendChild(fadeLeft);
    stage.appendChild(fadeRight);
    stage.appendChild(scroller);

    slot.innerHTML = '';
    slot.appendChild(stage);
    slot.hidden = false;
    slot.tabIndex = 0;
    slot.setAttribute('aria-label', `Agrandir ${screen?.windowTitle || 'l\u2019aperçu'}`);
    if (replica) replica.hidden = true;
    panel.classList.add('has-capture');
  });

  function positionIndicator(activeTab) {
    if (!indicator || !activeTab) return;
    if (window.innerWidth < 768) {
      indicator.style.width = '0px';
      return;
    }
    const listRect = tabList.getBoundingClientRect();
    const tabRect = activeTab.getBoundingClientRect();
    indicator.style.width = `${tabRect.width}px`;
    indicator.style.transform = `translateX(${tabRect.left - listRect.left + tabList.scrollLeft}px)`;
  }

  function activateTab(key) {
    const idx = Math.max(0, TOUR_SCREENS.findIndex((s) => s.key === key));
    const screen = TOUR_SCREENS[idx];
    appState.activeTourIndex = idx;
    if (typeof appState.closeStackDrawer === 'function') appState.closeStackDrawer(false);

    let activeBtn = null;
    tabs.forEach((btn) => {
      const selected = btn.dataset.tourTab === screen.key;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
      if (selected) activeBtn = btn;
    });

    let activePanel = null;
    panels.forEach((panel) => {
      const match = panel.dataset.tourPanel === screen.key;
      panel.hidden = !match;
      panel.classList.toggle('is-active', match);
      if (match) activePanel = panel;
    });

    if (windowTitleEl) windowTitleEl.textContent = screen.windowTitle;
    if (summaryEl) summaryEl.textContent = screen.summary;
    if (highlightsList) {
      highlightsList.innerHTML = screen.highlights.map((item) => `<li>${item}</li>`).join('');
    }
    updateMobileBar(activePanel);
    positionIndicator(activeBtn);

    if (activePanel) {
      applyMobileFocus(activePanel);
      requestAnimationFrame(() => applyMobileFocus(activePanel));
    }
  }

  // Lightbox plein écran (Desktop + Mobile : navigation < / >, Ajuster / Zoom 100 %, scroll 2 axes)
  const lightbox = document.getElementById('tour-lightbox');
  const lightboxTitle = document.getElementById('tour-lightbox-title');
  const lightboxSub = document.getElementById('tour-lightbox-sub');
  const lightboxBody = document.getElementById('tour-lightbox-body');
  const zoomBtn = document.getElementById('tour-zoom-btn');
  const lightboxZoomBtns = lightbox ? Array.from(lightbox.querySelectorAll('[data-lightbox-zoom]')) : [];
  const lightboxNavBtns = lightbox ? Array.from(lightbox.querySelectorAll('[data-lightbox-nav]')) : [];
  let lastZoomTrigger = null;
  let lightboxZoomMode = 'fit';

  function setLightboxZoom(mode, screenKey) {
    lightboxZoomMode = mode === '100' ? '100' : 'fit';
    if (lightboxBody) {
      lightboxBody.classList.toggle('is-zoom-100', lightboxZoomMode === '100');
    }
    lightboxZoomBtns.forEach((btn) => {
      const active = btn.dataset.lightboxZoom === lightboxZoomMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (!lightboxBody) return;
    if (lightboxZoomMode === '100') {
      requestAnimationFrame(() => {
        lightboxBody.scrollLeft = computeTargetScrollLeft(screenKey, lightboxBody);
        lightboxBody.scrollTop = 0;
      });
    } else {
      lightboxBody.scrollLeft = 0;
      lightboxBody.scrollTop = 0;
    }
  }

  function renderLightboxScreen(idx, resetZoom = true) {
    if (!lightbox || !lightboxBody) return;
    const safeIdx = ((idx % TOUR_SCREENS.length) + TOUR_SCREENS.length) % TOUR_SCREENS.length;
    const screen = TOUR_SCREENS[safeIdx];
    activateTab(screen.key);
    const activePanel = panels.find((p) => p.dataset.tourPanel === screen.key);
    if (!activePanel) return;

    if (lightboxTitle) lightboxTitle.textContent = screen.windowTitle;
    if (lightboxSub) lightboxSub.textContent = screen.summary;
    lightboxBody.innerHTML = '';

    const capture = capturesManifest[screen.key];
    if (capture && capture.desktop && activePanel.classList.contains('has-capture')) {
      const img = document.createElement('img');
      img.src = capture.desktop;
      img.alt = screen.alt || screen.windowTitle;
      img.className = 'tour-lightbox-img';
      img.addEventListener('load', () => {
        if (lightboxZoomMode === '100') {
          lightboxBody.scrollLeft = computeTargetScrollLeft(screen.key, lightboxBody);
        }
      });
      lightboxBody.appendChild(img);
    } else {
      const replica = activePanel.querySelector('.ui-canvas');
      if (replica) {
        const clone = replica.cloneNode(true);
        clone.hidden = false;
        clone.classList.add('is-lightbox-preview');
        clone.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
        lightboxBody.appendChild(clone);
      }
    }

    setLightboxZoom(resetZoom ? 'fit' : lightboxZoomMode, screen.key);
  }

  function closeLightbox(restoreFocus = true) {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('is-lightbox-open');
    if (lightboxBody) {
      lightboxBody.classList.remove('is-zoom-100');
      lightboxBody.innerHTML = '';
    }
    if (restoreFocus && lastZoomTrigger) {
      safeFocus(lastZoomTrigger);
    }
    lastZoomTrigger = null;
  }

  function openLightbox(triggerEl = null) {
    if (!lightbox || !lightboxBody) return;
    lastZoomTrigger = triggerEl || document.activeElement;
    renderLightboxScreen(appState.activeTourIndex || 0, true);
    lightbox.hidden = false;
    document.body.classList.add('is-lightbox-open');
    const closeBtn = document.getElementById('tour-lightbox-close');
    if (closeBtn) safeFocus(closeBtn);
  }

  if (zoomBtn) {
    zoomBtn.addEventListener('click', () => openLightbox(zoomBtn));
  }
  if (mobileFullscreenBtn) {
    mobileFullscreenBtn.addEventListener('click', () => openLightbox(mobileFullscreenBtn));
  }
  panels.forEach((panel) => {
    const slot = panel.querySelector('[data-capture-slot]');
    if (!slot) return;
    slot.addEventListener('click', () => {
      if (window.innerWidth >= 768) openLightbox(slot);
    });
    slot.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(slot);
      }
    });
  });

  if (lightbox) {
    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', () => closeLightbox(true));
    });
    lightboxZoomBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const screen = TOUR_SCREENS[appState.activeTourIndex] || TOUR_SCREENS[0];
        setLightboxZoom(btn.dataset.lightboxZoom, screen.key);
      });
    });
    lightboxNavBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const dir = Number(btn.dataset.lightboxNav) || 1;
        renderLightboxScreen((appState.activeTourIndex || 0) + dir, true);
      });
    });
    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') {
        closeLightbox(true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        renderLightboxScreen((appState.activeTourIndex || 0) - 1, true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        renderLightboxScreen((appState.activeTourIndex || 0) + 1, true);
      }
    });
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
    const activePanel = panels.find((p) => !p.hidden);
    if (activePanel) applyMobileFocus(activePanel);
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
    const activePanel = panels.find((p) => !p.hidden);
    if (activePanel) applyMobileFocus(activePanel);
  });
}

/* Micro-interactions 100% fonctionnelles des 4 vues vrai STACK + modales applicatives */
function initProductUiInteractions() {
  const escapeHtml = (str) => String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  // 0. Contrôleur de tiroirs confinés DANS le châssis STACK (zéro popup plein écran, zéro blocage scroll page)
  const appDrawer = document.getElementById('ui-app-drawer');
  const appDrawerSheet = document.getElementById('ui-app-drawer-sheet');
  let lastTriggerEl = null;

  function closeStackModal(restoreFocus = false) {
    if (!appDrawer || appDrawer.hidden) return;
    appDrawer.hidden = true;
    if (appDrawerSheet) appDrawerSheet.innerHTML = '';
    if (restoreFocus && lastTriggerEl) {
      safeFocus(lastTriggerEl);
    }
    lastTriggerEl = null;
  }

  appState.closeStackDrawer = closeStackModal;

  function buildDrawerShell({ title, sub = '', iconClass = 'is-mint', iconSvg = '', bodyHtml = '', footerHtml = '' }) {
    return `
      <div class="sdrawer-head">
        <button type="button" class="sdrawer-back" data-drawer-close>&larr; Retour</button>
        <div class="sdrawer-head-title">
          ${iconSvg ? `<span class="ui-icon-badge ${iconClass} is-sm" aria-hidden="true">${iconSvg}</span>` : ''}
          <div>
            <h4 class="sdrawer-title">${title}</h4>
            ${sub ? `<p class="sdrawer-sub">${sub}</p>` : ''}
          </div>
        </div>
        <button type="button" class="smodal-close" data-drawer-close aria-label="Fermer">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="sdrawer-body">${bodyHtml}</div>
      ${footerHtml ? `<div class="sdrawer-footer">${footerHtml}</div>` : ''}
    `;
  }

  function openStackModal({ templateId, html, shell, compact = false, trigger = null }) {
    if (!appDrawer || !appDrawerSheet) return;
    lastTriggerEl = trigger || document.activeElement;
    appDrawerSheet.classList.toggle('is-compact', compact);
    appDrawerSheet.innerHTML = '';
    if (templateId) {
      const tpl = document.getElementById(templateId);
      if (tpl && 'content' in tpl) {
        appDrawerSheet.appendChild(tpl.content.cloneNode(true));
      }
    } else if (shell) {
      appDrawerSheet.innerHTML = buildDrawerShell(shell);
    } else if (html) {
      appDrawerSheet.innerHTML = html;
    }
    appDrawer.hidden = false;
    safeFocus(appDrawerSheet);
    appDrawerSheet.querySelectorAll('[data-drawer-close], [data-smodal-close]').forEach((btn) => {
      btn.addEventListener('click', () => closeStackModal(false));
    });
  }

  if (appDrawer) {
    appDrawer.querySelectorAll('[data-drawer-close]').forEach((el) => {
      el.addEventListener('click', () => closeStackModal(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !appDrawer.hidden) closeStackModal(true);
    });
  }

  // 1. AGENDA : Semaine/Jour, filtre collaborateur, fiche RDV -> Caisse, popup Nouveau RDV
  const filterBtns = Array.from(document.querySelectorAll('[data-agenda-filter]'));
  const viewBtns = Array.from(document.querySelectorAll('[data-agenda-view]'));
  const calShell = document.getElementById('ui-cal-shell');
  const marCol = document.getElementById('ui-cal-col-mar');
  const countEl = document.getElementById('ui-agenda-count');
  const openNewRdvBtn = document.getElementById('ui-open-new-rdv');

  const staffDisplayNames = {
    camille: 'Camille',
    chloe: 'Chloé',
    lucas: 'Lucas',
    sarah: 'Sarah'
  };
  const staffColorClass = {
    camille: 'is-blue',
    chloe: 'is-sage',
    lucas: 'is-amber',
    sarah: 'is-rose'
  };

  let activeAgendaFilter = 'all';
  let todayRdvTotal = 11;

  function applyAgendaFilter(staff) {
    activeAgendaFilter = staff || 'all';
    filterBtns.forEach((b) => {
      const active = b.dataset.agendaFilter === activeAgendaFilter;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    const cards = Array.from(document.querySelectorAll('[data-agenda-rdv]'));
    let matchCount = 0;
    cards.forEach((card) => {
      const match = activeAgendaFilter === 'all' || card.dataset.staff === activeAgendaFilter;
      card.classList.toggle('is-dimmed', !match);
      card.classList.toggle('is-highlighted', activeAgendaFilter !== 'all' && match);
      if (match) matchCount += 1;
    });
    if (countEl) {
      countEl.textContent = activeAgendaFilter === 'all'
        ? `${todayRdvTotal} RDV aujourd\u2019hui`
        : `${matchCount} créneaux · ${staffDisplayNames[activeAgendaFilter] || ''}`;
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyAgendaFilter(btn.dataset.agendaFilter || 'all'));
  });

  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.agendaView === 'day' ? 'day' : 'week';
      viewBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (calShell) calShell.classList.toggle('is-day-mode', mode === 'day');
    });
  });

  const NEW_RDV_SERVICES = {
    coupe: { label: 'Shampoing, coupe & brushing', duration: 60, price: 55, itemKey: 'coupe' },
    balayage: { label: 'Balayage signature & soin', duration: 150, price: 145, itemKey: 'balayage' },
    coloration: { label: 'Coloration racines & brushing', duration: 90, price: 78, itemKey: 'coloration' },
    degrade: { label: 'Dégradé américain & barbe', duration: 45, price: 42, itemKey: 'coupe' }
  };

  function addMinutesToTime(hhmm, mins) {
    const [h, m] = hhmm.split(':').map(Number);
    const total = h * 60 + m + mins;
    const eh = String(Math.floor(total / 60)).padStart(2, '0');
    const em = String(total % 60).padStart(2, '0');
    return `${eh}:${em}`;
  }

  if (openNewRdvBtn) {
    openNewRdvBtn.addEventListener('click', () => {
      openStackModal({ templateId: 'tpl-drawer-new-rdv', trigger: openNewRdvBtn });
      const form = document.getElementById('smodal-rdv-form');
      const clientInput = document.getElementById('smodal-rdv-client');
      const staffSel = document.getElementById('smodal-rdv-staff');
      const serviceSel = document.getElementById('smodal-rdv-service');
      const timeSel = document.getElementById('smodal-rdv-time');

      const recapClient = document.getElementById('smodal-rdv-recap-client');
      const recapStaff = document.getElementById('smodal-rdv-recap-staff');
      const recapSlot = document.getElementById('smodal-rdv-recap-slot');
      const recapTotal = document.getElementById('smodal-rdv-recap-total');

      function syncRdvRecap() {
        const svc = NEW_RDV_SERVICES[serviceSel?.value] || NEW_RDV_SERVICES.coupe;
        const t = timeSel?.value || '17:00';
        const endT = addMinutesToTime(t, svc.duration);
        const clientName = (clientInput?.value || '').trim() || 'Client de passage';
        const staffKey = staffSel?.value || 'camille';

        if (recapClient) recapClient.textContent = clientName;
        if (recapStaff) recapStaff.textContent = staffDisplayNames[staffKey] || 'Camille';
        if (recapSlot) recapSlot.textContent = `${t} \u2192 ${endT} (${svc.duration} min)`;
        if (recapTotal) recapTotal.textContent = formatEuroFr(svc.price, 2);
      }

      appDrawerSheet?.querySelectorAll('[data-rdv-preset-client]').forEach((chip) => {
        chip.addEventListener('click', () => {
          if (clientInput) clientInput.value = chip.dataset.rdvPresetClient || 'Sophie M.';
          syncRdvRecap();
        });
      });

      [clientInput, staffSel, serviceSel, timeSel].forEach((el) => {
        if (el) {
          el.addEventListener('input', syncRdvRecap);
          el.addEventListener('change', syncRdvRecap);
        }
      });
      syncRdvRecap();

      function layoutAgendaColumn(col) {
        if (!col) return;
        const cards = Array.from(col.querySelectorAll('[data-agenda-rdv]')).map((el) => {
          el.classList.remove('is-half-left', 'is-half-right');
          const top = parseFloat(el.style.top) || 0;
          const height = parseFloat(el.style.height) || el.offsetHeight || 46;
          return { el, top, bottom: top + height };
        });
        for (let i = 0; i < cards.length; i += 1) {
          for (let j = i + 1; j < cards.length; j += 1) {
            const a = cards[i];
            const b = cards[j];
            if (a.top < b.bottom - 2 && b.top < a.bottom - 2) {
              a.el.classList.add('is-half-left');
              b.el.classList.add('is-half-right');
            }
          }
        }
      }

      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const svc = NEW_RDV_SERVICES[serviceSel?.value] || NEW_RDV_SERVICES.coupe;
          const t = timeSel?.value || '17:00';
          const clientName = (clientInput?.value || '').trim() || 'Sophie M.';
          const staffKey = staffSel?.value || 'camille';
          // Échelle mathématique stricte 40px/h (09:00=0, 10:30=60, 13:30=180, 17:00=320, fin=400)
          const topMap = { '10:30': 60, '13:30': 180, '17:00': 320 };
          const topPx = topMap[t] ?? 320;
          const rawHeight = Math.max(46, Math.round(svc.duration * (40 / 60)));
          const heightPx = Math.min(rawHeight, Math.max(46, 396 - topPx));

          if (marCol) {
            const existingAdded = marCol.querySelector(`[data-rdv-added="${t}"]`);
            if (existingAdded) existingAdded.remove();
            else todayRdvTotal += 1;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `ui-cal-ev ${staffColorClass[staffKey] || 'is-blue'}`;
            btn.setAttribute('data-agenda-rdv', '');
            btn.setAttribute('data-rdv-added', t);
            btn.dataset.staff = staffKey;
            btn.dataset.rdvClient = clientName;
            btn.dataset.rdvService = svc.label;
            btn.dataset.rdvItem = svc.itemKey;
            btn.dataset.rdvTime = t;
            btn.dataset.rdvDuration = `${svc.duration} min`;
            btn.dataset.rdvPrice = String(svc.price);
            btn.dataset.rdvStatus = 'Acompte réglé';
            btn.style.top = `${topPx}px`;
            btn.style.height = `${heightPx}px`;
            btn.innerHTML = `
              <span class="ui-cal-ev-line1">
                <span class="ui-cal-ev-time tnum">${escapeHtml(t)}</span>
                <strong>${escapeHtml(svc.label)}</strong>
                <span class="ui-cal-badge is-new">Nouveau</span>
              </span>
              <span class="ui-cal-ev-line2">${escapeHtml(clientName)} · ${escapeHtml(staffDisplayNames[staffKey] || 'Camille')}</span>
            `;
            marCol.appendChild(btn);
            layoutAgendaColumn(marCol);
          }

          applyAgendaFilter('all');
          closeStackModal(false);
        });
      }
    });
  }

  // 2. CAISSE : collaborateur actif, catalogue + recherche live, ticket #418, Historique & Confirmation
  const POS_CATALOG = {
    coupe: { name: 'Shampoing, coupe & brushing', meta: 'Prestation · 60\u00A0min', price: 55 },
    balayage: { name: 'Balayage signature & soin', meta: 'Prestation · 150\u00A0min', price: 145 },
    coloration: { name: 'Coloration racines & brushing', meta: 'Prestation · 90\u00A0min', price: 78 },
    masque: { name: 'Masque 200\u00A0ml', meta: 'Stock \u22121 auto', price: 36 },
    soin: { name: 'Soin nutritif 250\u00A0ml', meta: 'Stock \u22121 auto', price: 32 },
    huile: { name: 'Huile brillante 100\u00A0ml', meta: 'Stock \u22121 auto', price: 28 }
  };

  let ticketQty = { coupe: 1, soin: 1 };
  let activeTicketClient = 'Julie M.';
  let activeTicketStaff = 'Camille';
  let activeTicketNum = 418;
  let payMode = 't600';
  let activePosCat = 'all';
  let activePosKind = 'all';

  const ticketHistory = [
    { num: '#417', client: 'Claire D.', staff: 'Sarah', mode: 'Carte', total: 145, time: '10:50' },
    { num: '#416', client: 'Thomas B.', staff: 'Lucas', mode: 'Espèces', total: 42, time: '10:15' },
    { num: '#415', client: 'Élodie R.', staff: 'Camille', mode: 'Carte', total: 78, time: '09:40' }
  ];

  const ticketLinesEl = document.getElementById('ui-ticket-lines');
  const subtotalValEl = document.getElementById('ui-ticket-subtotal-val');
  const totalValEl = document.getElementById('ui-ticket-total-val');
  const payBtn = document.getElementById('ui-caisse-pay-btn');
  const ticketClientNameEl = document.getElementById('ui-ticket-client-name');
  const ticketInitialsEl = document.getElementById('ui-ticket-initials');
  const ticketStaffEl = document.getElementById('ui-ticket-staff-name');
  const ticketNumEl = document.getElementById('ui-ticket-num');
  const posSearchInput = document.getElementById('ui-pos-search-input');
  const openHistoryBtn = document.getElementById('ui-open-tickets-history');

  const caisseStaffBtns = Array.from(document.querySelectorAll('[data-caisse-staff]'));
  const itemBtns = Array.from(document.querySelectorAll('[data-caisse-item]'));
  const modeBtns = Array.from(document.querySelectorAll('[data-caisse-mode]'));
  const catBtns = Array.from(document.querySelectorAll('[data-pos-cat]'));
  const kindBtns = Array.from(document.querySelectorAll('[data-pos-kind]'));
  const tileCards = Array.from(document.querySelectorAll('[data-pos-cat-item]'));

  function getInitials(name) {
    const parts = String(name || 'JM').trim().split(/\s+/);
    return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase();
  }

  function setCaisseStaff(staffName) {
    activeTicketStaff = staffName || 'Camille';
    if (ticketStaffEl) ticketStaffEl.textContent = activeTicketStaff;
    caisseStaffBtns.forEach((b) => {
      const active = b.dataset.caisseStaff === activeTicketStaff;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  caisseStaffBtns.forEach((btn) => {
    btn.addEventListener('click', () => setCaisseStaff(btn.dataset.caisseStaff || 'Camille'));
  });

  function computeTicketTotals() {
    const keys = Object.keys(POS_CATALOG).filter((k) => (ticketQty[k] || 0) > 0);
    if (keys.length === 0) {
      ticketQty.coupe = 1;
      keys.push('coupe');
    }
    let subtotal = 0;
    keys.forEach((k) => { subtotal += POS_CATALOG[k].price * ticketQty[k]; });
    const rest = Math.max(0, subtotal - 16.5);
    return { keys, subtotal, rest };
  }

  function renderCaisseTicket() {
    const { keys, subtotal, rest } = computeTicketTotals();
    const formattedRest = formatEuroFr(rest, 2);

    if (ticketClientNameEl) ticketClientNameEl.textContent = activeTicketClient;
    if (ticketInitialsEl) ticketInitialsEl.textContent = getInitials(activeTicketClient);
    if (ticketStaffEl) ticketStaffEl.textContent = activeTicketStaff;
    if (ticketNumEl) ticketNumEl.textContent = `#${activeTicketNum}`;

    if (ticketLinesEl) {
      ticketLinesEl.innerHTML = keys
        .map((key) => {
          const item = POS_CATALOG[key];
          const qty = ticketQty[key];
          const lineTotal = item.price * qty;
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
    }

    if (subtotalValEl) subtotalValEl.textContent = formatEuroFr(subtotal, 2);
    if (totalValEl) totalValEl.textContent = formattedRest;

    Object.keys(POS_CATALOG).forEach((key) => {
      const qty = ticketQty[key] || 0;
      const badge = document.querySelector(`[data-tile-badge="${key}"]`);
      if (badge) badge.textContent = qty > 0 ? `${qty}×` : '+';
      const miniBadge = document.querySelector(`[data-mini-badge="${key}"]`);
      if (miniBadge) miniBadge.textContent = qty > 0 ? '✓' : '+';
      document.querySelectorAll(`[data-caisse-item="${key}"]`).forEach((card) => {
        card.classList.toggle('is-added', qty > 0);
        card.setAttribute('aria-pressed', qty > 0 ? 'true' : 'false');
      });
    });

    if (payBtn) {
      const prefix = payMode === 'especes'
        ? 'Encaisser en espèces'
        : 'Encaisser par carte';
      payBtn.innerHTML = `${prefix} · <span id="ui-caisse-btn-amount" class="tnum nowrap">${formattedRest}</span>`;
    }
  }

  // Clic sur une carte RDV de l'agenda -> Fiche RDV + Ouvrir en caisse
  if (calShell) {
    calShell.addEventListener('click', (e) => {
      const card = e.target.closest('[data-agenda-rdv]');
      if (!card) return;
      const client = card.dataset.rdvClient || 'Julie M.';
      const service = card.dataset.rdvService || 'Shampoing, coupe & brushing';
      const staffKey = card.dataset.staff || 'camille';
      const staffLabel = staffDisplayNames[staffKey] || 'Camille';
      const time = card.dataset.rdvTime || '09:30';
      const duration = card.dataset.rdvDuration || '60 min';
      const price = Number(card.dataset.rdvPrice || 55);
      const status = card.dataset.rdvStatus || 'Acompte réglé';
      const itemKey = card.dataset.rdvItem || 'coupe';

      openStackModal({
        compact: true,
        trigger: card,
        shell: {
          title: escapeHtml(client),
          sub: `${escapeHtml(time)} · ${escapeHtml(duration)} · ${escapeHtml(staffLabel)}`,
          iconClass: 'is-mint',
          iconSvg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
          bodyHtml: `
            <div class="smodal-card">
              <div class="smodal-meta-list">
                <div class="smodal-meta-row"><span>Prestation</span><strong>${escapeHtml(service)}</strong></div>
                <div class="smodal-meta-row"><span>Coiffeur</span><strong>${escapeHtml(staffLabel)}</strong></div>
                <div class="smodal-meta-row"><span>Statut</span><span class="smodal-tag is-mint">${escapeHtml(status)}</span></div>
              </div>
              <div class="smodal-total-line">
                <span>Montant prestation</span>
                <strong class="tnum nowrap">${formatEuroFr(price, 2)}</strong>
              </div>
            </div>
          `,
          footerHtml: `
            <button type="button" class="smodal-btn-secondary" data-drawer-close>Fermer</button>
            <button id="smodal-open-in-caisse" type="button" class="smodal-btn-primary">Ouvrir en caisse &rarr;</button>
          `
        }
      });

      document.getElementById('smodal-open-in-caisse')?.addEventListener('click', () => {
        activeTicketClient = client;
        ticketQty = { [POS_CATALOG[itemKey] ? itemKey : 'coupe']: 1 };
        const matchedStaff = ['Camille', 'Lucas', 'Sarah', 'Chloé'].includes(staffLabel) ? staffLabel : 'Camille';
        setCaisseStaff(matchedStaff);
        const activeView = document.getElementById('ui-ticket-active-view');
        const paidView = document.getElementById('ui-ticket-paid-view');
        if (activeView) activeView.hidden = false;
        if (paidView) paidView.hidden = true;
        renderCaisseTicket();
        closeStackModal(false);
        document.getElementById('tab-caisse')?.click();
      });
    });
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
      if ((ticketQty[key] || 0) > 0) delete ticketQty[key];
      else ticketQty[key] = 1;
      renderCaisseTicket();
    });
  });

  function applyPosFilters() {
    const q = (posSearchInput?.value || '').trim().toLowerCase();
    tileCards.forEach((card) => {
      const cat = card.dataset.posCatItem || '';
      const haystack = (card.dataset.posSearch || card.textContent || '').toLowerCase();
      const kindMatch = activePosKind === 'revente' ? cat === 'revente' : true;
      const catMatch = activePosCat === 'all' || cat === activePosCat;
      const searchMatch = !q || haystack.includes(q);
      card.hidden = !(kindMatch && catMatch && searchMatch);
    });
  }

  catBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activePosCat = btn.dataset.posCat || 'all';
      catBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      applyPosFilters();
    });
  });

  kindBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activePosKind = btn.dataset.posKind || 'all';
      kindBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      applyPosFilters();
    });
  });

  if (posSearchInput) {
    posSearchInput.addEventListener('input', applyPosFilters);
  }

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

  if (openHistoryBtn) {
    openHistoryBtn.addEventListener('click', () => {
      openStackModal({
        compact: true,
        trigger: openHistoryBtn,
        shell: {
          title: 'Historique tickets',
          sub: 'Derniers encaissements de Mardi 14',
          iconClass: 'is-sky',
          iconSvg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
          bodyHtml: `
            <div class="smodal-card">
              <div class="smodal-list">
                ${ticketHistory.slice(0, 5).map((t) => `
                  <div class="smodal-list-row">
                    <div>
                      <strong>${escapeHtml(t.num)} · ${escapeHtml(t.client)}</strong>
                      <span>${escapeHtml(t.time)} · ${escapeHtml(t.staff)} · ${escapeHtml(t.mode)}</span>
                    </div>
                    <strong class="is-emerald tnum nowrap">${formatEuroFr(t.total, 2)}</strong>
                  </div>
                `).join('')}
              </div>
            </div>
          `,
          footerHtml: '<button type="button" class="smodal-btn-primary" data-drawer-close>Fermer</button>'
        }
      });
    });
  }

  const ticketActiveView = document.getElementById('ui-ticket-active-view');
  const ticketPaidView = document.getElementById('ui-ticket-paid-view');
  const ticketPaidTitle = document.getElementById('ui-ticket-paid-title');
  const ticketPaidDesc = document.getElementById('ui-ticket-paid-desc');
  const ticketNewBtn = document.getElementById('ui-ticket-new-btn');

  if (payBtn) {
    payBtn.addEventListener('click', () => {
      const { rest } = computeTicketTotals();
      const modeLabel = payMode === 'especes' ? 'Espèces' : 'Carte';
      const paidNum = `#${activeTicketNum}`;
      ticketHistory.unshift({
        num: paidNum,
        client: activeTicketClient,
        staff: activeTicketStaff,
        mode: modeLabel,
        total: rest,
        time: 'À l\u2019instant'
      });

      if (ticketPaidTitle) ticketPaidTitle.textContent = `Encaissement validé · ${formatEuroFr(rest, 2)}`;
      if (ticketPaidDesc) {
        ticketPaidDesc.textContent = `Ticket ${paidNum} (${activeTicketClient} · ${modeLabel}) réglé. Stock mis à jour automatiquement · Écoute client programmée.`;
      }
      if (ticketActiveView) ticketActiveView.hidden = true;
      if (ticketPaidView) ticketPaidView.hidden = false;
    });
  }

  if (ticketNewBtn) {
    ticketNewBtn.addEventListener('click', () => {
      activeTicketNum += 1;
      activeTicketClient = 'Julie M.';
      ticketQty = { coupe: 1, soin: 1 };
      setCaisseStaff('Camille');
      renderCaisseTicket();
      if (ticketPaidView) ticketPaidView.hidden = true;
      if (ticketActiveView) ticketActiveView.hidden = false;
    });
  }

  renderCaisseTicket();

  // 3. COMPTA : KPI dynamiques, courbe interactive 12m/30j/7j à points cliquables, Actions rapides & Clôture Z
  const comptaState = {
    ca: 61377,
    depenses: 26604,
    zHistory: [
      { day: 'Mar 14', gap: '0,00\u00A0€ écart', total: 1250 },
      { day: 'Sam 11', gap: '0,00\u00A0€ écart', total: 1640 },
      { day: 'Ven 10', gap: '0,00\u00A0€ écart', total: 1180 }
    ]
  };

  function syncComptaKpis() {
    const net = comptaState.ca - comptaState.depenses;
    const marge = Math.max(0, Math.round((net / comptaState.ca) * 100));
    const caEl = document.getElementById('ui-kpi-ca');
    const depEl = document.getElementById('ui-kpi-depenses');
    const netEl = document.getElementById('ui-kpi-net');
    const margeEl = document.getElementById('ui-kpi-marge');
    if (caEl) caEl.textContent = formatEuroFr(comptaState.ca, 0);
    if (depEl) depEl.textContent = formatEuroFr(comptaState.depenses, 0);
    if (netEl) netEl.textContent = `+${formatEuroFr(net, 0)}`;
    if (margeEl) margeEl.textContent = `${marge}\u00A0%`;
  }

  const COMPTA_CHARTS = {
    '12m': {
      line: 'M 16 92 C 72 95, 118 76, 150 68 C 198 56, 238 42, 286 52 C 334 62, 372 78, 416 54 C 462 32, 502 28, 544 16',
      area: 'M 16 92 C 72 95, 118 76, 150 68 C 198 56, 238 42, 286 52 C 334 62, 372 78, 416 54 C 462 32, 502 28, 544 16 L 544 124 L 16 124 Z',
      yAxis: ['8\u00A0k€', '4\u00A0k€', '0\u00A0€'],
      points: [
        { short: 'Jan', full: 'Janv. 2026', val: 3120, x: 16, y: 92 },
        { short: 'Avr', full: 'Avril 2026', val: 4630, x: 150, y: 68 },
        { short: 'Juil', full: 'Juil. 2026', val: 5840, x: 286, y: 52 },
        { short: 'Oct', full: 'Oct. 2026', val: 5720, x: 416, y: 54 },
        { short: 'Déc', full: 'Déc. 2026', val: 8108, x: 544, y: 16 }
      ],
      defaultIndex: 4
    },
    '30d': {
      line: 'M 16 86 C 95 76, 148 56, 192 60 C 260 66, 315 44, 368 42 C 440 40, 495 28, 544 20',
      area: 'M 16 86 C 95 76, 148 56, 192 60 C 260 66, 315 44, 368 42 C 440 40, 495 28, 544 20 L 544 124 L 16 124 Z',
      yAxis: ['2,5\u00A0k€', '1,2\u00A0k€', '0\u00A0€'],
      points: [
        { short: 'Sem. 1', full: 'Semaine 1', val: 1420, x: 16, y: 86 },
        { short: 'Sem. 2', full: 'Semaine 2', val: 1890, x: 192, y: 60 },
        { short: 'Sem. 3', full: 'Semaine 3', val: 1980, x: 368, y: 42 },
        { short: 'Sem. 4', full: 'Semaine 4', val: 2140, x: 544, y: 20 }
      ],
      defaultIndex: 3
    },
    '7d': {
      line: 'M 16 94 C 82 84, 128 72, 192 64 C 262 56, 312 68, 368 48 C 442 26, 496 24, 544 18',
      area: 'M 16 94 C 82 84, 128 72, 192 64 C 262 56, 312 68, 368 48 C 442 26, 496 24, 544 18 L 544 124 L 16 124 Z',
      yAxis: ['1,8\u00A0k€', '900\u00A0€', '0\u00A0€'],
      points: [
        { short: 'Mar', full: 'Mardi 14', val: 940, x: 16, y: 94 },
        { short: 'Mer', full: 'Mercredi 15', val: 1210, x: 192, y: 64 },
        { short: 'Ven', full: 'Vendredi 17', val: 1420, x: 368, y: 48 },
        { short: 'Sam', full: 'Samedi 18', val: 1640, x: 544, y: 18 }
      ],
      defaultIndex: 3
    }
  };

  const chartBtns = Array.from(document.querySelectorAll('[data-compta-range]'));
  const linePath = document.getElementById('ui-compta-line');
  const areaPath = document.getElementById('ui-compta-area');
  const guideEl = document.getElementById('ui-compta-guide');
  const pointsWrap = document.getElementById('ui-compta-points');
  const axisEl = document.getElementById('ui-compta-axis');
  const yAxisEl = document.getElementById('ui-chart-yaxis');
  const peakEl = document.getElementById('ui-chart-peak');

  let activeComptaRange = '12m';

  function selectComptaPoint(rangeKey, ptIdx) {
    const data = COMPTA_CHARTS[rangeKey] || COMPTA_CHARTS['12m'];
    const pt = data.points[ptIdx] || data.points[data.points.length - 1];
    if (guideEl) {
      guideEl.style.left = `${((pt.x / 560) * 100).toFixed(2)}%`;
      guideEl.style.top = `${((pt.y / 144) * 100).toFixed(2)}%`;
    }
    if (peakEl) {
      peakEl.innerHTML = `${pt.full}&nbsp;: <strong>${formatEuroFr(pt.val, 0)}</strong>`;
    }
    pointsWrap?.querySelectorAll('.ui-chart-pt-btn').forEach((b, i) => {
      b.classList.toggle('is-active', i === ptIdx);
      b.setAttribute('aria-pressed', i === ptIdx ? 'true' : 'false');
    });
    axisEl?.querySelectorAll('.ui-chart-axis-btn').forEach((b, i) => {
      b.classList.toggle('is-active', i === ptIdx);
    });
  }

  function renderComptaChart(rangeKey) {
    activeComptaRange = COMPTA_CHARTS[rangeKey] ? rangeKey : '12m';
    const data = COMPTA_CHARTS[activeComptaRange];
    if (linePath) linePath.setAttribute('d', data.line);
    if (areaPath) areaPath.setAttribute('d', data.area);
    if (yAxisEl) yAxisEl.innerHTML = data.yAxis.map((v) => `<span>${v}</span>`).join('');

    if (pointsWrap) {
      pointsWrap.innerHTML = data.points
        .map((pt, idx) => `
          <button type="button" class="ui-chart-pt-btn${idx === data.defaultIndex ? ' is-active' : ''}" data-chart-pt="${idx}" style="left:${((pt.x / 560) * 100).toFixed(2)}%; top:${((pt.y / 144) * 100).toFixed(2)}%;" aria-label="${pt.full} : ${formatEuroFr(pt.val, 0)}" aria-pressed="${idx === data.defaultIndex ? 'true' : 'false'}">
            <span class="ui-chart-pt-dot" aria-hidden="true"></span>
          </button>
        `)
        .join('');
      pointsWrap.querySelectorAll('[data-chart-pt]').forEach((ptBtn) => {
        const idx = Number(ptBtn.dataset.chartPt);
        ptBtn.addEventListener('click', () => selectComptaPoint(activeComptaRange, idx));
        ptBtn.addEventListener('mouseenter', () => selectComptaPoint(activeComptaRange, idx));
      });
    }

    if (axisEl) {
      axisEl.innerHTML = data.points
        .map((pt, idx) => `<button type="button" class="ui-chart-axis-btn${idx === data.defaultIndex ? ' is-active' : ''}" data-chart-axis="${idx}">${pt.short}</button>`)
        .join('');
      axisEl.querySelectorAll('[data-chart-axis]').forEach((axBtn) => {
        axBtn.addEventListener('click', () => selectComptaPoint(activeComptaRange, Number(axBtn.dataset.chartAxis)));
      });
    }

    selectComptaPoint(activeComptaRange, data.defaultIndex);
  }

  chartBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.comptaRange || '12m';
      chartBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderComptaChart(key);
    });
  });
  renderComptaChart('12m');

  // Tiroirs confinés Actions rapides Compta + bouton Exporter
  function openExportModal(trigger) {
    openStackModal({
      compact: true,
      trigger,
      shell: {
        title: 'Exports FEC &amp; Bilan PDF',
        sub: 'Envoi automatique le 1er à 08:00',
        iconClass: 'is-sky',
        iconSvg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
        bodyHtml: `
          <div class="smodal-card">
            <div class="smodal-list">
              <div class="smodal-list-row">
                <div><strong>Bilan mensuel PDF</strong><span>Recettes CB, espèces, acomptes et TVA</span></div>
                <span class="smodal-tag is-mint">Prêt</span>
              </div>
              <div class="smodal-list-row">
                <div><strong>Fichier FEC comptable</strong><span>Import direct cabinet d'expertise</span></div>
                <span class="smodal-tag is-mint">Prêt</span>
              </div>
            </div>
            <div class="smodal-mint-banner">
              <span>Bilan PDF + Fichier FEC prêts pour votre comptable.</span>
            </div>
          </div>
        `,
        footerHtml: '<button type="button" class="smodal-btn-primary" data-drawer-close>Fermer</button>'
      }
    });
  }

  document.getElementById('ui-compta-export-btn')?.addEventListener('click', (e) => openExportModal(e.currentTarget));

  document.querySelectorAll('[data-compta-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.comptaAction;
      if (action === 'export') {
        openExportModal(btn);
      } else if (action === 'expense') {
        openStackModal({
          compact: true,
          trigger: btn,
          shell: {
            title: 'Nouvelle dépense',
            sub: 'Mise à jour instantanée du résultat net',
            iconClass: 'is-amber',
            iconSvg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
            bodyHtml: `
              <form id="smodal-expense-form" class="smodal-card" novalidate>
                <div class="smodal-field">
                  <label for="smodal-exp-vendor">Fournisseur</label>
                  <input id="smodal-exp-vendor" type="text" class="smodal-input" value="Grossiste Soins Pro" required>
                </div>
                <div class="smodal-field">
                  <label for="smodal-exp-amount">Montant TTC (€)</label>
                  <input id="smodal-exp-amount" type="number" class="smodal-input tnum" value="180" min="1" max="50000" required>
                </div>
              </form>
            `,
            footerHtml: `
              <button type="button" class="smodal-btn-secondary" data-drawer-close>Annuler</button>
              <button type="submit" form="smodal-expense-form" class="smodal-btn-primary">Enregistrer</button>
            `
          }
        });
        document.getElementById('smodal-expense-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const val = Math.max(0, Number(document.getElementById('smodal-exp-amount')?.value || 0));
          if (val > 0) {
            comptaState.depenses += Math.round(val);
            syncComptaKpis();
          }
          closeStackModal(false);
        });
      } else if (action === 'ocr') {
        openStackModal({
          compact: true,
          trigger: btn,
          shell: {
            title: 'Scanner une facture (OCR)',
            sub: 'Lecture automatique du justificatif',
            iconClass: 'is-lavender',
            iconSvg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
            bodyHtml: `
              <div class="smodal-card">
                <div class="smodal-meta-list">
                  <div class="smodal-meta-row"><span>Fournisseur</span><strong>Atelier Soins Pro</strong></div>
                  <div class="smodal-meta-row"><span>Montant TTC</span><strong class="tnum nowrap">432,00&nbsp;€</strong></div>
                  <div class="smodal-meta-row"><span>Catégorie</span><strong>Fournitures</strong></div>
                  <div class="smodal-meta-row"><span>Lecture OCR</span><span class="smodal-tag is-mint">Validée</span></div>
                </div>
              </div>
            `,
            footerHtml: `
              <button type="button" class="smodal-btn-secondary" data-drawer-close>Fermer</button>
              <button id="smodal-ocr-apply" type="button" class="smodal-btn-primary">Importer (+432&nbsp;€)</button>
            `
          }
        });
        document.getElementById('smodal-ocr-apply')?.addEventListener('click', () => {
          comptaState.depenses += 432;
          syncComptaKpis();
          closeStackModal(false);
        });
      } else if (action === 'zlist') {
        openStackModal({
          compact: true,
          trigger: btn,
          shell: {
            title: 'Clôtures Z &amp; Liasse mensuelle',
            sub: 'Archives journalières rapprochées',
            iconClass: 'is-mint',
            iconSvg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
            bodyHtml: `
              <div class="smodal-card">
                <div class="smodal-list">
                  ${comptaState.zHistory.slice(0, 5).map((z) => `
                    <div class="smodal-list-row">
                      <div>
                        <strong>${escapeHtml(z.day)}</strong>
                        <span style="color:#059669; font-weight:600;">${escapeHtml(z.gap)}</span>
                      </div>
                      <strong class="tnum nowrap">+${formatEuroFr(z.total, 2)}</strong>
                    </div>
                  `).join('')}
                </div>
              </div>
            `,
            footerHtml: '<button type="button" class="smodal-btn-primary" data-drawer-close>Fermer</button>'
          }
        });
      }
    });
  });

  // Tiroir confiné Clôture de Caisse (Clôture Z — fond de caisse réaliste 150,00 € & comptage 287,50 €)
  const openClotureBtn = document.getElementById('ui-open-cloture-z');
  if (openClotureBtn) {
    openClotureBtn.addEventListener('click', () => {
      openStackModal({ templateId: 'tpl-drawer-cloture-z', trigger: openClotureBtn });

      const OPENING = 150;
      const EXPECTED_CASH = 287.5;
      const denoms = [
        { val: 50, label: '50\u00A0€', qty: 3 },
        { val: 20, label: '20\u00A0€', qty: 4 },
        { val: 10, label: '10\u00A0€', qty: 3 },
        { val: 5, label: '5\u00A0€', qty: 4 },
        { val: 2, label: '2\u00A0€', qty: 3 },
        { val: 1, label: '1\u00A0€', qty: 1 },
        { val: 0.5, label: '0,50\u00A0€', qty: 1 }
      ];

      const denomsWrap = document.getElementById('smodal-z-denoms');
      const countedEl = document.getElementById('smodal-z-counted');
      const endEl = document.getElementById('smodal-z-end');
      const netEl = document.getElementById('smodal-z-net');
      const gapRow = document.getElementById('smodal-z-gap-row');
      const gapVal = document.getElementById('smodal-z-gap-val');

      function renderClotureZ() {
        const total = denoms.reduce((acc, d) => acc + d.val * d.qty, 0);
        const net = total - OPENING;
        const gap = Math.round((total - EXPECTED_CASH) * 100) / 100;

        if (denomsWrap) {
          denomsWrap.innerHTML = denoms.map((d, idx) => `
            <div class="smodal-denom-pill">
              <strong class="tnum">${d.label}</strong>
              <span class="smodal-denom-ctrl">
                <button type="button" class="smodal-denom-btn" data-z-dec="${idx}" aria-label="Retirer ${d.label}">&minus;</button>
                <span class="smodal-denom-qty tnum">${d.qty}</span>
                <button type="button" class="smodal-denom-btn" data-z-inc="${idx}" aria-label="Ajouter ${d.label}">+</button>
              </span>
            </div>
          `).join('');
        }

        if (countedEl) countedEl.textContent = formatEuroFr(total, 2);
        if (endEl) endEl.textContent = formatEuroFr(total, 2);
        if (netEl) netEl.textContent = `${net >= 0 ? '+' : '\u2212'}${formatEuroFr(Math.abs(net), 2)}`;
        if (gapRow && gapVal) {
          const isZero = Math.abs(gap) < 0.005;
          gapRow.classList.toggle('is-ok', isZero);
          gapRow.classList.toggle('is-diff', !isZero);
          gapVal.textContent = isZero
            ? '0,00\u00A0€ ✓'
            : `${gap > 0 ? '+' : '\u2212'}${formatEuroFr(Math.abs(gap), 2)}`;
        }
        return { total, gap };
      }

      if (denomsWrap) {
        denomsWrap.addEventListener('click', (e) => {
          const dec = e.target.closest('[data-z-dec]');
          const inc = e.target.closest('[data-z-inc]');
          if (dec) {
            const idx = Number(dec.dataset.zDec);
            denoms[idx].qty = Math.max(0, denoms[idx].qty - 1);
            renderClotureZ();
          } else if (inc) {
            const idx = Number(inc.dataset.zInc);
            denoms[idx].qty = Math.min(25, denoms[idx].qty + 1);
            renderClotureZ();
          }
        });
      }

      appDrawerSheet?.querySelectorAll('[data-z-send]').forEach((p) => {
        p.addEventListener('click', () => {
          appDrawerSheet.querySelectorAll('[data-z-send]').forEach((b) => {
            const active = b === p;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
        });
      });

      document.getElementById('smodal-z-confirm')?.addEventListener('click', () => {
        const { gap } = renderClotureZ();
        const isZero = Math.abs(gap) < 0.005;
        const gapStr = isZero ? '0,00\u00A0€' : `${gap > 0 ? '+' : '\u2212'}${formatEuroFr(Math.abs(gap), 2)}`;
        const bodyEl = document.getElementById('smodal-z-body');
        const doneEl = document.getElementById('smodal-z-done');
        const doneTitle = document.getElementById('smodal-z-done-title');
        if (doneTitle) doneTitle.textContent = `Caisse clôturée · Z archivé à ${gapStr} d\u2019écart`;
        if (bodyEl) bodyEl.hidden = true;
        if (doneEl) doneEl.hidden = false;
        comptaState.zHistory.unshift({
          day: 'Mar 14 (clôturé)',
          gap: `${gapStr} écart`,
          total: 1250
        });
      });

      renderClotureZ();
    });
  }

  // 4. ÉQUIPE : sélecteur collaborateur + sous-onglets Vue d'ensemble / Planning / Primes + popups
  const WEEK_DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const TEAM_PROFILES = {
    camille: {
      name: 'Camille Laurent',
      role: 'Directrice Artistique',
      avatar: '/assets/team/camille.webp',
      contract: 'Contrat 35\u00A0h',
      rdv: '25',
      rdvSub: '+4',
      ca: formatEuroFr(2446, 0),
      caSub: '36\u00A0% du salon',
      rating: '4,9\u00A0/\u00A05',
      ratingSub: '18 avis',
      clientsSub: '15 clients',
      salesSub: '10 ventes',
      shift: '09:30–19:00',
      days: [false, true, true, true, true, true, false],
      prestaTxt: '60\u00A0%',
      prestaW: '60%',
      prodTxt: '40\u00A0%',
      prodW: '40%',
      prestaRate: '12\u00A0%',
      prodRate: '15\u00A0%',
      prestaPrime: formatEuroFr(176.1, 2),
      prodPrime: formatEuroFr(117.4, 2),
      rates: '12\u00A0% prestations · 15\u00A0% revente',
      primeTotal: formatEuroFr(293.5, 2)
    },
    lucas: {
      name: 'Lucas Morel',
      role: 'Barbier & Styliste',
      avatar: '/assets/team/lucas.webp',
      contract: 'Contrat 35\u00A0h',
      rdv: '34',
      rdvSub: '+6',
      ca: formatEuroFr(1890, 0),
      caSub: '28\u00A0% du salon',
      rating: '4,8\u00A0/\u00A05',
      ratingSub: '24 avis',
      clientsSub: '24 clients',
      salesSub: '9 ventes',
      shift: '10:00–19:30',
      days: [false, true, true, true, true, true, false],
      prestaTxt: '72\u00A0%',
      prestaW: '72%',
      prodTxt: '28\u00A0%',
      prodW: '28%',
      prestaRate: '10\u00A0%',
      prodRate: '15\u00A0%',
      prestaPrime: formatEuroFr(136.1, 2),
      prodPrime: formatEuroFr(79.4, 2),
      rates: '10\u00A0% prestations · 15\u00A0% revente',
      primeTotal: formatEuroFr(215.5, 2)
    },
    sarah: {
      name: 'Sarah Benali',
      role: 'Experte Couleur',
      avatar: '/assets/team/sarah.webp',
      contract: 'Contrat 35\u00A0h',
      rdv: '21',
      rdvSub: '+3',
      ca: formatEuroFr(2680, 0),
      caSub: '36\u00A0% du salon',
      rating: '4,9\u00A0/\u00A05',
      ratingSub: '21 avis',
      clientsSub: '14 clients',
      salesSub: '7 ventes',
      shift: '09:30–18:30',
      days: [false, true, true, true, true, true, false],
      prestaTxt: '68\u00A0%',
      prestaW: '68%',
      prodTxt: '32\u00A0%',
      prodW: '32%',
      prestaRate: '12\u00A0%',
      prodRate: '15\u00A0%',
      prestaPrime: formatEuroFr(218.7, 2),
      prodPrime: formatEuroFr(128.6, 2),
      rates: '12\u00A0% prestations · 15\u00A0% revente',
      primeTotal: formatEuroFr(347.3, 2)
    }
  };

  let activeTeamKey = 'camille';
  const weekGridEls = Array.from(document.querySelectorAll('[data-team-week-grid]'));

  function renderTeamWeek() {
    const m = TEAM_PROFILES[activeTeamKey];
    if (!m || weekGridEls.length === 0) return;
    const html = WEEK_DAYS.map((day, i) => {
      const on = m.days[i];
      return `
        <button type="button" class="ui-day-btn${on ? '' : ' is-off'}" data-team-day="${i}" aria-pressed="${on ? 'true' : 'false'}">
          <strong>${day}</strong>
          <span class="ui-day-slot tnum">${on ? m.shift : 'Repos'}</span>
        </button>
      `;
    }).join('');
    weekGridEls.forEach((el) => { el.innerHTML = html; });
  }

  weekGridEls.forEach((grid) => {
    grid.addEventListener('click', (e) => {
      const dayBtn = e.target.closest('[data-team-day]');
      if (!dayBtn) return;
      const idx = Number(dayBtn.dataset.teamDay);
      const m = TEAM_PROFILES[activeTeamKey];
      if (!m || Number.isNaN(idx)) return;
      m.days[idx] = !m.days[idx];
      renderTeamWeek();
    });
  });

  function renderTeamProfile(key) {
    const m = TEAM_PROFILES[key];
    if (!m) return;
    activeTeamKey = key;
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const av = document.getElementById('ui-team-avatar');
    if (av) { av.src = m.avatar; av.alt = `Portrait de ${m.name}`; }
    setTxt('ui-team-name', m.name);
    setTxt('ui-team-role', m.role);
    setTxt('ui-team-info-role', m.role);
    setTxt('ui-team-contract-full', `${m.contract} (151,67\u00A0h/mois)`);
    setTxt('ui-team-info-contract', '35\u00A0h (151,67\u00A0h/mois)');
    setTxt('ui-team-com-short', `Com. Presta ${m.prestaRate} · Prod ${m.prodRate}`);
    setTxt('ui-team-rdv', m.rdv);
    setTxt('ui-team-rdv-sub', m.rdvSub);
    setTxt('ui-team-rdv-sub-m', `${m.rdvSub} ce mois`);
    setTxt('ui-team-ca', m.ca);
    setTxt('ui-team-ca-sub', `Chiffre d\u2019affaires (${m.caSub.replace(' du salon', '')})`);
    setTxt('ui-team-ca-sub-m', m.caSub);
    setTxt('ui-team-rating', m.rating);
    setTxt('ui-team-rating-sub', `Note moyenne (${m.ratingSub})`);
    setTxt('ui-team-rating-sub-m', m.ratingSub);
    setTxt('ui-team-clients-sub', m.clientsSub);
    setTxt('ui-team-sales-sub', m.salesSub);
    setTxt('ui-team-act-presta', m.prestaTxt);
    setTxt('ui-team-act-prod', m.prodTxt);
    setTxt('ui-team-rates', m.rates);
    setTxt('ui-team-prime-total', m.primeTotal);
    setTxt('ui-primes-rates-line', `${m.prestaRate} prestations · ${m.prodRate} revente produits`);
    setTxt('ui-prime-presta-rate', m.prestaRate);
    setTxt('ui-prime-prod-rate', m.prodRate);
    setTxt('ui-prime-presta-val', m.prestaPrime);
    setTxt('ui-prime-prod-val', m.prodPrime);
    setTxt('ui-prime-detail-total', m.primeTotal);

    const bp = document.getElementById('ui-team-bar-presta');
    const bpr = document.getElementById('ui-team-bar-prod');
    if (bp) bp.style.width = m.prestaW;
    if (bpr) bpr.style.width = m.prodW;
    renderTeamWeek();
  }

  const teamBtns = Array.from(document.querySelectorAll('[data-team-member]'));
  teamBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.teamMember || 'camille';
      teamBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      renderTeamProfile(key);
    });
  });

  const subtabBtns = Array.from(document.querySelectorAll('[data-team-subtab]'));
  const subpanels = Array.from(document.querySelectorAll('[data-team-panel]'));
  subtabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.teamSubtab || 'overview';
      subtabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      subpanels.forEach((p) => {
        p.hidden = p.dataset.teamPanel !== target;
      });
    });
  });

  document.querySelectorAll('[data-open-schedule-modal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const m = TEAM_PROFILES[activeTeamKey];
      openStackModal({
        compact: true,
        trigger: e.currentTarget,
        shell: {
          title: 'Modifier l’emploi du temps',
          sub: escapeHtml(m.name),
          iconClass: 'is-mint',
          iconSvg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
          bodyHtml: `
            <form id="smodal-schedule-form" class="smodal-card" novalidate>
              <div class="smodal-field">
                <label for="smodal-shift-select">Amplitude horaire journalière</label>
                <select id="smodal-shift-select" class="smodal-select tnum">
                  <option value="09:00–18:30"${m.shift === '09:00–18:30' ? ' selected' : ''}>09:00 – 18:30</option>
                  <option value="09:30–19:00"${m.shift === '09:30–19:00' ? ' selected' : ''}>09:30 – 19:00</option>
                  <option value="10:00–19:30"${m.shift === '10:00–19:30' ? ' selected' : ''}>10:00 – 19:30</option>
                  <option value="09:30–18:30"${m.shift === '09:30–18:30' ? ' selected' : ''}>09:30 – 18:30</option>
                </select>
              </div>
            </form>
          `,
          footerHtml: `
            <button type="button" class="smodal-btn-secondary" data-drawer-close>Annuler</button>
            <button type="submit" form="smodal-schedule-form" class="smodal-btn-primary">Appliquer</button>
          `
        }
      });
      document.getElementById('smodal-schedule-form')?.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const nextShift = document.getElementById('smodal-shift-select')?.value;
        if (nextShift) {
          TEAM_PROFILES[activeTeamKey].shift = nextShift;
          renderTeamWeek();
        }
        closeStackModal(false);
      });
    });
  });

  document.querySelectorAll('[data-open-payroll-modal]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      openStackModal({
        compact: true,
        trigger: e.currentTarget,
        shell: {
          title: 'Aperçu export paie',
          sub: 'Primes calculées · Prêt pour le comptable',
          iconClass: 'is-mint',
          iconSvg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
          bodyHtml: `
            <div class="smodal-card">
              <div class="smodal-list">
                ${Object.values(TEAM_PROFILES).map((p) => `
                  <div class="smodal-list-row">
                    <div>
                      <strong>${escapeHtml(p.name)}</strong>
                      <span>${escapeHtml(p.rates)} · ${escapeHtml(p.contract)}</span>
                    </div>
                    <strong class="is-emerald tnum nowrap">${escapeHtml(p.primeTotal)}</strong>
                  </div>
                `).join('')}
              </div>
            </div>
          `,
          footerHtml: '<button type="button" class="smodal-btn-primary" data-drawer-close>Fermer</button>'
        }
      });
    });
  });

  renderTeamProfile('camille');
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

    const essentielBadge = document.getElementById('essentiel-annual-badge');
    if (essentielBadge) {
      essentielBadge.hidden = safeMode !== 'mensuel';
    }
    const essentielCta = document.querySelector('[data-select-plan="essentiel"]');
    if (essentielCta) {
      essentielCta.textContent = safeMode === 'mensuel'
        ? 'Choisir Essentiel (annuel)'
        : 'Choisir Essentiel';
    }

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
  let savedScrollY = 0;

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
    savedScrollY = window.scrollY || document.documentElement.scrollTop || 0;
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

  function closeDemoModal(restoreFocus = false) {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    window.scrollTo({ top: savedScrollY, behavior: 'instant' });
    if (restoreFocus && lastTrigger) {
      safeFocus(lastTrigger);
    }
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

  closeBtn.addEventListener('click', () => closeDemoModal(false));
  if (backdrop) backdrop.addEventListener('click', () => closeDemoModal(false));

  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDemoModal(true);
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

  const callbackBtns = Array.from(form.querySelectorAll('[data-callback-slot]'));
  let selectedCallbackSlot = '';
  callbackBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = btn.dataset.callbackSlot || '';
      selectedCallbackSlot = selectedCallbackSlot === slot ? '' : slot;
      callbackBtns.forEach((b) => {
        const active = b.dataset.callbackSlot === selectedCallbackSlot;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (errorBox) errorBox.textContent = '';
    if (fallbackAlert) fallbackAlert.hidden = true;

    const nom_salon = nomInput.value.trim();
    const villeRaw = villeInput.value.trim();
    const telephone = formatPhoneFr(telInput.value);
    const website = hpInput ? hpInput.value : '';

    telInput.value = telephone;

    if (nom_salon.length < 2) {
      nomInput.classList.add('is-invalid');
      if (errorBox) errorBox.textContent = 'Indiquez le nom de votre salon.';
      safeFocus(nomInput);
      return;
    }

    if (villeRaw.length < 2) {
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

    // Compatibilité API stricte ({ nom_salon, ville <= 80, telephone, website }) : transmet le créneau facultatif sans clé inconnue
    const callbackSuffix = selectedCallbackSlot ? ` · Rappel ${selectedCallbackSlot}` : '';
    const ville = (villeRaw + callbackSuffix).length <= 80 ? `${villeRaw}${callbackSuffix}` : villeRaw;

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
