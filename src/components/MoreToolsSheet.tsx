import {
  BookOpen,
  Camera,
  ClipboardCheck,
  FileText,
  HeartPulse,
  MapPin,
  Settings,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ScreenId } from '../types/goldenhour';

interface MoreToolsSheetProps {
  open: boolean;
  onClose: () => void;
  onSelectScreen: (screen: ScreenId) => void;
}

export function MoreToolsSheet({ open, onClose, onSelectScreen }: MoreToolsSheetProps) {
  const { t } = useTranslation();

  if (!open) return null;

  const tools: Array<{ id: ScreenId; label: string; icon: typeof MapPin }> = [
    { id: 'location', label: t('moreTools.location'), icon: MapPin },
    { id: 'triage', label: t('moreTools.triage'), icon: ClipboardCheck },
    { id: 'first-aid-topics', label: t('moreTools.firstAid'), icon: HeartPulse },
    { id: 'scene-photo', label: t('moreTools.scenePhoto'), icon: Camera },
    { id: 'incident-summary', label: t('moreTools.summary'), icon: FileText },
    { id: 'sources', label: t('moreTools.sources'), icon: BookOpen },
    { id: 'settings', label: t('moreTools.settings'), icon: Settings },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('moreTools.title')}
      className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[480px] rounded-t-[20px] bg-light-surface dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface p-gutter-lg pb-gutter-xl shadow-xl border-t border-light-outline dark:border-dark-outline flex flex-col gap-gutter-md max-h-[82vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-light-outline dark:bg-dark-outline rounded-full mx-auto" aria-hidden="true" />

        <div className="flex items-center justify-between gap-gutter-sm">
          <div>
            <h2 className="font-headline text-title-md">{t('moreTools.title')}</h2>
            <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t('moreTools.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('app.close')}
            className="w-11 h-11 rounded-full bg-light-surface-container dark:bg-dark-surface-container-high inline-flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-gutter-sm">
          {tools.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSelectScreen(id);
                onClose();
              }}
              className="min-h-14 p-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface font-label text-label-md flex items-center gap-gutter-sm text-left transition-opacity hover:opacity-90"
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="leading-snug">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
