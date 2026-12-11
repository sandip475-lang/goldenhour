import { useState } from 'react';
import { ArrowRight, MapPin, ShieldCheck, WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface OnboardingScreenProps {
  onComplete: () => void;
}

const SLIDE_ICONS = [ShieldCheck, MapPin, WifiOff];

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);

  const slides = t('onboarding.slides', { returnObjects: true }) as Array<{
    title: string;
    body: string;
  }>;
  const current = slides[step] ?? slides[0];
  const Icon = SLIDE_ICONS[step] ?? ShieldCheck;
  const isLast = step === slides.length - 1;

  return (
    <main className="flex-1 px-page-margin pt-gutter-lg pb-gutter-lg flex flex-col justify-between gap-gutter-lg">
      <div className="flex items-center justify-between">
        <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {t('onboarding.stepCount', { current: step + 1 })}
        </span>
        <button
          type="button"
          onClick={onComplete}
          className="min-h-11 px-gutter-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
        >
          {t('onboarding.skip')}
        </button>
      </div>

      <section className="flex flex-col gap-gutter-lg my-auto">
        <div className="w-16 h-16 rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface flex items-center justify-center">
          <Icon className="w-8 h-8" aria-hidden="true" />
        </div>

        <h1 className="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface text-balance">
          {current.title}
        </h1>

        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
          {current.body}
        </p>

        <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant pt-gutter-sm">
          {t('app.disclaimer')}
        </p>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-xs" aria-hidden="true">
          {slides.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-150 ${
                idx === step
                  ? 'bg-light-primary dark:bg-dark-primary'
                  : 'bg-light-outline dark:bg-dark-outline'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            if (isLast) {
              onComplete();
            } else {
              setStep((s) => s + 1);
            }
          }}
          className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm"
        >
          <span>{isLast ? t('onboarding.start') : t('onboarding.next')}</span>
          <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
        </button>
      </section>
    </main>
  );
}
