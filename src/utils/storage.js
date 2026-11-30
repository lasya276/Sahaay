// Storage keys
export const STORAGE_KEYS = {
  LANGUAGE: 'sahaay_language',
  AVATAR_GENDER: 'sahaay_avatar_gender',
  ONBOARDING_COMPLETED: 'sahaay_onboarding_completed',
  USER_NAME: 'sahaay_user_name',
  MEDICINES: 'sahaay_medicines',
  APPOINTMENTS: 'sahaay_appointments',
  CHAT_MESSAGES: 'sahaay_chat_messages',
};

// Safe JSON get
export function getStorageItem(key, defaultValue = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return defaultValue;
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading ${key} from storage:`, err);
    return defaultValue;
  }
}

// Safe JSON set
export function setStorageItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error writing ${key} to storage:`, err);
  }
}

// Sample demo datasets clearly flagged as sample data
export const SAMPLE_DEMO_MEDICINES = [
  {
    id: 'sample-med-1',
    name: 'Sample: Telmisartan (BP Tablet)',
    dosage: '1 tablet (40mg)',
    purpose: 'Blood Pressure',
    time: '8:30 AM',
    timingNote: 'After breakfast with water',
    isSample: true,
  },
  {
    id: 'sample-med-2',
    name: 'Sample: Calcium + Vitamin D3',
    dosage: '1 tablet',
    purpose: 'Bone strength',
    time: '2:00 PM',
    timingNote: 'After lunch',
    isSample: true,
  },
];

export const SAMPLE_DEMO_APPOINTMENTS = [
  {
    id: 'sample-apt-1',
    doctor: 'Dr. Anita Sharma (Sample)',
    specialty: 'Cardiologist',
    clinic: 'Community Health Clinic',
    date: 'Upcoming Checkup',
    time: '10:30 AM',
    isSample: true,
  },
];
