import { useState } from 'react';
import { ArrowLeft, ExternalLink, MapPin, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LocationState } from '../types/goldenhour';
import { buildGoogleMapsLink, formatCoords } from '../utils/format';

interface LocationScreenProps {
  location: LocationState;
  onBack: () => void;
  onRefreshGps: () => void;
  onSaveManualAddress: (address: string) => void;
}

export function LocationScreen({
  location,
  onBack,
  onRefreshGps,
  onSaveManualAddress,
}: LocationScreenProps) {
  const { t } = useTranslation();
  const [manualInput, setManualInput] = useState(location.manualAddress || location.address);

  const hasCoords = location.lat != null && location.lng != null;
  const mapsLink = hasCoords ? buildGoogleMapsLink(location.lat!, location.lng!) : null;

  return (
    <main className="flex-1 px-page-margin pt-gutter-md pb-gutter-lg flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-11 inline-flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t('app.back')}</span>
        </button>
      </div>

      <h1 className="font-headline text-headline-md-mobile text-light-on-surface dark:text-dark-on-surface">
        {t('location.title')}
      </h1>

      {location.error && (
        <div
          role="alert"
          className="rounded-lg bg-warning-tint text-on-warning-tint p-gutter-md font-label text-label-md"
        >
          {location.error}
        </div>
      )}

      <article className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-start gap-gutter-sm">
          <MapPin className="w-5 h-5 text-emergency shrink-0 mt-1" aria-hidden="true" />
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t('location.addressLabel')}
            </span>
            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
              {location.address || (hasCoords ? formatCoords(location.lat!, location.lng!) : t('home.gpsUnavailable'))}
            </p>
          </div>
        </div>

        {hasCoords && (
          <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-outline dark:border-dark-outline">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t('location.coordsLabel')}
            </span>
            <p className="font-mono text-label-md tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {formatCoords(location.lat!, location.lng!)}
            </p>
            {location.accuracyMeters != null && (
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {t('location.accuracyLabel', { meters: location.accuracyMeters })}
              </span>
            )}
          </div>
        )}

        <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
          <button
            type="button"
            onClick={onRefreshGps}
            disabled={location.loading}
            className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm"
          >
            <RefreshCw className={`w-5 h-5 ${location.loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{location.loading ? t('home.locationLoading') : t('location.refreshBtn')}</span>
          </button>

          {mapsLink && (
            <a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-surface dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm"
            >
              <ExternalLink className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t('location.openMaps')}</span>
            </a>
          )}
        </div>
      </article>

      {/* Manual Address Fallback */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (manualInput.trim()) {
            onSaveManualAddress(manualInput.trim());
          }
        }}
        className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg flex flex-col gap-gutter-sm"
      >
        <label htmlFor="manual-address-input" className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t('location.manualTitle')}
        </label>
        <input
          id="manual-address-input"
          type="text"
          value={manualInput}
          onChange={(e) => setManualInput(e.target.value)}
          placeholder={t('location.manualPlaceholder')}
          className="min-h-14 w-full px-gutter-md rounded-lg bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-body text-body-md"
        />
        <button
          type="submit"
          className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-surface dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-label text-label-lg"
        >
          {t('location.useManualBtn')}
        </button>
      </form>
    </main>
  );
}
