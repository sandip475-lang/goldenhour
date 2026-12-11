import { useState } from 'react';
import {
  Ambulance,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  MessageCircle,
  MessageSquare,
  PhoneCall,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmergencyContact, LocationState, TriageAnswers } from '../types/goldenhour';
import { buildGoogleMapsLink, formatCoords } from '../utils/format';

interface CallAndShareScreenProps {
  location: LocationState;
  triage: TriageAnswers;
  contacts: EmergencyContact[];
  hazards: string[];
  onBack: () => void;
  onEditLocation: () => void;
  onManageContacts: () => void;
  onRequestCall: (num: '112' | '108') => void;
  onLocationShared: () => void;
  onContactsNotified: () => void;
}

export function CallAndShareScreen({
  location,
  triage,
  contacts,
  hazards,
  onBack,
  onEditLocation,
  onManageContacts,
  onRequestCall,
  onLocationShared,
  onContactsNotified,
}: CallAndShareScreenProps) {
  const { t } = useTranslation();
  const [scriptOpen, setScriptOpen] = useState(true);
  const [copiedScript, setCopiedScript] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const addressText =
    location.address ||
    (location.lat != null && location.lng != null
      ? formatCoords(location.lat, location.lng)
      : t('home.gpsUnavailable'));

  const mapLink =
    location.lat != null && location.lng != null
      ? buildGoogleMapsLink(location.lat, location.lng)
      : 'Map link unavailable';

  const shareMessage = t('callShare.shareTemplate', {
    address: addressText,
    mapLink,
    injured: triage.injuredCount,
  });

  const formatTriBool = (val: boolean | null) =>
    val === null ? t('callShare.unknown') : val ? t('callShare.yes') : t('callShare.no');

  const operatorScript = t('callShare.operatorTemplate', {
    address: addressText,
    mapLink,
    injured: triage.injuredCount,
    conscious: formatTriBool(triage.conscious),
    breathing: formatTriBool(triage.breathingNormally),
    bleeding: formatTriBool(triage.heavyBleeding),
    hazards: hazards.length > 0 ? hazards.join(', ') : t('callShare.none'),
  });

  const handleCopy = async (text: string, isScript: boolean) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored
    }
    if (isScript) {
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2500);
    } else {
      onLocationShared();
      setShareFeedback(t('callShare.sharedConfirmed'));
      setTimeout(() => setShareFeedback(null), 2500);
    }
  };

  const handleNotifyContacts = () => {
    onContactsNotified();
    const phones = contacts.map((c) => c.phone.replace(/\s+/g, '')).join(',');
    const smsHref = `sms:${phones}?body=${encodeURIComponent(shareMessage)}`;
    window.location.href = smsHref;
  };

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

      {/* Top Card: Location Summary */}
      <article className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('callShare.yourLocation')}
          </span>
          <h1 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
            {addressText}
          </h1>
          {location.lat != null && location.lng != null && (
            <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {formatCoords(location.lat, location.lng)}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onEditLocation}
          className="min-h-11 px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface-container-high font-label text-label-md shrink-0"
        >
          {t('callShare.editLocation')}
        </button>
      </article>

      {/* Two Large Stacked Call Buttons */}
      <section className="flex flex-col gap-gutter-sm">
        <button
          type="button"
          onClick={() => onRequestCall('112')}
          className="min-h-14 w-full px-gutter-lg rounded-lg bg-emergency text-on-emergency font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm"
        >
          <PhoneCall className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{t('callShare.call112Title')}</span>
        </button>

        <button
          type="button"
          onClick={() => onRequestCall('108')}
          className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm"
        >
          <Ambulance className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{t('callShare.call108Title')}</span>
        </button>
      </section>

      {/* Share via WhatsApp, SMS, Copy */}
      <section className="flex flex-col gap-gutter-sm">
        <div className="grid grid-cols-3 gap-gutter-sm">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onLocationShared}
            className="min-h-14 px-gutter-sm rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md inline-flex flex-col items-center justify-center gap-gutter-xs py-gutter-sm"
          >
            <MessageCircle className="w-5 h-5" aria-hidden="true" />
            <span>{t('callShare.whatsapp')}</span>
          </a>

          <a
            href={`sms:?body=${encodeURIComponent(shareMessage)}`}
            onClick={onLocationShared}
            className="min-h-14 px-gutter-sm rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md inline-flex flex-col items-center justify-center gap-gutter-xs py-gutter-sm"
          >
            <MessageSquare className="w-5 h-5" aria-hidden="true" />
            <span>{t('callShare.sms')}</span>
          </a>

          <button
            type="button"
            onClick={() => void handleCopy(shareMessage, false)}
            className="min-h-14 px-gutter-sm rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md inline-flex flex-col items-center justify-center gap-gutter-xs py-gutter-sm"
          >
            <Copy className="w-5 h-5" aria-hidden="true" />
            <span>{t('callShare.copyMsg')}</span>
          </button>
        </div>

        {shareFeedback && (
          <p role="status" className="rounded-md bg-safe-tint text-on-safe-tint px-gutter-md py-gutter-sm font-label text-label-md text-center">
            {shareFeedback}
          </p>
        )}
      </section>

      {/* Notify Up to 3 Saved Contacts */}
      <article className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-sm">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface inline-flex items-center gap-gutter-xs">
            <Users className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{t('callShare.contactsTitle')}</span>
          </span>
          <button
            type="button"
            onClick={onManageContacts}
            className="min-h-11 px-gutter-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant underline"
          >
            {t('callShare.manageContacts')}
          </button>
        </div>

        {contacts.length === 0 ? (
          <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('callShare.noContacts')}
          </p>
        ) : (
          <button
            type="button"
            onClick={handleNotifyContacts}
            className="min-h-14 w-full px-gutter-md rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-md"
          >
            {t('callShare.notifyAllContacts', { count: contacts.length })}
          </button>
        )}
      </article>

      {/* Collapsible Operator Script */}
      <article className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-md">
        <button
          type="button"
          aria-expanded={scriptOpen}
          onClick={() => setScriptOpen((p) => !p)}
          className="w-full flex items-center justify-between gap-gutter-sm text-left min-h-11"
        >
          <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
            {t('callShare.operatorTitle')}
          </span>
          {scriptOpen ? (
            <ChevronUp className="w-5 h-5 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-5 h-5 shrink-0" aria-hidden="true" />
          )}
        </button>

        {scriptOpen && (
          <div className="flex flex-col gap-gutter-md">
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {operatorScript}
            </p>
            <button
              type="button"
              onClick={() => void handleCopy(operatorScript, true)}
              className="min-h-14 w-full rounded-lg bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm"
            >
              {copiedScript ? (
                <Check className="w-5 h-5 text-safe shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-5 h-5 shrink-0" aria-hidden="true" />
              )}
              <span>{copiedScript ? t('app.copied') : t('app.copy')}</span>
            </button>
          </div>
        )}
      </article>
    </main>
  );
}
