/**
 * SAHAAY - Family Guardian Dashboard Sample Data
 *
 * STRICT REQUIREMENT & DISCLAIMER:
 * This file contains 100% fictional demonstration data created specifically
 * for the hackathon prototype. It is NOT connected to any live parent
 * device, backend database, cloud sync, or telemetry service.
 */

export const GUARDIAN_DISCLAIMER =
  "DEMO DASHBOARD – This dashboard displays sample data only. It is not connected to a real parent's device and does not receive live updates or emergency notifications.";

export const GUARDIAN_DEMO_DATA = {
  parentProfile: {
    name: 'Ramesh Sharma',
    relationship: 'Father',
    age: 74,
    city: 'Bengaluru, Karnataka',
    companionAssigned: 'Dada Ji (Gentle Grandfather Avatar)',
    deviceStatus: 'Active & Connected',
    lastSyncTime: 'Today, 10:45 AM (Demo)',
    batteryLevel: '84%',
    emergencyContacts: [
      { name: 'Pooja Sharma (Daughter)', phone: '+91 98765 43210', priority: 'Primary' },
      { name: 'Amit Sharma (Son)', phone: '+91 98123 45678', priority: 'Secondary' },
    ],
  },

  overview: {
    medicinesTakenToday: 2,
    medicinesTotalToday: 3,
    upcomingAppointmentsCount: 1,
    checkInStatus: 'Morning Received',
    sosAlertActive: false,
  },

  medicinesActivity: [
    {
      id: 'gmed-1',
      name: 'Metformin 500mg',
      purpose: 'Blood Sugar control',
      scheduledTime: '8:00 AM',
      status: 'taken',
      takenAt: '8:12 AM',
      instructions: 'Take with warm water after breakfast',
      notes: 'Confirmed by father via SAHAAY voice reminder',
    },
    {
      id: 'gmed-2',
      name: 'Telmisartan 40mg',
      purpose: 'Blood Pressure regulation',
      scheduledTime: '1:00 PM',
      status: 'taken',
      takenAt: '1:05 PM',
      instructions: 'Take after lunch',
      notes: 'Marked taken on schedule',
    },
    {
      id: 'gmed-3',
      name: 'Calcium & Vitamin D3',
      purpose: 'Bone health & joint strength',
      scheduledTime: '8:30 PM',
      status: 'upcoming',
      takenAt: null,
      instructions: 'Take after dinner with milk',
      notes: 'Reminder scheduled for tonight',
    },
  ],

  appointments: [
    {
      id: 'gapt-1',
      doctor: 'Dr. Anita Sharma',
      specialty: 'Senior Cardiologist',
      hospital: 'Apollo Clinic, Koramangala',
      date: 'Tomorrow, 30 Nov 2026',
      time: '10:00 AM',
      reason: 'Quarterly BP review & routine ECG',
      notes: 'Please carry previous ECG reports and blood work results',
      status: 'upcoming',
      isPrimaryUpcoming: true,
    },
    {
      id: 'gapt-2',
      doctor: 'Dr. Rajesh Kumar',
      specialty: 'Endocrinologist',
      hospital: 'Manipal Hospital',
      date: '15 Nov 2026',
      time: '11:30 AM',
      reason: 'HbA1c diabetes follow-up',
      notes: 'Fasting blood sugar was in good control (118 mg/dL)',
      status: 'completed',
      isPrimaryUpcoming: false,
    },
  ],

  dailyCheckIns: [
    {
      id: 'chk-1',
      period: 'Morning',
      time: '8:30 AM',
      status: 'completed',
      label: 'Completed',
      details: 'Father responded to morning check-in. Shared that he slept well and took morning tea.',
      icon: '🌅',
    },
    {
      id: 'chk-2',
      period: 'Afternoon',
      time: '2:00 PM',
      status: 'pending',
      label: 'Pending',
      details: 'Afternoon check-in scheduled after lunch rest.',
      icon: '☀️',
    },
    {
      id: 'chk-3',
      period: 'Evening',
      time: '8:00 PM',
      status: 'pending',
      label: 'Pending',
      details: 'Evening check-in scheduled before dinner.',
      icon: '🌙',
    },
  ],

  wellbeingUpdates: [
    {
      id: 'wb-1',
      time: '10:15 AM today',
      category: 'Companion Chat',
      summary: 'Had a comforting 8-minute conversation with SAHAAY companion reminiscing about childhood memories.',
      privacyNote: 'Private conversation details remain confidential on the parent device.',
      icon: '🌿',
    },
    {
      id: 'wb-2',
      time: '8:15 AM today',
      category: 'Routine Reminder',
      summary: 'Father asked SAHAAY to remind him to drink warm water and took morning medicines on time.',
      privacyNote: 'Routine activity recorded locally.',
      icon: '💧',
    },
    {
      id: 'wb-3',
      time: 'Yesterday, 6:30 PM',
      category: 'Activity',
      summary: 'Spent 20 minutes in the garden and confirmed tomorrow’s doctor appointment with SAHAAY.',
      privacyNote: 'Activity logged locally.',
      icon: '🌻',
    },
  ],

  sosStatus: {
    hasActiveAlert: false,
    lastTested: '22 Nov 2026, 11:00 AM (Routine Test OK)',
    simulatedAlert: {
      alertType: 'Simulated SOS Demo Alert',
      timestamp: 'Just now (Simulated)',
      location: 'Home – Koramangala, Bengaluru (Simulated GPS)',
      parentMessage: 'Emergency button pressed on parent device (Demo simulation only)',
      status: 'Attention Required (Simulated)',
    },
  },
};
