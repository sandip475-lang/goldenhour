import { Clock, Moon, Sun, Wifi, WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Language } from '../types/goldenhour';
import { formatElapsed } from '../utils/format';

interface AppHeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  elapsedSeconds: number;
  timerRunning: boolean;
  isOnline: boolean;
  isDark: boolean;
  onToggleDark: () => void;
  demoMode: boolean;
}

const LANG_OPTIONS: Array<{ code: Language; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिं' },
  { code: 'bn', label: 'বাং' },
];

export function AppHeader({
  language,
  onLanguageChange,
  elapsedSeconds,
  timerRunning,
  isOnline,
  isDark,
  onToggleDark,
  demoMode,
}: AppHeaderProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col">
      <header className="px-page-margin pt-gutter-md pb-gutter-sm flex items-center justify-between gap-gutter-xs">
        {/* Language Switcher */}
        <nav
          aria-label={t('settings.language')}
          className="inline-flex items-center gap-gutter-xs bg-light-surface-container dark:bg-dark-surface-container p-gutter-xs rounded-full shrink-0"
        >
          {LANG_OPTIONS.map((opt) => {
            const active = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                aria-pressed={active}
                onClick={() => onLanguageChange(opt.code)}
                className={`min-h-[36px] px-gutter-sm py-gutter-xs rounded-full font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  active
                    ? 'bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary'
                    : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </nav>

        {/* Timer, Online Status & Theme Toggle */}
        <div className="flex items-center gap-gutter-xs shrink-0">
          <span
            aria-label="Accident timer"
            className="min-h-[36px] px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md tabular-nums inline-flex items-center gap-gutter-xs whitespace-nowrap shrink-0"
          >
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{timerRunning ? formatElapsed(elapsedSeconds) : '00:00'}</span>
          </span>

          <span
            aria-label="Connectivity status"
            className={`min-h-[36px] px-gutter-sm py-gutter-xs rounded-full font-label text-label-md inline-flex items-center gap-gutter-xs whitespace-nowrap shrink-0 ${
              isOnline
                ? 'bg-safe-tint text-on-safe-tint'
                : 'bg-warning-tint text-on-warning-tint'
            }`}
          >
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{isOnline ? t('app.online') : t('app.offline')}</span>
          </span>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={t('settings.appearance')}
            aria-pressed={isDark}
            className="w-9 h-9 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface inline-flex items-center justify-center shrink-0 transition-colors duration-150 hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
          >
            {isDark ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {!isOnline && (
        <div
          role="status"
          className="mx-page-margin mb-gutter-xs px-gutter-md py-gutter-sm rounded-lg bg-warning-tint text-on-warning-tint font-label text-label-sm flex items-center gap-gutter-xs"
        >
          <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('app.offlineBanner')}</span>
        </div>
      )}

      {demoMode && (
        <div className="mx-page-margin mb-gutter-xs px-gutter-md py-1.5 rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm flex items-center justify-between">
          <span>{t('app.demoBadge')}</span>
        </div>
      )}
    </div>
  );
}
