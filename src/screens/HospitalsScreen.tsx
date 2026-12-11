import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Navigation, PhoneCall, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { HospitalPlace, LocationState } from '../types/goldenhour';
import {
  DEMO_HOSPITALS,
  fetchNearbyHospitals,
  readCachedHospitals,
} from '../services/hospitals';
import { HospitalMap } from '../components/HospitalMap';
import { buildDirectionsLink } from '../utils/format';

interface HospitalsScreenProps {
  location: LocationState;
  isOnline: boolean;
  demoMode: boolean;
  onBack: () => void;
  onHospitalsChecked: () => void;
}

export function HospitalsScreen({
  location,
  isOnline,
  demoMode,
  onBack,
  onHospitalsChecked,
}: HospitalsScreenProps) {
  const { t } = useTranslation();
  const centerLat = location.lat ?? 18.6298;
  const centerLng = location.lng ?? 73.7997;

  const [hospitals, setHospitals] = useState<HospitalPlace[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchRadiusKm, setSearchRadiusKm] = useState(10);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);

  const loadHospitals = useCallback(async () => {
    onHospitalsChecked();
    setLoading(true);
    setErrorMsg(null);
    setFromCache(false);

    if (demoMode) {
      setHospitals(DEMO_HOSPITALS);
      setLoading(false);
      return;
    }

    if (!isOnline) {
      const cached = readCachedHospitals(centerLat, centerLng);
      setHospitals(cached);
      setFromCache(cached.length > 0);
      if (cached.length === 0) {
        setErrorMsg(t('hospitals.offlineMsg'));
      }
      setLoading(false);
      return;
    }

    try {
      const res = await fetchNearbyHospitals(centerLat, centerLng, (r) =>
        setSearchRadiusKm(r)
      );
      setHospitals(res.hospitals);
      setFromCache(false);
    } catch {
      const cached = readCachedHospitals(centerLat, centerLng);
      if (cached.length > 0) {
        setHospitals(cached);
        setFromCache(true);
      } else {
        setErrorMsg(t('hospitals.errorMsg'));
      }
    } finally {
      setLoading(false);
    }
  }, [demoMode, isOnline, centerLat, centerLng, onHospitalsChecked, t]);

  useEffect(() => {
    void loadHospitals();
  }, [loadHospitals]);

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
          onClick={() => void loadHospitals()}
          disabled={loading}
          aria-label={t('hospitals.retry')}
          className="w-11 h-11 rounded-full bg-light-surface-container dark:bg-dark-surface-container inline-flex items-center justify-center"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-md-mobile text-light-on-surface dark:text-dark-on-surface">
          {t('hospitals.title')}
        </h1>
        <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t('hospitals.disclaimer')}
        </p>
      </div>

      {demoMode && (
        <div className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container px-gutter-md py-gutter-sm font-label text-label-md">
          {t('hospitals.demoNotice')}
        </div>
      )}

      {fromCache && (
        <div className="rounded-lg bg-warning-tint text-on-warning-tint px-gutter-md py-gutter-sm font-label text-label-md">
          {t('hospitals.cachedNotice')}
        </div>
      )}

      <HospitalMap
        centerLat={centerLat}
        centerLng={centerLng}
        hospitals={hospitals}
        selectedHospitalId={selectedId}
        onSelectHospital={setSelectedId}
      />

      {loading && (
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant py-gutter-md text-center">
          {t('hospitals.searching', { radius: searchRadiusKm })}
        </p>
      )}

      {!loading && errorMsg && (
        <div
          role="alert"
          className="rounded-lg bg-warning-tint text-on-warning-tint p-gutter-md flex flex-col gap-gutter-sm"
        >
          <p className="font-body text-body-md">{errorMsg}</p>
          <button
            type="button"
            onClick={() => void loadHospitals()}
            className="min-h-12 px-gutter-md rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-md self-start"
          >
            {t('hospitals.retry')}
          </button>
        </div>
      )}

      {!loading && !errorMsg && hospitals.length === 0 && (
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-center py-gutter-md">
          {t('hospitals.emptyMsg')}
        </p>
      )}

      <ul className="flex flex-col gap-gutter-sm">
        {hospitals.map((h) => (
          <li
            key={h.id}
            onClick={() => setSelectedId(h.id)}
            className={`rounded-lg p-gutter-md bg-light-surface-container dark:bg-dark-surface-container flex flex-col gap-gutter-sm border transition-colors ${
              selectedId === h.id
                ? 'border-light-primary dark:border-dark-primary'
                : 'border-transparent'
            }`}
          >
            <div className="flex items-start justify-between gap-gutter-sm">
              <h2 className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {h.name}
              </h2>
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
                {t('hospitals.distanceAway', { km: h.distanceKm })}
              </span>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <a
                href={buildDirectionsLink(h.lat, h.lng)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-12 flex-1 px-gutter-md rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs"
              >
                <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('hospitals.navigate')}</span>
              </a>

              {h.phone && (
                <a
                  href={`tel:${h.phone}`}
                  className="min-h-12 px-gutter-md rounded-lg bg-light-surface dark:bg-dark-surface-container-high border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-xs"
                >
                  <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t('hospitals.call')}</span>
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
