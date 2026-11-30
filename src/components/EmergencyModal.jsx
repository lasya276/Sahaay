import { useEffect } from 'react';
import './EmergencyModal.css';

function EmergencyModal({ isOpen, onClose }) {
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="emergency-modal"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="emergency-modal-title"
      aria-describedby="emergency-modal-desc"
    >
      <div className="emergency-modal__backdrop" onClick={onClose} />

      <div className="emergency-modal__dialog">
        <div className="emergency-modal__icon-badge">
          <span>🚨</span>
        </div>

        <h2 id="emergency-modal-title" className="emergency-modal__title">
          Emergency SOS Alert
        </h2>

        <div className="emergency-modal__card">
          <p id="emergency-modal-desc" className="emergency-modal__text">
            <strong>Prototype Notice:</strong> This is a design demonstration of SAHAAY’s Emergency SOS feature.
          </p>
          <p className="emergency-modal__subtext">
            In the complete release, tapping SOS will instantly alert registered family caregivers via SMS, share live GPS location, and offer direct speed-dial to 112 (National Emergency Helpline) or your family doctor.
          </p>
        </div>

        <div className="emergency-modal__contacts-preview">
          <span className="emergency-modal__contacts-title">Designated Emergency Caregivers (Preview):</span>
          <div className="emergency-modal__contact-row">
            <span className="emergency-modal__contact-name">Son: Rohan Verma</span>
            <span className="emergency-modal__contact-pill">+91 98765 43210</span>
          </div>
          <div className="emergency-modal__contact-row">
            <span className="emergency-modal__contact-name">Family Doctor: Dr. Anita Sharma</span>
            <span className="emergency-modal__contact-pill">Apollo Clinic</span>
          </div>
        </div>

        <button
          type="button"
          className="emergency-modal__action-btn"
          onClick={onClose}
          autoFocus
        >
          Understood, Close Alert
        </button>
      </div>
    </div>
  );
}

export default EmergencyModal;
