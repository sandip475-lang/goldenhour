import { useEffect } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bone,
  Droplets,
  Eye,
  Flame,
  Hand,
  HeartPulse,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Thermometer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import firstAidRaw from '../data/firstAid.json';
import { FirstAidIconName, FirstAidTopic, FirstAidTopicId, Language } from '../types/goldenhour';
import { useVoiceSpeech } from '../hooks/useVoiceSpeech';

const FIRST_AID_TOPICS = firstAidRaw as FirstAidTopic[];

const STEP_ICONS: Record<FirstAidIconName, typeof ShieldCheck> = {
  'shield-check': ShieldCheck,
  'shield-alert': ShieldAlert,
  'heart-pulse': HeartPulse,
  activity: Activity,
  droplets: Droplets,
  bone: Bone,
  flame: Flame,
  thermometer: Thermometer,
  'alert-triangle': AlertTriangle,
  hand: Hand,
  eye: Eye,
  'phone-call': PhoneCall,
};

interface FirstAidFlowScreenProps {
  topicId: FirstAidTopicId;
  stepIndex: number;
  language: Language;
  voiceMode: boolean;
  onChangeStep: (index: number) => void;
  onBackToTopics: () => void;
  onOpenSources: () => void;
}

export function FirstAidFlowScreen({
  topicId,
  stepIndex,
  language,
  voiceMode,
  onChangeStep,
  onBackToTopics,
  onOpenSources,
}: FirstAidFlowScreenProps) {
  const { t } = useTranslation();
  const { speechSupported, voiceAvailableForLang, isSpeaking, speak, stop } =
    useVoiceSpeech(language);

  const topic =
    FIRST_AID_TOPICS.find((item) => item.id === topicId) ?? FIRST_AID_TOPICS[0];
  const safeIdx = Math.max(0, Math.min(stepIndex, topic.steps.length - 1));
  const currentStep = topic.steps[safeIdx];
  const StepIcon = STEP_ICONS[currentStep.icon] ?? HeartPulse;

  const stepText = currentStep.text[language];
  const warningText = currentStep.warning?.[language];
  const spokenText = warningText ? `${stepText}. ${warningText}` : stepText;

  useEffect(() => {
    if (voiceMode && speechSupported && voiceAvailableForLang) {
      speak(spokenText);
    } else {
      stop();
    }
    return () => stop();
  }, [voiceMode, speechSupported, voiceAvailableForLang, spokenText, speak, stop]);

  const handleToggleSpeak = () => {
    if (isSpeaking) {
      stop();
    } else {
      speak(spokenText);
    }
  };

  return (
    <main className="flex-1 px-page-margin pt-gutter-md pb-gutter-lg flex flex-col justify-between gap-gutter-md">
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={() => {
              stop();
              onBackToTopics();
            }}
            className="min-h-11 inline-flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{topic.title[language]}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleSpeak}
            disabled={!speechSupported}
            aria-label={t('firstAid.replayVoice')}
            className={`w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 ${
              isSpeaking
                ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
            }`}
          >
            {isSpeaking ? (
              <VolumeX className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Volume2 className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Step Card */}
        <article className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {t('firstAid.stepOf', { current: safeIdx + 1, total: topic.steps.length })}
          </span>

          <div className="w-16 h-16 rounded-lg bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface flex items-center justify-center">
            <StepIcon className="w-9 h-9" aria-hidden="true" />
          </div>

          <h1 className="font-headline text-headline-md-mobile text-light-on-surface dark:text-dark-on-surface text-balance">
            {stepText}
          </h1>

          {warningText && (
            <div className="inline-flex items-center gap-gutter-xs self-start px-gutter-md py-gutter-sm rounded-full bg-warning-tint text-on-warning-tint">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-label text-label-md">{warningText}</span>
            </div>
          )}

          <div className="flex items-center gap-gutter-xs" aria-hidden="true">
            {topic.steps.map((s, idx) => (
              <span
                key={s.id}
                className={`h-1.5 flex-1 rounded-full ${
                  idx <= safeIdx
                    ? 'bg-light-primary dark:bg-dark-primary'
                    : 'bg-light-outline dark:bg-dark-outline'
                }`}
              />
            ))}
          </div>
        </article>

        {(!speechSupported || !voiceAvailableForLang) && (
          <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('firstAid.voiceMissingNote')}
          </p>
        )}

        <button
          type="button"
          onClick={onOpenSources}
          className="self-start font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant underline"
        >
          {t('firstAid.sourceLabel', { source: topic.source })}
        </button>
      </section>

      <section className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm">
        <button
          type="button"
          onClick={() => {
            if (safeIdx > 0) {
              onChangeStep(safeIdx - 1);
            } else {
              onBackToTopics();
            }
          }}
          className="min-h-14 px-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs"
        >
          <ArrowLeft className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{t('app.back')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (safeIdx < topic.steps.length - 1) {
              onChangeStep(safeIdx + 1);
            } else {
              onBackToTopics();
            }
          }}
          className="min-h-14 px-gutter-md rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-xs"
        >
          <span>{safeIdx === topic.steps.length - 1 ? t('app.done') : t('app.next')}</span>
          <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
        </button>
      </section>
    </main>
  );
}
