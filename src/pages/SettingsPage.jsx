import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/useApp.js';
import CompanionAvatar from '../components/CompanionAvatar.jsx';
import { SparklesIcon, TrashIcon, ArrowRightIcon } from '../components/Icons.jsx';
import './SettingsPage.css';

function SettingsPage() {
  const {
    userName,
    setUserName,
    language,
    setLanguage,
    avatarGender,
    setAvatarGender,
    resetOnboarding,
    medicines,
    appointments,
    loadDemoData,
    clearDemoData,
    t,
  } = useApp();

  const navigate = useNavigate();

  const [nameInput, setNameInput] = useState(userName || '');
  const [showSavedNotification, setShowSavedNotification] = useState(false);

  const hasData = medicines.length > 0 || appointments.length > 0;

  const handleSaveName = (e) => {
    e.preventDefault();
    setUserName(nameInput);
    setShowSavedNotification(true);
    setTimeout(() => {
      setShowSavedNotification(false);
    }, 2500);
  };

  return (
    <div className="settings-page">
      <section className="settings-card" aria-labelledby="settings-heading">
        <div className="settings-card__header">
          <h1 id="settings-heading" className="settings-card__title">
            {t('settingsTitle')}
          </h1>
          <p className="settings-card__desc">
            Personalize your name, language, companion avatar, and demonstration records.
          </p>
        </div>
      </section>

      {/* User Name Section */}
      <section className="settings-card" aria-labelledby="user-name-heading">
        <div className="settings-card__header">
          <h2 id="user-name-heading" className="settings-card__title">
            {t('userNameSection')}
          </h2>
          <p className="settings-card__desc">
            Update how your companion greets and addresses you.
          </p>
        </div>

        <form className="settings-name-form" onSubmit={handleSaveName}>
          <div className="settings-name-input-group">
            <input
              type="text"
              className="settings-name-input"
              placeholder={t('onboardingNamePlaceholder')}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
            />
            <button
              type="submit"
              className="settings-action-btn settings-action-btn--primary"
            >
              {t('saveNameBtn')}
            </button>
          </div>

          {showSavedNotification && (
            <p className="settings-saved-feedback">✓ {t('nameSavedAlert')}</p>
          )}
        </form>
      </section>

      {/* Language Section */}
      <section className="settings-card" aria-labelledby="language-heading">
        <div className="settings-card__header">
          <h2 id="language-heading" className="settings-card__title">
            {t('languageSection')}
          </h2>
          <p className="settings-card__desc">
            Choose the language for speech and visual text.
          </p>
        </div>

        <div className="settings-options-grid">
          <button
            type="button"
            className={`settings-btn-option ${language === 'te' ? 'settings-btn-option--active' : ''}`}
            onClick={() => setLanguage('te')}
          >
            <span>తెలుగు (Telugu)</span>
            {language === 'te' && <span>✓</span>}
          </button>

          <button
            type="button"
            className={`settings-btn-option ${language === 'hi' ? 'settings-btn-option--active' : ''}`}
            onClick={() => setLanguage('hi')}
          >
            <span>हिन्दी (Hindi)</span>
            {language === 'hi' && <span>✓</span>}
          </button>

          <button
            type="button"
            className={`settings-btn-option ${language === 'en' ? 'settings-btn-option--active' : ''}`}
            onClick={() => setLanguage('en')}
          >
            <span>English</span>
            {language === 'en' && <span>✓</span>}
          </button>
        </div>
      </section>

      {/* Companion Avatar Selection */}
      <section className="settings-card" aria-labelledby="companion-heading">
        <div className="settings-card__header">
          <h2 id="companion-heading" className="settings-card__title">
            {t('companionSection')}
          </h2>
          <p className="settings-card__desc">
            Choose your daily friendly companion guide.
          </p>
        </div>

        <div className="settings-options-grid">
          <button
            type="button"
            className={`settings-btn-option ${avatarGender === 'female' ? 'settings-btn-option--active' : ''}`}
            onClick={() => setAvatarGender('female')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <CompanionAvatar gender="female" size={68} avatarState="idle" />
              <span>{t('femaleCompanion')}</span>
            </div>
            {avatarGender === 'female' && <span>✓</span>}
          </button>

          <button
            type="button"
            className={`settings-btn-option ${avatarGender === 'male' ? 'settings-btn-option--active' : ''}`}
            onClick={() => setAvatarGender('male')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <CompanionAvatar gender="male" size={68} avatarState="idle" />
              <span>{t('maleCompanion')}</span>
            </div>
            {avatarGender === 'male' && <span>✓</span>}
          </button>
        </div>
      </section>

      {/* Demonstration Records Management */}
      <section className="settings-card" aria-labelledby="data-heading">
        <div className="settings-card__header">
          <h2 id="data-heading" className="settings-card__title">
            {t('dataSection')}
          </h2>
          <p className="settings-card__desc">
            Load sample demonstration records to preview how reminders look, or clear them to test the empty states.
          </p>
        </div>

        <div className="settings-btn-row">
          <button
            type="button"
            className="settings-action-btn settings-action-btn--primary"
            onClick={loadDemoData}
          >
            <SparklesIcon size={16} />
            <span>{t('loadSampleData')}</span>
          </button>

          {hasData && (
            <button
              type="button"
              className="settings-action-btn settings-action-btn--danger"
              onClick={clearDemoData}
            >
              <TrashIcon size={16} />
              <span>{t('clearSampleData')}</span>
            </button>
          )}
        </div>
      </section>

      {/* Re-run Onboarding Tour */}
      <section className="settings-card" aria-labelledby="tour-heading">
        <div className="settings-card__header">
          <h2 id="tour-heading" className="settings-card__title">
            {t('resetOnboarding')}
          </h2>
          <p className="settings-card__desc">{t('resetNotice')}</p>
        </div>

        <button
          type="button"
          className="settings-action-btn settings-action-btn--outline"
          onClick={resetOnboarding}
        >
          <span>{t('resetOnboarding')}</span>
          <ArrowRightIcon size={15} />
        </button>
      </section>

      {/* Family Guardian Dashboard (Demo Experience) */}
      <section className="settings-card" aria-labelledby="guardian-heading">
        <div className="settings-card__header">
          <h2 id="guardian-heading" className="settings-card__title">
            {t('guardianDashboardTitle')}
          </h2>
          <p className="settings-card__desc">
            Explore the demonstration dashboard designed for adult children and caregivers to view simulated medicine activity, appointments, check-ins, and safety updates.
          </p>
        </div>

        <button
          type="button"
          className="settings-action-btn settings-action-btn--primary"
          onClick={() => navigate('/guardian-demo')}
        >
          <span>{t('roleGuardianBtn')}</span>
          <ArrowRightIcon size={16} />
        </button>
      </section>
    </div>
  );
}

export default SettingsPage;
