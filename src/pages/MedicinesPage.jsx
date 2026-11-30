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
  ClockIcon,
} from '../components/Icons.jsx';
import './MedicinesPage.css';

function MedicinesPage() {
  const { medicines, setMedicines, loadDemoData, clearDemoData, t } = useApp();

  // Active filter tab: 'all' | 'upcoming' | 'taken' | 'missed'
  const [filter, setFilter] = useState('all');

  // Modal states: add or edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null); // null if adding new

  // Form input state
  const [formTime, setFormTime] = useState('20:00'); // 24-hr time for input
  const [formName, setFormName] = useState('');
  const [formPurpose, setFormPurpose] = useState('');
  const [formDosage, setFormDosage] = useState('');
  const [formInstructions, setFormInstructions] = useState('');
  const [formError, setFormError] = useState('');

  // Delete confirmation modal state
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Filtered list
  const filteredMedicines = useMemo(() => {
    if (filter === 'all') return medicines;
    return medicines.filter((m) => (m.status || 'upcoming') === filter);
  }, [filter, medicines]);

  // Open modal for adding new medicine
  const handleOpenAddModal = () => {
    setEditingMedicine(null);
    setFormTime('20:00');
    setFormName('');
    setFormPurpose('');
    setFormDosage('');
    setFormInstructions('');
    setFormError('');
    setIsModalOpen(true);
  };

  // Open modal for editing existing medicine
  const handleOpenEditModal = (med) => {
    setEditingMedicine(med);
    setFormTime(time12To24(med.time) || '20:00');
    setFormName(med.name || '');
    setFormPurpose(med.purpose || '');
    setFormDosage(med.dosage || '');
    setFormInstructions(med.instructions || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingMedicine(null);
  };

  // Save medicine (add or update)
  const handleSaveMedicine = (e) => {
    e.preventDefault();
    if (!formTime) {
      setFormError(t('timeValidationAlert'));
      return;
    }

    const formattedTime = time24To12(formTime);

    if (editingMedicine) {
      // Update existing
      setMedicines((prev) =>
        prev.map((m) =>
          m.id === editingMedicine.id
            ? {
                ...m,
                time: formattedTime,
                name: formName.trim(),
                purpose: formPurpose.trim(),
                dosage: formDosage.trim(),
                instructions: formInstructions.trim(),
              }
            : m
        )
      );
    } else {
      // Add new medicine
      const newMed = {
        id: `med-${Date.now()}`,
        time: formattedTime,
        name: formName.trim(),
        purpose: formPurpose.trim(),
        dosage: formDosage.trim(),
        instructions: formInstructions.trim(),
        status: 'upcoming',
        createdAt: new Date().toISOString(),
      };
      setMedicines((prev) => [...prev, newMed]);
    }

    handleCloseModal();
  };

  // Status transitions
  const handleToggleStatus = (id, newStatus) => {
    setMedicines((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              status: newStatus,
              takenAt: newStatus === 'taken' ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null,
            }
          : m
      )
    );
  };

  // Delete action
  const handleConfirmDelete = () => {
    if (!deleteTargetId) return;
    setMedicines((prev) => prev.filter((m) => m.id !== deleteTargetId));
    setDeleteTargetId(null);
  };

  const hasAnyMedicines = medicines.length > 0;

  return (
    <div className="medicines-page">
      {/* Header Bar */}
      <section className="med-page-header">
        <div className="med-page-header__info">
          <h1 className="med-page-header__title">
            {t('medicinesTitle')}
          </h1>
          <p className="med-page-header__desc">{t('medicinesSubtitle')}</p>
        </div>

        <button
          type="button"
          className="med-add-btn"
          onClick={handleOpenAddModal}
        >
          <PlusIcon size={18} />
          <span>{t('addMedicineBtn')}</span>
        </button>
      </section>

      {/* Filter Tabs */}
      <div className="med-filters-bar" role="tablist" aria-label="Medicine status filter">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          className={`filter-chip ${filter === 'all' ? 'filter-chip--active' : ''}`}
          onClick={() => setFilter('all')}
        >
          {t('filterAll')} ({medicines.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={filter === 'upcoming'}
          className={`filter-chip ${filter === 'upcoming' ? 'filter-chip--active' : ''}`}
          onClick={() => setFilter('upcoming')}
        >
          {t('filterUpcoming')} ({medicines.filter((m) => (m.status || 'upcoming') === 'upcoming').length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={filter === 'taken'}
          className={`filter-chip ${filter === 'taken' ? 'filter-chip--active' : ''}`}
          onClick={() => setFilter('taken')}
        >
          {t('filterTaken')} ({medicines.filter((m) => m.status === 'taken').length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={filter === 'missed'}
          className={`filter-chip ${filter === 'missed' ? 'filter-chip--active' : ''}`}
          onClick={() => setFilter('missed')}
        >
          {t('filterMissed')} ({medicines.filter((m) => m.status === 'missed').length})
        </button>
      </div>

      {/* Medicine Cards List */}
      {filteredMedicines.length > 0 ? (
        <div className="med-grid">
          {filteredMedicines.map((med) => {
            const currentStatus = med.status || 'upcoming';

            return (
              <article key={med.id} className={`med-list-card med-list-card--${currentStatus}`}>
                <div className="med-list-card__header">
                  <div className="med-list-card__time-badge">
                    <ClockIcon size={16} />
                    <span>{med.time}</span>
                  </div>

                  <span className={`status-pill-badge status-pill-badge--${currentStatus}`}>
                    {currentStatus === 'taken'
                      ? t('statusTaken')
                      : currentStatus === 'missed'
                      ? t('statusMissed')
                      : t('statusUpcoming')}
                  </span>
                </div>

                <div className="med-list-card__body">
                  <h2 className="med-list-card__title">
                    {med.name || (med.purpose ? `${med.purpose} medicine` : 'Scheduled Medicine')}
                  </h2>

                  <div className="med-list-card__meta-flat">
                    {med.dosage && <span>{med.dosage}</span>}
                    {med.dosage && med.purpose && <span className="meta-sep">·</span>}
                    {med.purpose && <span>{med.purpose}</span>}
                  </div>

                  {med.instructions && (
                    <p className="med-list-card__instructions-flat">
                      {med.instructions}
                    </p>
                  )}

                  {med.takenAt && currentStatus === 'taken' && (
                    <span className="med-taken-timestamp">
                      {t('takenAt')} ({med.takenAt})
                    </span>
                  )}

                  {med.isSample && (
                    <span className="sample-label-muted">{t('sampleDataBadge')}</span>
                  )}
                </div>

                {/* Card Action Controls */}
                <div className="med-list-card__actions">
                  {currentStatus !== 'taken' ? (
                    <button
                      type="button"
                      className="card-action-btn card-action-btn--take"
                      onClick={() => handleToggleStatus(med.id, 'taken')}
                    >
                      <CheckIcon size={16} />
                      <span>{t('markTaken')}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="card-action-btn card-action-btn--upcoming"
                      onClick={() => handleToggleStatus(med.id, 'upcoming')}
                    >
                      <RotateCcwIcon size={15} />
                      <span>{t('markUpcoming')}</span>
                    </button>
                  )}

                  {currentStatus !== 'missed' && currentStatus !== 'taken' && (
                    <button
                      type="button"
                      className="card-action-btn card-action-btn--missed"
                      onClick={() => handleToggleStatus(med.id, 'missed')}
                    >
                      <XIcon size={15} />
                      <span>{t('markMissed')}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    className="card-action-btn card-action-btn--edit"
                    onClick={() => handleOpenEditModal(med)}
                    title={t('editMedicine')}
                  >
                    <EditIcon size={15} />
                    <span>{t('editMedicine')}</span>
                  </button>

                  <button
                    type="button"
                    className="card-action-btn card-action-btn--delete"
                    onClick={() => setDeleteTargetId(med.id)}
                    title={t('deleteMedicine')}
                  >
                    <TrashIcon size={15} />
                    <span>{t('deleteMedicine')}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : hasAnyMedicines ? (
        <div className="med-empty-card">
          <h2 className="med-empty-title">{t('noFilteredMedicines')}</h2>
          <button
            type="button"
            className="filter-reset-btn"
            onClick={() => setFilter('all')}
          >
            {t('filterAll')}
          </button>
        </div>
      ) : (
        <div className="med-empty-card">
          <h2 className="med-empty-title">{t('noMedicinesYet')}</h2>
          <p className="med-empty-desc">{t('addMedicineHint')}</p>

          <div className="med-empty-actions">
            <button
              type="button"
              className="med-add-btn"
              onClick={handleOpenAddModal}
            >
              <PlusIcon size={16} />
              <span>{t('addMedicineBtn')}</span>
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

      {/* Demo Data Management Footer */}
      {hasAnyMedicines && (
        <div className="med-footer-bar">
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

      {/* ADD / EDIT MEDICINE MODAL */}
      {isModalOpen && (
        <div className="med-modal-overlay" role="dialog" aria-modal="true">
          <div className="med-modal-backdrop" onClick={handleCloseModal} />

          <div className="med-modal-dialog">
            <div className="med-modal-header">
              <h2 className="med-modal-title">
                {editingMedicine ? t('modalEditTitle') : t('modalAddTitle')}
              </h2>
              <button
                type="button"
                className="med-modal-close"
                onClick={handleCloseModal}
              >
                <XIcon size={20} />
              </button>
            </div>

            <form className="med-modal-form" onSubmit={handleSaveMedicine}>
              {/* Reminder Time (REQUIRED) */}
              <div className="form-group">
                <label htmlFor="med-form-time" className="form-label form-label--required">
                  <span>{t('fieldTime')}</span>
                  <span className="label-badge">{t('fieldTimeRequired')}</span>
                </label>
                <input
                  id="med-form-time"
                  type="time"
                  className="form-input form-input--time"
                  value={formTime}
                  onChange={(e) => setFormTime(e.target.value)}
                  required
                />
              </div>

              {/* Medicine Name (OPTIONAL) */}
              <div className="form-group">
                <label htmlFor="med-form-name" className="form-label">
                  <span>{t('fieldName')}</span>
                  <span className="label-badge label-badge--optional">{t('optionalTag')}</span>
                </label>
                <input
                  id="med-form-name"
                  type="text"
                  className="form-input"
                  placeholder={t('fieldNamePlaceholder')}
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>

              {/* Purpose (OPTIONAL) */}
              <div className="form-group">
                <label htmlFor="med-form-purpose" className="form-label">
                  <span>{t('fieldPurpose')}</span>
                  <span className="label-badge label-badge--optional">{t('optionalTag')}</span>
                </label>
                <input
                  id="med-form-purpose"
                  type="text"
                  className="form-input"
                  placeholder={t('fieldPurposePlaceholder')}
                  value={formPurpose}
                  onChange={(e) => setFormPurpose(e.target.value)}
                />
              </div>

              {/* Dosage (OPTIONAL) */}
              <div className="form-group">
                <label htmlFor="med-form-dosage" className="form-label">
                  <span>{t('fieldDosage')}</span>
                  <span className="label-badge label-badge--optional">{t('optionalTag')}</span>
                </label>
                <input
                  id="med-form-dosage"
                  type="text"
                  className="form-input"
                  placeholder={t('fieldDosagePlaceholder')}
                  value={formDosage}
                  onChange={(e) => setFormDosage(e.target.value)}
                />
              </div>

              {/* Instructions (OPTIONAL) */}
              <div className="form-group">
                <label htmlFor="med-form-instructions" className="form-label">
                  <span>{t('fieldInstructions')}</span>
                  <span className="label-badge label-badge--optional">{t('optionalTag')}</span>
                </label>
                <input
                  id="med-form-instructions"
                  type="text"
                  className="form-input"
                  placeholder={t('fieldInstructionsPlaceholder')}
                  value={formInstructions}
                  onChange={(e) => setFormInstructions(e.target.value)}
                />
              </div>

              {formError && <p className="form-error-alert">{formError}</p>}

              <div className="med-modal-actions">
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
        <div className="med-modal-overlay" role="alertdialog" aria-modal="true">
          <div className="med-modal-backdrop" onClick={() => setDeleteTargetId(null)} />

          <div className="med-modal-dialog med-modal-dialog--delete">
            <h2 className="med-modal-title">
              ⚠️ {t('deleteConfirmTitle')}
            </h2>
            <p className="delete-modal-desc">
              {t('deleteConfirmDesc')}
            </p>

            <div className="med-modal-actions">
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

export default MedicinesPage;
