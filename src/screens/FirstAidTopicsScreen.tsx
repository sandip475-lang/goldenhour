import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bone,
  BookOpen,
  Droplets,
  Eye,
  Flame,
  HeartPulse,
  ShieldAlert,
  ShieldCheck,
  Thermometer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import firstAidRaw from '../data/firstAid.json';
import { FirstAidIconName, FirstAidTopic, FirstAidTopicId, Language } from '../types/goldenhour';

const FIRST_AID_TOPICS = firstAidRaw as FirstAidTopic[];

const ICON_MAP: Record<FirstAidIconName, typeof ShieldCheck> = {
  'shield-check': ShieldCheck,
  'shield-alert': ShieldAlert,
  'heart-pulse': HeartPulse,
  activity: Activity,
  droplets: Droplets,
  bone: Bone,
  flame: Flame,
  thermometer: Thermometer,
  'alert-triangle': AlertTriangle,
  hand: HeartPulse,
  eye: Eye,
  'phone-call': HeartPulse,
};

interface FirstAidTopicsScreenProps {
  language: Language;
  voiceMode: boolean;
  onToggleVoiceMode: () => void;
  onBack: () => void;
  onSelectTopic: (id: FirstAidTopicId) => void;
  onOpenSources: () => void;
}

export function FirstAidTopicsScreen({
  language,
  voiceMode,
  onToggleVoiceMode,
  onBack,
  onSelectTopic,
  onOpenSources,
}: FirstAidTopicsScreenProps) {
  const { t } = useTranslation();

  return (
    <main className="flex-1 px-page-margin pt-gutter-md pb-gutter-lg flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between gap-gutter-sm">
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 inline-flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t('app.back')}</span>
        </button>

        <button
          type="button"
          aria-pressed={voiceMode}
          onClick={onToggleVoiceMode}
          className={`min-h-11 px-gutter-md rounded-full font-label text-label-md inline-flex items-center gap-gutter-xs ${
            voiceMode
              ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
              : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface'
          }`}
        >
          {voiceMode ? (
            <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{voiceMode ? t('firstAid.voiceOn') : t('firstAid.voiceOff')}</span>
        </button>
      </div>

      <div>
        <h1 className="font-headline text-headline-md-mobile text-light-on-surface dark:text-dark-on-surface">
          {t('firstAid.libraryTitle')}
        </h1>
        <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t('firstAid.librarySubtitle')}
        </p>
      </div>

      <ul className="flex flex-col gap-gutter-sm">
        {FIRST_AID_TOPICS.map((topic) => {
          const Icon = ICON_MAP[topic.icon] ?? HeartPulse;
          return (
            <li key={topic.id}>
              <button
                type="button"
                onClick={() => onSelectTopic(topic.id)}
                className="w-full min-h-16 p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-left flex items-center gap-gutter-md transition-opacity hover:opacity-90"
              >
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${
                    topic.urgent
                      ? 'bg-emergency-tint text-on-emergency-tint'
                      : 'bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                  }`}
                >
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {topic.title[language]}
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {topic.summary[language]}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={onOpenSources}
        className="min-h-12 px-gutter-md rounded-lg text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md inline-flex items-center justify-center gap-gutter-xs"
      >
        <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{t('firstAid.viewSources')}</span>
      </button>
    </main>
  );
}
