import { useState } from 'react';
import { ArrowLeft, Check, CheckCircle2, Copy, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ActionsLog, LocationState, SceneAnalysisResult, TriageAnswers } from '../types/goldenhour';
import { formatCoords, formatElapsed } from '../utils/format';

interface IncidentSummaryScreenProps {
  startedAtDisplay: string;
  elapsedSeconds: number;
  location: LocationState;
  triage: TriageAnswers;
  actions: ActionsLog;
  sceneAnalysis: SceneAnalysisResult | null;
  manualHazards: string[];
  onBack: () => void;
}

export function IncidentSummaryScreen({
  startedAtDisplay,
  elapsedSeconds,
  location,
  triage,
  actions,
  sceneAnalysis,
  manualHazards,
  onBack,
}: IncidentSummaryScreenProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const locationText =
    location.address ||
    (location.lat != null && location.lng != null
      ? formatCoords(location.lat, location.lng)
      : t('home.gpsUnavailable'));

  const actionLabels: string[] = [];
  if (actions.called112) actionLabels.push(t('summary.act112'));
  if (actions.called108) actionLabels.push(t('summary.act108'));
  if (actions.locationShared) actionLabels.push(t('summary.actLoc'));
  if (actions.contactsNotified) actionLabels.push(t('summary.actContacts'));
  if (actions.hospitalsChecked) actionLabels.push(t('summary.actHospitals'));
  if (actions.scenePhotoSaved) actionLabels.push(t('summary.actPhoto'));

  const formatBool = (v: boolean | null) =>
    v === null ? t('callShare.unknown') : v ? t('callShare.yes') : t('callShare.no');

  const combinedHazards = Array.from(
    new Set([...(sceneAnalysis?.visible_hazards ?? []), ...manualHazards])
  ).filter((h) => h !== 'none');

  const buildTextReport = () => {
    return [
      `GoldenHour — ${t('summary.title')}`,
      t('summary.startedAt', { time: startedAtDisplay, elapsed: formatElapsed(elapsedSeconds) }),
      `${t('summary.locationLabel')}: ${locationText}`,
      `${t('triage.questions.injuredCount')} ${triage.injuredCount}`,
      `${t('triage.questions.conscious')} ${formatBool(triage.conscious)}`,
      `${t('triage.questions.breathingNormally')} ${formatBool(triage.breathingNormally)}`,
      `${t('triage.questions.heavyBleeding')} ${formatBool(triage.heavyBleeding)}`,
      `${t('triage.questions.trappedFireFuel')} ${formatBool(triage.trappedFireFuel)}`,
      `${t('triage.questions.helmetOn')} ${formatBool(triage.helmetOn)}`,
      combinedHazards.length > 0 ? `Hazards: ${combinedHazards.join(', ')}` : '',
      sceneAnalysis?.notes_for_operator ? `Scene note (AI hint): ${sceneAnalysis.notes_for_operator}` : '',
      `${t('summary.actionsTitle')}: ${actionLabels.length > 0 ? actionLabels.join(' · ') : t('summary.noActions')}`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildTextReport());
    } catch {
      // Ignore
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShare = async () => {
    const text = buildTextReport();
    if (navigator.share) {
      try {
        await navigator.share({ title: t('summary.title'), text });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopy();
  };

  return (
    <main className="flex-1 px-page-margin pt-gutter-md pb-gutter-lg flex flex-col justify-between gap-gutter-lg">
      <section className="flex flex-col gap-gutter-md">
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 inline-flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md self-start"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t('app.back')}</span>
        </button>

        <h1 className="font-headline text-headline-md-mobile text-light-on-surface dark:text-dark-on-surface">
          {t('summary.title')}
        </h1>

        <article className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-1 pb-gutter-sm border-b border-light-outline dark:border-dark-outline">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {t('summary.startedAt', {
                time: startedAtDisplay,
                elapsed: formatElapsed(elapsedSeconds),
              })}
            </span>
            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {locationText}
            </p>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t('summary.triageTitle')}
            </span>
            <ul className="flex flex-col gap-1.5 font-label text-label-md">
              <li className="flex justify-between gap-gutter-sm">
                <span>{t('triage.questions.injuredCount')}</span>
                <span className="tabular-nums font-semibold">{triage.injuredCount}</span>
              </li>
              <li className="flex justify-between gap-gutter-sm">
                <span>{t('triage.questions.conscious')}</span>
                <span>{formatBool(triage.conscious)}</span>
              </li>
              <li className="flex justify-between gap-gutter-sm">
                <span>{t('triage.questions.breathingNormally')}</span>
                <span>{formatBool(triage.breathingNormally)}</span>
              </li>
              <li className="flex justify-between gap-gutter-sm">
                <span>{t('triage.questions.heavyBleeding')}</span>
                <span>{formatBool(triage.heavyBleeding)}</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-outline dark:border-dark-outline">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t('summary.actionsTitle')}
            </span>
            {actionLabels.length > 0 ? (
              <ul className="flex flex-col gap-1">
                {actionLabels.map((label) => (
                  <li key={label} className="inline-flex items-center gap-gutter-xs font-body text-body-md">
                    <CheckCircle2 className="w-4 h-4 text-safe shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {t('summary.noActions')}
              </p>
            )}
          </div>
        </article>
      </section>

      <section className="flex flex-col gap-gutter-sm">
        <button
          type="button"
          onClick={() => void handleShare()}
          className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm"
        >
          <Send className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{t('summary.shareReport')}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleCopy()}
          className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm"
        >
          {copied ? (
            <Check className="w-5 h-5 text-safe shrink-0" aria-hidden="true" />
          ) : (
            <Copy className="w-5 h-5 shrink-0" aria-hidden="true" />
          )}
          <span>{copied ? t('summary.reportCopied') : t('summary.copyReport')}</span>
        </button>
      </section>
    </main>
  );
}
