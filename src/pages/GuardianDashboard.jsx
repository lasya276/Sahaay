import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GUARDIAN_DEMO_DATA } from '../data/guardianDemoData.js';
import {
  UserIcon,
  PillIcon,
  CalendarIcon,
  SunIcon,
  ShieldIcon,
  MapPinIcon,
  AlertTriangleIcon,
  SahaayLogo,
} from '../components/Icons.jsx';
import './GuardianDashboard.css';

function GuardianDashboard() {
  const navigate = useNavigate();
  const [showSimulatedSos, setShowSimulatedSos] = useState(false);
  const [sosDismissed, setSosDismissed] = useState(false);

  const { parentProfile, overview, medicinesActivity, appointments, sosStatus } =
    GUARDIAN_DEMO_DATA;

  const nextAppointment = appointments.find((a) => a.status === 'upcoming');

  const handleReturnToElderlyApp = () => {
    navigate('/');
  };

  const handleToggleSosDemo = () => {
    setShowSimulatedSos((prev) => !prev);
    setSosDismissed(false);
  };

  const handleDismissSosAlert = () => {
    setSosDismissed(true);
    setShowSimulatedSos(false);
  };

  return (
    <div className="gd-page">
      {/* ── Header ── */}
      <header className="gd-header">
        <div className="gd-header__inner">
          <div className="gd-header__brand">
            <SahaayLogo size={28} aria-hidden="true" />
            <div>
              <div className="gd-header__name-row">
                <span className="gd-header__app-name">SAHAAY</span>
                <span className="gd-demo-pill">DEMO</span>
              </div>
              <p className="gd-header__subtitle">Family Guardian Dashboard</p>
            </div>
          </div>
          <button
            type="button"
            className="gd-return-btn"
            onClick={handleReturnToElderlyApp}
          >
            ← Back to Elderly App
          </button>
        </div>
      </header>

      <main className="gd-main">
        {/* ── Demo notice ── */}
        <p className="gd-notice">
          Sample data only — not connected to a real device or live updates.
        </p>

        {/* ── Parent Profile ── */}
        <section className="gd-card gd-profile">
          <div className="gd-profile__avatar" aria-hidden="true">
            <UserIcon size={20} />
          </div>
          <div className="gd-profile__info">
            <div className="gd-profile__top">
              <div>
                <h2 className="gd-profile__name">{parentProfile.name}</h2>
                <p className="gd-profile__meta">
                  {parentProfile.relationship} · Age {parentProfile.age}
                </p>
              </div>
              <span className="gd-status-dot-row">
                <span className="gd-status-dot" />
                <span className="gd-status-label">{parentProfile.deviceStatus}</span>
              </span>
            </div>
            <div className="gd-profile__secondary">
              <span className="gd-profile__loc">
                <MapPinIcon size={12} aria-hidden="true" />
                {parentProfile.city}
              </span>
              <span className="gd-profile__companion">
                Companion: {parentProfile.companionAssigned}
              </span>
            </div>
          </div>
        </section>

        {/* ── Today's Overview (4 stat tiles) ── */}
        <section className="gd-stats" aria-label="Today's overview">
          {/* Medicines */}
          <div className="gd-stat-tile">
            <PillIcon size={16} aria-hidden="true" className="gd-stat-tile__icon" />
            <span className="gd-stat-tile__label">Medicines</span>
            <span className="gd-stat-tile__value">
              {overview.medicinesTakenToday}/{overview.medicinesTotalToday} taken
            </span>
            <div className="gd-stat-tile__bar">
              <div
                className="gd-stat-tile__fill"
                style={{
                  width: `${(overview.medicinesTakenToday / overview.medicinesTotalToday) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Appointments */}
          <div className="gd-stat-tile">
            <CalendarIcon size={16} aria-hidden="true" className="gd-stat-tile__icon" />
            <span className="gd-stat-tile__label">Appointments</span>
            <span className="gd-stat-tile__value">
              {overview.upcomingAppointmentsCount} upcoming
            </span>
          </div>

          {/* Check-in */}
          <div className="gd-stat-tile">
            <SunIcon size={16} aria-hidden="true" className="gd-stat-tile__icon" />
            <span className="gd-stat-tile__label">Check-in</span>
            <span className="gd-stat-tile__value">Morning completed</span>
          </div>

          {/* SOS */}
          <div className="gd-stat-tile">
            <ShieldIcon size={16} aria-hidden="true" className="gd-stat-tile__icon" />
            <span className="gd-stat-tile__label">SOS</span>
            <span className="gd-stat-tile__value gd-stat-tile__value--safe">
              No active alert
            </span>
          </div>
        </section>

        {/* ── Simulated SOS Alert ── */}
        {showSimulatedSos && !sosDismissed && (
          <section className="gd-sos-alert" role="alert">
            <div className="gd-sos-alert__header">
              <AlertTriangleIcon size={18} aria-hidden="true" />
              <div>
                <p className="gd-sos-alert__title">
                  {sosStatus.simulatedAlert.alertType}
                  <span className="gd-sos-alert__sim-badge">SIMULATION</span>
                </p>
                <p className="gd-sos-alert__time">{sosStatus.simulatedAlert.timestamp}</p>
              </div>
            </div>
            <p className="gd-sos-alert__body">
              {sosStatus.simulatedAlert.parentMessage} · {sosStatus.simulatedAlert.location}
            </p>
            <p className="gd-sos-alert__notice">
              No real calls, SMS or emergency services have been contacted.
            </p>
            <button
              type="button"
              className="gd-sos-alert__dismiss"
              onClick={handleDismissSosAlert}
            >
              Dismiss
            </button>
          </section>
        )}

        {/* ── Bottom content columns ── */}
        <div className="gd-columns">
          {/* Today's Medicines */}
          <section className="gd-card">
            <h2 className="gd-section-title">
              <PillIcon size={15} aria-hidden="true" />
              Today's Medicines
            </h2>
            <div className="gd-row-list">
              {medicinesActivity.map((med) => (
                <div key={med.id} className="gd-med-row">
                  <div className="gd-med-row__info">
                    <span className="gd-med-row__name">{med.name}</span>
                    <span className="gd-med-row__time">{med.scheduledTime}</span>
                  </div>
                  <span
                    className={`gd-pill gd-pill--${med.status === 'taken' ? 'taken' : 'upcoming'}`}
                  >
                    {med.status === 'taken' ? `Taken ${med.takenAt}` : 'Upcoming'}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Next Appointment */}
          <section className="gd-card">
            <h2 className="gd-section-title">
              <CalendarIcon size={15} aria-hidden="true" />
              Next Appointment
            </h2>
            {nextAppointment ? (
              <div className="gd-apt-block">
                <div className="gd-apt-block__main">
                  <p className="gd-apt-block__doctor">{nextAppointment.doctor}</p>
                  <p className="gd-apt-block__specialty">{nextAppointment.specialty}</p>
                </div>
                <div className="gd-apt-block__when">
                  <span className="gd-apt-block__date">{nextAppointment.date}</span>
                  <span className="gd-apt-block__time">{nextAppointment.time}</span>
                  <span className="gd-pill gd-pill--upcoming">Upcoming</span>
                </div>
              </div>
            ) : (
              <p className="gd-empty">No upcoming appointments.</p>
            )}
          </section>
        </div>

        {/* ── SOS Monitor ── */}
        <section className="gd-card gd-sos-monitor">
          <h2 className="gd-section-title">
            <ShieldIcon size={15} aria-hidden="true" />
            SOS Monitor
          </h2>
          <div className="gd-sos-status">
            <span className="gd-sos-status__dot" />
            <span className="gd-sos-status__text">System normal · No active alert</span>
          </div>
          <button
            type="button"
            className="gd-sos-trigger-btn"
            onClick={handleToggleSosDemo}
          >
            {showSimulatedSos ? 'Hide Simulated Alert' : 'Test SOS Alert'}
          </button>
        </section>

        {/* ── Footer return ── */}
        <div className="gd-footer">
          <button
            type="button"
            className="gd-return-footer-btn"
            onClick={handleReturnToElderlyApp}
          >
            ← Back to Elderly App
          </button>
        </div>
      </main>
    </div>
  );
}

export default GuardianDashboard;
