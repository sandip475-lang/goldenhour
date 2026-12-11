import { registerSW } from 'virtual:pwa-register';

export function initPWA(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    registerSW({
      immediate: true,
      onRegisteredSW() {
        // Service worker ready for offline caching
      },
      onOfflineReady() {
        // App shell and first-aid data cached
      },
    });
  } catch {
    // Ignore registration error in restricted preview frames
  }
}
