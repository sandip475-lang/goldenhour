import { useState } from 'react';
import { AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface SafetyScreenProps {
  onContinue: () => void;
}

export function SafetyScreen({ onContinue }: SafetyScreenProps) {
  const { t } = useTranslation();
  const [showUnsafeWarning, setShowUnsafeWarning] = useState(false);

  return (
    <main className="flex-1 px-page-margin pt-gutter-md pb-gutter-lg flex flex-col justify-between gap-gutter-lg">
      <section className="flex flex-col gap-gutter-md pt-gutter-sm">
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t('safety.reassurance')}
        </p>

        <div className="w-16 h-16 rounded-lg bg-safe-tint text-on-safe-tint flex items-center justify-center">
          <ShieldCheck className="w-9 h-9" aria-hidden="true" />
        </div>

        <h1 className="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface text-balance">
          {t('safety.heading')}
        </h1>

        <article className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg shadow-sm">
          <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface text-pretty">
            {t('safety.instruction')}
          </p>
        </article>

        {showUnsafeWarning && (
          <article
            role="alert"
            className="rounded-lg bg-warning-tint text-on-warning-tint p-gutter-md flex items-start gap-gutter-sm"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-1" aria-hidden="true" />
            <p className="font-body text-body-md text-pretty">
              {t('safety.unsafeWarning')}
            </p>
          </article>
        )}
      </section>

      <section className="flex flex-col gap-gutter-sm pt-gutter-sm">
        <button
          type="button"
          onClick={onContinue}
          className="min-h-14 w-full px-gutter-lg rounded-lg bg-safe text-on-safe font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm transition-opacity duration-150 hover:opacity-95"
        >
          <span>{t('safety.continueBtn')}</span>
          <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => setShowUnsafeWarning(true)}
          className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-surface dark:bg-dark-surface text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-lg inline-flex items-center justify-center transition-colors duration-150 hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
        >
          {t('safety.notSafeBtn')}
        </button>

        <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center pt-gutter-xs">
          {t('app.disclaimer')}
        </p>
      </section>
    </main>
  );
}
