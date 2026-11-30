import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import CompanionAvatar from '../components/CompanionAvatar.jsx';
import EmergencyModal from '../components/EmergencyModal.jsx';
import VoiceChatOverlay from '../components/VoiceChatOverlay.jsx';
import { useApp } from '../context/useApp.js';
import {
  MicIcon,
  RotateCcwIcon,
  ArrowRightIcon,
  PlusIcon,
  SparklesIcon,
} from '../components/Icons.jsx';
import './HomePage.css';

function HomePage() {
  const context = useOutletContext();
  const {
    userName,
    avatarGender,
    setAvatarGender,
    medicines,
    appointments,
    loadDemoData,
    t,
  } = useApp();

  const [isVoiceChatOpen, setIsVoiceChatOpen] = useState(false);
  const [isSosOpen, setIsSosOpen] = useState(false);

  // Avatar state on Home: default 'idle' or 'reminding' when there are active upcoming reminders
  const upcomingMedicines = medicines.filter((m) => (m.status || 'upcoming') === 'upcoming');
  const upcomingAppointments = appointments.filter((a) => (a.status || 'upcoming') === 'upcoming');
  const hasReminders = upcomingMedicines.length > 0 || upcomingAppointments.length > 0;
  const currentAvatarState = hasReminders ? 'reminding' : 'idle';

  const nextAppointment = upcomingAppointments.length > 0 ? upcomingAppointments[0] : null;

  const handleOpenSos = () => {
    if (context?.openSos) {
      context.openSos();
    } else {
      setIsSosOpen(true);
    }
  };

  const toggleAvatarGender = () => {
    setAvatarGender(avatarGender === 'female' ? 'male' : 'female');
  };

  return (
    <div className="home-page">
      {/* 1. Welcoming Header & Hero Card */}
      <section className="home-greeting-card" aria-labelledby="greeting-title">
        <div className="home-greeting-card__header">
          <div className="home-greeting-card__badge-row">
            <span className="home-greeting-card__tag">
              {t('morningRoutineBadge')}
            </span>

            <button
              type="button"
              className="home-companion-label-btn"
              onClick={toggleAvatarGender}
              aria-label={`Toggle companion (Current: ${avatarGender === 'female' ? t('femaleCompanion') : t('maleCompanion')})`}
              title="Click to switch companion"
            >
              <span>{t('companionLabel')}: {avatarGender === 'female' ? t('femaleCompanion') : t('maleCompanion')}</span>
              <RotateCcwIcon size={13} className="companion-toggle-icon" />
            </button>
          </div>

          <h1 id="greeting-title" className="home-greeting-card__title">
            {t('goodMorning')}{userName ? `, ${userName}` : ''}!
          </h1>
          <p className="home-greeting-card__subtitle">{t('welcomeMessage')}</p>
        </div>

        {/* 2. Central Animated 3D Companion Avatar */}
        <div className="home-avatar-hero">
          <div className="home-avatar-hero__wrapper">
            <CompanionAvatar
              gender={avatarGender}
              size={240}
              avatarState={currentAvatarState}
              showStatusBadge={true}
              statusLabel={t(hasReminders ? 'stateReminding' : 'stateIdle')}
            />
          </div>

          {/* 3. Prominent "Talk to SAHAAY" Button */}
          <button
            type="button"
            className="talk-sahaay-btn"
            onClick={() => setIsVoiceChatOpen(true)}
            aria-label={t('talkToSahaay')}
          >
            <MicIcon size={24} />
            <span>{t('talkToSahaay')}</span>
          </button>
          <span className="talk-sahaay-btn__sub">{t('talkHint')}</span>
        </div>
      </section>

      {/* 4. Upcoming Medicine Reminders (Flat, borderless per Requirement 4) */}
      <section aria-labelledby="medicines-heading">
        <div className="home-section-header">
          <h2 id="medicines-heading" className="home-section-header__title">
            {t('upcomingMedicines')}
          </h2>
          <Link to="/medicines" className="home-section-header__link">
            <span>{t('viewAllMedicines')}</span>
            <ArrowRightIcon size={16} />
          </Link>
        </div>

        {upcomingMedicines.length > 0 ? (
          <div className="home-med-flat-list">
            {upcomingMedicines.slice(0, 3).map((med) => (
              <div key={med.id} className="home-med-flat-item">
                <div className="home-med-flat-item__top">
                  <h3 className="home-med-flat-item__name">
                    {med.name || (med.purpose ? `${med.purpose} medicine` : 'Scheduled Medicine')}
                  </h3>
                  {med.time && <span className="home-med-flat-item__time">{med.time}</span>}
                </div>

                <div className="home-med-flat-item__details">
                  {med.dosage && <span>{med.dosage}</span>}
                  {med.dosage && med.purpose && <span className="meta-sep">·</span>}
                  {med.purpose && <span>{med.purpose}</span>}
                  {med.instructions && (
                    <>
                      <span className="meta-sep">·</span>
                      <span className="home-med-flat-item__instructions">{med.instructions}</span>
                    </>
                  )}
                </div>

                {med.isSample && (
                  <span className="sample-label-muted">{t('sampleDataBadge')}</span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state-card">
            <h3 className="empty-state-title">{t('noMedicinesYet')}</h3>
            <p className="empty-state-desc">{t('addMedicineHint')}</p>
            <div className="empty-state-actions">
              <Link to="/medicines" className="empty-state-sample-btn">
                <PlusIcon size={16} />
                <span>{t('addMedicineBtn')}</span>
              </Link>
              <button
                type="button"
                className="empty-state-sample-btn"
                onClick={loadDemoData}
              >
                <SparklesIcon size={16} />
                <span>{t('loadSampleData')}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 5. Next Doctor Appointment (Flat, borderless) */}
      <section aria-labelledby="appointment-heading">
        <div className="home-section-header">
          <h2 id="appointment-heading" className="home-section-header__title">
            {t('upcomingAppointments')}
          </h2>
          <Link to="/appointments" className="home-section-header__link">
            <span>{t('viewAllAppointments')}</span>
            <ArrowRightIcon size={16} />
          </Link>
        </div>

        {nextAppointment ? (
          <article className="home-apt-flat-card">
            <div className="home-apt-flat-card__top">
              <h3 className="home-apt-flat-card__doctor">
                {nextAppointment.doctor || (nextAppointment.hospital ? `Consultation at ${nextAppointment.hospital}` : 'Doctor Consultation')}
              </h3>
              <span className="home-apt-flat-card__time">
                {nextAppointment.displayDate || nextAppointment.date} · {nextAppointment.time}
              </span>
            </div>

            <div className="home-apt-flat-card__details">
              {nextAppointment.hospital && <span>{nextAppointment.hospital}</span>}
              {nextAppointment.hospital && nextAppointment.reason && <span className="meta-sep">·</span>}
              {nextAppointment.reason && <span>{nextAppointment.reason}</span>}
            </div>

            {nextAppointment.isSample && (
              <span className="sample-label-muted">{t('sampleDataBadge')}</span>
            )}

            <Link to="/appointments" className="home-apt-flat-card__link">
              <span>{t('viewAppointmentDetails')}</span>
              <ArrowRightIcon size={15} />
            </Link>
          </article>
        ) : (
          <div className="empty-state-card">
            <h3 className="empty-state-title">{t('noAppointmentsYet')}</h3>
            <p className="empty-state-desc">{t('addAppointmentHint')}</p>
            <div className="empty-state-actions">
              <Link to="/appointments" className="empty-state-sample-btn">
                <PlusIcon size={16} />
                <span>{t('addAppointmentBtn')}</span>
              </Link>
              <button
                type="button"
                className="empty-state-sample-btn"
                onClick={loadDemoData}
              >
                <SparklesIcon size={16} />
                <span>{t('loadSampleData')}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 6. Emergency SOS Section */}
      <section aria-labelledby="sos-section-title">
        <div className="sos-banner">
          <div className="sos-banner__content">
            <span className="sos-banner__icon" aria-hidden="true">
              🚨
            </span>
            <div className="sos-banner__text">
              <h2 id="sos-section-title" className="sos-banner__title">
                {t('emergencyTitle')}
              </h2>
              <p className="sos-banner__desc">{t('emergencyDesc')}</p>
            </div>
          </div>

          <button
            type="button"
            className="sos-banner__btn"
            onClick={handleOpenSos}
            aria-label={t('emergencyTriggerBtn')}
          >
            <span aria-hidden="true">🚨</span>
            <span>{t('emergencyTriggerBtn')}</span>
          </button>
        </div>
      </section>

      {/* Voice Chat Full-Screen Overlay with STT/TTS, Text Input, and Conversational Medicine & Appointment Wizards */}
      <VoiceChatOverlay
        isOpen={isVoiceChatOpen}
        onClose={() => setIsVoiceChatOpen(false)}
      />

      {/* Fallback Local Emergency Modal */}
      <EmergencyModal isOpen={isSosOpen} onClose={() => setIsSosOpen(false)} />
    </div>
  );
}

export default HomePage;
