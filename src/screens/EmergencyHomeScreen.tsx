import {
  AlertTriangle,
  Ambulance,
  ClipboardCheck,
  Cross,
  Grid2x2,
  HeartPulse,
  MapPin,
  PhoneCall,
  RefreshCw,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LocationState, ScreenId } from '../types/goldenhour';
import { formatCoords } from '../utils/format';

interface EmergencyHomeScreenProps {
  location: LocationState;
  arrivedViaQr: boolean;
  onEmergencyTap: () => void;
  onRefreshGps: () => void;
  onCall108: () => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenMoreTools: () => void;
}

export function EmergencyHomeScreen({
  location,
  arrivedViaQr,
  onEmergencyTap,
  onRefreshGps,
  onCall108,
  onNavigate,
  onOpenMoreTools,
}: EmergencyHomeScreenProps) {
  const { t } = useTranslation();

  const displayAddress =
    location.loading
      ? t('home.locationLoading')
      : location.address ||
        (location.lat != null && location.lng != null
          ? formatCoords(location.lat, location.lng)
          : t('home.gpsUnavailable'));

  return (
    <main className="flex-1 px-page-margin pt-gutter-sm pb-gutter-lg flex flex-col justify-between gap-gutter-md">
      {arrivedViaQr && (
        <div
          role="status"
          className="rounded-lg bg-warning-tint text-on-warning-tint px-gutter-md py-gutter-sm flex items-center gap-gutter-sm font-label text-label-md"
        >
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('app.qrReminderBanner')}</span>
        </div>
      )}

      <div className="flex flex-col items-center justify-center flex-1 gap-gutter-lg">
        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
          {t('home.reassurance')}
        </p>

        {/* Huge Circular Red EMERGENCY Button */}
        <div className="relative flex items-center justify-center my-gutter-xs">
          <div className="pulse-ring absolute w-52 h-52 rounded-full bg-emergency" aria-hidden="true" />
          <button
            type="button"
            onClick={onEmergencyTap}
            aria-label={`${t('home.emergencyBtn')} — ${t('home.emergencySub')}`}
            className="relative z-10 w-44 h-44 rounded-full bg-emergency text-on-emergency shadow-sm flex flex-col items-center justify-center gap-gutter-xs transition-transform duration-150 active:scale-95"
          >
            <PhoneCall className="w-8 h-8" aria-hidden="true" />
            <span className="font-headline text-headline-md-mobile tracking-tight">
              {t('home.emergencyBtn')}
            </span>
          </button>
        </div>

        {/* Location Card */}
        <article className="w-full rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-md flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={() => onNavigate('location')}
            className="flex items-start gap-gutter-sm min-w-0 text-left flex-1"
          >
            <MapPin className="w-5 h-5 shrink-0 mt-1 text-emergency" aria-hidden="true" />
            <div className="flex flex-col gap-0.5 min-w-0">
              <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface truncate">
                {displayAddress}
              </p>
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {location.isManual
                  ? t('home.gpsManualLabel')
                  : location.accuracyMeters != null
                  ? t('home.gpsAccuracy', { meters: location.accuracyMeters })
                  : location.error || t('location.manualTitle')}
              </span>
            </div>
          </button>
          <button
            type="button"
            onClick={onRefreshGps}
            disabled={location.loading}
            aria-label={t('home.refreshGps')}
            className="w-11 h-11 rounded-full bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface inline-flex items-center justify-center shrink-0"
          >
            <RefreshCw
              className={`w-4 h-4 ${location.loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>
        </article>

        {/* Quick Triage & More Tools Row */}
        <div className="w-full flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={() => onNavigate('triage')}
            className="min-h-11 px-gutter-md rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md inline-flex items-center gap-gutter-xs"
          >
            <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('home.triageQuick')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenMoreTools}
            className="min-h-11 px-gutter-md rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md inline-flex items-center gap-gutter-xs"
          >
            <Grid2x2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('home.moreTools')}</span>
          </button>
        </div>
      </div>

      {/* Three Secondary Pill Buttons */}
      <nav aria-label="Quick emergency actions" className="grid grid-cols-3 gap-gutter-sm">
        <button
          type="button"
          onClick={onCall108}
          className="min-h-14 px-gutter-sm rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-xs text-center whitespace-nowrap"
        >
          <Ambulance className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t('home.call108')}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('hospitals')}
          className="min-h-14 px-gutter-sm rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-xs text-center whitespace-nowrap"
        >
          <Cross className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t('home.hospitals')}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('first-aid-topics')}
          className="min-h-14 px-gutter-sm rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-xs text-center whitespace-nowrap"
        >
          <HeartPulse className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t('home.firstAid')}</span>
        </button>
      </nav>
    </main>
  );
}
