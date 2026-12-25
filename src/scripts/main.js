import {
  formatMontantFr,
  formatEuroFr,
  formatPhoneFr,
  isValidPhoneFr,
  slugifySalon
} from '../lib/format.js';
import { buildSalonQrSvg } from '../lib/qr.js';

const APP_URL = (import.meta.env.VITE_APP_URL || 'https://app.stack-app.fr').replace(/\/+$/, '');
const API_URL = (import.meta.env.VITE_API_URL || 'https://app.stack-app.fr').replace(/\/+$/, '');

const DEFAULT_SALON_NAME = 'Atelier 24';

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
      subline: `Uniquement en paiement annuel (${formatEuroFr(590)}/an)`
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

function bindAppLinks() {
  document.querySelectorAll('[data-app-link]').forEach((el) => {
    el.setAttribute('href', APP_URL);
  });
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

function initChameleonSync() {
  const heroInput = document.getElementById('chameleon-salon-input');
  const demoSalonInput = document.getElementById('demo-nom-salon');
  const nameTargets = document.querySelectorAll('[data-salon-name]');
  const slugTargets = document.querySelectorAll('[data-salon-slug]');
  const qrTargets = document.querySelectorAll('[data-salon-qr]');

  let userEditedDemoField = false;

  if (demoSalonInput) {
    demoSalonInput.addEventListener('input', () => {
      userEditedDemoField = demoSalonInput.value.trim().length > 0;
    });
  }

  function applySalonName(rawName, syncDemoField = false) {
    const cleaned = String(rawName || '').trim().slice(0, 60);
    const displayName = cleaned || DEFAULT_SALON_NAME;
    const slug = slugifySalon(displayName);
    const qrMarkup = buildSalonQrSvg(`https://stack-app.fr/r/${slug}`);

    nameTargets.forEach((el) => {
      el.textContent = displayName;
    });
    slugTargets.forEach((el) => {
      el.textContent = `stack-app.fr/r/${slug}`;
    });
    qrTargets.forEach((el) => {
      el.innerHTML = qrMarkup;
    });

    if (syncDemoField && demoSalonInput && !userEditedDemoField) {
      demoSalonInput.value = cleaned;
    }
  }

  applySalonName('', false);

  if (heroInput) {
    heroInput.addEventListener('input', () => {
      applySalonName(heroInput.value, true);
    });
  }
}

function initTourGallery() {
  const tabList = document.getElementById('tour-tabs');
  const indicator = document.getElementById('tour-tab-indicator');
  if (!tabList) return;

  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[data-tour-panel]'));

  function positionIndicator(activeTab) {
    if (!indicator || !activeTab) return;
    const listRect = tabList.getBoundingClientRect();
    const tabRect = activeTab.getBoundingClientRect();
    const left = tabRect.left - listRect.left + tabList.scrollLeft;
    indicator.style.width = `${tabRect.width}px`;
    indicator.style.transform = `translateX(${left}px)`;
  }

  function activateTab(key) {
    let activeBtn = null;
    tabs.forEach((btn) => {
      const selected = btn.dataset.tourTab === key;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
      if (selected) activeBtn = btn;
    });

    panels.forEach((panel) => {
      const match = panel.dataset.tourPanel === key;
      panel.hidden = !match;
    });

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

  const initialTab = tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
  if (initialTab) {
    activateTab(initialTab.dataset.tourTab);
    requestAnimationFrame(() => positionIndicator(initialTab));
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
  const closeBtn = document.getElementById('lightbox-close');
  if (!lightbox || !lightboxImg || !closeBtn) return;

  let lastTrigger = null;

  function openLightbox(src, alt, caption, triggerEl) {
    lastTrigger = triggerEl || null;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.removeAttribute('src');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (trigger.classList.contains('is-fallback')) return;
      openLightbox(
        trigger.dataset.lightboxSrc,
        trigger.dataset.lightboxAlt,
        trigger.dataset.lightboxCaption,
        trigger
      );
    });
  });

  closeBtn.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightbox.hidden) {
      closeLightbox();
    }
  });
}

function initTerminalShowcase() {
  const buttons = Array.from(document.querySelectorAll('[data-terminal-state]'));
  const screens = Array.from(document.querySelectorAll('[data-terminal-screen]'));
  const stepEl = document.getElementById('terminal-caption-step');
  const titleEl = document.getElementById('terminal-caption-title');
  const textEl = document.getElementById('terminal-caption-text');

  if (buttons.length === 0) return;

  function setState(stateKey) {
    const key = TERMINAL_CAPTIONS[stateKey] ? stateKey : 'accueil';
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

  // Demarre strictement sur 01 · Accueil
  setState('accueil');
}

function initPricingToggle() {
  const toggleButtons = Array.from(document.querySelectorAll('[data-billing-mode]'));
  if (toggleButtons.length === 0) return;

  function applyBilling(mode) {
    const data = PRICING_DATA[mode] || PRICING_DATA.annuel;
    toggleButtons.forEach((btn) => {
      const pressed = btn.dataset.billingMode === mode;
      btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    });

    Object.entries(data).forEach(([planKey, values]) => {
      const priceEl = document.querySelector(`[data-plan-price="${planKey}"]`);
      const unitEl = document.querySelector(`[data-plan-unit="${planKey}"]`);
      const subEl = document.querySelector(`[data-plan-subline="${planKey}"]`);
      if (priceEl) priceEl.textContent = values.price;
      if (unitEl) unitEl.textContent = values.unit;
      if (subEl) subEl.textContent = values.subline;
    });
  }

  toggleButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyBilling(btn.dataset.billingMode));
  });

  // Annuel selectionne par defaut
  applyBilling('annuel');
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

  if (!form || !nomInput || !villeInput || !telInput || !submitBtn) return;

  telInput.addEventListener('input', () => {
    const formatted = formatPhoneFr(telInput.value);
    telInput.value = formatted;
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
  bindAppLinks();
  bindImageFallbacks();
  initChameleonSync();
  initTourGallery();
  initLightbox();
  initTerminalShowcase();
  initPricingToggle();
  initDemoForm();
});
