import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface PrivacyScreenProps {
  onBack: () => void;
}

export function PrivacyScreen({ onBack }: PrivacyScreenProps) {
  const { t } = useTranslation();
  const points = t('privacy.points', { returnObjects: true }) as string[];

  return (
    <main className="flex-1 px-page-margin pt-gutter-md pb-gutter-lg flex flex-col gap-gutter-md">
      <button
        type="button"
        onClick={onBack}
        className="min-h-11 inline-flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md self-start"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t('app.back')}</span>
      </button>

      <div className="w-14 h-14 rounded-lg bg-safe-tint text-on-safe-tint flex items-center justify-center">
        <ShieldCheck className="w-7 h-7" aria-hidden="true" />
      </div>

      <h1 className="font-headline text-headline-md-mobile text-light-on-surface dark:text-dark-on-surface">
        {t('privacy.title')}
      </h1>

      <p className="font-body text-body-lg text-light-on-surface dark:text-dark-on-surface">
        {t('privacy.headline')}
      </p>

      <ul className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md">
        {points.map((pt, idx) => (
          <li key={idx} className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {pt}
          </li>
        ))}
      </ul>
    </main>
  );
}
