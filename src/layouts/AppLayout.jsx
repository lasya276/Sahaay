import { useState, useEffect, useRef } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav.jsx';
import EmergencyModal from '../components/EmergencyModal.jsx';
import OnboardingModal from '../components/OnboardingModal.jsx';
import MedicineReminderAlertModal from '../components/MedicineReminderAlertModal.jsx';
import AppointmentReminderAlertModal from '../components/AppointmentReminderAlertModal.jsx';
import { useApp } from '../context/useApp.js';
import { time12To24 } from '../utils/medicineEngine.js';
import { ShieldIcon, SahaayLogo } from '../components/Icons.jsx';
import './AppLayout.css';

function AppLayout() {
  const navigate = useNavigate();
  const [isSosOpen, setIsSosOpen] = useState(false);
  const [activeMedicineAlert, setActiveMedicineAlert] = useState(null);
  const [activeAppointmentAlert, setActiveAppointmentAlert] = useState(null);
  const { medicines, setMedicines, appointments, t } = useApp();

  // Track alerts shown today to prevent repeated notifications
  const triggeredTimesRef = useRef(new Set());
  const triggeredAptTimesRef = useRef(new Set());

  // In-app scheduled reminder scanner (checks once every 10 seconds while app is open)
  useEffect(() => {
    // Request browser notification permission gently if supported
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }

    const checkReminders = () => {
      const now = new Date();
      const currentHours = now.getHours().toString().padStart(2, '0');
      const currentMinutes = now.getMinutes().toString().padStart(2, '0');
      const currentTime24 = `${currentHours}:${currentMinutes}`;
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      const currentDateISO = `${yyyy}-${mm}-${dd}`;
      const dateKey = now.toDateString();

      // 1. Check medicine reminders
      medicines.forEach((med) => {
        if (!med.time) return;
        if (med.status === 'taken') return;

        const medTime24 = time12To24(med.time);
        const alertFingerprint = `${med.id}-${dateKey}-${medTime24}`;

        if (medTime24 === currentTime24 && !triggeredTimesRef.current.has(alertFingerprint)) {
          triggeredTimesRef.current.add(alertFingerprint);
          setActiveMedicineAlert(med);

          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
            try {
              const medTitle = med.name || (med.purpose ? `${med.purpose} medicine` : 'Medicine Reminder');
              new Notification(`SAHAAY: ${medTitle}`, {
                body: `It is ${med.time}. Please take your prescribed medicine with water.`,
                icon: '/favicon.svg',
              });
            } catch {
              // ignore
            }
          }
        }
      });

      // 2. Check doctor appointment reminders (if appointment is today and current time matches or is within 1 hour)
      appointments.forEach((apt) => {
        if (!apt.date || !apt.time) return;
        if (apt.status === 'completed' || apt.status === 'cancelled') return;

        const aptTime24 = time12To24(apt.time);
        const alertFingerprint = `apt-${apt.id}-${dateKey}-${aptTime24}`;

        if (apt.date === currentDateISO && aptTime24 === currentTime24 && !triggeredAptTimesRef.current.has(alertFingerprint)) {
          triggeredAptTimesRef.current.add(alertFingerprint);
          setActiveAppointmentAlert(apt);

          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
            try {
              const aptTitle = apt.doctor || (apt.hospital ? `Doctor visit at ${apt.hospital}` : 'Doctor Appointment');
              new Notification(`SAHAAY: ${aptTitle}`, {
                body: `You have an appointment today at ${apt.time}.`,
                icon: '/favicon.svg',
              });
            } catch {
              // ignore
            }
          }
        }
      });
    };

    checkReminders();
    const interval = setInterval(checkReminders, 10000);
    return () => clearInterval(interval);
  }, [appointments, medicines]);

  const handleMarkTakenFromAlert = (id) => {
    setMedicines((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              status: 'taken',
              takenAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            }
          : m
      )
    );
    setActiveMedicineAlert(null);
  };

  const handleDismissAlert = () => {
    setActiveMedicineAlert(null);
  };

  const handleDismissAptAlert = () => {
    setActiveAppointmentAlert(null);
  };

  const handleViewAppointmentDetails = () => {
    setActiveAppointmentAlert(null);
    navigate('/appointments');
  };

  return (
    <div className="app-layout">
      {/* First-time onboarding flow modal */}
      <OnboardingModal />

      <header className="app-header">
        <div className="app-header__inner">
          <div className="app-header__brand-group">
            <div className="app-header__logo-badge" aria-hidden="true">
              <SahaayLogo size={34} />
            </div>
            <div className="app-header__brand-info">
              <span className="app-header__brand">{t('appName')}</span>
              <span className="app-header__tagline">{t('appTagline')}</span>
            </div>
          </div>

          <div className="app-header__actions">
            <button
              type="button"
              className="app-header__guardian-btn"
              onClick={() => navigate('/guardian-demo')}
              title="Family Guardian Dashboard (Demo)"
              aria-label="Family Guardian Dashboard Demo"
            >
              <ShieldIcon size={16} />
              <span className="guardian-btn-text">{t('guardianNavBtn')}</span>
            </button>

            <button
              type="button"
              className="app-header__sos-btn"
              onClick={() => setIsSosOpen(true)}
              aria-label={t('sosButton')}
            >
              <span>SOS</span>
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        <Outlet context={{ openSos: () => setIsSosOpen(true) }} />
      </main>

      <BottomNav />

      {/* Global In-App Scheduled Medicine Reminder Alert */}
      <MedicineReminderAlertModal
        activeAlert={activeMedicineAlert}
        onMarkTaken={handleMarkTakenFromAlert}
        onDismiss={handleDismissAlert}
      />

      {/* Global In-App Doctor Appointment Reminder Alert */}
      <AppointmentReminderAlertModal
        activeAlert={activeAppointmentAlert}
        onDismiss={handleDismissAptAlert}
        onViewDetails={handleViewAppointmentDetails}
      />

      {/* Global Emergency Modal accessible from layout header */}
      <EmergencyModal isOpen={isSosOpen} onClose={() => setIsSosOpen(false)} />
    </div>
  );
}

export default AppLayout;
