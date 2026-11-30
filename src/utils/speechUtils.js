/**
 * SAHAAY - Avatar-Based Voice Synthesis (Zero External API)
 * Uses browser SpeechSynthesis API with reactive gender and language matching.
 *
 * Key design decisions:
 * - Voices load asynchronously (voiceschanged). We wait for them before speaking.
 * - cancel() can fire onend on a pending utterance; we guard against stale callbacks
 *   with a generation counter so old callbacks never flip avatar state.
 * - Female/male selection is heuristic (name-based) with graceful fallback.
 * - Full console diagnostics for debugging without logging conversation content.
 */

// ─── Voice gender heuristic identifiers ────────────────────────────────────

const FEMALE_IDENTIFIERS = [
  'female', 'woman', 'heera', 'kalpana', 'chitra', 'zira', 'veena',
  'neerja', 'swara', 'geeta', 'priya', 'sita', 'sunita', 'aditi',
  'pooja', 'ananya', 'sangeeta', 'kavya', 'shruti', 'samantha',
  'victoria', 'karen', 'moira', 'fiona', 'tessa', 'alice', 'eva',
  'hazel', 'susan', 'catherine', 'jenny', 'aria', 'ava', 'emma',
  'sonia', 'natasha', 'google हिन्दी', 'google hindi',
];

const MALE_IDENTIFIERS = [
  'male', 'man', 'david', 'ravi', 'hemant', 'madhav', 'ajay', 'karan',
  'rahul', 'amit', 'george', 'mark', 'james', 'daniel', 'oliver',
  'richard', 'guy', 'ryan', 'steffan', 'mohan', 'suresh', 'pradeep',
];

// ─── Shared voice cache ─────────────────────────────────────────────────────

let cachedVoices = [];
let voicesReady = false;

/**
 * Load and cache all available browser voices.
 * Called once at module load and again when voiceschanged fires.
 */
function loadVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    const v = window.speechSynthesis.getVoices();
    if (v && v.length > 0) {
      cachedVoices = v;
      voicesReady = true;
      console.info(
        `[SAHAAY Speech] ${v.length} voices loaded. Languages available:`,
        [...new Set(v.map((x) => x.lang))].sort().join(', ')
      );
    }
  } catch (err) {
    console.warn('[SAHAAY Speech] getVoices() failed:', err);
  }
}

export function initVoiceCache() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  loadVoices();
  // voiceschanged fires asynchronously on most browsers
  window.speechSynthesis.onvoiceschanged = () => {
    loadVoices();
  };
}

// Kick off immediately at module load
initVoiceCache();

// ─── Public API ─────────────────────────────────────────────────────────────

/** Returns all cached voices, refreshing synchronously if still empty. */
export function getAvailableVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return [];
  if (cachedVoices.length === 0) {
    loadVoices();
  }
  return cachedVoices;
}

export function isVoiceFemale(voice) {
  if (!voice?.name) return false;
  const n = voice.name.toLowerCase();
  if (FEMALE_IDENTIFIERS.some((kw) => n.includes(kw))) return true;
  if (n.includes('-f-') || n.includes('_f_')) return true;
  return false;
}

export function isVoiceMale(voice) {
  if (!voice?.name) return false;
  const n = voice.name.toLowerCase();
  if (MALE_IDENTIFIERS.some((kw) => n.includes(kw))) return true;
  if (n.includes('-m-') || n.includes('_m_')) return true;
  return false;
}

/**
 * Select the best available voice for a given language and gender preference.
 *
 * Priority order:
 *   1. Primary language + preferred gender
 *   2. Primary language + any gender
 *   3. Fallback language codes + preferred gender
 *   4. Fallback language codes + any gender
 *   5. Any voice with preferred gender
 *   6. System default
 *
 * @param {'en'|'te'|'hi'} language
 * @param {'female'|'male'} gender
 * @returns {SpeechSynthesisVoice|null}
 */
export function getBestVoice(language = 'en', gender = 'female') {
  const voices = getAvailableVoices();
  if (!voices || voices.length === 0) {
    console.warn('[SAHAAY Speech] No voices available in browser.');
    return null;
  }

  // Define ordered language code fallback chains
  let langCodes;
  if (language === 'te') {
    langCodes = ['te-IN', 'te', 'en-IN', 'en-GB', 'en-US', 'en'];
  } else if (language === 'hi') {
    langCodes = ['hi-IN', 'hi', 'en-IN', 'en-GB', 'en-US', 'en'];
  } else {
    langCodes = ['en-IN', 'en-GB', 'en-US', 'en'];
  }

  const isFemaleTarget = gender === 'female';

  // Helper: filter voices that start with a given lang prefix
  const voicesFor = (code) =>
    voices.filter((v) => {
      const l = (v.lang || '').toLowerCase().replace(/_/g, '-');
      return l === code.toLowerCase() || l.startsWith(code.toLowerCase() + '-');
    });

  // Try each language code in priority order
  for (const code of langCodes) {
    const pool = voicesFor(code);
    if (pool.length === 0) continue;

    if (isFemaleTarget) {
      const f = pool.find((v) => isVoiceFemale(v));
      if (f) {
        console.info(`[SAHAAY Speech] Selected voice: "${f.name}" (${f.lang}) for lang=${language}, gender=female`);
        return f;
      }
      const notMale = pool.find((v) => !isVoiceMale(v));
      if (notMale) {
        console.info(`[SAHAAY Speech] Selected voice (non-male): "${notMale.name}" (${notMale.lang})`);
        return notMale;
      }
    } else {
      const m = pool.find((v) => isVoiceMale(v));
      if (m) {
        console.info(`[SAHAAY Speech] Selected voice: "${m.name}" (${m.lang}) for lang=${language}, gender=male`);
        return m;
      }
      const notFemale = pool.find((v) => !isVoiceFemale(v));
      if (notFemale) {
        console.info(`[SAHAAY Speech] Selected voice (non-female): "${notFemale.name}" (${notFemale.lang})`);
        return notFemale;
      }
    }

    // Any voice in this language
    console.info(`[SAHAAY Speech] Selected voice (any): "${pool[0].name}" (${pool[0].lang})`);
    return pool[0];
  }

  // Last resort: any voice with preferred gender
  if (isFemaleTarget) {
    const anyF = voices.find((v) => isVoiceFemale(v));
    if (anyF) {
      console.info(`[SAHAAY Speech] Fallback voice (female): "${anyF.name}"`);
      return anyF;
    }
  } else {
    const anyM = voices.find((v) => isVoiceMale(v));
    if (anyM) {
      console.info(`[SAHAAY Speech] Fallback voice (male): "${anyM.name}"`);
      return anyM;
    }
  }

  // Absolute last resort: system default
  const def = voices.find((v) => v.default) || voices[0] || null;
  if (def) {
    console.info(`[SAHAAY Speech] Using system default voice: "${def.name}" (${def.lang})`);
  }
  return def;
}

// ─── Generation counter to guard stale callbacks ────────────────────────────
// Each speakUtterance call increments this. Callbacks check their own captured
// generation matches the current one before mutating state.

let currentSpeechGeneration = 0;

/**
 * Speak text with the companion avatar's vocal parameters.
 *
 * IMPORTANT: We deliberately do NOT call speechSynthesis.cancel() inside this
 * function. The caller (VoiceChatOverlay) must call stopSpeech() first if
 * it wants to interrupt ongoing speech, BEFORE triggering a new utterance via
 * a short setTimeout so the cancel() has time to settle.
 *
 * @param {string} text
 * @param {Object} options
 * @param {'en'|'te'|'hi'} options.language
 * @param {'female'|'male'} options.gender
 * @param {Function} [options.onStart]
 * @param {Function} [options.onEnd]
 * @param {Function} [options.onError]
 * @returns {SpeechSynthesisUtterance|null}
 */
export function speakUtterance(text, options = {}) {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    console.warn('[SAHAAY Speech] speechSynthesis not available in this browser.');
    return null;
  }

  const {
    language = 'en',
    gender = 'female',
    onStart,
    onEnd,
    onError,
  } = options;

  if (!text || !text.trim()) return null;

  // Increment generation so any stale onend/onerror from a cancelled utterance
  // won't interfere with the new one.
  currentSpeechGeneration += 1;
  const myGeneration = currentSpeechGeneration;

  // Clean markdown formatting for natural speech
  const cleanText = text
    .replace(/[•*#_~`[\]()]/g, '')
    .replace(/\n+/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  const utterance = new SpeechSynthesisUtterance(cleanText);

  // Language tag
  const langTag = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
  utterance.lang = langTag;

  console.info(`[SAHAAY Speech] Speaking in ${langTag} (gen=${myGeneration}), gender=${gender}`);

  // Voice selection — voices may still be loading; we wait up to 2 seconds
  const trySpeak = () => {
    // If this generation is already superseded, abort silently
    if (myGeneration !== currentSpeechGeneration) return;

    const selectedVoice = getBestVoice(language, gender);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    } else {
      console.warn(`[SAHAAY Speech] No suitable voice found for lang=${language}. Browser will use default.`);
    }

    // Vocal parameters for senior-friendly Indian persona
    if (gender === 'female') {
      utterance.pitch = 1.1;
      utterance.rate = 0.9;
    } else {
      utterance.pitch = 0.88;
      utterance.rate = 0.9;
    }
    utterance.volume = 1.0;

    utterance.onstart = () => {
      if (myGeneration !== currentSpeechGeneration) return;
      console.info('[SAHAAY Speech] onstart fired.');
      onStart?.();
    };

    utterance.onend = () => {
      if (myGeneration !== currentSpeechGeneration) return;
      console.info('[SAHAAY Speech] onend fired.');
      onEnd?.();
    };

    utterance.onerror = (evt) => {
      if (myGeneration !== currentSpeechGeneration) return;
      // 'interrupted' and 'canceled' are expected when stopSpeech() is called
      if (evt.error === 'interrupted' || evt.error === 'canceled') {
        console.info('[SAHAAY Speech] Speech interrupted/canceled (expected).');
        onEnd?.(); // treat as clean end
        return;
      }
      console.error('[SAHAAY Speech] onerror:', evt.error);
      onError?.(evt);
    };

    try {
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('[SAHAAY Speech] speak() threw:', err);
      onError?.(err);
    }
  };

  // If voices not yet cached, wait briefly for voiceschanged then retry
  if (!voicesReady || cachedVoices.length === 0) {
    console.info('[SAHAAY Speech] Voices not yet ready, waiting up to 2s…');
    let waited = 0;
    const poll = setInterval(() => {
      waited += 100;
      loadVoices();
      if (cachedVoices.length > 0 || waited >= 2000) {
        clearInterval(poll);
        trySpeak();
      }
    }, 100);
  } else {
    trySpeak();
  }

  return utterance;
}

/**
 * Stop any currently playing speech.
 * Always safe to call, even when nothing is playing.
 */
export function stopSpeech() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    // Increment generation so pending utterance callbacks become stale
    currentSpeechGeneration += 1;
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

/**
 * Diagnostic helper: log all available voices grouped by language.
 * Call from browser console: import { diagnoseSpeech } from '/src/utils/speechUtils.js'
 */
export function diagnoseSpeech() {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    console.warn('[SAHAAY Speech] speechSynthesis not available.');
    return;
  }
  const voices = getAvailableVoices();
  console.group('[SAHAAY Speech] Available voices');
  if (voices.length === 0) {
    console.warn('No voices loaded yet. Try again after page interaction.');
  } else {
    const byLang = {};
    voices.forEach((v) => {
      const key = v.lang || 'unknown';
      if (!byLang[key]) byLang[key] = [];
      byLang[key].push(`${v.name}${v.default ? ' [DEFAULT]' : ''}`);
    });
    Object.entries(byLang)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([lang, names]) => {
        console.info(`  ${lang}: ${names.join(', ')}`);
      });
  }
  console.groupEnd();
}
