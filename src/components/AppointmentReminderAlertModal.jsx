import { useEffect } from 'react';
import CompanionAvatar from './CompanionAvatar.jsx';
import { useApp } from '../context/useApp.js';
import './MedicineReminderAlertModal.css';

function AppointmentReminderAlertModal({ activeAlert, onDismiss, onViewDetails }) {
  const { avatarGender, t } = useApp();

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onDismiss();
      }
    }

    if (activeAlert) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeAlert, onDismiss]);

  if (!activeAlert) return null;

  return (
    <div
      className="reminder-alert-overlay"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="apt-alert-title"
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

        <div className="reminder-alert-badge" style={{ backgroundColor: '#e0f2fe', borderColor: '#bae6fd', color: '#0369a1' }}>
          <span>🩺 {activeAlert.displayDate || activeAlert.date} at {activeAlert.time}</span>
        </div>

        <h2 id="apt-alert-title" className="reminder-alert-title">
          {t('aptAlertTitle')}
        </h2>

        <div className="reminder-alert-details">
          <span className="reminder-med-name">
            {activeAlert.doctor || (activeAlert.hospital ? `Doctor Consultation at ${activeAlert.hospital}` : 'Doctor Consultation')}
          </span>

          {activeAlert.hospital && (
            <span className="reminder-med-dosage" style={{ color: '#0284c7' }}>
              📍 {activeAlert.hospital}
            </span>
          )}

          {activeAlert.reason && (
            <span className="reminder-med-purpose">
              📝 {activeAlert.reason}
            </span>
          )}

          {activeAlert.notes && (
            <span className="reminder-med-instructions">
              ℹ️ {activeAlert.notes}
            </span>
          )}
        </div>

        <p className="reminder-alert-note">
          {t('aptAlertMsg')}
        </p>

        <div className="reminder-alert-actions">
          <button
            type="button"
            className="reminder-btn reminder-btn--taken"
            onClick={onViewDetails}
            autoFocus
          >
            📋 {t('aptViewBtn')}
          </button>

          <button
            type="button"
            className="reminder-btn reminder-btn--dismiss"
            onClick={onDismiss}
          >
            ✕ {t('aptDismissBtn')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AppointmentReminderAlertModal;
