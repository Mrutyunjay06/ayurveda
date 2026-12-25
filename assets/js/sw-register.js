/**
 * Service Worker Registration & Explicit Version Update Handler
 * Uses relative ./sw.js so it works at root or GitHub Pages subpaths.
 */
export function registerServiceWorker({ onUpdateReady } = {}) {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
    return;
  }

  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });

      if (reg.waiting && navigator.serviceWorker.controller) {
        onUpdateReady?.(reg.waiting);
      }

      reg.addEventListener('updatefound', () => {
        const next = reg.installing;
        if (!next) return;
        next.addEventListener('statechange', () => {
          if (next.state === 'installed' && navigator.serviceWorker.controller) {
            onUpdateReady?.(next);
          }
        });
      });

      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    } catch (err) {
      console.warn('[SW] Registration skipped:', err);
    }
  });
}

export function activateWaitingWorker(worker) {
  if (worker) worker.postMessage({ type: 'SKIP_WAITING' });
}
