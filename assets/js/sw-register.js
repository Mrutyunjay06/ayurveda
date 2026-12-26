/**
 * Service Worker Registration & Explicit Version Update Handler
 * Uses relative ./sw.js so it works at root or GitHub Pages subpaths.
 */
const registeredContainers = new WeakSet();

export function registerServiceWorker({ onUpdateReady } = {}) {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
    return;
  }

  const sw = navigator.serviceWorker;
  if (!sw || registeredContainers.has(sw)) return;
  registeredContainers.add(sw);

  let started = false;
  const start = async () => {
    if (started) return;
    started = true;
    try {
      const hadController = Boolean(sw.controller);
      const reg = await sw.register('./sw.js', { scope: './' });

      if (reg.waiting && hadController) {
        onUpdateReady?.(reg.waiting);
      }

      reg.addEventListener('updatefound', () => {
        const next = reg.installing;
        if (!next) return;
        next.addEventListener('statechange', () => {
          if (next.state === 'installed' && sw.controller) {
            onUpdateReady?.(next);
          }
        });
      });

      const checkUpdate = () => {
        if (navigator.onLine) reg.update().catch(() => {});
      };
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkUpdate();
      });
      window.addEventListener('online', checkUpdate);

      let refreshing = false;
      sw.addEventListener('controllerchange', () => {
        if (!hadController || refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    } catch (err) {
      console.warn('[SW] Registration skipped:', err);
    }
  };

  if (typeof document !== 'undefined' && document.readyState === 'complete') {
    return start();
  }
  window.addEventListener('load', start, { once: true });
}

export function activateWaitingWorker(worker) {
  if (worker) worker.postMessage({ type: 'SKIP_WAITING' });
}
