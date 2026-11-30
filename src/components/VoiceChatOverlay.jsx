import { useState, useEffect, useRef, useCallback } from 'react';
import CompanionAvatar from './CompanionAvatar.jsx';
import { useApp } from '../context/useApp.js';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '../utils/storage.js';
import {
  isMedicineReminderIntent,
  isMedicineCompletionIntent,
  findMatchingMedicine,
  formatMedicineTakenConfirmation,
  formatMedicineDisambiguation,
  formatNoPendingMedicines,
  isSkipOrUnknown,
  isAffirmative,
  isNegativeOrCancel,
  extractInitialMedicineDetails,
  parseNaturalTime,
  formatConfirmationSummary,
} from '../utils/medicineEngine.js';
import {
  isAppointmentIntent,
  isAppointmentCompletionIntent,
  findMatchingAppointment,
  formatAppointmentCompletedConfirmation,
  formatAppointmentDisambiguation,
  formatNoPendingAppointments,
  extractInitialAppointmentDetails,
  parseNaturalDate,
  formatAppointmentConfirmationSummary,
} from '../utils/appointmentEngine.js';
import { generateEmotionalResponse } from '../utils/emotionalCompanionEngine.js';
import { speakUtterance, stopSpeech, diagnoseSpeech } from '../utils/speechUtils.js';
import './VoiceChatOverlay.css';

// ─── Feature detection ───────────────────────────────────────────────────────

const isSpeechRecognitionAvailable = () =>
  typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

const isSpeechSynthesisAvailable = () =>
  typeof window !== 'undefined' && Boolean(window.speechSynthesis);

/** Map app language code → BCP-47 recognition language tag */
function getRecognitionLang(lang) {
  if (lang === 'te') return 'te-IN';
  if (lang === 'hi') return 'hi-IN';
  return 'en-IN';
}

function VoiceChatOverlay({ isOpen, onClose }) {
  const { avatarGender, language, medicines, setMedicines, appointments, setAppointments, t } = useApp();

  const isRecognitionSupported = isSpeechRecognitionAvailable();
  const isSynthesisSupported = isSpeechSynthesisAvailable();

  const [avatarState, setAvatarState] = useState('idle');
  const [inputText, setInputText] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  // Emotional companion context tracking (persisted locally)
  const [emotionalContext, setEmotionalContext] = useState(() => {
    return getStorageItem('sahaay_emotional_context', {
      currentTopic: null,
      turnCountInTopic: 0,
      historyTopics: [],
    });
  });

  // Conversation history backed by localStorage
  const [messages, setMessages] = useState(() => {
    return getStorageItem(STORAGE_KEYS.CHAT_MESSAGES, [
      {
        id: 'msg-init-1',
        sender: 'companion',
        text: t('botWelcome'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  });

  /**
   * Conversational Medicine Wizard State
   */
  const [medFlow, setMedFlow] = useState({
    active: false,
    flowStep: null,
    draft: {
      id: null,
      time: null,
      purpose: null,
      name: null,
      dosage: null,
      instructions: null,
      status: 'upcoming',
      createdAt: null,
    },
  });

  /**
   * Conversational Appointment Wizard State:
   * flowStep:
   * - null (idle)
   * - 'ask_doctor'
   * - 'ask_hospital'
   * - 'ask_reason'
   * - 'ask_date' (if date missing)
   * - 'ask_time' (if time missing)
   * - 'await_confirmation'
   */
  const [aptFlow, setAptFlow] = useState({
    active: false,
    flowStep: null,
    draft: {
      id: null,
      doctor: null,
      hospital: null,
      date: null,
      displayDate: null,
      time: null,
      reason: null,
      notes: null,
      status: 'upcoming',
      createdAt: null,
    },
  });

  /**
   * Disambiguation flow states when multiple medicines or appointments match completion intent
   */
  const [medCompleteFlow, setMedCompleteFlow] = useState({
    active: false,
    candidates: [],
  });

  const [aptCompleteFlow, setAptCompleteFlow] = useState({
    active: false,
    candidates: [],
  });

  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);
  const isMountedRef = useRef(true);
  // Stable ref to handleUserSend so recognition callbacks never become stale
  const handleUserSendRef = useRef(null);
  // Track whether recognition is in a session so we don't double-start
  const isRecognizingRef = useRef(false);

  const avatarStateRef = useRef(avatarState);
  useEffect(() => {
    avatarStateRef.current = avatarState;
  }, [avatarState]);

  const medicinesRef = useRef(medicines);
  useEffect(() => {
    medicinesRef.current = medicines;
  }, [medicines]);

  const appointmentsRef = useRef(appointments);
  useEffect(() => {
    appointmentsRef.current = appointments;
  }, [appointments]);

  const medFlowRef = useRef(medFlow);
  useEffect(() => {
    medFlowRef.current = medFlow;
  }, [medFlow]);

  const aptFlowRef = useRef(aptFlow);
  useEffect(() => {
    aptFlowRef.current = aptFlow;
  }, [aptFlow]);

  const medCompleteFlowRef = useRef(medCompleteFlow);
  useEffect(() => {
    medCompleteFlowRef.current = medCompleteFlow;
  }, [medCompleteFlow]);

  const aptCompleteFlowRef = useRef(aptCompleteFlow);
  useEffect(() => {
    aptCompleteFlowRef.current = aptCompleteFlow;
  }, [aptCompleteFlow]);

  const emotionalContextRef = useRef(emotionalContext);
  useEffect(() => {
    emotionalContextRef.current = emotionalContext;
    setStorageItem('sahaay_emotional_context', emotionalContext);
  }, [emotionalContext]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, avatarState]);

  useEffect(() => {
    setStorageItem(STORAGE_KEYS.CHAT_MESSAGES, messages);
  }, [messages]);

  // Avatar-Based Speech Synthesis (Reactive Dadi / Dada persona voice selection)
  // We stop any current speech first, then wait 50ms for cancel() to settle
  // before speaking — this prevents cancel() from firing onend on the NEW utterance.
  const speakResponse = useCallback((textToSpeak) => {
    if (!isSpeechSynthesisAvailable()) return;
    stopSpeech();
    setTimeout(() => {
      speakUtterance(textToSpeak, {
        language,
        gender: avatarGender,
        onStart: () => {
          setAvatarState('speaking');
          setStatusMessage(t('stateSpeaking'));
        },
        onEnd: () => {
          setAvatarState('idle');
          setStatusMessage('');
        },
        onError: () => {
          setAvatarState('idle');
          setStatusMessage('');
        },
      });
    }, 50);
  }, [avatarGender, language, t]);

  /**
   * Main conversational intelligence supporting both Medicine & Appointment flows
   */
  const processConversationTurn = useCallback((userQuery) => {
    const raw = userQuery.trim();
    const currentMed = medFlowRef.current;
    const currentApt = aptFlowRef.current;

    // =========================================================================
    // CASE 0A: ACTIVE MEDICINE COMPLETION (DISAMBIGUATION) FLOW
    // =========================================================================
    if (medCompleteFlowRef.current.active) {
      if (isNegativeOrCancel(raw)) {
        setMedCompleteFlow({ active: false, candidates: [] });
        return t('canceledSuccess');
      }

      const matchRes = findMatchingMedicine(raw, medCompleteFlowRef.current.candidates);
      if (matchRes.match) {
        const target = matchRes.match;
        const takenTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setMedicines((prev) =>
          prev.map((m) =>
            m.id === target.id
              ? { ...m, status: 'taken', takenAt: takenTime }
              : m
          )
        );
        setMedCompleteFlow({ active: false, candidates: [] });
        return formatMedicineTakenConfirmation(target, language);
      } else {
        return formatMedicineDisambiguation(medCompleteFlowRef.current.candidates, language);
      }
    }

    // =========================================================================
    // CASE 0B: ACTIVE APPOINTMENT COMPLETION (DISAMBIGUATION) FLOW
    // =========================================================================
    if (aptCompleteFlowRef.current.active) {
      if (isNegativeOrCancel(raw)) {
        setAptCompleteFlow({ active: false, candidates: [] });
        return t('aptCanceledSuccess');
      }

      const matchRes = findMatchingAppointment(raw, aptCompleteFlowRef.current.candidates);
      if (matchRes.match) {
        const target = matchRes.match;
        const compTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setAppointments((prev) =>
          prev.map((a) =>
            a.id === target.id
              ? { ...a, status: 'completed', completedAt: compTime }
              : a
          )
        );
        setAptCompleteFlow({ active: false, candidates: [] });
        return formatAppointmentCompletedConfirmation(target, language);
      } else {
        return formatAppointmentDisambiguation(aptCompleteFlowRef.current.candidates, language);
      }
    }

    // =========================================================================
    // CASE 1: ACTIVE APPOINTMENT FLOW IN PROGRESS
    // =========================================================================
    if (currentApt.active) {
      const draft = { ...currentApt.draft };

      // 1. Awaiting confirmation
      if (currentApt.flowStep === 'await_confirmation') {
        if (isAffirmative(raw)) {
          const newApt = {
            id: draft.id || `apt-${Date.now()}`,
            doctor: draft.doctor || '',
            hospital: draft.hospital || '',
            date: draft.date || new Date().toISOString().split('T')[0],
            displayDate: draft.displayDate || draft.date || 'Scheduled Visit',
            time: draft.time || '10:00 AM',
            reason: draft.reason || '',
            notes: draft.notes || '',
            status: 'upcoming',
            createdAt: new Date().toISOString(),
          };

          // Save to appointments state in context
          setAppointments((prev) => {
            const exists = prev.some((a) => a.id === newApt.id);
            if (exists) return prev;
            return [...prev, newApt];
          });

          setAptFlow({ active: false, flowStep: null, draft: {} });
          return t('aptSavedSuccess');
        }

        if (isNegativeOrCancel(raw)) {
          setAptFlow({ active: false, flowStep: null, draft: {} });
          return t('aptCanceledSuccess');
        }

        // Check if user is correcting date or time
        const newDate = parseNaturalDate(raw);
        if (newDate) {
          draft.date = newDate.dateStr;
          draft.displayDate = newDate.displayDate;
        }
        const newTime = parseNaturalTime(raw);
        if (newTime) {
          draft.time = newTime;
        }

        // If not date or time, assume correcting doctor or hospital
        if (!newDate && !newTime) {
          if (raw.toLowerCase().includes('dr') || raw.toLowerCase().includes('డాక్టర్') || raw.toLowerCase().includes('डॉक्टर')) {
            draft.doctor = raw;
          } else if (raw.toLowerCase().includes('hospital') || raw.toLowerCase().includes('clinic') || raw.toLowerCase().includes('ఆసుపత్రి') || raw.toLowerCase().includes('अस्पताल')) {
            draft.hospital = raw;
          } else {
            draft.doctor = raw;
          }
        }

        setAptFlow({ active: true, flowStep: 'await_confirmation', draft });
        return formatAppointmentConfirmationSummary(draft, language);
      }

      // 2. Answering Doctor Name Question
      if (currentApt.flowStep === 'ask_doctor') {
        if (!isSkipOrUnknown(raw)) {
          draft.doctor = raw.startsWith('Dr') ? raw : `Dr. ${raw}`;
        }
        // Move to hospital question
        setAptFlow({ active: true, flowStep: 'ask_hospital', draft });
        return t('askAptHospital');
      }

      // 3. Answering Hospital Question
      if (currentApt.flowStep === 'ask_hospital') {
        if (!isSkipOrUnknown(raw)) {
          draft.hospital = raw;
        }
        // Move to reason question
        setAptFlow({ active: true, flowStep: 'ask_reason', draft });
        return t('askAptReason');
      }

      // 4. Answering Reason Question
      if (currentApt.flowStep === 'ask_reason') {
        if (!isSkipOrUnknown(raw)) {
          draft.reason = raw;
        }

        // Check date requirement
        if (!draft.date) {
          setAptFlow({ active: true, flowStep: 'ask_date', draft });
          return t('askAptDate');
        }

        // Check time requirement
        if (!draft.time) {
          setAptFlow({ active: true, flowStep: 'ask_time', draft });
          return t('askAptTime');
        }

        // Both date and time are ready -> confirmation
        setAptFlow({ active: true, flowStep: 'await_confirmation', draft });
        return formatAppointmentConfirmationSummary(draft, language);
      }

      // 5. Answering Date Question
      if (currentApt.flowStep === 'ask_date') {
        const parsedDate = parseNaturalDate(raw);
        if (parsedDate) {
          draft.date = parsedDate.dateStr;
          draft.displayDate = parsedDate.displayDate;

          // Check if time is also needed
          if (!draft.time) {
            setAptFlow({ active: true, flowStep: 'ask_time', draft });
            return t('askAptTime');
          }

          setAptFlow({ active: true, flowStep: 'await_confirmation', draft });
          return formatAppointmentConfirmationSummary(draft, language);
        } else {
          return `${t('dateValidationAlert')} (${t('askAptDate')})`;
        }
      }

      // 6. Answering Time Question
      if (currentApt.flowStep === 'ask_time') {
        const parsedTime = parseNaturalTime(raw);
        if (parsedTime) {
          draft.time = parsedTime;
          setAptFlow({ active: true, flowStep: 'await_confirmation', draft });
          return formatAppointmentConfirmationSummary(draft, language);
        } else {
          return `${t('timeValidationAlert')} (${t('askAptTime')})`;
        }
      }
    }

    // =========================================================================
    // CASE 2: ACTIVE MEDICINE FLOW IN PROGRESS
    // =========================================================================
    if (currentMed.active) {
      const draft = { ...currentMed.draft };

      if (currentMed.flowStep === 'await_confirmation') {
        if (isAffirmative(raw)) {
          const newMedicine = {
            id: draft.id || `med-${Date.now()}`,
            name: draft.name || (draft.purpose ? `${draft.purpose} medicine` : 'Scheduled Medicine'),
            purpose: draft.purpose || '',
            dosage: draft.dosage || '',
            time: draft.time || '8:00 PM',
            instructions: draft.instructions || '',
            status: 'upcoming',
            createdAt: new Date().toISOString(),
          };

          setMedicines((prev) => {
            const exists = prev.some((m) => m.id === newMedicine.id);
            if (exists) return prev;
            return [...prev, newMedicine];
          });

          setMedFlow({ active: false, flowStep: null, draft: {} });
          return t('savedSuccess');
        }

        if (isNegativeOrCancel(raw)) {
          setMedFlow({ active: false, flowStep: null, draft: {} });
          return t('canceledSuccess');
        }

        const newTime = parseNaturalTime(raw);
        if (newTime) {
          draft.time = newTime;
        } else {
          draft.name = raw;
        }

        setMedFlow({ active: true, flowStep: 'await_confirmation', draft });
        return formatConfirmationSummary(draft, language);
      }

      if (currentMed.flowStep === 'ask_purpose') {
        if (!isSkipOrUnknown(raw)) {
          draft.purpose = raw;
        }
        setMedFlow({ active: true, flowStep: 'ask_name', draft });
        return t('askName');
      }

      if (currentMed.flowStep === 'ask_name') {
        if (!isSkipOrUnknown(raw)) {
          draft.name = raw;
        }
        setMedFlow({ active: true, flowStep: 'ask_dosage', draft });
        return t('askDosage');
      }

      if (currentMed.flowStep === 'ask_dosage') {
        if (!isSkipOrUnknown(raw)) {
          draft.dosage = raw;
        }

        if (!draft.time) {
          setMedFlow({ active: true, flowStep: 'ask_time', draft });
          return t('askTime');
        }

        setMedFlow({ active: true, flowStep: 'await_confirmation', draft });
        return formatConfirmationSummary(draft, language);
      }

      if (currentMed.flowStep === 'ask_time') {
        const parsedTime = parseNaturalTime(raw);
        if (parsedTime) {
          draft.time = parsedTime;
          setMedFlow({ active: true, flowStep: 'await_confirmation', draft });
          return formatConfirmationSummary(draft, language);
        } else {
          return `${t('timeValidationAlert')} (${t('askTime')})`;
        }
      }
    }

    // =========================================================================
    // CASE 3: COMPLETION INTENTS (Mark Medicine Taken / Appointment Completed)
    // =========================================================================

    // Medicine Completion Intent (e.g. "Mark my medicine as taken", "I already took my tablets")
    if (isMedicineCompletionIntent(raw)) {
      const matchRes = findMatchingMedicine(raw, medicinesRef.current);
      if (matchRes.match) {
        const target = matchRes.match;
        const takenTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setMedicines((prev) =>
          prev.map((m) =>
            m.id === target.id
              ? { ...m, status: 'taken', takenAt: takenTime }
              : m
          )
        );
        return formatMedicineTakenConfirmation(target, language);
      } else if (matchRes.ambiguous) {
        setMedCompleteFlow({ active: true, candidates: matchRes.candidates });
        return formatMedicineDisambiguation(matchRes.candidates, language);
      } else if (matchRes.nonePending) {
        return formatNoPendingMedicines(language);
      }
    }

    // Appointment Completion Intent (e.g. "I finished my doctor appointment", "Mark appointment as completed")
    if (isAppointmentCompletionIntent(raw)) {
      const matchRes = findMatchingAppointment(raw, appointmentsRef.current);
      if (matchRes.match) {
        const target = matchRes.match;
        const compTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        setAppointments((prev) =>
          prev.map((a) =>
            a.id === target.id
              ? { ...a, status: 'completed', completedAt: compTime }
              : a
          )
        );
        return formatAppointmentCompletedConfirmation(target, language);
      } else if (matchRes.ambiguous) {
        setAptCompleteFlow({ active: true, candidates: matchRes.candidates });
        return formatAppointmentDisambiguation(matchRes.candidates, language);
      } else if (matchRes.nonePending) {
        return formatNoPendingAppointments(language);
      }
    }

    // =========================================================================
    // CASE 4: INTENT DETECTION FOR NEW WIZARD FLOWS (Appointment vs Medicine)
    // =========================================================================

    // Prioritize appointment intent if doctor/hospital/appointment keywords present
    if (isAppointmentIntent(raw)) {
      const extracted = extractInitialAppointmentDetails(raw);
      const draft = {
        id: `apt-${Date.now()}`,
        doctor: extracted.doctor,
        hospital: extracted.hospital,
        date: extracted.date,
        displayDate: extracted.displayDate,
        time: extracted.time,
        reason: extracted.reason,
        notes: extracted.notes,
        status: 'upcoming',
        createdAt: new Date().toISOString(),
      };

      // Flow asks: 1. Doctor (if missing) -> 2. Hospital (if missing) -> 3. Reason (if missing) -> 4. Date/Time
      if (!draft.doctor) {
        setAptFlow({ active: true, flowStep: 'ask_doctor', draft });
        return t('askAptDoctor');
      } else if (!draft.hospital) {
        setAptFlow({ active: true, flowStep: 'ask_hospital', draft });
        return t('askAptHospital');
      } else if (!draft.reason) {
        setAptFlow({ active: true, flowStep: 'ask_reason', draft });
        return t('askAptReason');
      } else if (!draft.date) {
        setAptFlow({ active: true, flowStep: 'ask_date', draft });
        return t('askAptDate');
      } else if (!draft.time) {
        setAptFlow({ active: true, flowStep: 'ask_time', draft });
        return t('askAptTime');
      } else {
        // All details present in initial utterance!
        setAptFlow({ active: true, flowStep: 'await_confirmation', draft });
        return formatAppointmentConfirmationSummary(draft, language);
      }
    }

    // Next check medicine reminder intent
    if (isMedicineReminderIntent(raw)) {
      const extracted = extractInitialMedicineDetails(raw);
      const draft = {
        id: `med-${Date.now()}`,
        time: extracted.time,
        purpose: extracted.purpose,
        name: extracted.name,
        dosage: extracted.dosage,
        instructions: extracted.instructions,
        status: 'upcoming',
        createdAt: new Date().toISOString(),
      };

      if (!draft.purpose) {
        setMedFlow({ active: true, flowStep: 'ask_purpose', draft });
        return t('askPurpose');
      } else if (!draft.name) {
        setMedFlow({ active: true, flowStep: 'ask_name', draft });
        return t('askName');
      } else if (!draft.dosage) {
        setMedFlow({ active: true, flowStep: 'ask_dosage', draft });
        return t('askDosage');
      } else if (!draft.time) {
        setMedFlow({ active: true, flowStep: 'ask_time', draft });
        return t('askTime');
      } else {
        setMedFlow({ active: true, flowStep: 'await_confirmation', draft });
        return formatConfirmationSummary(draft, language);
      }
    }

    // =========================================================================
    // CASE 4: EMOTIONAL COMPANION & GENERAL CONVERSATION (100% OFFLINE ZERO API)
    // =========================================================================
    const { reply, updatedContext } = generateEmotionalResponse(
      raw,
      emotionalContextRef.current,
      language
    );
    setEmotionalContext(updatedContext);
    return reply;
  }, [language, setAppointments, setMedicines, t]);

  const handleUserSend = useCallback((text) => {
    const trimmed = (text || inputText).trim();
    if (!trimmed) return;

    const userMsg = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    setAvatarState('thinking');
    setStatusMessage(t('stateThinking'));

    setTimeout(() => {
      const replyText = processConversationTurn(trimmed);
      const botMsg = {
        id: `msg-${Date.now() + 1}`,
        sender: 'companion',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
      speakResponse(replyText);
    }, 600);
  }, [inputText, processConversationTurn, speakResponse, t]);

  // Keep ref always pointing to latest handleUserSend so recognition callback
  // never captures a stale version (avoids re-creating recognition on every render)
  useEffect(() => {
    handleUserSendRef.current = handleUserSend;
  }, [handleUserSend]);

  const handleClearHistory = useCallback(() => {
    if (window.confirm(t('clearChatConfirm'))) {
      const resetMessages = [
        {
          id: `msg-init-${Date.now()}`,
          sender: 'companion',
          text: t('botWelcome'),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ];
      setMessages(resetMessages);
      setStorageItem(STORAGE_KEYS.CHAT_MESSAGES, resetMessages);
      const resetContext = { currentTopic: null, turnCountInTopic: 0, historyTopics: [] };
      setEmotionalContext(resetContext);
      setStorageItem('sahaay_emotional_context', resetContext);
      setMedFlow({ active: false, flowStep: null, draft: {} });
      setAptFlow({ active: false, flowStep: null, draft: {} });
    }
  }, [t]);

  const handleClose = useCallback(() => {
    if (recognitionRef.current) {
      try {
        isRecognizingRef.current = false;
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
    }
    stopSpeech();
    setAvatarState('idle');
    setStatusMessage('');
    onClose();
  }, [onClose]);

  // ─── Speech Recognition Setup ────────────────────────────────────────────
  // This effect only re-runs when `language` changes.
  // It does NOT depend on handleUserSend directly — instead it reads
  // handleUserSendRef.current so the recognition instance stays stable.
  useEffect(() => {
    isMountedRef.current = true;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn('[SAHAAY Speech] SpeechRecognition is not available in this browser.');
      return;
    }

    // Abort any previous recognition instance cleanly
    if (recognitionRef.current) {
      try {
        isRecognizingRef.current = false;
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
    }

    const recognitionLang = getRecognitionLang(language);
    console.info(`[SAHAAY Speech] Initialising SpeechRecognition. lang=${recognitionLang}`);

    const recog = new SpeechRecognition();
    recog.continuous = false;
    recog.interimResults = false;
    recog.maxAlternatives = 1;
    recog.lang = recognitionLang;

    recog.onstart = () => {
      if (!isMountedRef.current) return;
      isRecognizingRef.current = true;
      console.info(`[SAHAAY Speech] Recognition started. lang=${recog.lang}`);
      setAvatarState('listening');
      setStatusMessage(t('stateListening'));
    };

    recog.onresult = (event) => {
      if (!isMountedRef.current) return;
      isRecognizingRef.current = false;
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      console.info(`[SAHAAY Speech] Recognition result received (length=${transcript.length})`);
      if (transcript.trim()) {
        // Use the ref so we always call the latest handleUserSend
        handleUserSendRef.current?.(transcript);
      } else {
        console.warn('[SAHAAY Speech] Empty transcript received — ignoring.');
        setAvatarState('idle');
        setStatusMessage('');
      }
    };

    recog.onerror = (event) => {
      if (!isMountedRef.current) return;
      isRecognizingRef.current = false;
      const { error } = event;
      console.warn(`[SAHAAY Speech] Recognition error: ${error}`);

      if (error === 'not-allowed' || error === 'permission-denied') {
        setStatusMessage(
          language === 'te'
            ? 'మైక్రోఫోన్ అనుమతి లేదు. బ్రౌజర్ సెట్టింగ్స్ తనిఖీ చేయండి.'
            : language === 'hi'
            ? 'माइक्रोफोन की अनुमति नहीं मिली। ब्राउज़र सेटिंग्स जाँचें।'
            : 'Microphone permission denied. Please allow microphone access in your browser settings.'
        );
      } else if (error === 'no-speech') {
        setStatusMessage(
          language === 'te'
            ? 'మాట్లాడడం వినలేదు. మళ్ళీ ప్రయత్నించండి.'
            : language === 'hi'
            ? 'कुछ सुनाई नहीं दिया। फिर कोशिश करें।'
            : 'No speech detected. Please try again.'
        );
      } else if (error === 'network') {
        setStatusMessage(
          language === 'te'
            ? 'నెట్‌వర్క్ సమస్య. మళ్ళీ ప్రయత్నించండి.'
            : language === 'hi'
            ? 'नेटवर्क समस्या। फिर कोशिश करें।'
            : 'Network error. Please check your connection and try again.'
        );
      } else {
        setStatusMessage('');
      }
      setAvatarState('idle');
    };

    recog.onend = () => {
      if (!isMountedRef.current) return;
      isRecognizingRef.current = false;
      console.info('[SAHAAY Speech] Recognition session ended.');
      // Only reset if we were listening (not if already in thinking/speaking state)
      if (avatarStateRef.current === 'listening') {
        setAvatarState('idle');
        setStatusMessage('');
      }
    };

    recognitionRef.current = recog;

    // Run diagnostics once on first language setup
    if (isSpeechSynthesisAvailable()) {
      diagnoseSpeech();
    }

    return () => {
      isMountedRef.current = false;
      isRecognizingRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      stopSpeech();
    };
  // Only re-run when language changes — NOT on handleUserSend changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  // Keep recognition lang in sync when language changes without full remount
  useEffect(() => {
    if (recognitionRef.current) {
      const newLang = getRecognitionLang(language);
      recognitionRef.current.lang = newLang;
      console.info(`[SAHAAY Speech] Recognition language updated to ${newLang}`);
    }
  }, [language]);

  // Handle Escape key to close
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        handleClose();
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
  }, [handleClose, isOpen]);

  const handleToggleMic = () => {
    if (!isRecognitionSupported) {
      alert(t('speechUnsupported'));
      return;
    }

    if (!recognitionRef.current) {
      console.warn('[SAHAAY Speech] Recognition instance not ready.');
      return;
    }

    if (avatarState === 'listening' || isRecognizingRef.current) {
      // Stop active session
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      isRecognizingRef.current = false;
      setAvatarState('idle');
      setStatusMessage('');
    } else {
      // Clear any previous status and start a new session
      setStatusMessage('');
      try {
        // Ensure language is current before starting
        recognitionRef.current.lang = getRecognitionLang(language);
        recognitionRef.current.start();
      } catch (err) {
        // InvalidStateError means recognition already running — abort and retry
        if (err.name === 'InvalidStateError') {
          console.warn('[SAHAAY Speech] InvalidStateError on start — aborting and retrying…');
          try {
            recognitionRef.current.abort();
          } catch {
            // ignore
          }
          setTimeout(() => {
            try {
              recognitionRef.current?.start();
            } catch (retryErr) {
              console.error('[SAHAAY Speech] Retry start failed:', retryErr);
            }
          }, 300);
        } else {
          console.warn('[SAHAAY Speech] Recognition start error:', err);
        }
      }
    }
  };

  const handlePromptClick = (promptText) => {
    handleUserSend(promptText);
  };

  // Quick Action Buttons
  const isAwaitingConfirmation =
    (medFlow.active && medFlow.flowStep === 'await_confirmation') ||
    (aptFlow.active && aptFlow.flowStep === 'await_confirmation');

  const isSkippableQuestion =
    (medFlow.active &&
      (medFlow.flowStep === 'ask_purpose' ||
        medFlow.flowStep === 'ask_name' ||
        medFlow.flowStep === 'ask_dosage')) ||
    (aptFlow.active &&
      (aptFlow.flowStep === 'ask_doctor' ||
        aptFlow.flowStep === 'ask_hospital' ||
        aptFlow.flowStep === 'ask_reason'));

  if (!isOpen) return null;

  return (
    <div
      className="voice-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-overlay-title"
    >
      <div className="voice-overlay__backdrop" onClick={handleClose} />

      <div className="voice-overlay__content">
        {/* Header Bar */}
        <div className="voice-overlay__topbar">
          <div className="voice-overlay__badge">
            <span className="voice-overlay__badge-icon">🌿</span>
            <span>{t('chatTitle')}</span>
          </div>

          <div className="voice-overlay__topbar-actions">
            <button
              type="button"
              className="voice-overlay__clear-btn"
              onClick={handleClearHistory}
              title={t('clearChatBtn')}
              aria-label={t('clearChatBtn')}
            >
              🗑️ {t('clearChatBtn')}
            </button>
            <button
              type="button"
              className="voice-overlay__close-btn"
              onClick={handleClose}
              aria-label={t('chatClose')}
            >
              ✕ {t('chatClose')}
            </button>
          </div>
        </div>

        {/* Companion Avatar & Animated State Indicator */}
        <div className="voice-overlay__avatar-box">
          <CompanionAvatar
            gender={avatarGender}
            size={160}
            avatarState={avatarState}
            showStatusBadge={true}
            statusLabel={statusMessage || t(`state${avatarState.charAt(0).toUpperCase() + avatarState.slice(1)}`)}
          />
        </div>

        {/* Scrollable Conversation History */}
        <div className="voice-overlay__conversation" tabIndex={0} aria-label="Conversation history">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`voice-bubble voice-bubble--${m.sender === 'user' ? 'user' : 'companion'}`}
            >
              <div className="voice-bubble__header">
                <span className="voice-bubble__sender">
                  {m.sender === 'user' ? 'You' : t('appName')}
                </span>
                <span className="voice-bubble__time">{m.timestamp}</span>
              </div>
              <p className="voice-bubble__text" style={{ whiteSpace: 'pre-line' }}>{m.text}</p>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Conversational Response Buttons for Seniors */}
        {medCompleteFlow.active && medCompleteFlow.candidates.length > 0 ? (
          <div className="voice-overlay__confirmation-actions">
            {medCompleteFlow.candidates.map((cand) => (
              <button
                key={cand.id}
                type="button"
                className="confirm-quick-btn confirm-quick-btn--yes"
                onClick={() => handleUserSend(cand.name || cand.purpose || cand.time)}
              >
                ✓ {cand.name || cand.purpose} ({cand.time})
              </button>
            ))}
            <button
              type="button"
              className="confirm-quick-btn confirm-quick-btn--no"
              onClick={() => handleUserSend('Cancel')}
            >
              ✕ {language === 'te' ? 'వద్దు, రద్దు చేయి' : language === 'hi' ? 'नहीं, रद्द करें' : 'Cancel'}
            </button>
          </div>
        ) : aptCompleteFlow.active && aptCompleteFlow.candidates.length > 0 ? (
          <div className="voice-overlay__confirmation-actions">
            {aptCompleteFlow.candidates.map((cand) => (
              <button
                key={cand.id}
                type="button"
                className="confirm-quick-btn confirm-quick-btn--yes"
                onClick={() => handleUserSend(cand.doctor || cand.hospital || cand.time)}
              >
                ✓ {cand.doctor || cand.hospital} ({cand.time})
              </button>
            ))}
            <button
              type="button"
              className="confirm-quick-btn confirm-quick-btn--no"
              onClick={() => handleUserSend('Cancel')}
            >
              ✕ {language === 'te' ? 'వద్దు, రద్దు చేయి' : language === 'hi' ? 'नहीं, रद्द करें' : 'Cancel'}
            </button>
          </div>
        ) : isAwaitingConfirmation ? (
          <div className="voice-overlay__confirmation-actions">
            <button
              type="button"
              className="confirm-quick-btn confirm-quick-btn--yes"
              onClick={() => handleUserSend('Yes')}
            >
              ✓ {language === 'te' ? 'అవును, భద్రపరచు' : language === 'hi' ? 'हाँ, सहेजें' : 'Yes, Save Details'}
            </button>
            <button
              type="button"
              className="confirm-quick-btn confirm-quick-btn--no"
              onClick={() => handleUserSend('Cancel')}
            >
              ✕ {language === 'te' ? 'వద్దు, రద్దు చేయి' : language === 'hi' ? 'नहीं, रद्द करें' : 'No, Cancel'}
            </button>
          </div>
        ) : isSkippableQuestion ? (
          <div className="voice-overlay__confirmation-actions">
            <button
              type="button"
              className="confirm-quick-btn confirm-quick-btn--skip"
              onClick={() => handleUserSend('Skip')}
            >
              ⏩ {language === 'te' ? 'దాటవేయి (Skip)' : language === 'hi' ? 'छोड़ें (Skip)' : 'Skip this detail'}
            </button>
            <button
              type="button"
              className="confirm-quick-btn confirm-quick-btn--skip"
              onClick={() => handleUserSend("I don't know")}
            >
              ❓ {language === 'te' ? 'నాకు తెలియదు' : language === 'hi' ? 'मुझे नहीं पता' : "I don't know"}
            </button>
          </div>
        ) : (
          /* Helpful Sample Questions & Voice Commands */
          <div className="voice-overlay__hints">
            <div className="voice-overlay__hints-header">
              <span className="voice-overlay__hints-label">
                {t('samplePromptsTitle')}
              </span>
            </div>

            <div className="voice-overlay__pills">
              <button
                type="button"
                className="voice-overlay__pill-btn"
                onClick={() => handlePromptClick(language === 'te' ? 'నేను మందులు వేసుకున్నాను' : language === 'hi' ? 'मैंने अपनी दवाई ले ली है' : 'I have taken my medicine')}
              >
                ✓ {language === 'te' ? 'మందులు వేసుకున్నా' : language === 'hi' ? 'दवाई ले ली' : 'I took my medicine'}
              </button>
              <button
                type="button"
                className="voice-overlay__pill-btn"
                onClick={() => handlePromptClick(language === 'te' ? 'డాక్టర్ అపాయింట్‌మెంట్ పూర్తయింది' : language === 'hi' ? 'डॉक्टर अपॉइंटमेंट पूरा हो गया' : 'Mark appointment as completed')}
              >
                ✓ {language === 'te' ? 'అపాయింట్‌మెంట్ పూర్తి' : language === 'hi' ? 'अपॉइंटमेंट पूरा' : 'Appointment completed'}
              </button>
              <button
                type="button"
                className="voice-overlay__pill-btn"
                onClick={() => handlePromptClick(t('prompt1'))}
              >
                💊 {t('prompt1')}
              </button>
              <button
                type="button"
                className="voice-overlay__pill-btn"
                onClick={() => handlePromptClick(t('prompt2'))}
              >
                🩺 {t('prompt2')}
              </button>
              <button
                type="button"
                className="voice-overlay__pill-btn"
                onClick={() => handlePromptClick(t('prompt3'))}
              >
                💧 {t('prompt3')}
              </button>
            </div>
          </div>
        )}

        {/* Input Bar: Text input + Voice Mic + Send */}
        <form
          className="voice-overlay__input-bar"
          onSubmit={(e) => {
            e.preventDefault();
            handleUserSend();
          }}
        >
          <button
            type="button"
            className={`voice-overlay__mic-trigger ${avatarState === 'listening' ? 'mic-trigger--active' : ''}`}
            onClick={handleToggleMic}
            title={isRecognitionSupported ? 'Tap to speak' : t('speechUnsupported')}
            aria-label="Microphone input"
          >
            {avatarState === 'listening' ? '🔴' : '🎙️'}
          </button>

          <input
            type="text"
            className="voice-overlay__text-input"
            placeholder={t('chatPlaceholder')}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={avatarState === 'listening'}
          />

          <button
            type="submit"
            className="voice-overlay__send-btn"
            disabled={!inputText.trim() || avatarState === 'listening'}
            aria-label={t('chatSend')}
          >
            {t('chatSend')} →
          </button>
        </form>

        {/* Browser Voice Support Status Notice if not supported */}
        {(!isRecognitionSupported || !isSynthesisSupported) && (
          <p className="voice-overlay__support-notice">
            {!isRecognitionSupported && t('speechUnsupported')}
          </p>
        )}
      </div>
    </div>
  );
}

export default VoiceChatOverlay;
