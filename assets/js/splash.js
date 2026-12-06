(() => {
  const splash = document.getElementById('archive-splash');
  if (!splash || typeof splash.showModal !== 'function') return;
  let dismissTimer;
  let connectionTimer;
  let closeTimer;
  const dismiss = () => {
    if (splash.classList.contains('is-leaving')) return;
    clearTimeout(dismissTimer);
    clearTimeout(connectionTimer);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      splash.close();
      return;
    }
    splash.classList.add('is-leaving');
    // Keep the dialog open until its background and backdrop finish fading.
    closeTimer = setTimeout(() => splash.close(), 600);
  };
  splash.addEventListener('transitionend', event => {
    if (event.target === splash && event.propertyName === 'opacity' && splash.classList.contains('is-leaving')) splash.close();
  });
  splash.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  splash.addEventListener('close', () => {
    clearTimeout(dismissTimer);
    clearTimeout(connectionTimer);
    clearTimeout(closeTimer);
    document.querySelector('.archive-brand')?.focus({ preventScroll: true });
  }, { once: true });
  splash.showModal();
  connectionTimer = setTimeout(() => {
    splash.classList.add('is-connected');
    document.getElementById('archive-splash-title').textContent = 'Connexion réussie';
    document.getElementById('archive-splash-description').textContent = 'Les archives des opérations sont prêtes à être consultées.';
    document.getElementById('archive-splash-status').textContent = 'Accès aux archives autorisé';
    dismissTimer = setTimeout(dismiss, 1400);
  }, 1500);
})();
