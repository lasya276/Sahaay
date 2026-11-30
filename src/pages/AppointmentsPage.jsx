import { useState, useMemo } from 'react';
import { useApp } from '../context/useApp.js';
import { time12To24, time24To12 } from '../utils/medicineEngine.js';
import {
  PlusIcon,
  CheckIcon,
  XIcon,
  RotateCcwIcon,
  EditIcon,
  TrashIcon,
  SparklesIcon,
  CalendarIcon,
} from '../components/Icons.jsx';
import './AppointmentsPage.css';

function AppointmentsPage() {
  const { appointments, setAppointments, loadDemoData, clearDemoData, t } = useApp();

  // Active filter tab: 'all' | 'upcoming' | 'completed' | 'cancelled'
  const [filter, setFilter] = useState('all');

  // Modal states: add or edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);

  // Form input state
  const [formDate, setFormDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });
  const [formTime, setFormTime] = useState('10:00'); // 24-hr time for input
  const [formDoctor, setFormDoctor] = useState('');
  const [formHospital, setFormHospital] = useState('');
  const [formReason, setFormReason] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Delete target id
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Filtered list
  const filteredAppointments = useMemo(() => {
    if (filter === 'all') return appointments;
    return appointments.filter((a) => (a.status || 'upcoming') === filter);
  }, [filter, appointments]);

  const handleOpenAddModal = () => {
    setEditingAppointment(null);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    setFormDate(`${yyyy}-${mm}-${dd}`);
    setFormTime('10:00');
    setFormDoctor('');
    setFormHospital('');
    setFormReason('');
    setFormNotes('');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (apt) => {
    setEditingAppointment(apt);
    setFormDate(apt.date || '');
    setFormTime(time12To24(apt.time) || '10:00');
    setFormDoctor(apt.doctor || '');
    setFormHospital(apt.hospital || '');
    setFormReason(apt.reason || '');
    setFormNotes(apt.notes || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingAppointment(null);
  };

  const handleSaveAppointment = (e) => {
    e.preventDefault();
    if (!formDate) {
      setFormError(t('dateValidationAlert'));
      return;
    }
    if (!formTime) {
      setFormError(t('timeValidationAlert'));
      return;
    }

    // Format human-friendly display date
    const dParts = formDate.split('-');
    const candDate = new Date(parseInt(dParts[0], 10), parseInt(dParts[1], 10) - 1, parseInt(dParts[2], 10));
    const now = new Date();
    const todayZero = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (candDate < todayZero) {
      setFormError(t('pastDateAlert'));
      return;
    }

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthLabel = monthNames[candDate.getMonth()];
    const dayNum = candDate.getDate();
    const diffDays = Math.round((candDate - todayZero) / (1000 * 60 * 60 * 24));

    let displayDate = `${dayNum} ${monthLabel}`;
    if (diffDays === 0) displayDate = `Today, ${dayNum} ${monthLabel}`;
    else if (diffDays === 1) displayDate = `Tomorrow, ${dayNum} ${monthLabel}`;
    else if (diffDays > 1 && diffDays < 7) {
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      displayDate = `${dayNames[candDate.getDay()]}, ${dayNum} ${monthLabel}`;
    }

    const formattedTime = time24To12(formTime);

    if (editingAppointment) {
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === editingAppointment.id
            ? {
                ...a,
                date: formDate,
                displayDate,
                time: formattedTime,
                doctor: formDoctor.trim(),
                hospital: formHospital.trim(),
                reason: formReason.trim(),
                notes: formNotes.trim(),
              }
            : a
        )
      );
    } else {
      const newApt = {
        id: `apt-${Date.now()}`,
        date: formDate,
        displayDate,
        time: formattedTime,
        doctor: formDoctor.trim(),
        hospital: formHospital.trim(),
        reason: formReason.trim(),
        notes: formNotes.trim(),
        status: 'upcoming',
        createdAt: new Date().toISOString(),
      };
      setAppointments((prev) => [...prev, newApt]);
    }

    handleCloseModal();
  };

  const handleToggleStatus = (id, newStatus) => {
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              status: newStatus,
              completedAt: newStatus === 'completed' ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null,
            }
          : a
      )
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    setAppointments((prev) => prev.filter((a) => a.id !== deleteTargetId));
    setDeleteTargetId(null);
  };

  const hasAnyAppointments = appointments.length > 0;

  return (
    <div className="appointments-page">
      {/* Header Bar */}
      <section className="apt-page-header">
        <div className="apt-page-header__info">
          <h1 className="apt-page-header__title">
            {t('appointmentsTitle')}
          </h1>
          <p className="apt-page-header__desc">{t('appointmentsSubtitle')}</p>
        </div>

        <button
          type="button"
          className="apt-add-btn"
          onClick={handleOpenAddModal}
        >
          <PlusIcon size={18} />
          <span>{t('addAppointmentBtn')}</span>
        </button>
      </section>

      {/* Filter Tabs */}
      <div className="apt-filters-bar" role="tablist" aria-label="Appointment status filter">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          className={`filter-chip ${filter === 'all' ? 'filter-chip--active' : ''}`}
          onClick={() => setFilter('all')}
        >
          {t('filterAllAppointments')} ({appointments.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={filter === 'upcoming'}
          className={`filter-chip ${filter === 'upcoming' ? 'filter-chip--active' : ''}`}
          onClick={() => setFilter('upcoming')}
        >
          {t('filterUpcomingAppointments')} ({appointments.filter((a) => (a.status || 'upcoming') === 'upcoming').length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={filter === 'completed'}
          className={`filter-chip ${filter === 'completed' ? 'filter-chip--active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          {t('filterCompletedAppointments')} ({appointments.filter((a) => a.status === 'completed').length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={filter === 'cancelled'}
          className={`filter-chip ${filter === 'cancelled' ? 'filter-chip--active' : ''}`}
          onClick={() => setFilter('cancelled')}
        >
          {t('filterCancelledAppointments')} ({appointments.filter((a) => a.status === 'cancelled').length})
        </button>
      </div>

      {/* Appointments Grid */}
      {filteredAppointments.length > 0 ? (
        <div className="apt-grid">
          {filteredAppointments.map((apt) => {
            const currentStatus = apt.status || 'upcoming';

            return (
              <article key={apt.id} className={`apt-list-card apt-list-card--${currentStatus}`}>
                <div className="apt-list-card__header">
                  <div className="apt-list-card__date-time-badge">
                    <CalendarIcon size={16} />
                    <span>{apt.displayDate || apt.date} · {apt.time}</span>
                  </div>

                  <span className={`status-pill-badge status-pill-badge--${currentStatus}`}>
                    {currentStatus === 'completed'
                      ? t('statusCompleted')
                      : currentStatus === 'cancelled'
                      ? t('statusCancelled')
                      : t('statusUpcoming')}
                  </span>
                </div>

                <div className="apt-list-card__body">
                  <h2 className="apt-list-card__doctor">
                    {apt.doctor || (apt.hospital ? `Consultation at ${apt.hospital}` : 'Doctor Consultation')}
                  </h2>

                  <div className="apt-list-card__meta-flat">
                    {apt.hospital && <span>{apt.hospital}</span>}
                    {apt.hospital && apt.reason && <span className="meta-sep">·</span>}
                    {apt.reason && <span>{apt.reason}</span>}
                  </div>

                  {apt.notes && (
                    <p className="apt-list-card__notes-flat">
                      {apt.notes}
                    </p>
                  )}

                  {apt.completedAt && currentStatus === 'completed' && (
                    <span className="apt-completed-timestamp">
                      {t('completedAt')} ({apt.completedAt})
                    </span>
                  )}

                  {apt.isSample && (
                    <span className="sample-label-muted">{t('sampleDataBadge')}</span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="apt-list-card__actions">
                  {currentStatus !== 'completed' ? (
                    <button
                      type="button"
                      className="card-action-btn card-action-btn--take"
                      onClick={() => handleToggleStatus(apt.id, 'completed')}
                    >
                      <CheckIcon size={15} />
                      <span>{t('markCompleted')}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="card-action-btn card-action-btn--upcoming"
                      onClick={() => handleToggleStatus(apt.id, 'upcoming')}
                    >
                      <RotateCcwIcon size={15} />
                      <span>{t('markUpcomingAppointment')}</span>
                    </button>
                  )}

                  {currentStatus !== 'cancelled' && currentStatus !== 'completed' && (
                    <button
                      type="button"
                      className="card-action-btn card-action-btn--missed"
                      onClick={() => handleToggleStatus(apt.id, 'cancelled')}
                    >
                      <XIcon size={15} />
                      <span>{t('markCancelled')}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="card-action-btn card-action-btn--edit"
                    onClick={() => handleOpenEditModal(apt)}
                    title={t('editAppointment')}
                  >
                    <EditIcon size={15} />
                    <span>{t('editAppointment')}</span>
                  </button>

                  <button
                    type="button"
                    className="card-action-btn card-action-btn--delete"
                    onClick={() => setDeleteTargetId(apt.id)}
                    title={t('deleteAppointment')}
                  >
                    <TrashIcon size={15} />
                    <span>{t('deleteAppointment')}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : hasAnyAppointments ? (
        <div className="apt-empty-card">
          <h2 className="apt-empty-title">{t('noFilteredAppointments')}</h2>
          <button
            type="button"
            className="filter-reset-btn"
            onClick={() => setFilter('all')}
          >
            {t('filterAllAppointments')}
          </button>
        </div>
      ) : (
        <div className="apt-empty-card">
          <h2 className="apt-empty-title">{t('noAppointmentsYet')}</h2>
          <p className="apt-empty-desc">{t('addAppointmentHint')}</p>

          <div className="apt-empty-actions">
            <button
              type="button"
              className="apt-add-btn"
              onClick={handleOpenAddModal}
            >
              <PlusIcon size={16} />
              <span>{t('addAppointmentBtn')}</span>
            </button>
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

      {/* Demo Footer */}
      {hasAnyAppointments && (
        <div className="apt-footer-bar">
          <button
            type="button"
            className="med-clear-sample-btn"
            onClick={clearDemoData}
          >
            <TrashIcon size={15} />
            <span>{t('clearSampleData')}</span>
          </button>
        </div>
      )}

      {/* ADD / EDIT APPOINTMENT MODAL */}
      {isModalOpen && (
        <div className="apt-modal-overlay" role="dialog" aria-modal="true">
          <div className="apt-modal-backdrop" onClick={handleCloseModal} />

          <div className="apt-modal-dialog">
            <div className="apt-modal-header">
              <h2 className="apt-modal-title">
                {editingAppointment ? t('modalEditAppointmentTitle') : t('modalAddAppointmentTitle')}
              </h2>
              <button
                type="button"
                className="apt-modal-close"
                onClick={handleCloseModal}
              >
                <XIcon size={20} />
              </button>
            </div>

            <form className="apt-modal-form" onSubmit={handleSaveAppointment}>
              {/* Date (REQUIRED) */}
              <div className="form-group">
                <label htmlFor="apt-form-date" className="form-label form-label--required">
                  <span>{t('fieldDate')}</span>
                  <span className="label-badge">{t('fieldDateRequired')}</span>
                </label>
                <input
                  id="apt-form-date"
                  type="date"
                  className="form-input form-input--date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  required
                />
              </div>

              {/* Time (REQUIRED) */}
              <div className="form-group">
                <label htmlFor="apt-form-time" className="form-label form-label--required">
                  <span>{t('fieldTime')}</span>
                  <span className="label-badge">{t('fieldTimeRequired')}</span>
                </label>
                <input
                  id="apt-form-time"
                  type="time"
                  className="form-input form-input--time"
                  value={formTime}
                  onChange={(e) => setFormTime(e.target.value)}
                  required
                />
              </div>

              {/* Doctor Name (OPTIONAL) */}
              <div className="form-group">
                <label htmlFor="apt-form-doctor" className="form-label">
                  <span>{t('fieldDoctorName')}</span>
                  <span className="label-badge label-badge--optional">{t('optionalTag')}</span>
                </label>
                <input
                  id="apt-form-doctor"
                  type="text"
                  className="form-input"
                  placeholder={t('fieldDoctorNamePlaceholder')}
                  value={formDoctor}
                  onChange={(e) => setFormDoctor(e.target.value)}
                />
              </div>

              {/* Hospital / Clinic (OPTIONAL) */}
              <div className="form-group">
                <label htmlFor="apt-form-hospital" className="form-label">
                  <span>{t('fieldHospital')}</span>
                  <span className="label-badge label-badge--optional">{t('optionalTag')}</span>
                </label>
                <input
                  id="apt-form-hospital"
                  type="text"
                  className="form-input"
                  placeholder={t('fieldHospitalPlaceholder')}
                  value={formHospital}
                  onChange={(e) => setFormHospital(e.target.value)}
                />
              </div>

              {/* Reason (OPTIONAL) */}
              <div className="form-group">
                <label htmlFor="apt-form-reason" className="form-label">
                  <span>{t('fieldReason')}</span>
                  <span className="label-badge label-badge--optional">{t('optionalTag')}</span>
                </label>
                <input
                  id="apt-form-reason"
                  type="text"
                  className="form-input"
                  placeholder={t('fieldReasonPlaceholder')}
                  value={formReason}
                  onChange={(e) => setFormReason(e.target.value)}
                />
              </div>

              {/* Additional Notes (OPTIONAL) */}
              <div className="form-group">
                <label htmlFor="apt-form-notes" className="form-label">
                  <span>{t('fieldNotes')}</span>
                  <span className="label-badge label-badge--optional">{t('optionalTag')}</span>
                </label>
                <input
                  id="apt-form-notes"
                  type="text"
                  className="form-input"
                  placeholder={t('fieldNotesPlaceholder')}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                />
              </div>

              {formError && <p className="form-error-alert">{formError}</p>}

              <div className="apt-modal-actions">
                <button
                  type="button"
                  className="modal-action-btn modal-action-btn--cancel"
                  onClick={handleCloseModal}
                >
                  {t('cancelBtn')}
                </button>
                <button
                  type="submit"
                  className="modal-action-btn modal-action-btn--submit"
                >
                  ✓ {t('saveBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTargetId && (
        <div className="apt-modal-overlay" role="alertdialog" aria-modal="true">
          <div className="apt-modal-backdrop" onClick={() => setDeleteTargetId(null)} />

          <div className="apt-modal-dialog apt-modal-dialog--delete">
            <h2 className="apt-modal-title">
              ⚠️ {t('deleteAppointmentConfirmTitle')}
            </h2>
            <p className="delete-modal-desc">
              {t('deleteAppointmentConfirmDesc')}
            </p>

            <div className="apt-modal-actions">
              <button
                type="button"
                className="modal-action-btn modal-action-btn--cancel"
                onClick={() => setDeleteTargetId(null)}
              >
                {t('cancelBtn')}
              </button>
              <button
                type="button"
                className="modal-action-btn modal-action-btn--delete"
                onClick={handleConfirmDelete}
              >
                🗑️ {t('confirmDeleteBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AppointmentsPage;
