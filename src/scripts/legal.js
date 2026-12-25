const APP_URL = (import.meta.env.VITE_APP_URL || 'https://app.stack-app.fr').replace(/\/+$/, '');

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-app-link]').forEach((el) => {
    el.setAttribute('href', APP_URL);
  });
});
