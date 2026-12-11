import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppStore } from './hooks/useAppStore';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { getCurrentPositionAsync, reverseGeocode } from './services/location';
import { formatCoords, triggerHaptic } from './utils/format';
import { AppHeader } from './components/AppHeader';
import { EmergencyFooter } from './components/EmergencyFooter';
import { MoreToolsSheet } from './components/MoreToolsSheet';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { SafetyScreen } from './screens/SafetyScreen';
import { EmergencyHomeScreen } from './screens/EmergencyHomeScreen';
import { LocationScreen } from './screens/LocationScreen';
import { CallAndShareScreen } from './screens/CallAndShareScreen';
import { HospitalsScreen } from './screens/HospitalsScreen';
import { ScenePhotoScreen } from './screens/ScenePhotoScreen';
import { TriageScreen } from './screens/TriageScreen';
import { FirstAidTopicsScreen } from './screens/FirstAidTopicsScreen';
import { FirstAidFlowScreen } from './screens/FirstAidFlowScreen';
import { IncidentSummaryScreen } from './screens/IncidentSummaryScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { PrivacyScreen } from './screens/PrivacyScreen';
import { SourcesScreen } from './screens/SourcesScreen';

export default function App() {
  const { i18n, t } = useTranslation();
  const isOnline = useOnlineStatus();

  const {
    language,
    isDark,
    voiceMode,
    vibrationEnabled,
    demoMode,
    onboardingCompleted,
    arrivedViaQr,
    activeScreen,
    timerStartedAt,
    elapsedSeconds,
    incidentStartedDisplay,
    location,
    emergencyContacts,
    triage,
    actions,
    scenePhotoDataUrl,
    sceneAnalysis,
    manualHazards,
    selectedTopicId,
    firstAidStepIndex,
    setLanguage,
    toggleDark,
    setVoiceMode,
    setVibrationEnabled,
    setDemoMode,
    completeOnboarding,
    reopenOnboarding,
    enterFromQrDeepLink,
    navigate,
    goBack,
    startEmergencyTimer,
    tickTimer,
    setLocationPartial,
    setManualAddress,
    addEmergencyContact,
    removeEmergencyContact,
    setTriageAnswer,
    logAction,
    setScenePhoto,
    toggleManualHazard,
    openFirstAidTopic,
    setFirstAidStepIndex,
    resetIncident,
  } = useAppStore();

  const [moreToolsOpen, setMoreToolsOpen] = useState(false);
  const [confirmCallNumber, setConfirmCallNumber] = useState<'112' | '108' | null>(null);

  // Sync i18next language with persisted Zustand language
  useEffect(() => {
    if (i18n.language !== language) {
      void i18n.changeLanguage(language);
    }
  }, [language, i18n]);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  // Check QR deep link /#/emergency on load (bypasses onboarding and lands on emergency home)
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash.toLowerCase().includes('/emergency')) {
        enterFromQrDeepLink();
      } else if (!onboardingCompleted && activeScreen !== 'onboarding') {
        navigate('onboarding');
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  // Timer tick when EMERGENCY tapped
  useEffect(() => {
    if (!timerStartedAt) return;
    tickTimer();
    const id = window.setInterval(tickTimer, 1000);
    return () => window.clearInterval(id);
  }, [timerStartedAt, tickTimer]);

  const refreshGps = useCallback(async () => {
    if (demoMode) {
      setLocationPartial({
        lat: 18.6298,
        lng: 73.7997,
        accuracyMeters: 8,
        address: 'NH-48 near KM 42, Pune',
        isManual: false,
        loading: false,
        error: null,
      });
      return;
    }

    setLocationPartial({ loading: true, error: null });
    try {
      const coords = await getCurrentPositionAsync();
      const addr = await reverseGeocode(coords.lat, coords.lng);
      setLocationPartial({
        lat: coords.lat,
        lng: coords.lng,
        accuracyMeters: coords.accuracyMeters,
        address: addr,
        isManual: false,
        loading: false,
        error: null,
        updatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } catch (err) {
      const kind = err instanceof Error ? err.message : 'timeout';
      const msg =
        kind === 'permission'
          ? t('location.errorPermission')
          : kind === 'unsupported'
          ? t('location.errorUnsupported')
          : t('location.errorTimeout');
      setLocationPartial({ loading: false, error: msg });
    }
  }, [demoMode, setLocationPartial, t]);

  // High-accuracy GPS on initial load
  useEffect(() => {
    if (location.lat == null && !location.isManual) {
      void refreshGps();
    }
  }, []);

  const handleRequestCall = (num: '112' | '108') => {
    triggerHaptic(vibrationEnabled, 45);
    setConfirmCallNumber(num);
  };

  const handleConfirmDialed = (num: '112' | '108') => {
    startEmergencyTimer();
    logAction(num === '112' ? 'called112' : 'called108');
    setConfirmCallNumber(null);
  };

  const combinedHazards = Array.from(
    new Set([...(sceneAnalysis?.visible_hazards ?? []), ...manualHazards])
  ).filter((h) => h !== 'none');

  const locationDisplay =
    location.address ||
    (location.lat != null && location.lng != null ? formatCoords(location.lat, location.lng) : '');

  const showOnboarding = activeScreen === 'onboarding' && !onboardingCompleted && !arrivedViaQr;

  return (
    <div className="min-h-screen w-full bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface flex justify-center">
      <div className="min-h-screen w-full max-w-[480px] flex flex-col justify-between bg-light-surface dark:bg-dark-surface sm:border-x sm:border-light-outline sm:dark:border-dark-outline">
        <AppHeader
          language={language}
          onLanguageChange={(lang) => {
            setLanguage(lang);
            void i18n.changeLanguage(lang);
          }}
          elapsedSeconds={elapsedSeconds}
          timerRunning={Boolean(timerStartedAt)}
          isOnline={isOnline}
          isDark={isDark}
          onToggleDark={toggleDark}
          demoMode={demoMode}
        />

        {showOnboarding ? (
          <OnboardingScreen onComplete={completeOnboarding} />
        ) : activeScreen === 'safety' ? (
          <SafetyScreen
            onContinue={() => {
              triggerHaptic(vibrationEnabled, 30);
              navigate('emergency-home');
            }}
          />
        ) : activeScreen === 'emergency-home' ? (
          <EmergencyHomeScreen
            location={location}
            arrivedViaQr={arrivedViaQr}
            onEmergencyTap={() => {
              triggerHaptic(vibrationEnabled, [40, 30, 40]);
              startEmergencyTimer();
              navigate('call-and-share');
            }}
            onRefreshGps={() => void refreshGps()}
            onCall108={() => handleRequestCall('108')}
            onNavigate={navigate}
            onOpenMoreTools={() => setMoreToolsOpen(true)}
          />
        ) : activeScreen === 'location' ? (
          <LocationScreen
            location={location}
            onBack={goBack}
            onRefreshGps={() => void refreshGps()}
            onSaveManualAddress={(addr) => {
              setManualAddress(addr);
              goBack();
            }}
          />
        ) : activeScreen === 'call-and-share' ? (
          <CallAndShareScreen
            location={location}
            triage={triage}
            contacts={emergencyContacts}
            hazards={combinedHazards}
            onBack={goBack}
            onEditLocation={() => navigate('location')}
            onManageContacts={() => navigate('settings')}
            onRequestCall={handleRequestCall}
            onLocationShared={() => logAction('locationShared')}
            onContactsNotified={() => logAction('contactsNotified')}
          />
        ) : activeScreen === 'hospitals' ? (
          <HospitalsScreen
            location={location}
            isOnline={isOnline}
            demoMode={demoMode}
            onBack={goBack}
            onHospitalsChecked={() => logAction('hospitalsChecked')}
          />
        ) : activeScreen === 'scene-photo' ? (
          <ScenePhotoScreen
            photoDataUrl={scenePhotoDataUrl}
            analysis={sceneAnalysis}
            manualHazards={manualHazards}
            isOnline={isOnline}
            demoMode={demoMode}
            onBack={goBack}
            onSavePhoto={setScenePhoto}
            onToggleManualHazard={toggleManualHazard}
            onContinueSummary={() => navigate('incident-summary')}
          />
        ) : activeScreen === 'triage' ? (
          <TriageScreen
            triage={triage}
            onAnswer={setTriageAnswer}
            onBack={goBack}
            onOpenFirstAid={(topicId) => openFirstAidTopic(topicId, 0)}
            onFinishSummary={() => navigate('incident-summary')}
          />
        ) : activeScreen === 'first-aid-topics' ? (
          <FirstAidTopicsScreen
            language={language}
            voiceMode={voiceMode}
            onToggleVoiceMode={() => setVoiceMode(!voiceMode)}
            onBack={goBack}
            onSelectTopic={(id) => openFirstAidTopic(id, 0)}
            onOpenSources={() => navigate('sources')}
          />
        ) : activeScreen === 'first-aid-flow' ? (
          <FirstAidFlowScreen
            topicId={selectedTopicId}
            stepIndex={firstAidStepIndex}
            language={language}
            voiceMode={voiceMode}
            onChangeStep={setFirstAidStepIndex}
            onBackToTopics={() => navigate('first-aid-topics')}
            onOpenSources={() => navigate('sources')}
          />
        ) : activeScreen === 'incident-summary' ? (
          <IncidentSummaryScreen
            startedAtDisplay={incidentStartedDisplay}
            elapsedSeconds={elapsedSeconds}
            location={location}
            triage={triage}
            actions={actions}
            sceneAnalysis={sceneAnalysis}
            manualHazards={manualHazards}
            onBack={goBack}
          />
        ) : activeScreen === 'settings' ? (
          <SettingsScreen
            language={language}
            isDark={isDark}
            voiceMode={voiceMode}
            vibrationEnabled={vibrationEnabled}
            demoMode={demoMode}
            contacts={emergencyContacts}
            onBack={goBack}
            onChangeLanguage={(lang) => {
              setLanguage(lang);
              void i18n.changeLanguage(lang);
            }}
            onToggleDark={toggleDark}
            onToggleVoiceMode={setVoiceMode}
            onToggleVibration={setVibrationEnabled}
            onToggleDemoMode={setDemoMode}
            onAddContact={addEmergencyContact}
            onRemoveContact={removeEmergencyContact}
            onReplayOnboarding={reopenOnboarding}
            onNavigate={navigate}
            onResetIncident={resetIncident}
          />
        ) : activeScreen === 'privacy' ? (
          <PrivacyScreen onBack={goBack} />
        ) : (
          <SourcesScreen onBack={goBack} />
        )}

        <MoreToolsSheet
          open={moreToolsOpen}
          onClose={() => setMoreToolsOpen(false)}
          onSelectScreen={navigate}
        />

        <EmergencyFooter
          confirmNumber={confirmCallNumber}
          onRequestCall={handleRequestCall}
          onConfirmDialed={handleConfirmDialed}
          onCancelCall={() => setConfirmCallNumber(null)}
          locationLabel={locationDisplay}
        />
      </div>
    </div>
  );
}
