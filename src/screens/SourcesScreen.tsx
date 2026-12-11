import { ArrowLeft, BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface SourcesScreenProps {
  onBack: () => void;
}

export function SourcesScreen({ onBack }: SourcesScreenProps) {
  const { t } = useTranslation();
  const items = t('sources.items', { returnObjects: true }) as Array<{
    org: string;
    detail: string;
  }>;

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

      <div className="w-14 h-14 rounded-lg bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center">
        <BookOpen className="w-7 h-7" aria-hidden="true" />
      </div>

      <h1 className="font-headline text-headline-md-mobile text-light-on-surface dark:text-dark-on-surface">
        {t('sources.title')}
      </h1>

      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {t('sources.intro')}
      </p>

      <ul className="flex flex-col gap-gutter-sm">
        {items.map((item) => (
          <li
            key={item.org}
            className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-md flex flex-col gap-1"
          >
            <h2 className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {item.org}
            </h2>
            <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {item.detail}
            </p>
          </li>
        ))}
      </ul>

      <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant pt-gutter-sm">
        {t('app.disclaimer')}
      </p>
    </main>
  );
}
