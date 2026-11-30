import './CompanionAvatar.css';
import companionRefImg from '../assets/sahaay_companions_reference.jpg';

/**
 * High-quality 3D Animated Companion Avatar for SAHAAY
 * Based directly on the official visual reference for Dadi / Nani & Dada / Nana.
 *
 * Supported animation states:
 * - 'idle': gentle breathing, natural blinking, subtle organic head sway
 * - 'listening': attentive head tilt, focused expression, pulsing listening waves
 * - 'thinking': thoughtful tilt, contemplative eye shift, thinking badge
 * - 'speaking': animated speech vibration/cadence, cheerful nodding, soundwave ripples
 * - 'reminding': attentive posture with spotlight glow and reminder gesture
 *
 * Supported character: 'female' (Dadi / Nani) | 'male' (Dada / Nana)
 */
function CompanionAvatar({
  gender = 'female',
  size = 220,
  avatarState = 'idle', // 'idle' | 'listening' | 'thinking' | 'speaking' | 'reminding'
  showStatusBadge = false,
  statusLabel = '',
}) {
  const isFemale = gender === 'female';

  return (
    <div
      className={`companion-3d-wrapper companion-3d--${avatarState} companion-3d--${gender}`}
      style={{
        '--companion-size': typeof size === 'number' ? `${size}px` : size,
      }}
      role="img"
      aria-label={`SAHAAY 3D companion character: ${isFemale ? 'Dadi / Grandmother' : 'Dada / Grandfather'}, state: ${avatarState}`}
    >
      {/* Decorative Aura / Atmosphere matching SAHAAY mint & cream palette */}
      <div className="companion-3d__aura" aria-hidden="true" />

      {/* State-specific ambient rings & soundwaves */}
      {avatarState === 'listening' && (
        <div className="companion-state-indicator companion-state-indicator--listening" aria-hidden="true">
          <span className="state-pulse-wave wave-1" />
          <span className="state-pulse-wave wave-2" />
        </div>
      )}

      {avatarState === 'thinking' && (
        <div className="companion-state-indicator companion-state-indicator--thinking" aria-hidden="true">
          <span className="state-thinking-dot dot-1" />
          <span className="state-thinking-dot dot-2" />
          <span className="state-thinking-dot dot-3" />
        </div>
      )}

      {avatarState === 'speaking' && (
        <div className="companion-state-indicator companion-state-indicator--speaking" aria-hidden="true">
          <span className="speaking-wave-bar bar-1" />
          <span className="speaking-wave-bar bar-2" />
          <span className="speaking-wave-bar bar-3" />
          <span className="speaking-wave-bar bar-4" />
        </div>
      )}

      {avatarState === 'reminding' && (
        <div className="companion-state-indicator companion-state-indicator--reminding" aria-hidden="true">
          <span className="reminding-glow-ring" />
        </div>
      )}

      {/* 3D Character Window: Cropped cleanly to show the upper body character without labels */}
      <div className="companion-3d__viewport">
        <div className="companion-3d__stage">
          {/* Animated 3D Character Sprite mapped from the high-res 3D reference */}
          <div
            className={`companion-3d__character-sprite ${isFemale ? 'sprite--female' : 'sprite--male'}`}
            style={{ backgroundImage: `url(${companionRefImg})` }}
          />

          {/* Natural Eye Blinking & Expression Overlay */}
          <div className={`companion-3d__eye-overlay ${isFemale ? 'eye-overlay--female' : 'eye-overlay--male'}`}>
            <span className="eye-blink-shutter left-eye" />
            <span className="eye-blink-shutter right-eye" />
          </div>

          {/* Speaking cadence mouth overlay for dynamic speech effect */}
          {avatarState === 'speaking' && (
            <div className={`companion-3d__mouth-overlay ${isFemale ? 'mouth-overlay--female' : 'mouth-overlay--male'}`}>
              <span className="mouth-pulse-shape" />
            </div>
          )}
        </div>
      </div>

      {/* Optional In-Avatar Status Pill */}
      {showStatusBadge && statusLabel && (
        <div className="companion-3d__status-pill">
          <span className={`status-pill-dot status-pill-dot--${avatarState}`} />
          <span>{statusLabel}</span>
        </div>
      )}
    </div>
  );
}

export default CompanionAvatar;
