import {
  formatMontantFr,
  formatEuroFr,
  formatPhoneFr,
  isValidPhoneFr
} from '../lib/format.js';
import { bindAppLinks, getApiUrl } from '../lib/appUrl.js';

const API_URL = getApiUrl();
const DEFAULT_SALON_NAME = 'Atelier 24';

const COMPTA_STEPS = [
  {
    time: '21:45 · Avant',
    title: 'Fini les soirées à recompter et pointer',
    desc: 'Entre les tickets du terminal, les acomptes en ligne et les espèces, vérifier la caisse en fin de journée mangeait votre soirée. STACK relie chaque encaissement à la source.'
  },
  {
    time: '19:30 · Clôture Z',
    title: 'Les trois flux tombent juste sur 0,00\u00A0€ d’écart',
    desc: 'Carte bancaire, acomptes déjà versés et espèces se réconcilient en direct. Un tap en fin de journée suffit pour valider la clôture sans calculatrice.'
  },
  {
    time: '1er du mois · 08:00',
    title: 'Votre comptable reçoit tout sans que vous y pensiez',
    desc: 'Chaque début de mois, votre bilan PDF et votre export FEC partent automatiquement vers votre cabinet comptable. Rien à télécharger, rien à oublier.'
  }
];

const GOOGLE_STEPS = [
  {
    time: 'Départ · 5e position',
    title: 'Des clients ravis qui oublient de laisser un avis',
    desc: 'La majorité de vos clients sortent enchantés mais n’ouvrent jamais Google une fois rentrés chez eux. Votre fiche reste sous-exposée malgré la qualité de votre travail.',
    rank: 5,
    rankLabel: '5e position',
    rating: 4.3,
    reviews: 34,
    // Position (0..4) de notre salon et des 4 lignes anonymes (zéro trou sur #1)
    targetSlot: 4,
    anonSlots: [0, 1, 2, 3],
    anonRanks: [1, 2, 3, 4],
    mode: 'rank'
  },
  {
    time: 'Progression · 2e position',
    title: 'Les avis récents font grimper votre note chaque semaine',
    desc: 'En sollicitant vos clients juste après l’encaissement, votre volume d’avis authentiques décolle et votre salon dépasse progressivement les fiches voisines sur Google Maps.',
    rank: 2,
    rankLabel: '2e position',
    rating: 4.7,
    reviews: 112,
    // La ligne anonyme #1 reste bien affichée en position 0 (#1) !
    targetSlot: 1,
    anonSlots: [0, 2, 3, 4],
    anonRanks: [1, 3, 4, 5],
    mode: 'rank'
  },
  {
    time: 'En tête · 1re position',
    title: 'Votre salon passe en haut des recherches locales',
    desc: 'Avec une note solide et un flux continu de retours récents, vous captez les nouveaux clients du quartier directement depuis Google, sans payer de commission à un annuaire.',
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
    desc: 'Les clients ravis publient sur votre fiche Google en un geste. Si un détail n’a pas été parfait, le canal de retour privé vous alerte immédiatement pour échanger et fidéliser.',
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
    src: '/assets/tour/tour-agenda.png',
    alt: 'Capture réelle de l’agenda STACK',
    caption: '1 / 4 · Agenda — Planning collaborateurs et acomptes anti-lapin',
    highlights: [
      '<strong>Vue par collaborateur :</strong> filtrez votre équipe en un tap ou bloquez une absence.',
      '<strong>Acomptes anti-lapin :</strong> chaque réservation en ligne sécurisée verrouille le créneau.',
      '<strong>Rappels SMS automatiques :</strong> envoyés 24\u00A0h avant sous le nom de votre salon.'
    ]
  },
  {
    key: 'caisse',
    windowTitle: 'STACK — Caisse',
    src: '/assets/tour/tour-caisse.png',
    alt: 'Capture réelle de la caisse STACK',
    caption: '2 / 4 · Caisse — Encaissement relié en direct au TPE T600',
    highlights: [
      '<strong>Acompte déjà déduit :</strong> le reste à payer exact part sur le T600 en un tap.',
      '<strong>Revente produits &amp; stocks :</strong> scannez un produit, le stock se met à jour seul.',
      '<strong>Tickets &amp; fidélité :</strong> historique client et cartes cadeaux synchronisés.'
    ]
  },
  {
    key: 'compta',
    windowTitle: 'STACK — Comptabilité',
    src: '/assets/tour/tour-compta.png',
    alt: 'Capture réelle de la comptabilité STACK',
    caption: '3 / 4 · Comptabilité — Clôture Z, bilan PDF et export FEC mensuel',
    highlights: [
      '<strong>Clôture Z à 0,00\u00A0€ d’écart :</strong> CB, acomptes et espèces rapprochés sans tableur.',
      '<strong>Pilotage en direct :</strong> chiffre d’affaires, dépenses et marge visibles à l’instant.',
      '<strong>Envoi comptable auto :</strong> bilan PDF + export FEC transmis chaque 1er à 08:00.'
    ]
  },
  {
    key: 'equipe',
    windowTitle: 'STACK — Équipe & Primes',
    src: '/assets/tour/tour-equipe.png',
    alt: 'Capture réelle de l’écran Équipe et Primes STACK',
    caption: '4 / 4 · Équipe — Suivi collaborateurs, codes PIN et primes',
    highlights: [
      '<strong>Performances individuelles :</strong> suivez CA prestations et revente par collaborateur.',
      '<strong>Primes &amp; export paie :</strong> calcul automatique sans feuille Excel en fin de mois.',
      '<strong>Accès PIN dédiés :</strong> droits sur-mesure, absences et pointeuse en Premium.'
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
  openDemoModal: null
};

const desktopScrollSyncers = [];

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isMobileMode() {
  return window.innerWidth < 768;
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

function preloadTourImagesOnIdle() {
  const run = () => {
    TOUR_SCREENS.slice(1).forEach((item) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = item.src;
    });
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(run, { timeout: 1500 });
  } else {
    window.setTimeout(run, 600);
  }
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

  // Micro-animation d'ouverture : compteur Hero qui se cale sur 0,00 € d'écart
  const heroGap = document.getElementById('hero-gap-figure');
  if (heroGap && !prefersReducedMotion()) {
    const startVal = 18.4;
    const duration = 480;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = p >= 1 ? 0 : startVal * (1 - eased);
      heroGap.textContent = `${formatEuroFr(val < 0.05 ? 0 : val, 2)} d'écart`;
      if (p < 1) window.requestAnimationFrame(tick);
      else heroGap.textContent = `${formatEuroFr(0, 2)} d'écart`;
    };
    window.requestAnimationFrame(tick);
  }
}

/* --------------------------------------------------------------------------
   Moteur Scroll 60 fps (barre de progression, scrollspy, parallaxe, scrolly desktop)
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
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar && maxScroll > 0) {
      const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
      progressBar.style.transform = `scaleX(${ratio})`;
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

    if (!prefersReducedMotion() && window.innerWidth >= 960 && scrollY < 900) {
      heroCards.forEach((card) => {
        const speed = Number(card.dataset.parallax) || 0;
        card.style.transform = `translate3d(0, ${Math.round(scrollY * speed * -0.22)}px, 0)`;
      });
    } else if (heroCards.length > 0) {
      heroCards.forEach((card) => {
        if (card.style.transform) card.style.transform = '';
      });
    }

    // Révélation subtile du filigrane sculptural STACK en pied de page
    if (watermark && !prefersReducedMotion()) {
      const rect = watermark.getBoundingClientRect();
      const vis = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / 260));
      watermark.style.transform = `translate3d(0, ${Math.round((1 - vis) * 14)}px, 0)`;
    }

    // Scrollytelling déterministe STRICTEMENT sur desktop (>= 768px)
    if (!isMobileMode()) {
      desktopScrollSyncers.forEach((fn) => fn());
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(frame);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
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
      toggleBtn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && !drawer.hidden) closeDrawer();
  });
}

/* Helper déterministe : quel chapitre est le plus proche de 42% du viewport */
function pickDeterministicChapterIndex(chapters) {
  const focusY = window.innerHeight * 0.42;
  let bestIdx = 0;
  let bestDist = Infinity;
  chapters.forEach((ch, idx) => {
    const rect = ch.getBoundingClientRect();
    const center = rect.top + rect.height * 0.5;
    const dist = Math.abs(center - focusY);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = idx;
    }
  });
  return bestIdx;
}

/* Helper lecture auto lente sur mobile (4,5s), mise en pause dès tout toucher/clic */
function attachMobileAutoAdvance(sectionEl, getStep, stepCount, onAdvance) {
  if (!sectionEl || prefersReducedMotion()) return;
  let paused = false;
  let visible = false;
  let timerId = null;

  const stopForever = () => {
    paused = true;
    if (timerId) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  sectionEl.addEventListener('pointerdown', stopForever, { passive: true });
  sectionEl.addEventListener('touchstart', stopForever, { passive: true });
  sectionEl.addEventListener('click', stopForever);

  const syncTimer = () => {
    if (paused || !visible || !isMobileMode()) {
      if (timerId) {
        window.clearInterval(timerId);
        timerId = null;
      }
      return;
    }
    if (!timerId) {
      timerId = window.setInterval(() => {
        if (paused || !visible || !isMobileMode()) {
          window.clearInterval(timerId);
          timerId = null;
          return;
        }
        onAdvance((getStep() + 1) % stepCount);
      }, 4500);
    }
  };

  if (typeof window.IntersectionObserver === 'function') {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visible = entry.isIntersecting;
          syncTimer();
        });
      },
      { threshold: 0.35 }
    );
    io.observe(sectionEl);
  }

  window.addEventListener('resize', syncTimer, { passive: true });
}

/* --------------------------------------------------------------------------
   ACTE 2 — Clôture automatique (3 étapes strictes, atterrissage garanti 0,00 €)
   -------------------------------------------------------------------------- */
function initComptaScrolly() {
  const sectionEl = document.getElementById('comptabilite');
  const chapters = Array.from(document.querySelectorAll('[data-compta-step]'));
  const scenes = Array.from(document.querySelectorAll('[data-compta-scene]'));
  const dotBtns = Array.from(document.querySelectorAll('[data-compta-goto]'));
  const gapEl = document.getElementById('compta-gap-counter');

  const progressFill = document.getElementById('compta-progress-fill');
  const mobileTime = document.getElementById('compta-mobile-time');
  const mobileTitle = document.getElementById('compta-mobile-title');
  const mobileDesc = document.getElementById('compta-mobile-desc');
  const mobileCount = document.getElementById('compta-mobile-count');
  const nextBtn = document.getElementById('compta-next-btn');

  if (chapters.length === 0 || scenes.length === 0) return;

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
  let manualLockUntil = 0;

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
    if (prefersReducedMotion()) {
      gapEl.textContent = finalLabel;
      return;
    }
    const runId = animRunId;
    const startVal = 36.4;
    const duration = 300;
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
    }, duration + 40);
  }

  function setStep(idx) {
    const target = Math.max(0, Math.min(COMPTA_STEPS.length - 1, Number(idx) || 0));
    if (target === activeStep) return;
    activeStep = target;

    cancelGapAnim();

    chapters.forEach((ch) => {
      ch.classList.toggle('is-active', Number(ch.dataset.comptaStep) === target);
    });
    scenes.forEach((sc) => {
      const show = Number(sc.dataset.comptaScene) === target;
      sc.hidden = !show;
    });
    dotBtns.forEach((btn) => {
      btn.setAttribute('aria-selected', Number(btn.dataset.comptaGoto) === target ? 'true' : 'false');
    });

    const meta = COMPTA_STEPS[target];
    if (progressFill) progressFill.style.width = `${((target + 1) / COMPTA_STEPS.length) * 100}%`;
    if (mobileTime) mobileTime.textContent = meta.time;
    if (mobileTitle) mobileTitle.textContent = meta.title;
    if (mobileDesc) mobileDesc.textContent = meta.desc;
    if (mobileCount) mobileCount.textContent = `${target + 1} / ${COMPTA_STEPS.length}`;
    if (nextBtn) {
      nextBtn.innerHTML = target === COMPTA_STEPS.length - 1
        ? '<span>Revenir au début</span><span aria-hidden="true">&circlearrowleft;</span>'
        : '<span>Étape suivante</span><span aria-hidden="true">&rarr;</span>';
    }

    if (target === 1) {
      animateGapToZero();
    }
  }

  dotBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.comptaGoto) || 0;
      manualLockUntil = Date.now() + 850;
      setStep(idx);
      if (!isMobileMode() && chapters[idx]) {
        chapters[idx].scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
      }
    });
  });

  chapters.forEach((ch) => {
    ch.addEventListener('click', () => {
      manualLockUntil = Date.now() + 850;
      setStep(ch.dataset.comptaStep);
    });
  });

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      setStep((activeStep + 1) % COMPTA_STEPS.length);
    });
  }

  desktopScrollSyncers.push(() => {
    if (!sectionEl || Date.now() < manualLockUntil) return;
    const rect = sectionEl.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    setStep(pickDeterministicChapterIndex(chapters));
  });

  attachMobileAutoAdvance(sectionEl, () => Math.max(0, activeStep), COMPTA_STEPS.length, setStep);

  setStep(0);
}

/* --------------------------------------------------------------------------
   ACTE 3 — Visibilité locale Google (4 états stricts, zéro ligne #1 vide)
            + Boucle d'écoute client à chaud
   -------------------------------------------------------------------------- */
function initGoogleScrolly() {
  const sectionEl = document.getElementById('avis-google');
  const chapters = Array.from(document.querySelectorAll('[data-google-step]'));
  const dotBtns = Array.from(document.querySelectorAll('[data-google-goto]'));
  const rankView = document.getElementById('google-rank-view');
  const loopView = document.getElementById('google-loop-view');

  const scoreNum = document.getElementById('google-score-num');
  const starsFill = document.getElementById('google-stars-fill');
  const reviewsCount = document.getElementById('google-reviews-count');
  const rankPill = document.getElementById('google-rank-pill');
  const movingRow = document.getElementById('google-moving-row');
  const rowPos = document.getElementById('google-row-pos');
  const rowRating = document.getElementById('google-row-rating');
  const anonRows = Array.from(document.querySelectorAll('[data-anon-row]'));

  const progressFill = document.getElementById('google-progress-fill');
  const mobileTime = document.getElementById('google-mobile-time');
  const mobileTitle = document.getElementById('google-mobile-title');
  const mobileDesc = document.getElementById('google-mobile-desc');
  const mobileCount = document.getElementById('google-mobile-count');
  const nextBtn = document.getElementById('google-next-btn');

  if (chapters.length === 0 || !rankView || !loopView) return;

  let activeStep = -1;
  let curRating = 4.3;
  let curReviews = 34;
  let scoreRaf = null;
  let scoreGuard = null;
  let animRunId = 0;
  let manualLockUntil = 0;

  function applyMetrics(ratingVal, reviewsVal, state) {
    const ratingStr = formatMontantFr(ratingVal, 1);
    if (scoreNum) scoreNum.textContent = ratingStr;
    if (starsFill) starsFill.style.width = `${(ratingVal / 5) * 100}%`;
    if (reviewsCount) reviewsCount.textContent = `(${Math.round(reviewsVal)} avis)`;
    if (rowRating) rowRating.textContent = `${ratingStr} ★`;
    if (rankPill) {
      rankPill.textContent = state.rankLabel;
      rankPill.classList.toggle('is-first', state.rank === 1);
    }
    if (rowPos) rowPos.textContent = `#${state.rank}`;
  }

  function applyRowPositions(state) {
    const rowHeight = 44;
    if (movingRow) {
      movingRow.style.transform = `translate3d(0, ${state.targetSlot * rowHeight}px, 0)`;
      movingRow.classList.toggle('is-winner', state.rank === 1);
    }
    anonRows.forEach((row, idx) => {
      const slot = state.anonSlots[idx] ?? idx;
      const rankNum = state.anonRanks[idx] ?? idx + 1;
      row.style.transform = `translate3d(0, ${slot * rowHeight}px, 0)`;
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
    if (prefersReducedMotion()) {
      curRating = state.rating;
      curReviews = state.reviews;
      applyMetrics(state.rating, state.reviews, state);
      return;
    }
    const runId = animRunId;
    const fromRating = curRating;
    const fromReviews = curReviews;
    const toRating = state.rating;
    const toReviews = state.reviews;
    const duration = 300;
    const t0 = performance.now();

    const tick = (now) => {
      if (runId !== animRunId) return;
      const p = Math.min(1, (now - t0) / duration);
      if (p >= 1) {
        curRating = toRating;
        curReviews = toReviews;
        applyMetrics(toRating, toReviews, state);
        scoreRaf = null;
        return;
      }
      const eased = 1 - Math.pow(1 - p, 3);
      curRating = fromRating + (toRating - fromRating) * eased;
      curReviews = fromReviews + (toReviews - fromReviews) * eased;
      applyMetrics(curRating, curReviews, state);
      scoreRaf = window.requestAnimationFrame(tick);
    };
    scoreRaf = window.requestAnimationFrame(tick);
    scoreGuard = window.setTimeout(() => {
      if (runId === animRunId) {
        if (scoreRaf) window.cancelAnimationFrame(scoreRaf);
        scoreRaf = null;
        curRating = toRating;
        curReviews = toReviews;
        applyMetrics(toRating, toReviews, state);
      }
    }, duration + 40);
  }

  function setStep(idx) {
    const target = Math.max(0, Math.min(GOOGLE_STEPS.length - 1, Number(idx) || 0));
    if (target === activeStep) return;
    activeStep = target;

    const state = GOOGLE_STEPS[target];

    chapters.forEach((ch) => {
      ch.classList.toggle('is-active', Number(ch.dataset.googleStep) === target);
    });
    dotBtns.forEach((btn) => {
      btn.setAttribute('aria-selected', Number(btn.dataset.googleGoto) === target ? 'true' : 'false');
    });

    if (state.mode === 'loop') {
      rankView.hidden = true;
      loopView.hidden = false;
    } else {
      rankView.hidden = false;
      loopView.hidden = true;
      applyRowPositions(state);
      animateMetricsTo(state);
    }

    if (progressFill) progressFill.style.width = `${((target + 1) / GOOGLE_STEPS.length) * 100}%`;
    if (mobileTime) mobileTime.textContent = state.time;
    if (mobileTitle) mobileTitle.textContent = state.title;
    if (mobileDesc) mobileDesc.textContent = state.desc;
    if (mobileCount) mobileCount.textContent = `${target + 1} / ${GOOGLE_STEPS.length}`;
    if (nextBtn) {
      nextBtn.innerHTML = target === GOOGLE_STEPS.length - 1
        ? '<span>Revenir au début</span><span aria-hidden="true">&circlearrowleft;</span>'
        : '<span>Étape suivante</span><span aria-hidden="true">&rarr;</span>';
    }
  }

  dotBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.googleGoto) || 0;
      manualLockUntil = Date.now() + 850;
      setStep(idx);
      if (!isMobileMode() && chapters[idx]) {
        chapters[idx].scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
      }
    });
  });

  chapters.forEach((ch) => {
    ch.addEventListener('click', () => {
      manualLockUntil = Date.now() + 850;
      setStep(ch.dataset.googleStep);
    });
  });

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      setStep((activeStep + 1) % GOOGLE_STEPS.length);
    });
  }

  desktopScrollSyncers.push(() => {
    if (!sectionEl || Date.now() < manualLockUntil) return;
    const rect = sectionEl.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    setStep(pickDeterministicChapterIndex(chapters));
  });

  attachMobileAutoAdvance(sectionEl, () => Math.max(0, activeStep), GOOGLE_STEPS.length, setStep);

  // Initialisation immédiate sans animation
  const initState = GOOGLE_STEPS[0];
  applyRowPositions(initState);
  applyMetrics(initState.rating, initState.reviews, initState);
  setStep(0);
}

/* --------------------------------------------------------------------------
   ACTE 4 — Aperçu nom de salon (JAMAIS synchronisé avec #demo ni modale),
            Mockup iPhone (1 seul écran visible + slide iOS), T600 interactif,
            Interface produit (zéro bouton + overlay) + Lightbox HD
   -------------------------------------------------------------------------- */
function initPreviewSalonName() {
  const input = document.getElementById('preview-salon-input');
  const targets = document.querySelectorAll('[data-salon-name]');
  if (!input) return;

  input.addEventListener('input', () => {
    const val = input.value.trim().slice(0, 50) || DEFAULT_SALON_NAME;
    targets.forEach((el) => {
      el.textContent = val;
    });
  });
}

function initIphoneClientPreview() {
  const stepButtons = Array.from(document.querySelectorAll('[data-iphone-step]'));
  const panels = Array.from(document.querySelectorAll('[data-iphone-panel]'));
  const gotoButtons = Array.from(document.querySelectorAll('[data-iphone-goto]'));
  if (stepButtons.length === 0 || panels.length === 0) return;

  let currentStep = 0;

  function setStep(idx, animate = true) {
    const target = Math.max(0, Math.min(panels.length - 1, Number(idx) || 0));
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

  stepButtons.forEach((btn) => btn.addEventListener('click', () => setStep(btn.dataset.iphoneStep, true)));
  gotoButtons.forEach((btn) => btn.addEventListener('click', () => setStep(btn.dataset.iphoneGoto, true)));
  setStep(0, false);
}

function initInteractiveT600() {
  const stage = document.getElementById('t600-stage');
  const tapBtn = document.getElementById('t600-tap-btn');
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

  tapBtn.addEventListener('click', () => {
    clearTimers();
    if (prefersReducedMotion()) {
      showState('paid');
      timers.push(window.setTimeout(() => showState('pulse'), 900));
      return;
    }
    showState('nfc');
    timers.push(
      window.setTimeout(() => {
        showState('paid');
        timers.push(
          window.setTimeout(() => {
            setLitStars(0);
            showState('pulse');
          }, 1100)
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
      showState('panier');
    });
  });

  showState('panier');
}

function initTourGallery(openLightboxByIndex) {
  const tabList = document.getElementById('tour-tabs');
  const indicator = document.getElementById('tour-tab-indicator');
  const windowTitleEl = document.getElementById('app-window-title');
  const zoomBtn = document.getElementById('tour-zoom-btn');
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
        next.focus();
      }
    });
  });

  if (zoomBtn && typeof openLightboxByIndex === 'function') {
    zoomBtn.addEventListener('click', () => openLightboxByIndex(appState.activeTourIndex, zoomBtn));
  }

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
  window.addEventListener('resize', () => {
    const cur = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
    if (cur) positionIndicator(cur);
  });
}

function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');
  const closeBtn = document.getElementById('lightbox-close');
  if (!lightbox || !lightboxImg || !closeBtn) return () => {};

  let currentIndex = 0;
  let lastTrigger = null;

  function renderSlide(idx) {
    currentIndex = (idx + TOUR_SCREENS.length) % TOUR_SCREENS.length;
    const item = TOUR_SCREENS[currentIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    if (lightboxCaption) lightboxCaption.textContent = item.caption;
  }

  function openLightboxByIndex(index, triggerEl) {
    lastTrigger = triggerEl || null;
    renderSlide(Number(index) || 0);
    lightbox.hidden = false;
    const sw = window.innerWidth - document.documentElement.clientWidth;
    if (sw > 0) document.body.style.paddingRight = `${sw}px`;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.removeAttribute('src');
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  }

  document.querySelectorAll('[data-lightbox-index]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openLightboxByIndex(Number(trigger.dataset.lightboxIndex) || 0, trigger);
    });
  });

  if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));
  closeBtn.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') { e.preventDefault(); renderSlide(currentIndex - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); renderSlide(currentIndex + 1); }
  });

  return openLightboxByIndex;
}

/* --------------------------------------------------------------------------
   ACTE 5 — Simulateur Rentabilité (double barre + breakeven) & Tarifs
   -------------------------------------------------------------------------- */
function initRoiSimulator() {
  const lapinsInput = document.getElementById('roi-lapins');
  const ticketInput = document.getElementById('roi-ticket');
  const lapinsOut = document.getElementById('roi-lapins-val');
  const ticketOut = document.getElementById('roi-ticket-val');
  const yearlyHeroOut = document.getElementById('roi-yearly-hero');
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
    const lapins = Math.max(1, Math.min(12, Number(lapinsInput.value) || 2));
    const ticket = Math.max(30, Math.min(120, Number(ticketInput.value) || 55));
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
    if (yearlyHeroOut) yearlyHeroOut.textContent = `+${formatEuroFr(yearly, 0)} / an`;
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

    // Double barre comparative animée en direct
    const maxRef = Math.max(proCost, monthly, 160);
    if (barCost) {
      const costPct = Math.max(12, Math.min(100, (proCost / maxRef) * 100));
      barCost.style.width = `${costPct.toFixed(1)}%`;
    }
    if (barGain) {
      const gainPct = Math.max(14, Math.min(100, (monthly / maxRef) * 100));
      barGain.style.width = `${gainPct.toFixed(1)}%`;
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

  applyBilling('annuel', false);
  requestAnimationFrame(() => {
    const active = toggleButtons.find((b) => b.getAttribute('aria-pressed') === 'true');
    if (active) positionBillingSlider(active);
  });
  window.addEventListener('resize', () => {
    const active = toggleButtons.find((b) => b.getAttribute('aria-pressed') === 'true');
    if (active) positionBillingSlider(active);
  });
}

/* --------------------------------------------------------------------------
   MODALE DE DÉMO STUDIO (Desktop centrée / Mobile bottom sheet) + Focus trap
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
        firstInput.focus();
      } else {
        closeBtn.focus();
      }
    }, 60);
  }

  function closeDemoModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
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
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

/* --------------------------------------------------------------------------
   ACTE 6 — Copie e-mail & Connecteur API mutualisé (Modale + Section #demo)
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
      nomInput.focus();
      return;
    }

    if (ville.length < 2) {
      villeInput.classList.add('is-invalid');
      if (errorBox) errorBox.textContent = 'Indiquez la ville de votre salon.';
      villeInput.focus();
      return;
    }

    if (!isValidPhoneFr(telephone)) {
      telInput.classList.add('is-invalid');
      if (errorBox) errorBox.textContent = 'Saisissez un numéro de téléphone français à 10 chiffres (ex. 06 12 34 56 78).';
      telInput.focus();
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
  bindAppLinks(document);
  bindImageFallbacks();
  preloadTourImagesOnIdle();
  initHeroVisibilityAndIntro();
  initMobileNav();
  initComptaScrolly();
  initGoogleScrolly();
  initScrollEngine();
  initPreviewSalonName();
  initIphoneClientPreview();
  initInteractiveT600();
  const openLightboxByIndex = initLightbox();
  initTourGallery(openLightboxByIndex);
  initRoiSimulator();
  initDemoModal();
  initPricingAndBillingToggle();
  initCopyButtons();
  initAllDemoForms();
});
