import { useState } from 'react';
import { ArrowLeft, BookOpen, RotateCcw, ShieldCheck, Trash2, UserPlus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmergencyContact, Language, ScreenId } from '../types/goldenhour';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface SettingsScreenProps {
  language: Language;
  isDark: boolean;
  voiceMode: boolean;
  vibrationEnabled: boolean;
  demoMode: boolean;
  contacts: EmergencyContact[];
  onBack: () => void;
  onChangeLanguage: (lang: Language) => void;
  onToggleDark: () => void;
  onToggleVoiceMode: (val: boolean) => void;
  onToggleVibration: (val: boolean) => void;
  onToggleDemoMode: (val: boolean) => void;
  onAddContact: (name: string, phone: string) => void;
  onRemoveContact: (id: string) => void;
  onReplayOnboarding: () => void;
  onNavigate: (screen: ScreenId) => void;
  onResetIncident: () => void;
}

export function SettingsScreen({
  language,
  isDark,
  voiceMode,
  vibrationEnabled,
  demoMode,
  contacts,
  onBack,
  onChangeLanguage,
  onToggleDark,
  onToggleVoiceMode,
  onToggleVibration,
  onToggleDemoMode,
  onAddContact,
  onRemoveContact,
  onReplayOnboarding,
  onNavigate,
  onResetIncident,
}: SettingsScreenProps) {
  const { t } = useTranslation();
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');

  const handleAdd = () => {
    if (!nameInput.trim() || !phoneInput.trim() || contacts.length >= 3) return;
    onAddContact(nameInput, phoneInput);
    setNameInput('');
    setPhoneInput('');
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

      <h1 className="font-headline text-headline-md-mobile text-light-on-surface dark:text-dark-on-surface">
        {t('settings.title')}
      </h1>

      {/* Preferences Card */}
      <article className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-md flex flex-col divide-y divide-light-outline dark:divide-dark-outline">
        <div className="py-gutter-sm flex items-center justify-between gap-gutter-sm">
          <span className="font-body text-body-md">{t('settings.language')}</span>
          <div className="inline-flex gap-1">
            {(['en', 'hi', 'bn'] as Language[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLanguage(code)}
                className={`min-h-10 px-gutter-sm rounded-md font-label text-label-md ${
                  language === code
                    ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                    : 'bg-light-surface dark:bg-dark-surface-container-high'
                }`}
              >
                {code === 'en' ? 'EN' : code === 'hi' ? 'हिं' : 'বাং'}
              </button>
            ))}
          </div>
        </div>

        <label className="py-gutter-sm flex items-center justify-between gap-gutter-sm min-h-14 cursor-pointer">
          <span className="font-body text-body-md">{t('settings.appearance')}</span>
          <input
            type="checkbox"
            checked={isDark}
            onChange={onToggleDark}
            className="w-6 h-6 accent-light-primary dark:accent-dark-primary"
          />
        </label>

        <label className="py-gutter-sm flex items-center justify-between gap-gutter-sm min-h-14 cursor-pointer">
          <span className="font-body text-body-md">{t('settings.voiceMode')}</span>
          <input
            type="checkbox"
            checked={voiceMode}
            onChange={(e) => onToggleVoiceMode(e.target.checked)}
            className="w-6 h-6 accent-light-primary dark:accent-dark-primary"
          />
        </label>

        <label className="py-gutter-sm flex items-center justify-between gap-gutter-sm min-h-14 cursor-pointer">
          <span className="font-body text-body-md">{t('settings.vibration')}</span>
          <input
            type="checkbox"
            checked={vibrationEnabled}
            onChange={(e) => onToggleVibration(e.target.checked)}
            className="w-6 h-6 accent-light-primary dark:accent-dark-primary"
          />
        </label>

        <label className="py-gutter-sm flex items-center justify-between gap-gutter-sm min-h-14 cursor-pointer">
          <div className="flex flex-col">
            <span className="font-body text-body-md">{t('settings.demoMode')}</span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t('settings.demoDesc')}
            </span>
          </div>
          <input
            type="checkbox"
            checked={demoMode}
            onChange={(e) => onToggleDemoMode(e.target.checked)}
            className="w-6 h-6 shrink-0 accent-light-primary dark:accent-dark-primary"
          />
        </label>
      </article>

      {/* Emergency Contacts (Up to 3) */}
      <article className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-sm">
        <h2 className="font-body text-body-md">{t('settings.contactsTitle')}</h2>

        {contacts.map((c) => (
          <div
            key={c.id}
            className="rounded-md bg-light-surface dark:bg-dark-surface-container-high px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm"
          >
            <div className="flex flex-col min-w-0">
              <span className="font-label text-label-md truncate">{c.name}</span>
              <span className="font-mono text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {c.phone}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onRemoveContact(c.id)}
              aria-label={t('settings.removeContact')}
              className="w-11 h-11 rounded-md text-emergency inline-flex items-center justify-center shrink-0"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ))}

        {contacts.length < 3 && (
          <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={t('settings.contactNamePlaceholder')}
              className="min-h-12 px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline font-label text-label-md"
            />
            <input
              type="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder={t('settings.contactPhonePlaceholder')}
              className="min-h-12 px-gutter-md rounded-md bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline font-label text-label-md"
            />
            <button
              type="button"
              onClick={handleAdd}
              className="min-h-12 px-gutter-md rounded-md bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs"
            >
              <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('settings.addContact')}</span>
            </button>
          </div>
        )}
      </article>

      <PWAInstallButton />

      <div className="flex flex-col gap-gutter-sm">
        <button
          type="button"
          onClick={() => onNavigate('privacy')}
          className="min-h-14 px-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container font-label text-label-md flex items-center gap-gutter-sm"
        >
          <ShieldCheck className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{t('settings.privacyLink')}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('sources')}
          className="min-h-14 px-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container font-label text-label-md flex items-center gap-gutter-sm"
        >
          <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{t('settings.sourcesLink')}</span>
        </button>

        <button
          type="button"
          onClick={onReplayOnboarding}
          className="min-h-14 px-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container font-label text-label-md flex items-center gap-gutter-sm"
        >
          <span>{t('settings.replayOnboarding')}</span>
        </button>

        <button
          type="button"
          onClick={onResetIncident}
          className="min-h-14 px-gutter-md rounded-lg bg-emergency-tint text-on-emergency-tint font-label text-label-md flex items-center gap-gutter-sm"
        >
          <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{t('settings.resetIncident')}</span>
        </button>
      </div>
    </main>
  );
}
