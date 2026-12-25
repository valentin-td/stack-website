import {
  formatMontantFr,
  formatEuroFr,
  formatPhoneFr,
  isValidPhoneFr,
  slugifySalon
} from '../lib/format.js';
import { buildSalonQrSvg } from '../lib/qr.js';
import { bindAppLinks, getApiUrl } from '../lib/appUrl.js';

const API_URL = getApiUrl();
const DEFAULT_SALON_NAME = 'Atelier 24';

const TOUR_SCREENS = [
  {
    key: 'agenda',
    windowTitle: 'STACK — Agenda',
    src: '/assets/tour/tour-agenda.png',
    alt: 'Capture réelle de l’agenda STACK',
    caption: '1 / 4 · Agenda — Réservations en ligne, acomptes et rappels SMS'
  },
  {
    key: 'caisse',
    windowTitle: 'STACK — Caisse',
    src: '/assets/tour/tour-caisse.png',
    alt: 'Capture réelle de la caisse STACK',
    caption: '2 / 4 · Caisse — Encaissement rapide relié en direct au TPE T600'
  },
  {
    key: 'compta',
    windowTitle: 'STACK — Comptabilité',
    src: '/assets/tour/tour-compta.png',
    alt: 'Capture réelle de la comptabilité STACK',
    caption: '3 / 4 · Comptabilité — Clôture Z, bilan PDF et export FEC mensuel'
  },
  {
    key: 'equipe',
    windowTitle: 'STACK — Équipe & Primes',
    src: '/assets/tour/tour-equipe.png',
    alt: 'Capture réelle de l’écran Équipe et Primes STACK',
    caption: '4 / 4 · Équipe & Primes — Suivi par collaborateur et calcul de primes'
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

const TERMINAL_CAPTIONS = {
  accueil: {
    step: '01 · Accueil comptoir',
    title: 'Votre marque, pas celle d’un annuaire.',
    text: 'Au repos, le T600 affiche le nom de votre salon et un QR code direct pour reprendre rendez-vous sur votre propre page, sans aucun concurrent voisin.'
  },
  panier: {
    step: '02 · Encaissement relié',
    title: 'Zéro montant retapé au clavier.',
    text: 'L’acompte déjà versé en ligne est déduit automatiquement. Un tap en caisse envoie le reste à payer exact sur le T600 pour un encaissement sans contact immédiat.'
  },
  avis: {
    step: '03 · Avis Google automatique',
    title: 'Votre fiche Google grandit après chaque visite.',
    text: 'Dès le paiement validé, le client reçoit un SMS sobre au nom de votre salon pour laisser un avis directement sur votre fiche Google.'
  }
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

function initOptionalFounderPhotos() {
  document.querySelectorAll('img[data-optional-photo]').forEach((img) => {
    const markLoaded = () => {
      if (img.naturalWidth > 0) {
        img.classList.add('is-loaded');
        const wrap = img.closest('[data-optional-photo-wrap]');
        if (wrap) {
          if (img.classList.contains('founder-real-photo')) {
            wrap.classList.add('has-founder-photo');
          } else if (img.classList.contains('founder-counter-photo')) {
            wrap.classList.add('has-counter-photo');
          }
        }
      }
    };
    img.addEventListener('load', markLoaded);
    img.addEventListener('error', () => {
      img.remove();
    });
    if (img.complete) {
      if (img.naturalWidth > 0) markLoaded();
      else img.remove();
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

function initClotureAmounts() {
  // Exemple de journée cohérent au centime près : 850 + 262,50 + 137,50 = 1 250,00 €
  const map = {
    'cloture-total-amount': formatEuroFr(1250, 2),
    'cloture-amt-cb': formatEuroFr(850, 2),
    'cloture-amt-acompte': formatEuroFr(262.5, 2),
    'cloture-amt-especes': formatEuroFr(137.5, 2)
  };
  Object.entries(map).forEach(([id, txt]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  });
}

function initScrollProgressAndSpy() {
  const progressBar = document.getElementById('scroll-progress-bar');
  const navLinks = Array.from(document.querySelectorAll('[data-nav-section]'));
  const sections = navLinks
    .map((link) => ({
      id: link.dataset.navSection,
      link,
      el: document.getElementById(link.dataset.navSection)
    }))
    .filter((entry) => entry.el);

  let ticking = false;

  function updateScrollUi() {
    ticking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      const ratio = Math.min(1, Math.max(0, scrollTop / docHeight));
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    const offset = scrollTop + 150;
    let activeId = null;
    for (const sec of sections) {
      const top = sec.el.offsetTop;
      const bottom = top + sec.el.offsetHeight;
      if (offset >= top && offset < bottom) {
        activeId = sec.id;
        break;
      }
    }
    sections.forEach((sec) => {
      sec.link.classList.toggle('is-active', sec.id === activeId);
      if (sec.id === activeId) {
        sec.link.setAttribute('aria-current', 'true');
      } else {
        sec.link.removeAttribute('aria-current');
      }
    });
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollUi);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScrollUi();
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

  if (backdrop) {
    backdrop.addEventListener('click', closeDrawer);
  }

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden) {
      closeDrawer();
      toggleBtn.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && !drawer.hidden) {
      closeDrawer();
    }
  });
}

function initMobileStickyBar() {
  const bar = document.getElementById('mobile-sticky-cta');
  const hero = document.getElementById('hero');
  const demo = document.getElementById('demo');
  const footer = document.getElementById('site-footer');
  if (!bar || !hero || typeof window.IntersectionObserver !== 'function') return;

  let heroVisible = true;
  let demoVisible = false;
  let footerVisible = false;

  function syncBar() {
    const isMobile = window.innerWidth < 768;
    const shouldShow = isMobile && !heroVisible && !demoVisible && !footerVisible && !document.body.classList.contains('mobile-nav-open');
    bar.hidden = !shouldShow;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.target === hero) heroVisible = entry.isIntersecting;
        if (entry.target === demo) demoVisible = entry.isIntersecting;
        if (entry.target === footer) footerVisible = entry.isIntersecting;
      });
      syncBar();
    },
    { threshold: 0.05 }
  );

  io.observe(hero);
  if (demo) io.observe(demo);
  if (footer) io.observe(footer);
  window.addEventListener('resize', syncBar, { passive: true });
}

function initChameleonSync() {
  const heroInput = document.getElementById('chameleon-salon-input');
  const demoSalonInput = document.getElementById('demo-nom-salon');
  const nameTargets = document.querySelectorAll('[data-salon-name]');
  const slugTargets = document.querySelectorAll('[data-salon-slug]');
  const qrTargets = document.querySelectorAll('[data-salon-qr]');
  const presetChips = Array.from(document.querySelectorAll('[data-preset-salon]'));
  const clotureSalonEl = document.getElementById('cloture-salon-name');

  let userEditedDemoField = false;
  let flashTimer = null;

  if (demoSalonInput) {
    demoSalonInput.addEventListener('input', () => {
      userEditedDemoField = demoSalonInput.value.trim().length > 0;
    });
  }

  function flashClotureName() {
    if (!clotureSalonEl || prefersReducedMotion()) return;
    clotureSalonEl.classList.remove('is-updated');
    void clotureSalonEl.offsetWidth;
    clotureSalonEl.classList.add('is-updated');
    if (flashTimer) window.clearTimeout(flashTimer);
    flashTimer = window.setTimeout(() => {
      clotureSalonEl.classList.remove('is-updated');
    }, 520);
  }

  function applySalonName(rawName, { syncDemoField = false, flash = false } = {}) {
    const cleaned = String(rawName || '').trim().slice(0, 60);
    const displayName = cleaned || DEFAULT_SALON_NAME;
    const slug = slugifySalon(displayName);
    const qrMarkup = buildSalonQrSvg(`https://site.stack-app.fr/#exemple-${slug}`);

    nameTargets.forEach((el) => {
      el.textContent = displayName;
    });
    slugTargets.forEach((el) => {
      el.textContent = `Aperçu · /r/${slug}`;
    });
    qrTargets.forEach((el) => {
      el.innerHTML = qrMarkup;
    });

    presetChips.forEach((chip) => {
      const isMatch = cleaned.toLowerCase() === chip.dataset.presetSalon.toLowerCase();
      chip.classList.toggle('is-active', isMatch);
    });

    // Pré-remplit #demo UNIQUEMENT lors d'une saisie manuelle dans l'input du Hero
    if (syncDemoField && demoSalonInput && !userEditedDemoField) {
      demoSalonInput.value = cleaned;
    }

    if (flash) {
      flashClotureName();
    }
  }

  applySalonName('', { syncDemoField: false, flash: false });

  if (heroInput) {
    heroInput.addEventListener('input', () => {
      applySalonName(heroInput.value, { syncDemoField: true, flash: true });
    });
  }

  // Clic sur une puce d'exemple : met à jour le T600, le QR, la Clôture Z et l'iPhone, JAMAIS le formulaire #demo
  presetChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const preset = chip.dataset.presetSalon;
      if (heroInput) {
        heroInput.value = preset;
      }
      applySalonName(preset, { syncDemoField: false, flash: true });
    });
  });
}

function initTourGallery(openLightboxByIndex) {
  const tabList = document.getElementById('tour-tabs');
  const indicator = document.getElementById('tour-tab-indicator');
  const windowTitleEl = document.getElementById('app-window-title');
  const zoomBtn = document.getElementById('tour-zoom-btn');
  const mobileZoomBtns = Array.from(document.querySelectorAll('[data-open-active-lightbox]'));
  if (!tabList) return;

  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[data-tour-panel]'));
  const benefitGroups = Array.from(document.querySelectorAll('[data-tour-benefits]'));

  function positionIndicator(activeTab) {
    if (!indicator || !activeTab) return;
    const listRect = tabList.getBoundingClientRect();
    const tabRect = activeTab.getBoundingClientRect();
    const left = tabRect.left - listRect.left + tabList.scrollLeft;
    indicator.style.width = `${tabRect.width}px`;
    indicator.style.transform = `translateX(${left}px)`;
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

    benefitGroups.forEach((group) => {
      group.hidden = group.dataset.tourBenefits !== screen.key;
    });

    if (windowTitleEl) {
      windowTitleEl.textContent = screen.windowTitle;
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

  const openActive = (triggerEl) => {
    if (typeof openLightboxByIndex === 'function') {
      openLightboxByIndex(appState.activeTourIndex, triggerEl);
    }
  };

  if (zoomBtn) {
    zoomBtn.addEventListener('click', () => openActive(zoomBtn));
  }
  mobileZoomBtns.forEach((btn) => {
    btn.addEventListener('click', () => openActive(btn));
  });

  const initialTab = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
  if (initialTab) {
    activateTab(initialTab.dataset.tourTab);
    requestAnimationFrame(() => positionIndicator(initialTab));
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const current = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
        if (current) positionIndicator(current);
      });
    }
  }

  window.addEventListener('resize', () => {
    const current = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
    if (current) positionIndicator(current);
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

  function lockBodyScroll() {
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    document.body.style.overflow = 'hidden';
  }

  function unlockBodyScroll() {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  }

  function openLightboxByIndex(index, triggerEl) {
    lastTrigger = triggerEl || null;
    renderSlide(Number(index) || 0);
    lightbox.hidden = false;
    lockBodyScroll();
    closeBtn.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.removeAttribute('src');
    unlockBodyScroll();
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll('[data-lightbox-index]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (trigger.classList.contains('is-fallback')) return;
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
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      renderSlide(currentIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      renderSlide(currentIndex + 1);
    }
  });

  return openLightboxByIndex;
}

function initTerminalShowcase() {
  const buttons = Array.from(document.querySelectorAll('[data-terminal-state]'));
  const screens = Array.from(document.querySelectorAll('[data-terminal-screen]'));
  const stepEl = document.getElementById('terminal-caption-step');
  const titleEl = document.getElementById('terminal-caption-title');
  const textEl = document.getElementById('terminal-caption-text');

  if (buttons.length === 0) return;

  function setState(stateKey) {
    const key = TERMINAL_CAPTIONS[stateKey] ? stateKey : 'panier';
    buttons.forEach((btn) => {
      const active = btn.dataset.terminalState === key;
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    screens.forEach((panel) => {
      panel.hidden = panel.dataset.terminalScreen !== key;
    });
    const meta = TERMINAL_CAPTIONS[key];
    if (stepEl) stepEl.textContent = meta.step;
    if (titleEl) titleEl.textContent = meta.title;
    if (textEl) textEl.textContent = meta.text;
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => setState(btn.dataset.terminalState));
  });

  // Ouvre par défaut sur 02 · Panier pour éviter la répétition visuelle avec l'accueil du Hero
  setState('panier');
}

function initIphoneClientPreview() {
  const stepButtons = Array.from(document.querySelectorAll('[data-iphone-step]'));
  const panels = Array.from(document.querySelectorAll('[data-iphone-panel]'));
  const gotoButtons = Array.from(document.querySelectorAll('[data-iphone-goto]'));
  if (stepButtons.length === 0 || panels.length === 0) return;

  function setStep(idx) {
    const target = Math.max(0, Math.min(panels.length - 1, Number(idx) || 0));
    stepButtons.forEach((btn) => {
      const active = Number(btn.dataset.iphoneStep) === target;
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    panels.forEach((panel) => {
      panel.hidden = Number(panel.dataset.iphonePanel) !== target;
    });
  }

  stepButtons.forEach((btn) => {
    btn.addEventListener('click', () => setStep(btn.dataset.iphoneStep));
  });
  gotoButtons.forEach((btn) => {
    btn.addEventListener('click', () => setStep(btn.dataset.iphoneGoto));
  });

  setStep(0);
}

function initRoiSimulator() {
  const lapinsInput = document.getElementById('roi-lapins');
  const ticketInput = document.getElementById('roi-ticket');
  const lapinsOut = document.getElementById('roi-lapins-val');
  const ticketOut = document.getElementById('roi-ticket-val');
  const monthlyOut = document.getElementById('roi-monthly');
  const yearlyOut = document.getElementById('roi-yearly');
  const proCadenceOut = document.getElementById('roi-pro-cadence');
  const proCostOut = document.getElementById('roi-pro-cost');
  const netOut = document.getElementById('roi-net');
  const costBar = document.getElementById('roi-bar-cost');
  if (!lapinsInput || !ticketInput) return;

  function updateRangeFill(input) {
    const min = Number(input.min) || 0;
    const max = Number(input.max) || 100;
    const val = Number(input.value) || min;
    const pct = ((val - min) / (max - min)) * 100;
    input.style.setProperty('--range-pct', `${pct}%`);
  }

  function updateRoi() {
    const lapins = Math.max(1, Math.min(12, Number(lapinsInput.value) || 2));
    const ticket = Math.max(30, Math.min(120, Number(ticketInput.value) || 55));
    const monthly = lapins * ticket;
    const yearly = monthly * 12;
    const isMonthly = appState.billingMode === 'mensuel';
    const proCost = isMonthly ? 69 : 57.5;
    const net = monthly - proCost;
    const costPct = Math.min(100, Math.max(8, Math.round((proCost / Math.max(monthly, proCost)) * 100)));

    updateRangeFill(lapinsInput);
    updateRangeFill(ticketInput);

    if (lapinsOut) lapinsOut.textContent = `${lapins}\u00A0RDV`;
    if (ticketOut) ticketOut.textContent = formatEuroFr(ticket, 0);
    if (monthlyOut) monthlyOut.textContent = formatEuroFr(monthly, 0);
    if (yearlyOut) yearlyOut.textContent = `${formatEuroFr(yearly, 0)}/an`;
    if (proCadenceOut) proCadenceOut.textContent = isMonthly ? 'Mensuel' : 'Annuel';
    if (proCostOut) proCostOut.textContent = `${formatEuroFr(proCost, isMonthly ? 0 : 2)}/mois`;
    if (costBar) costBar.style.width = `${costPct}%`;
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

    if (typeof appState.updateRoiUi === 'function') {
      appState.updateRoiUi();
    }

    renderDemoPlanBar();
  }

  toggleButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyBilling(btn.dataset.billingMode, true));
  });

  planCtas.forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.selectedPlan = btn.dataset.selectPlan;
      renderDemoPlanBar();

      const demoSection = document.getElementById('demo');
      if (demoSection) {
        demoSection.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }

      const focusDelay = prefersReducedMotion() ? 20 : 420;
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
      }, focusDelay);
    });
  });

  demoPlanPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.selectedPlan = btn.dataset.demoPlan;
      renderDemoPlanBar();
    });
  });

  demoCadencePills.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      applyBilling(btn.dataset.demoCadence, true);
    });
  });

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

function initCopyButtons() {
  document.querySelectorAll('[data-copy-value]').forEach((btn) => {
    let resetTimer = null;
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copyValue || '';
      if (!value) return;

      let copied = false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(value);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          copied = document.execCommand('copy');
        } catch {
          copied = false;
        }
        document.body.removeChild(ta);
      }

      if (copied) {
        btn.textContent = 'Copié';
        btn.classList.add('is-copied');
        if (resetTimer) window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          btn.textContent = 'Copier';
          btn.classList.remove('is-copied');
        }, 1800);
      }
    });
  });
}

function initScrollReveals() {
  const revealNodes = Array.from(document.querySelectorAll('.reveal'));
  const clotureBar = document.getElementById('cloture-bar');

  if (prefersReducedMotion() || typeof window.IntersectionObserver !== 'function') {
    revealNodes.forEach((n) => n.classList.add('is-visible'));
    if (clotureBar) clotureBar.classList.add('is-filled');
    return;
  }

  document.documentElement.classList.add('reveal-ready');

  // Déclenchement très anticipé (rootMargin +160px, threshold 0.01) pour zéro vide blanc au scroll
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '0px 0px 160px 0px' }
  );

  revealNodes.forEach((node) => observer.observe(node));

  if (clotureBar) {
    const barObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            clotureBar.classList.add('is-filled');
            barObserver.unobserve(clotureBar);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px 120px 0px' }
    );
    barObserver.observe(clotureBar);
  }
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
          if (errorBox) {
            errorBox.textContent = data.erreur || 'Vérifiez vos informations puis réessayez.';
          }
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
  initOptionalFounderPhotos();
  initClotureAmounts();
  preloadTourImagesOnIdle();
  initScrollProgressAndSpy();
  initMobileNav();
  initMobileStickyBar();
  initChameleonSync();
  const openLightboxByIndex = initLightbox();
  initTourGallery(openLightboxByIndex);
  initTerminalShowcase();
  initIphoneClientPreview();
  initRoiSimulator();
  initPricingAndDemoPlanSelector();
  initCopyButtons();
  initScrollReveals();
  initDemoForm();
});
