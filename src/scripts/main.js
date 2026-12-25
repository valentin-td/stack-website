import {
  formatMontantFr,
  formatEuroFr,
  formatPhoneFr,
  isValidPhoneFr
} from '../lib/format.js';
import { bindAppLinks, getApiUrl } from '../lib/appUrl.js';

const API_URL = getApiUrl();
const DEFAULT_SALON_NAME = 'Atelier 24';

const TOUR_SCREENS = [
  {
    key: 'agenda',
    windowTitle: 'STACK — Agenda',
    src: '/assets/tour/tour-agenda.png',
    alt: 'Capture réelle de l’agenda STACK',
    caption: '1 / 4 · Agenda — Planning collaborateurs et acomptes anti-lapin',
    defaultHotspot: 'ag-1'
  },
  {
    key: 'caisse',
    windowTitle: 'STACK — Caisse',
    src: '/assets/tour/tour-caisse.png',
    alt: 'Capture réelle de la caisse STACK',
    caption: '2 / 4 · Caisse — Encaissement relié en direct au TPE T600',
    defaultHotspot: 'ca-1'
  },
  {
    key: 'compta',
    windowTitle: 'STACK — Comptabilité',
    src: '/assets/tour/tour-compta.png',
    alt: 'Capture réelle de la comptabilité STACK',
    caption: '3 / 4 · Comptabilité — Clôture Z, bilan PDF et export FEC mensuel',
    defaultHotspot: 'co-1'
  },
  {
    key: 'equipe',
    windowTitle: 'STACK — Équipe & Primes',
    src: '/assets/tour/tour-equipe.png',
    alt: 'Capture réelle de l’écran Équipe et Primes STACK',
    caption: '4 / 4 · Équipe — Suivi collaborateurs, codes PIN et primes',
    defaultHotspot: 'eq-1'
  }
];

const HOTSPOT_COPY = {
  'ag-1': '<strong>Vue par collaborateur :</strong> filtrez votre équipe en un tap, bloquez une absence ou ajoutez un rendez-vous pris par téléphone en 3 secondes.',
  'ag-2': '<strong>Créneaux verrouillés par acompte :</strong> chaque réservation en ligne sécurisée apparaît directement dans le planning avec son rappel SMS programmé.',
  'ca-1': '<strong>Revente produits &amp; stocks :</strong> ajoutez un soin ou un produit au ticket ; le stock se met à jour automatiquement.',
  'ca-2': '<strong>Encaissement relié au T600 :</strong> l’acompte est déjà déduit, un tap pousse le reste à payer exact sur le terminal.',
  'co-1': '<strong>Pilotage en temps réel :</strong> chiffre d’affaires, dépenses et marge nette calculés sans tableur.',
  'co-2': '<strong>Clôture Z &amp; export FEC :</strong> le bilan PDF et les écritures comptables partent seuls vers votre cabinet chaque 1er du mois.',
  'eq-1': '<strong>Indicateurs individuels :</strong> suivez rendez-vous, chiffre d’affaires et satisfaction pour chaque membre de l’équipe.',
  'eq-2': '<strong>Primes &amp; accès PIN :</strong> calcul transparent des primes sur prestations et ventes, avec accès dédié par collaborateur.'
};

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
  updateRoiUi: null
};

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function bindImageFallbacks() {
  document.querySelectorAll('img[data-fallback-parent]').forEach((img) => {
    const markFallback = () => {
      const target = img.closest(img.dataset.fallbackParent);
      if (target) target.classList.add('is-fallback');
    };
    img.addEventListener('error', markFallback);
    if (img.complete && img.naturalWidth === 0) {
      markFallback();
    }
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
   Navigation, scroll progress, scrollspy & subtle Hero parallax (60 fps rAF)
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

    // Léger parallaxe Hero sur desktop (zéro jitter iOS, désactivé si reduced-motion)
    if (!prefersReducedMotion() && window.innerWidth >= 960 && scrollY < 900) {
      heroCards.forEach((card) => {
        const speed = Number(card.dataset.parallax) || 0;
        card.style.transform = `translate3d(0, ${Math.round(scrollY * speed * -0.25)}px, 0)`;
      });
    } else if (heroCards.length > 0) {
      heroCards.forEach((card) => {
        if (card.style.transform) card.style.transform = '';
      });
    }

    // Révélation subtile du filigrane géant STACK en bas de page
    if (watermark && !prefersReducedMotion()) {
      const rect = watermark.getBoundingClientRect();
      const vis = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / 260));
      watermark.style.opacity = (0.015 + vis * 0.04).toFixed(3);
      watermark.style.transform = `translate3d(0, ${Math.round((1 - vis) * 16)}px, 0)`;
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
  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeDrawer));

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

/* --------------------------------------------------------------------------
   ACTE 2 — Scrollytelling Sticky Comptabilité (0,00 € d'écart + FEC 08:00)
   -------------------------------------------------------------------------- */
function initComptaScrolly() {
  const chapters = Array.from(document.querySelectorAll('[data-compta-step]'));
  const scenes = Array.from(document.querySelectorAll('[data-compta-scene]'));
  const dotBtns = Array.from(document.querySelectorAll('[data-compta-goto]'));
  const gapEl = document.getElementById('compta-gap-counter');
  if (chapters.length === 0 || scenes.length === 0) return;

  // Formatage Safari-safe des montants de la journée d'exemple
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

  function animateGapToZero() {
    if (!gapEl) return;
    if (counterRaf) window.cancelAnimationFrame(counterRaf);
    if (prefersReducedMotion()) {
      gapEl.textContent = `${formatEuroFr(0, 2)} d'écart`;
      return;
    }
    const startVal = 47.5;
    const duration = 560;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = startVal * (1 - eased);
      gapEl.textContent = `${formatEuroFr(cur < 0.05 ? 0 : cur, 2)} d'écart`;
      if (p < 1) counterRaf = window.requestAnimationFrame(tick);
    };
    counterRaf = window.requestAnimationFrame(tick);
  }

  function setStep(idx) {
    const target = Math.max(0, Math.min(scenes.length - 1, Number(idx) || 0));
    if (target === activeStep) return;
    activeStep = target;

    chapters.forEach((ch) => {
      ch.classList.toggle('is-active', Number(ch.dataset.comptaStep) === target);
    });
    scenes.forEach((sc) => {
      const show = Number(sc.dataset.comptaScene) === target;
      sc.hidden = !show;
      sc.classList.toggle('is-active', show);
    });
    dotBtns.forEach((btn) => {
      btn.setAttribute('aria-selected', Number(btn.dataset.comptaGoto) === target ? 'true' : 'false');
    });

    if (target === 1) {
      animateGapToZero();
    }
  }

  dotBtns.forEach((btn) => {
    btn.addEventListener('click', () => setStep(btn.dataset.comptaGoto));
  });

  chapters.forEach((ch) => {
    ch.addEventListener('click', () => setStep(ch.dataset.comptaStep));
  });

  if (typeof window.IntersectionObserver === 'function') {
    const io = new IntersectionObserver(
      (entries) => {
        let best = null;
        entries.forEach((entry) => {
          if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
            best = entry;
          }
        });
        if (best) setStep(best.target.dataset.comptaStep);
      },
      { threshold: [0.35, 0.65], rootMargin: '-28% 0px -28% 0px' }
    );
    chapters.forEach((ch) => io.observe(ch));
  }

  setStep(0);
}

/* --------------------------------------------------------------------------
   ACTE 3 — Scrollytelling Sticky Avis Google (4,3 -> 4,9 & rang 5e -> 1er)
            + Boucle d'écoute client à chaud
   -------------------------------------------------------------------------- */
function initGoogleScrolly() {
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

  if (chapters.length === 0 || !rankView || !loopView) return;

  let activeStep = -1;
  let scoreRaf = null;

  function renderGoogleProgress(progress) {
    // progress 0 => 4,3 (34 avis, 5e) ; progress 1 => 4,9 (186 avis, 1er)
    const p = Math.min(1, Math.max(0, progress));
    const rating = 4.3 + 0.6 * p;
    const reviews = Math.round(34 + 152 * p);
    const rankNum = Math.max(1, Math.round(5 - 4 * p));
    const ratingStr = formatMontantFr(rating, 1);

    if (scoreNum) scoreNum.textContent = ratingStr;
    if (starsFill) starsFill.style.width = `${(rating / 5) * 100}%`;
    if (reviewsCount) reviewsCount.textContent = `(${reviews} avis)`;
    if (rankPill) {
      rankPill.textContent = rankNum === 1 ? '1re position' : `${rankNum}e position`;
      rankPill.classList.toggle('is-first', rankNum === 1);
    }
    if (rowPos) rowPos.textContent = `#${rankNum}`;
    if (rowRating) rowRating.textContent = `${ratingStr} ★`;

    // Déplacement physique fluide du salon de la 5e place à la 1re place
    const rowHeight = 44;
    if (movingRow) {
      const yOffset = (1 - p) * (rowHeight * 4);
      movingRow.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
      movingRow.classList.toggle('is-winner', p > 0.75);
    }
    anonRows.forEach((row, idx) => {
      // Quand p passe de 0 -> 1, les 4 lignes anonymes descendent d'un cran (0 -> 44px)
      const shift = p * rowHeight;
      row.style.transform = `translate3d(0, ${(idx * rowHeight + shift).toFixed(1)}px, 0)`;
      const posEl = row.querySelector('.google-row-pos');
      if (posEl) posEl.textContent = `#${idx + (p > 0.5 ? 2 : 1)}`;
    });
  }

  function animateGoogleTo(targetP) {
    if (scoreRaf) window.cancelAnimationFrame(scoreRaf);
    if (prefersReducedMotion()) {
      renderGoogleProgress(targetP);
      return;
    }
    const startP = targetP === 1 ? 0 : 1;
    const duration = 760;
    const t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      renderGoogleProgress(startP + (targetP - startP) * eased);
      if (t < 1) scoreRaf = window.requestAnimationFrame(tick);
    };
    scoreRaf = window.requestAnimationFrame(tick);
  }

  function setStep(idx) {
    const target = Math.max(0, Math.min(2, Number(idx) || 0));
    if (target === activeStep) return;
    activeStep = target;

    chapters.forEach((ch) => {
      ch.classList.toggle('is-active', Number(ch.dataset.googleStep) === target);
    });
    dotBtns.forEach((btn) => {
      btn.setAttribute('aria-selected', Number(btn.dataset.googleGoto) === target ? 'true' : 'false');
    });

    if (target === 0) {
      rankView.hidden = false;
      loopView.hidden = true;
      renderGoogleProgress(0);
    } else if (target === 1) {
      rankView.hidden = false;
      loopView.hidden = true;
      animateGoogleTo(1);
    } else {
      rankView.hidden = true;
      loopView.hidden = false;
    }
  }

  dotBtns.forEach((btn) => btn.addEventListener('click', () => setStep(btn.dataset.googleGoto)));
  chapters.forEach((ch) => ch.addEventListener('click', () => setStep(ch.dataset.googleStep)));

  if (typeof window.IntersectionObserver === 'function') {
    const io = new IntersectionObserver(
      (entries) => {
        let best = null;
        entries.forEach((entry) => {
          if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
            best = entry;
          }
        });
        if (best) setStep(best.target.dataset.googleStep);
      },
      { threshold: [0.35, 0.65], rootMargin: '-28% 0px -28% 0px' }
    );
    chapters.forEach((ch) => io.observe(ch));
  }

  setStep(0);
}

/* --------------------------------------------------------------------------
   ACTE 4 — Aperçu nom de salon (JAMAIS synchronisé avec #demo), iPhone,
            Interface + Hotspots + Lightbox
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

  function setStep(idx) {
    const target = Math.max(0, Math.min(panels.length - 1, Number(idx) || 0));
    stepButtons.forEach((btn) => {
      btn.setAttribute('aria-selected', Number(btn.dataset.iphoneStep) === target ? 'true' : 'false');
    });
    panels.forEach((panel) => {
      panel.hidden = Number(panel.dataset.iphonePanel) !== target;
    });
  }

  stepButtons.forEach((btn) => btn.addEventListener('click', () => setStep(btn.dataset.iphoneStep)));
  gotoButtons.forEach((btn) => btn.addEventListener('click', () => setStep(btn.dataset.iphoneGoto)));
  setStep(0);
}

function initTourGalleryAndHotspots(openLightboxByIndex) {
  const tabList = document.getElementById('tour-tabs');
  const indicator = document.getElementById('tour-tab-indicator');
  const windowTitleEl = document.getElementById('app-window-title');
  const zoomBtn = document.getElementById('tour-zoom-btn');
  const readoutEl = document.getElementById('hotspot-readout-text');
  if (!tabList) return;

  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[data-tour-panel]'));
  const hotspotPins = Array.from(document.querySelectorAll('[data-hotspot-id]'));

  function positionIndicator(activeTab) {
    if (!indicator || !activeTab) return;
    const listRect = tabList.getBoundingClientRect();
    const tabRect = activeTab.getBoundingClientRect();
    indicator.style.width = `${tabRect.width}px`;
    indicator.style.transform = `translateX(${tabRect.left - listRect.left + tabList.scrollLeft}px)`;
  }

  function selectHotspot(id) {
    const pin = hotspotPins.find((p) => p.dataset.hotspotId === id);
    if (!pin) return;
    const group = pin.dataset.hotspotGroup;
    hotspotPins
      .filter((p) => p.dataset.hotspotGroup === group)
      .forEach((p) => p.classList.toggle('is-active', p.dataset.hotspotId === id));
    if (readoutEl && HOTSPOT_COPY[id]) {
      readoutEl.innerHTML = HOTSPOT_COPY[id];
    }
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
    selectHotspot(screen.defaultHotspot);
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

  hotspotPins.forEach((pin) => {
    pin.addEventListener('click', (e) => {
      e.stopPropagation();
      selectHotspot(pin.dataset.hotspotId);
    });
    pin.addEventListener('mouseenter', () => selectHotspot(pin.dataset.hotspotId));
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
   ACTE 5 — Simulateur d'impact & Tarifs sculpturaux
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
  }

  appState.updateRoiUi = updateRoi;
  lapinsInput.addEventListener('input', updateRoi);
  ticketInput.addEventListener('input', updateRoi);
  updateRoi();
}

function initPricingAndDemoPlanSelector() {
  const toggleWrap = document.getElementById('billing-toggle');
  const slider = document.getElementById('billing-slider');
  const toggleButtons = Array.from(document.querySelectorAll('[data-billing-mode]'));
  const priceRows = Array.from(document.querySelectorAll('[data-price-anim]'));
  const planCtas = Array.from(document.querySelectorAll('[data-select-plan]'));

  const demoPlanBar = document.getElementById('demo-plan-bar');
  const demoPlanSummaryText = document.getElementById('demo-plan-summary-text');
  const demoPlanClear = document.getElementById('demo-plan-clear');
  const demoPlanPills = Array.from(document.querySelectorAll('[data-demo-plan]'));
  const demoCadencePills = Array.from(document.querySelectorAll('[data-demo-cadence]'));

  function positionBillingSlider(activeBtn) {
    if (!toggleWrap || !slider || !activeBtn) return;
    const wrapRect = toggleWrap.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    slider.style.width = `${btnRect.width}px`;
    slider.style.transform = `translateX(${btnRect.left - wrapRect.left - 4}px)`;
  }

  function renderDemoPlanBar() {
    if (!demoPlanBar) return;
    if (!appState.selectedPlan) {
      demoPlanBar.hidden = true;
      return;
    }
    demoPlanBar.hidden = false;
    const effectiveCadence = appState.selectedPlan === 'essentiel' ? 'annuel' : appState.billingMode;
    const cadenceLabel = effectiveCadence === 'mensuel' ? 'Mensuel' : 'Annuel';
    if (demoPlanSummaryText) {
      demoPlanSummaryText.textContent = `${PLAN_LABELS[appState.selectedPlan] || 'Pro'} · ${cadenceLabel}`;
    }
    demoPlanPills.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.demoPlan === appState.selectedPlan);
    });
    demoCadencePills.forEach((btn) => {
      const isEssentielMensuel = appState.selectedPlan === 'essentiel' && btn.dataset.demoCadence === 'mensuel';
      btn.disabled = isEssentielMensuel;
      btn.classList.toggle('is-active', btn.dataset.demoCadence === effectiveCadence);
    });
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
    renderDemoPlanBar();
  }

  toggleButtons.forEach((btn) => btn.addEventListener('click', () => applyBilling(btn.dataset.billingMode, true)));

  planCtas.forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.selectedPlan = btn.dataset.selectPlan;
      renderDemoPlanBar();

      const demoSection = document.getElementById('demo');
      if (demoSection) {
        demoSection.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }
      window.setTimeout(() => {
        const fields = [
          document.getElementById('demo-nom-salon'),
          document.getElementById('demo-ville'),
          document.getElementById('demo-telephone')
        ];
        const firstEmpty = fields.find((f) => f && f.value.trim() === '') || fields[0];
        if (firstEmpty && !firstEmpty.closest('form')?.hidden) {
          firstEmpty.focus({ preventScroll: true });
        }
      }, prefersReducedMotion() ? 20 : 420);
    });
  });

  demoPlanPills.forEach((btn) => btn.addEventListener('click', () => {
    appState.selectedPlan = btn.dataset.demoPlan;
    renderDemoPlanBar();
  }));

  demoCadencePills.forEach((btn) => btn.addEventListener('click', () => {
    if (!btn.disabled) applyBilling(btn.dataset.demoCadence, true);
  }));

  if (demoPlanClear) {
    demoPlanClear.addEventListener('click', () => {
      appState.selectedPlan = null;
      renderDemoPlanBar();
    });
  }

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
   ACTE 6 — Copie e-mail & Formulaire démo (payload API strict)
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

function initDemoForm() {
  const form = document.getElementById('demo-form');
  const nomInput = document.getElementById('demo-nom-salon');
  const villeInput = document.getElementById('demo-ville');
  const telInput = document.getElementById('demo-telephone');
  const hpInput = document.getElementById('demo-website');
  const submitBtn = document.getElementById('demo-submit');
  const errorBox = document.getElementById('demo-form-error');
  const fallbackAlert = document.getElementById('demo-fallback');
  const fallbackMailto = document.getElementById('demo-fallback-mailto');
  const confirmCard = document.getElementById('demo-confirm');
  const confirmSalon = document.getElementById('demo-confirm-salon');
  const confirmTel = document.getElementById('demo-confirm-tel');
  const demoPlanBar = document.getElementById('demo-plan-bar');

  if (!form || !nomInput || !villeInput || !telInput || !submitBtn) return;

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
      if (demoPlanBar) demoPlanBar.hidden = true;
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

document.addEventListener('DOMContentLoaded', () => {
  bindAppLinks(document);
  bindImageFallbacks();
  preloadTourImagesOnIdle();
  initScrollEngine();
  initMobileNav();
  initComptaScrolly();
  initGoogleScrolly();
  initPreviewSalonName();
  initIphoneClientPreview();
  const openLightboxByIndex = initLightbox();
  initTourGalleryAndHotspots(openLightboxByIndex);
  initRoiSimulator();
  initPricingAndDemoPlanSelector();
  initCopyButtons();
  initDemoForm();
});
