import { useEffect } from 'react';
import CompanionAvatar from './CompanionAvatar.jsx';
import { useApp } from '../context/useApp.js';
import { speakUtterance, stopSpeech } from '../utils/speechUtils.js';
import './MedicineReminderAlertModal.css';

function MedicineReminderAlertModal({ activeAlert, onMarkTaken, onDismiss }) {
  const { avatarGender, language, t } = useApp();

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onDismiss();
      }
    }

    if (activeAlert) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);

      // Speak reminder with active avatar voice
      const medName = activeAlert.name || (activeAlert.purpose ? `${activeAlert.purpose} medicine` : 'medicine');
      const timeStr = activeAlert.time || '';
      let spokenText = `It is time for your medicine: ${medName} at ${timeStr}.`;
      if (language === 'te') {
        spokenText = `ఇది మీ మందుల సమయం: ${medName} (${timeStr}).`;
      } else if (language === 'hi') {
        spokenText = `आपकी दवा का समय हो गया है: ${medName} (${timeStr})।`;
      }
      speakUtterance(spokenText, { language, gender: avatarGender });
    } else {
      document.body.style.overflow = '';
      stopSpeech();
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
      stopSpeech();
    };
  }, [activeAlert, avatarGender, language, onDismiss]);

  if (!activeAlert) return null;

  return (
    <div
      className="reminder-alert-overlay"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="reminder-alert-title"
    >
      <div className="reminder-alert-backdrop" onClick={onDismiss} />

      <div className="reminder-alert-card">
        <div className="reminder-alert-avatar">
          <CompanionAvatar
            gender={avatarGender}
            size={130}
            avatarState="speaking"
          />
        </div>

        <div className="reminder-alert-badge">
          <span>⏰ {activeAlert.time}</span>
        </div>

        <h2 id="reminder-alert-title" className="reminder-alert-title">
          {t('reminderAlertTitle')}
        </h2>

        <div className="reminder-alert-details">
          <span className="reminder-med-name">
            {activeAlert.name || (activeAlert.purpose ? `${activeAlert.purpose} medicine` : 'Scheduled Medicine')}
          </span>

          {activeAlert.dosage && (
            <span className="reminder-med-dosage">
              💊 {activeAlert.dosage}
            </span>
          )}

          {activeAlert.purpose && (
            <span className="reminder-med-purpose">
              🩺 {activeAlert.purpose}
            </span>
          )}

          {activeAlert.instructions && (
            <span className="reminder-med-instructions">
              📝 {activeAlert.instructions}
            </span>
          )}
        </div>

        <p className="reminder-alert-note">
          {t('reminderAlertMsg')}
        </p>

        <div className="reminder-alert-actions">
          <button
            type="button"
            className="reminder-btn reminder-btn--taken"
            onClick={() => onMarkTaken(activeAlert.id)}
            autoFocus
          >
            ✓ {t('reminderTakenBtn')}
          </button>

          <button
            type="button"
            className="reminder-btn reminder-btn--dismiss"
            onClick={onDismiss}
          >
            ⏳ {t('reminderDismissBtn')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default MedicineReminderAlertModal;
