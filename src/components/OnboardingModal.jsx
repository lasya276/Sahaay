import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CompanionAvatar from './CompanionAvatar.jsx';
import { useApp } from '../context/useApp.js';
import { UserIcon, ShieldIcon, ActivityIcon } from './Icons.jsx';
import './OnboardingModal.css';

const LANGUAGES = [
  { code: 'te', label: 'తెలుగు', sub: 'Telugu', icon: '🇮🇳' },
  { code: 'hi', label: 'हिन्दी', sub: 'Hindi', icon: '🇮🇳' },
  { code: 'en', label: 'English', sub: 'English', icon: '🌐' },
];

function OnboardingModal() {
  const navigate = useNavigate();
  const { hasCompletedOnboarding, completeOnboarding, language, setLanguage, avatarGender, userName, t } = useApp();

  // Step 0: Welcome Role Selection (Elderly vs Guardian Demo)
  // Step 1: Language selection (first)
  // Step 2: User name input (second)
  // Step 3: Male/Female companion selection (third)
  // Step 4: Finish setup and navigate to Home.
  const [step, setStep] = useState(0);
  const [selectedLang, setSelectedLang] = useState(language || 'en');
  const [enteredName, setEnteredName] = useState(userName || '');
  const [selectedGender, setSelectedGender] = useState(avatarGender || 'female');

  if (hasCompletedOnboarding) return null;

  // Language selection instantly updates active app language so steps 2 & 3 render in chosen language
  const handleSelectLanguage = (langCode) => {
    setSelectedLang(langCode);
    setLanguage(langCode);
  };

  const handleLanguageContinue = () => {
    setStep(2);
  };

  const handleNameContinue = () => {
    setStep(3);
  };

  const handleNameSkip = () => {
    // Explicitly allow skipping without inventing a name
    setEnteredName('');
    setStep(3);
  };

  const handleFinish = () => {
    completeOnboarding({
      chosenLang: selectedLang,
      chosenName: enteredName.trim(),
      chosenGender: selectedGender,
    });
  };

  return (
    <div className="onboarding-overlay" role="dialog" aria-modal="true">
      <div className="onboarding-card">
        {/* Step indicator (Shown during 3 setup steps) */}
        {step > 0 && (
          <div className="onboarding-steps-bar">
            <span className={`step-dot ${step >= 1 ? 'step-dot--active' : ''}`} />
            <span className={`step-dot ${step >= 2 ? 'step-dot--active' : ''}`} />
            <span className={`step-dot ${step >= 3 ? 'step-dot--active' : ''}`} />
            <span className="step-label">
              {t('onboardingStep')} {step} / 3
            </span>
          </div>
        )}

        {/* STEP 0: SEPARATE ROLE ENTRY POINT */}
        {step === 0 && (
          <div className="onboarding-step-content">
            <div className="onboarding-welcome-logo" aria-hidden="true">
              <ActivityIcon size={36} color="var(--color-primary-dark)" />
            </div>
            <h1 className="onboarding-title">{t('welcomeRoleTitle')}</h1>
            <p className="onboarding-subtitle">{t('welcomeRoleSubtitle')}</p>

            <div className="onboarding-role-grid">
              {/* Option 1: Elderly User */}
              <div className="onboarding-role-card onboarding-role-card--senior">
                <div className="role-card-header">
                  <span className="role-card-icon" aria-hidden="true">
                    <UserIcon size={24} />
                  </span>
                  <div className="role-card-text">
                    <h2 className="role-card-title">{t('roleElderlyTitle')}</h2>
                    <p className="role-card-sub">{t('roleElderlySubtitle')}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="role-card-btn role-card-btn--senior"
                  onClick={() => setStep(1)}
                >
                  {t('roleElderlyBtn')} →
                </button>
              </div>

              {/* Option 2: Family Member / Guardian */}
              <div className="onboarding-role-card onboarding-role-card--guardian">
                <div className="role-card-header">
                  <span className="role-card-icon" aria-hidden="true">
                    <ShieldIcon size={24} />
                  </span>
                  <div className="role-card-text">
                    <div className="role-title-row">
                      <h2 className="role-card-title">{t('roleGuardianTitle')}</h2>
                      <span className="role-demo-pill">{t('guardianDemoBadge')}</span>
                    </div>
                    <p className="role-card-sub">{t('roleGuardianSubtitle')}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="role-card-btn role-card-btn--guardian"
                  onClick={() => navigate('/guardian-demo')}
                >
                  {t('roleGuardianBtn')} →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 1: LANGUAGE SELECTION (FIRST) */}
        {step === 1 && (
          <div className="onboarding-step-content">
            <h1 className="onboarding-title">{t('onboardingLanguageTitle')}</h1>
            <p className="onboarding-subtitle">{t('onboardingLanguageSubtitle')}</p>

            <div className="onboarding-options-grid">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  className={`onboarding-option-card ${selectedLang === lang.code ? 'onboarding-option-card--active' : ''}`}
                  onClick={() => handleSelectLanguage(lang.code)}
                >
                  <span className="option-flag">{lang.icon}</span>
                  <span className="option-title">{lang.label}</span>
                  <span className="option-sub">{lang.sub}</span>
                  {selectedLang === lang.code && <span className="option-check">✓</span>}
                </button>
              ))}
            </div>

            <div className="onboarding-nav-row">
              <button
                type="button"
                className="onboarding-secondary-btn"
                onClick={() => setStep(0)}
              >
                ← {t('backBtn')}
              </button>
              <button
                type="button"
                className="onboarding-primary-btn"
                onClick={handleLanguageContinue}
              >
                {t('continueBtn')} →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: USER NAME INPUT (SECOND) - Fully translated in selected language */}
        {step === 2 && (
          <div className="onboarding-step-content">
            <h2 className="onboarding-title">{t('onboardingNameTitle')}</h2>
            <p className="onboarding-subtitle">{t('onboardingNameSubtitle')}</p>

            <form
              className="onboarding-name-form"
              onSubmit={(e) => {
                e.preventDefault();
                handleNameContinue();
              }}
            >
              <input
                type="text"
                className="onboarding-name-input"
                placeholder={t('onboardingNamePlaceholder')}
                value={enteredName}
                onChange={(e) => setEnteredName(e.target.value)}
                autoFocus
              />

              <div className="onboarding-nav-row">
                <button
                  type="button"
                  className="onboarding-secondary-btn"
                  onClick={() => setStep(1)}
                >
                  ← {t('backBtn')}
                </button>

                <button
                  type="button"
                  className="onboarding-skip-btn"
                  onClick={handleNameSkip}
                  title="Skip without setting a name"
                >
                  {t('skipBtn')}
                </button>

                <button
                  type="submit"
                  className="onboarding-primary-btn"
                >
                  {t('continueBtn')} →
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 3: MALE/FEMALE COMPANION SELECTION (THIRD) */}
        {step === 3 && (
          <div className="onboarding-step-content">
            <h2 className="onboarding-title">{t('onboardingCompanionTitle')}</h2>
            <p className="onboarding-subtitle">{t('onboardingCompanionSubtitle')}</p>

            <div className="onboarding-companion-grid">
              {/* Female Companion */}
              <button
                type="button"
                className={`onboarding-companion-card ${selectedGender === 'female' ? 'onboarding-companion-card--active' : ''}`}
                onClick={() => setSelectedGender('female')}
              >
                <CompanionAvatar gender="female" size={140} avatarState="idle" />
                <span className="companion-name">{t('femaleCompanion')}</span>
                <span className="companion-desc">Warm, caring grandmother guide</span>
                {selectedGender === 'female' && <span className="option-check">✓</span>}
              </button>

              {/* Male Companion */}
              <button
                type="button"
                className={`onboarding-companion-card ${selectedGender === 'male' ? 'onboarding-companion-card--active' : ''}`}
                onClick={() => setSelectedGender('male')}
              >
                <CompanionAvatar gender="male" size={140} avatarState="idle" />
                <span className="companion-name">{t('maleCompanion')}</span>
                <span className="companion-desc">Gentle, wise grandfather guide</span>
                {selectedGender === 'male' && <span className="option-check">✓</span>}
              </button>
            </div>

            <div className="onboarding-nav-row">
              <button
                type="button"
                className="onboarding-secondary-btn"
                onClick={() => setStep(2)}
              >
                ← {t('backBtn')}
              </button>
              <button
                type="button"
                className="onboarding-primary-btn"
                onClick={handleFinish}
              >
                {t('finishSetupBtn')} 🌿
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default OnboardingModal;
