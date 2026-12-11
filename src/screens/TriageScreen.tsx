import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FirstAidTopicId, TriageAnswers } from '../types/goldenhour';

interface TriageScreenProps {
  triage: TriageAnswers;
  onAnswer: <K extends keyof TriageAnswers>(key: K, value: TriageAnswers[K]) => void;
  onBack: () => void;
  onOpenFirstAid: (topicId: FirstAidTopicId) => void;
  onFinishSummary: () => void;
}

type BoolKey = 'conscious' | 'breathingNormally' | 'heavyBleeding' | 'trappedFireFuel' | 'helmetOn';

const QUESTIONS: Array<{ key: BoolKey | 'injuredCount'; isCount?: boolean }> = [
  { key: 'conscious' },
  { key: 'breathingNormally' },
  { key: 'heavyBleeding' },
  { key: 'trappedFireFuel' },
  { key: 'helmetOn' },
  { key: 'injuredCount', isCount: true },
];

export function TriageScreen({
  triage,
  onAnswer,
  onBack,
  onOpenFirstAid,
  onFinishSummary,
}: TriageScreenProps) {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const current = QUESTIONS[step];
  const isLast = step === QUESTIONS.length - 1;

  const getRecommendedTopic = (): FirstAidTopicId => {
    if (triage.breathingNormally === false) return 'not_breathing_cpr';
    if (triage.heavyBleeding === true) return 'severe_bleeding';
    if (triage.helmetOn === true) return 'spine_helmet';
    if (triage.conscious === false) return 'unconscious_breathing';
    return 'scene_safety';
  };

  const handleBoolAnswer = (val: boolean | null) => {
    if (!current.isCount) {
      onAnswer(current.key as BoolKey, val);
    }
    if (!isLast) {
      setStep((s) => s + 1);
    }
  };

  return (
    <main className="flex-1 px-page-margin pt-gutter-md pb-gutter-lg flex flex-col justify-between gap-gutter-lg">
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (step > 0) setStep((s) => s - 1);
              else onBack();
            }}
            className="min-h-11 inline-flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{t('app.back')}</span>
          </button>

          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {t('triage.questionProgress', { current: step + 1, total: QUESTIONS.length })}
          </span>
        </div>

        <div className="flex items-center gap-gutter-xs" aria-hidden="true">
          {QUESTIONS.map((q, idx) => (
            <span
              key={q.key}
              className={`h-1.5 flex-1 rounded-full ${
                idx <= step
                  ? 'bg-light-primary dark:bg-dark-primary'
                  : 'bg-light-outline dark:bg-dark-outline'
              }`}
            />
          ))}
        </div>

        <h1 className="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface text-balance pt-gutter-md">
          {t(`triage.questions.${current.key}`)}
        </h1>

        {current.isCount && (
          <div className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col items-center gap-gutter-md mt-gutter-sm">
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t('triage.injuredCountHint')}
            </p>
            <div className="flex items-center gap-gutter-lg">
              <button
                type="button"
                aria-label="Decrease injured count"
                onClick={() => onAnswer('injuredCount', Math.max(1, triage.injuredCount - 1))}
                className="w-14 h-14 rounded-full bg-light-surface dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline inline-flex items-center justify-center"
              >
                <Minus className="w-6 h-6" aria-hidden="true" />
              </button>
              <span className="font-headline text-headline-lg-mobile tabular-nums min-w-[3ch] text-center">
                {triage.injuredCount}
              </span>
              <button
                type="button"
                aria-label="Increase injured count"
                onClick={() => onAnswer('injuredCount', Math.min(20, triage.injuredCount + 1))}
                className="w-14 h-14 rounded-full bg-light-surface dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline inline-flex items-center justify-center"
              >
                <Plus className="w-6 h-6" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-gutter-sm pt-gutter-md">
        {!current.isCount ? (
          <>
            <button
              type="button"
              onClick={() => handleBoolAnswer(true)}
              className={`min-h-14 w-full px-gutter-lg rounded-lg font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm ${
                triage[current.key as BoolKey] === true
                  ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                  : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              {triage[current.key as BoolKey] === true && <Check className="w-5 h-5" aria-hidden="true" />}
              <span>{t('triage.yes')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleBoolAnswer(false)}
              className={`min-h-14 w-full px-gutter-lg rounded-lg font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm ${
                triage[current.key as BoolKey] === false
                  ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                  : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
              }`}
            >
              {triage[current.key as BoolKey] === false && <Check className="w-5 h-5" aria-hidden="true" />}
              <span>{t('triage.no')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleBoolAnswer(null)}
              className="min-h-14 w-full px-gutter-lg rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md"
            >
              {t('triage.unsure')}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onOpenFirstAid(getRecommendedTopic())}
              className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm"
            >
              <span>{t('triage.recommendedBtn')}</span>
              <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onFinishSummary}
              className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-lg"
            >
              {t('triage.finishBtn')}
            </button>
          </>
        )}
      </section>
    </main>
  );
}
