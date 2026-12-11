import { PhoneCall, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface EmergencyFooterProps {
  confirmNumber: '112' | '108' | null;
  onRequestCall: (number: '112' | '108') => void;
  onConfirmDialed: (number: '112' | '108') => void;
  onCancelCall: () => void;
  locationLabel: string;
}

export function EmergencyFooter({
  confirmNumber,
  onRequestCall,
  onConfirmDialed,
  onCancelCall,
  locationLabel,
}: EmergencyFooterProps) {
  const { t } = useTranslation();

  return (
    <>
      {confirmNumber && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-call-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-gutter-md"
        >
          <div className="w-full max-w-[440px] rounded-lg bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface p-gutter-lg shadow-xl border border-light-outline dark:border-dark-outline flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <div className="w-12 h-12 rounded-full bg-emergency text-on-emergency flex items-center justify-center shrink-0">
                  <PhoneCall className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 id="confirm-call-title" className="font-title text-title-md">
                    {t('app.confirmCallTitle')}
                  </h2>
                  {locationLabel && (
                    <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {locationLabel}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onCancelCall}
                aria-label={t('app.close')}
                className="w-11 h-11 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high inline-flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t('app.confirmCallBody', { number: confirmNumber })}
            </p>

            <div className="flex flex-col gap-gutter-sm">
              <a
                href={`tel:${confirmNumber}`}
                onClick={() => onConfirmDialed(confirmNumber)}
                className="min-h-14 w-full px-gutter-lg rounded-lg bg-emergency text-on-emergency font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm"
              >
                <PhoneCall className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>{t('app.tapToDial', { number: confirmNumber })}</span>
              </a>

              <button
                type="button"
                onClick={onCancelCall}
                className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg inline-flex items-center justify-center"
              >
                {t('app.cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="sticky bottom-0 z-30 w-full bg-emergency text-on-emergency">
        <button
          type="button"
          onClick={() => onRequestCall('112')}
          className="min-h-14 w-full px-page-margin flex items-center justify-center gap-gutter-sm font-label text-label-lg whitespace-nowrap transition-opacity duration-150 hover:opacity-95 active:opacity-90"
        >
          <PhoneCall className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{t('app.call112')}</span>
        </button>
      </footer>
    </>
  );
}
