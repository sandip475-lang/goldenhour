import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  ActionsLog,
  EmergencyContact,
  FirstAidTopicId,
  Language,
  LocationState,
  SceneAnalysisResult,
  ScreenId,
  TriageAnswers,
} from '../types/goldenhour';

const DEMO_LOCATION: LocationState = {
  lat: 18.6298,
  lng: 73.7997,
  accuracyMeters: 8,
  address: 'NH-48 near KM 42, Pune',
  manualAddress: '',
  isManual: false,
  loading: false,
  error: null,
  updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
};

const EMPTY_LOCATION: LocationState = {
  lat: null,
  lng: null,
  accuracyMeters: null,
  address: '',
  manualAddress: '',
  isManual: false,
  loading: false,
  error: null,
  updatedAt: null,
};

const INITIAL_TRIAGE: TriageAnswers = {
  conscious: null,
  breathingNormally: null,
  heavyBleeding: null,
  trappedFireFuel: null,
  helmetOn: null,
  injuredCount: 1,
};

const INITIAL_ACTIONS: ActionsLog = {
  called112: false,
  called108: false,
  locationShared: false,
  contactsNotified: false,
  hospitalsChecked: false,
  scenePhotoSaved: false,
};

interface AppState {
  language: Language;
  isDark: boolean;
  voiceMode: boolean;
  vibrationEnabled: boolean;
  demoMode: boolean;
  onboardingCompleted: boolean;
  arrivedViaQr: boolean;

  activeScreen: ScreenId;
  screenHistory: ScreenId[];
  timerStartedAt: number | null;
  elapsedSeconds: number;
  incidentStartedDisplay: string;

  location: LocationState;
  emergencyContacts: EmergencyContact[];
  triage: TriageAnswers;
  actions: ActionsLog;

  scenePhotoDataUrl: string | null;
  sceneAnalysis: SceneAnalysisResult | null;
  manualHazards: string[];

  selectedTopicId: FirstAidTopicId;
  firstAidStepIndex: number;

  setLanguage: (lang: Language) => void;
  toggleDark: () => void;
  setVoiceMode: (on: boolean) => void;
  setVibrationEnabled: (on: boolean) => void;
  setDemoMode: (on: boolean) => void;
  completeOnboarding: () => void;
  reopenOnboarding: () => void;
  enterFromQrDeepLink: () => void;

  navigate: (screen: ScreenId) => void;
  goBack: () => void;
  startEmergencyTimer: () => void;
  tickTimer: () => void;

  setLocationPartial: (patch: Partial<LocationState>) => void;
  setManualAddress: (address: string) => void;

  addEmergencyContact: (name: string, phone: string) => void;
  removeEmergencyContact: (id: string) => void;

  setTriageAnswer: <K extends keyof TriageAnswers>(key: K, value: TriageAnswers[K]) => void;
  logAction: (key: keyof ActionsLog) => void;

  setScenePhoto: (dataUrl: string | null, analysis?: SceneAnalysisResult | null) => void;
  toggleManualHazard: (hazard: string) => void;

  openFirstAidTopic: (topicId: FirstAidTopicId, stepIndex?: number) => void;
  setFirstAidStepIndex: (index: number) => void;
  resetIncident: () => void;
}

function nowTimeString(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      language: 'en',
      isDark: false,
      voiceMode: false,
      vibrationEnabled: true,
      demoMode: false,
      onboardingCompleted: false,
      arrivedViaQr: false,

      activeScreen: 'safety',
      screenHistory: [],
      timerStartedAt: null,
      elapsedSeconds: 0,
      incidentStartedDisplay: nowTimeString(),

      location: EMPTY_LOCATION,
      emergencyContacts: [],
      triage: INITIAL_TRIAGE,
      actions: INITIAL_ACTIONS,

      scenePhotoDataUrl: null,
      sceneAnalysis: null,
      manualHazards: [],

      selectedTopicId: 'scene_safety',
      firstAidStepIndex: 0,

      setLanguage: (language) => set({ language }),
      toggleDark: () => set((s) => ({ isDark: !s.isDark })),
      setVoiceMode: (voiceMode) => set({ voiceMode }),
      setVibrationEnabled: (vibrationEnabled) => set({ vibrationEnabled }),
      setDemoMode: (demoMode) =>
        set((s) => ({
          demoMode,
          location: demoMode ? DEMO_LOCATION : s.location.address === DEMO_LOCATION.address ? EMPTY_LOCATION : s.location,
        })),
      completeOnboarding: () => set({ onboardingCompleted: true, activeScreen: 'safety' }),
      reopenOnboarding: () => set({ onboardingCompleted: false, activeScreen: 'onboarding' }),
      enterFromQrDeepLink: () =>
        set((s) => ({
          arrivedViaQr: true,
          onboardingCompleted: true,
          activeScreen: 'emergency-home',
          timerStartedAt: s.timerStartedAt ?? Date.now(),
          incidentStartedDisplay: s.timerStartedAt ? s.incidentStartedDisplay : nowTimeString(),
        })),

      navigate: (screen) =>
        set((s) => ({
          activeScreen: screen,
          screenHistory:
            s.activeScreen === screen
              ? s.screenHistory
              : [...s.screenHistory.slice(-15), s.activeScreen],
        })),

      goBack: () =>
        set((s) => {
          if (s.screenHistory.length === 0) {
            return { activeScreen: s.activeScreen === 'safety' ? 'safety' : 'emergency-home' };
          }
          const nextHistory = [...s.screenHistory];
          const prev = nextHistory.pop() ?? 'emergency-home';
          return { activeScreen: prev, screenHistory: nextHistory };
        }),

      startEmergencyTimer: () =>
        set((s) => {
          if (s.timerStartedAt) return s;
          return {
            timerStartedAt: Date.now(),
            elapsedSeconds: 0,
            incidentStartedDisplay: nowTimeString(),
          };
        }),

      tickTimer: () =>
        set((s) => {
          if (!s.timerStartedAt) return s;
          return { elapsedSeconds: Math.floor((Date.now() - s.timerStartedAt) / 1000) };
        }),

      setLocationPartial: (patch) =>
        set((s) => ({
          location: { ...s.location, ...patch },
        })),

      setManualAddress: (manualAddress) =>
        set((s) => ({
          location: {
            ...s.location,
            manualAddress,
            address: manualAddress.trim() || s.location.address,
            isManual: manualAddress.trim().length > 0,
            error: null,
          },
        })),

      addEmergencyContact: (name, phone) =>
        set((s) => {
          if (s.emergencyContacts.length >= 3) return s;
          const cleanName = name.trim();
          const cleanPhone = phone.trim();
          if (!cleanName || !cleanPhone) return s;
          return {
            emergencyContacts: [
              ...s.emergencyContacts,
              { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: cleanName, phone: cleanPhone },
            ],
          };
        }),

      removeEmergencyContact: (id) =>
        set((s) => ({
          emergencyContacts: s.emergencyContacts.filter((c) => c.id !== id),
        })),

      setTriageAnswer: (key, value) =>
        set((s) => ({
          triage: { ...s.triage, [key]: value },
        })),

      logAction: (key) =>
        set((s) => ({
          actions: { ...s.actions, [key]: true },
        })),

      setScenePhoto: (scenePhotoDataUrl, sceneAnalysis = null) =>
        set((s) => ({
          scenePhotoDataUrl,
          sceneAnalysis: sceneAnalysis ?? null,
          actions: { ...s.actions, scenePhotoSaved: Boolean(scenePhotoDataUrl) },
        })),

      toggleManualHazard: (hazard) =>
        set((s) => {
          const exists = s.manualHazards.includes(hazard);
          return {
            manualHazards: exists
              ? s.manualHazards.filter((h) => h !== hazard)
              : [...s.manualHazards, hazard],
          };
        }),

      openFirstAidTopic: (selectedTopicId, firstAidStepIndex = 0) =>
        set((s) => ({
          selectedTopicId,
          firstAidStepIndex,
          activeScreen: 'first-aid-flow',
          screenHistory: [...s.screenHistory.slice(-15), s.activeScreen],
        })),

      setFirstAidStepIndex: (firstAidStepIndex) => set({ firstAidStepIndex }),

      resetIncident: () =>
        set({
          timerStartedAt: null,
          elapsedSeconds: 0,
          incidentStartedDisplay: nowTimeString(),
          triage: INITIAL_TRIAGE,
          actions: INITIAL_ACTIONS,
          scenePhotoDataUrl: null,
          sceneAnalysis: null,
          manualHazards: [],
          firstAidStepIndex: 0,
          screenHistory: [],
          activeScreen: get().arrivedViaQr ? 'emergency-home' : 'safety',
        }),
    }),
    {
      name: 'goldenhour-storage-v1',
      partialize: (state) => ({
        language: state.language,
        isDark: state.isDark,
        voiceMode: state.voiceMode,
        vibrationEnabled: state.vibrationEnabled,
        demoMode: state.demoMode,
        onboardingCompleted: state.onboardingCompleted,
        emergencyContacts: state.emergencyContacts,
        location: state.location,
        triage: state.triage,
        actions: state.actions,
        manualHazards: state.manualHazards,
      }),
    }
  )
);
