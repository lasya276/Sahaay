import { useState } from 'react';
import {
  STORAGE_KEYS,
  getStorageItem,
  setStorageItem,
  SAMPLE_DEMO_MEDICINES,
  SAMPLE_DEMO_APPOINTMENTS,
} from '../utils/storage.js';
import { translations } from '../utils/translations.js';
import { AppContext } from './app-context-instance.js';

export function AppProvider({ children }) {
  // 1. Language state ('en' | 'te' | 'hi')
  const [language, setLanguageState] = useState(() => {
    return getStorageItem(STORAGE_KEYS.LANGUAGE, 'en');
  });

  // 2. Avatar Gender ('female' | 'male')
  const [avatarGender, setAvatarGenderState] = useState(() => {
    return getStorageItem(STORAGE_KEYS.AVATAR_GENDER, 'female');
  });

  // 3. Onboarding completion status (boolean)
  const [hasCompletedOnboarding, setHasCompletedOnboardingState] = useState(() => {
    return getStorageItem(STORAGE_KEYS.ONBOARDING_COMPLETED, false);
  });

  // 4. User Name (defaults to empty string so we don't invent a name if skipped)
  const [userName, setUserNameState] = useState(() => {
    return getStorageItem(STORAGE_KEYS.USER_NAME, '');
  });

  // 5. Medicines & Appointments stored locally
  const [medicines, setMedicinesState] = useState(() => {
    return getStorageItem(STORAGE_KEYS.MEDICINES, []);
  });

  const [appointments, setAppointmentsState] = useState(() => {
    return getStorageItem(STORAGE_KEYS.APPOINTMENTS, []);
  });

  // Sync helpers
  const setLanguage = (lang) => {
    setLanguageState(lang);
    setStorageItem(STORAGE_KEYS.LANGUAGE, lang);
  };

  const setAvatarGender = (gender) => {
    setAvatarGenderState(gender);
    setStorageItem(STORAGE_KEYS.AVATAR_GENDER, gender);
  };

  const setUserName = (name) => {
    const trimmed = (name || '').trim();
    setUserNameState(trimmed);
    setStorageItem(STORAGE_KEYS.USER_NAME, trimmed);
  };

  // Complete onboarding with exact selections
  const completeOnboarding = ({ chosenLang, chosenName, chosenGender }) => {
    if (chosenLang) setLanguage(chosenLang);
    if (chosenName !== undefined) setUserName(chosenName);
    if (chosenGender) setAvatarGender(chosenGender);
    setHasCompletedOnboardingState(true);
    setStorageItem(STORAGE_KEYS.ONBOARDING_COMPLETED, true);
  };

  const resetOnboarding = () => {
    setHasCompletedOnboardingState(false);
    setStorageItem(STORAGE_KEYS.ONBOARDING_COMPLETED, false);
  };

  const setMedicines = (itemsOrFn) => {
    setMedicinesState((prev) => {
      const next = typeof itemsOrFn === 'function' ? itemsOrFn(prev) : itemsOrFn;
      setStorageItem(STORAGE_KEYS.MEDICINES, next);
      return next;
    });
  };

  const setAppointments = (itemsOrFn) => {
    setAppointmentsState((prev) => {
      const next = typeof itemsOrFn === 'function' ? itemsOrFn(prev) : itemsOrFn;
      setStorageItem(STORAGE_KEYS.APPOINTMENTS, next);
      return next;
    });
  };

  // Demo sample loader / clearers
  const loadDemoData = () => {
    setMedicines(SAMPLE_DEMO_MEDICINES);
    setAppointments(SAMPLE_DEMO_APPOINTMENTS);
  };

  const clearDemoData = () => {
    setMedicines([]);
    setAppointments([]);
  };

  // Translation lookup helper (with optional language override for reactive preview)
  const t = (key, langOverride) => {
    const activeLang = langOverride || language;
    const langDict = translations[activeLang] || translations.en;
    return langDict[key] || translations.en[key] || key;
  };

  const value = {
    language,
    setLanguage,
    avatarGender,
    setAvatarGender,
    hasCompletedOnboarding,
    completeOnboarding,
    resetOnboarding,
    userName,
    setUserName,
    medicines,
    setMedicines,
    appointments,
    setAppointments,
    loadDemoData,
    clearDemoData,
    t,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
