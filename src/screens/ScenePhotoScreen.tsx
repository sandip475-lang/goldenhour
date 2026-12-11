import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Check,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SceneAnalysisResult } from '../types/goldenhour';
import { analyzeScenePhoto } from '../services/gemini';

interface ScenePhotoScreenProps {
  photoDataUrl: string | null;
  analysis: SceneAnalysisResult | null;
  manualHazards: string[];
  isOnline: boolean;
  demoMode: boolean;
  onBack: () => void;
  onSavePhoto: (dataUrl: string | null, analysis?: SceneAnalysisResult | null) => void;
  onToggleManualHazard: (hazard: string) => void;
  onContinueSummary: () => void;
}

const QUICK_HAZARDS = ['fire', 'smoke', 'fuel leak', 'traffic', 'water'];

export function ScenePhotoScreen({
  photoDataUrl,
  analysis,
  manualHazards,
  isOnline,
  demoMode,
  onBack,
  onSavePhoto,
  onToggleManualHazard,
  onContinueSummary,
}: ScenePhotoScreenProps) {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const handleOpenCamera = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(t('scenePhoto.cameraDenied'));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setErrorMsg(t('scenePhoto.cameraDenied'));
    }
  };

  const runAnalysis = async (dataUrl: string) => {
    if (!isOnline && !demoMode) {
      setErrorMsg(t('scenePhoto.offlineFallback'));
      return;
    }
    setAnalyzing(true);
    setErrorMsg(null);
    try {
      const result = await analyzeScenePhoto(dataUrl, demoMode);
      onSavePhoto(dataUrl, result);
    } catch {
      setErrorMsg(t('scenePhoto.apiErrorFallback'));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCapture = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 360;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      stopCamera();
      onSavePhoto(dataUrl, null);
      void runAnalysis(dataUrl);
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const dataUrl = reader.result;
        stopCamera();
        onSavePhoto(dataUrl, null);
        void runAnalysis(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <main className="flex-1 px-page-margin pt-gutter-md pb-gutter-lg flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            stopCamera();
            onBack();
          }}
          className="min-h-11 inline-flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t('app.back')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            stopCamera();
            onContinueSummary();
          }}
          className="min-h-11 px-gutter-sm font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
        >
          {t('app.skip')}
        </button>
      </div>

      <div>
        <h1 className="font-headline text-headline-md-mobile text-light-on-surface dark:text-dark-on-surface">
          {t('scenePhoto.title')}
        </h1>
        <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t('scenePhoto.subtitle')}
        </p>
      </div>

      {/* Viewfinder / Captured Photo */}
      <div className="w-full h-56 rounded-lg bg-dark-surface-container text-dark-on-surface border border-light-outline dark:border-dark-outline overflow-hidden flex flex-col items-center justify-center relative">
        {photoDataUrl ? (
          <img
            src={photoDataUrl}
            alt="Accident scene"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : cameraActive ? (
          <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
        ) : (
          <Camera className="w-10 h-10 text-dark-on-surface-variant" aria-hidden="true" />
        )}
      </div>

      {/* Camera / Upload / Delete Controls */}
      <div className="grid grid-cols-2 gap-gutter-sm">
        {cameraActive ? (
          <button
            type="button"
            onClick={handleCapture}
            className="min-h-14 col-span-2 px-gutter-lg rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg inline-flex items-center justify-center gap-gutter-sm"
          >
            <Camera className="w-5 h-5" aria-hidden="true" />
            <span>{t('scenePhoto.capturePhoto')}</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => void handleOpenCamera()}
              className="min-h-14 px-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-xs"
            >
              <Camera className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t('scenePhoto.openCamera')}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-14 px-gutter-md rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md inline-flex items-center justify-center gap-gutter-xs"
            >
              <Upload className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{t('scenePhoto.uploadPhoto')}</span>
            </button>
          </>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>

      {photoDataUrl && (
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            disabled={analyzing}
            onClick={() => void runAnalysis(photoDataUrl)}
            className="min-h-12 flex-1 px-gutter-md rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-md inline-flex items-center justify-center gap-gutter-xs"
          >
            <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{analyzing ? t('scenePhoto.analyzing') : t('scenePhoto.analyzeBtn')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onSavePhoto(null, null);
              setErrorMsg(null);
            }}
            className="min-h-12 px-gutter-md rounded-lg bg-emergency-tint text-on-emergency-tint font-label text-label-md inline-flex items-center justify-center gap-gutter-xs"
          >
            <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('scenePhoto.deletePhoto')}</span>
          </button>
        </div>
      )}

      {errorMsg && (
        <div
          role="status"
          className="rounded-lg bg-warning-tint text-on-warning-tint p-gutter-md font-label text-label-md"
        >
          {errorMsg}
        </div>
      )}

      {analysis && (
        <article className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-sm">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t('scenePhoto.aiHintLabel')}
          </span>
          <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
            {analysis.notes_for_operator}
          </p>
          <div className="flex flex-col gap-1 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>
              {t('scenePhoto.vehiclesLabel')}: {analysis.vehicles.join(', ') || 'unknown'}
            </span>
            <span>
              {t('scenePhoto.hazardsLabel')}: {analysis.visible_hazards.join(', ')}
            </span>
            <span>
              {t('scenePhoto.peopleLabel')}: {String(analysis.approximate_people_visible)}
            </span>
          </div>
        </article>
      )}

      {/* Quick Manual Hazard Tags */}
      <article className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-sm">
        <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {t('scenePhoto.manualTitle')}
        </span>
        <div className="flex flex-wrap gap-gutter-xs">
          {QUICK_HAZARDS.map((hazard) => {
            const active = manualHazards.includes(hazard);
            return (
              <button
                key={hazard}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleManualHazard(hazard)}
                className={`min-h-10 px-gutter-md rounded-full font-label text-label-md inline-flex items-center gap-1 ${
                  active
                    ? 'bg-warning-tint text-on-warning-tint'
                    : 'bg-light-surface dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{hazard}</span>
                {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </article>

      <button
        type="button"
        onClick={() => {
          stopCamera();
          onContinueSummary();
        }}
        className="min-h-14 w-full px-gutter-lg rounded-lg bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-lg"
      >
        {t('scenePhoto.continueSummary')}
      </button>
    </main>
  );
}
