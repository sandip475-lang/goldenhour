import { useState } from 'react';
import { Download } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { t } = useTranslation();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-sm"
      >
        <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span>{t('settings.installApp')}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide((p) => !p)}
          className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-sm"
        >
          <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{t('settings.installApp')}</span>
        </button>
        {showIOSGuide && (
          <p className="rounded-md bg-light-surface-container dark:bg-dark-surface-container p-gutter-md font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('settings.iosInstallGuide')}
          </p>
        )}
      </>
    );
  }

  return null;
}
