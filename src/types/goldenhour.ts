export type Language = 'en' | 'hi' | 'bn';

export type ScreenId =
  | 'onboarding'
  | 'safety'
  | 'emergency-home'
  | 'location'
  | 'call-and-share'
  | 'hospitals'
  | 'scene-photo'
  | 'triage'
  | 'first-aid-topics'
  | 'first-aid-flow'
  | 'incident-summary'
  | 'settings'
  | 'privacy'
  | 'sources';

export type FirstAidTopicId =
  | 'scene_safety'
  | 'spine_helmet'
  | 'unconscious_breathing'
  | 'not_breathing_cpr'
  | 'severe_bleeding'
  | 'fractures'
  | 'burns'
  | 'shock'
  | 'do_nots';

export type FirstAidIconName =
  | 'shield-check'
  | 'shield-alert'
  | 'heart-pulse'
  | 'activity'
  | 'droplets'
  | 'bone'
  | 'flame'
  | 'thermometer'
  | 'alert-triangle'
  | 'hand'
  | 'eye'
  | 'phone-call';

export interface FirstAidCardItem {
  id: string;
  icon: FirstAidIconName;
  text: Record<Language, string>;
  warning?: Record<Language, string>;
}

export interface FirstAidTopic {
  id: FirstAidTopicId;
  icon: FirstAidIconName;
  urgent?: boolean;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  source: string;
  steps: FirstAidCardItem[];
}

export interface TriageAnswers {
  conscious: boolean | null;
  breathingNormally: boolean | null;
  heavyBleeding: boolean | null;
  trappedFireFuel: boolean | null;
  helmetOn: boolean | null;
  injuredCount: number;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
}

export interface LocationState {
  lat: number | null;
  lng: number | null;
  accuracyMeters: number | null;
  address: string;
  manualAddress: string;
  isManual: boolean;
  loading: boolean;
  error: string | null;
  updatedAt: string | null;
}

export interface HospitalPlace {
  id: string;
  name: string;
  lat: number;
  lng: number;
  distanceKm: number;
  phone: string | null;
  emergencyTag: string | null;
}

export interface SceneAnalysisResult {
  vehicles: string[];
  visible_hazards: string[];
  approximate_people_visible: number | 'unknown';
  notes_for_operator: string;
}

export interface ActionsLog {
  called112: boolean;
  called108: boolean;
  locationShared: boolean;
  contactsNotified: boolean;
  hospitalsChecked: boolean;
  scenePhotoSaved: boolean;
}
