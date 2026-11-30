import { parseNaturalTime, time12To24, time24To12, isSkipOrUnknown, isAffirmative, isNegativeOrCancel } from './medicineEngine.js';

export { time12To24, time24To12, isSkipOrUnknown, isAffirmative, isNegativeOrCancel };

/**
 * Check if the input contains an appointment intent.
 * Distinct from pure medicine reminders.
 */
export function isAppointmentIntent(text) {
  if (!text) return false;
  const t = text.toLowerCase();
  const appointmentKeywords = [
    'appointment',
    'doctor',
    'hospital',
    'clinic',
    'dr.',
    'dr ',
    'consultation',
    'checkup',
    'check-up',
    'visit',
    'అపాయింట్',
    'డాక్టర్',
    'వైద్యు',
    'ఆసుపత్రి',
    'హాస్పిటల్',
    'క్లినిక్',
    'अपॉइंटमेंट',
    'डॉक्टर',
    'अस्पताल',
    'हॉस्पिटल',
    'क्लीनिक',
    'चेकअप',
    'मुलाक़ात',
  ];
  return appointmentKeywords.some((kw) => t.includes(kw));
}

/**
 * Parse natural date expressions relative to user local date.
 * Supports: today, tomorrow, day after tomorrow, weekdays (e.g. next Friday, Monday),
 * specific dates like "30 Nov", "30 November", "2026-11-30", "December 5",
 * Telugu ("ఈరోజు", "రేపు", "ఎల్లుండి", "సోమవారం", "శుక్రవారం"),
 * Hindi ("आज", "कल", "परसों", "सोमवार", "शुक्रवार").
 * Returns { dateStr: "YYYY-MM-DD", displayDate: "Tomorrow, 30 Nov" } or null.
 */
export function parseNaturalDate(input, refDate = new Date()) {
  if (!input) return null;
  const str = input.toLowerCase().trim();

  const now = new Date(refDate);
  const target = new Date(refDate);

  // Month names dictionary
  const months = {
    jan: 0, january: 0,
    feb: 1, february: 1,
    mar: 2, march: 2,
    apr: 3, april: 3,
    may: 4,
    jun: 5, june: 5,
    jul: 6, july: 6,
    aug: 7, august: 7,
    sep: 8, sept: 8, september: 8,
    oct: 9, october: 9,
    nov: 10, november: 10,
    dec: 11, december: 11,
  };

  // 1. Direct standard ISO "YYYY-MM-DD"
  const isoMatch = str.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const y = parseInt(isoMatch[1], 10);
    const m = parseInt(isoMatch[2], 10) - 1;
    const d = parseInt(isoMatch[3], 10);
    const cand = new Date(y, m, d);
    if (!isNaN(cand.getTime())) {
      return formatDateResult(cand, now);
    }
  }

  // 2. Relative keywords
  // Today / ఈరోజు / आज
  if (str.includes('today') || str.includes('ఈరోజు') || str.includes('आज')) {
    return formatDateResult(now, now);
  }

  // Tomorrow / రేపు / कल
  if (str.includes('tomorrow') || str.includes('రేపు') || str.includes('कल')) {
    target.setDate(now.getDate() + 1);
    return formatDateResult(target, now);
  }

  // Day after tomorrow / ఎల్లుండి / परसों
  if (str.includes('day after tomorrow') || str.includes('ఎల్లుండి') || str.includes('परसों')) {
    target.setDate(now.getDate() + 2);
    return formatDateResult(target, now);
  }

  // Weekdays map (0: Sun, 1: Mon, ..., 6: Sat)
  const weekdays = {
    sunday: 0, sun: 0, ఆదివారం: 0, रविवार: 0, इतवार: 0,
    monday: 1, mon: 1, సోమవారం: 1, सोमवार: 1,
    tuesday: 2, tue: 2, మంగళవారం: 2, मंगलवार: 2,
    wednesday: 3, wed: 3, బుధవారం: 3, बुधवार: 3,
    thursday: 4, thu: 4, గురువారం: 4, गुरुवार: 4, बृहस्पतिवार: 4,
    friday: 5, fri: 5, శుక్రవారం: 5, शुक्रवार: 5,
    saturday: 6, sat: 6, శనివారం: 6, शनिवार: 6,
  };

  for (const [dayName, dayIndex] of Object.entries(weekdays)) {
    if (str.includes(dayName)) {
      const currentDay = now.getDay();
      let diff = dayIndex - currentDay;
      if (diff <= 0) {
        diff += 7; // next occurrence
      }
      if (str.includes('next') && diff < 7) {
        diff += 7;
      }
      target.setDate(now.getDate() + diff);
      return formatDateResult(target, now);
    }
  }

  // 3. Date expressions like "30 Nov", "30 November", "5th Dec", "Dec 5"
  const dateNumMonthMatch = str.match(/(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)/i) || str.match(/([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?/i);
  if (dateNumMonthMatch) {
    let day = null;
    let monthName = null;
    if (isNaN(parseInt(dateNumMonthMatch[1], 10))) {
      monthName = dateNumMonthMatch[1].toLowerCase();
      day = parseInt(dateNumMonthMatch[2], 10);
    } else {
      day = parseInt(dateNumMonthMatch[1], 10);
      monthName = dateNumMonthMatch[2].toLowerCase();
    }

    if (months[monthName] !== undefined && day >= 1 && day <= 31) {
      const currentYear = now.getFullYear();
      let cand = new Date(currentYear, months[monthName], day);
      // If date is in the past, assume next year
      if (cand < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
        cand = new Date(currentYear + 1, months[monthName], day);
      }
      return formatDateResult(cand, now);
    }
  }

  return null;
}

function formatDateResult(targetDate, refDate) {
  const yyyy = targetDate.getFullYear();
  const mm = String(targetDate.getMonth() + 1).padStart(2, '0');
  const dd = String(targetDate.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}-${mm}-${dd}`;

  // Human display formatted
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabel = monthNames[targetDate.getMonth()];
  const dayNum = targetDate.getDate();

  // Check if today or tomorrow
  const refDayOnly = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  const targetDayOnly = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
  const diffDays = Math.round((targetDayOnly - refDayOnly) / (1000 * 60 * 60 * 24));

  let displayDate = `${dayNum} ${monthLabel}`;
  if (diffDays === 0) {
    displayDate = `Today, ${dayNum} ${monthLabel}`;
  } else if (diffDays === 1) {
    displayDate = `Tomorrow, ${dayNum} ${monthLabel}`;
  } else if (diffDays > 1 && diffDays < 7) {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    displayDate = `${dayNames[targetDate.getDay()]}, ${dayNum} ${monthLabel}`;
  }

  return { dateStr, displayDate };
}

/**
 * Extract doctor name, clinic name, date, time, and reason from initial utterance.
 */
export function extractInitialAppointmentDetails(rawText, refDate = new Date()) {
  const result = {
    doctor: null,
    hospital: null,
    date: null,
    displayDate: null,
    time: null,
    reason: null,
    notes: null,
  };

  if (!rawText) return result;

  // Extract time
  result.time = parseNaturalTime(rawText);

  // Extract date
  const dateParsed = parseNaturalDate(rawText, refDate);
  if (dateParsed) {
    result.date = dateParsed.dateStr;
    result.displayDate = dateParsed.displayDate;
  }

  // Doctor name pattern (Dr. Name / Dr Name / డాక్టర్ పేరు / डॉक्टर नाम)
  const drMatch = rawText.match(/(?:dr\.?|doctor|డాక్టర్|डॉक्टर)\s+([^\d\n\r,.:;!?]+)/i);
  if (drMatch) {
    const candidate = drMatch[1].trim().split(/\s+(?:at|on|for|in|tomorrow|today|hospital|clinic|వద్ద|में|को)\b/i)[0].trim();
    const blacklist = ['appointment', 'visit', 'checkup', 'hospital', 'clinic', 'tomorrow', 'today', 'అపాయింట్మెంట్', 'अपॉइंटमेंट'];
    if (candidate && !blacklist.includes(candidate.toLowerCase())) {
      result.doctor = `Dr. ${candidate.replace(/^dr\.?\s*/i, '')}`;
    }
  }

  // Hospital / Clinic pattern
  const hospMatch = rawText.match(/([^\d\n\r,.:;!?]+)\s+(?:hospital|clinic|care|dispensary|హాస్పిటల్|ఆసుపత్రి|अस्पताल|क्लीनिक)/i);
  if (hospMatch) {
    const hospName = hospMatch[1].trim().split(/\s+(?:at|on|for|in|dr|doctor)\b/i).pop().trim();
    if (hospName) {
      result.hospital = `${hospName} Clinic`;
    }
  } else if (rawText.toLowerCase().includes('apollo')) {
    result.hospital = 'Apollo Clinic';
  } else if (rawText.toLowerCase().includes('city hospital')) {
    result.hospital = 'City Hospital';
  }

  // Common reasons
  const t = rawText.toLowerCase();
  if (t.includes('checkup') || t.includes('check-up') || t.includes('regular') || t.includes('చెకప్')) {
    result.reason = 'Regular Check-up';
  } else if (t.includes('bp') || t.includes('blood pressure')) {
    result.reason = 'Blood Pressure Follow-up';
  } else if (t.includes('sugar') || t.includes('diabetes')) {
    result.reason = 'Sugar / Diabetes Review';
  } else if (t.includes('eye') || t.includes('కంటి') || t.includes('आँख')) {
    result.reason = 'Eye Consultation';
  } else if (t.includes('heart') || t.includes('cardio') || t.includes('గుండె') || t.includes('दिल')) {
    result.reason = 'Heart Consultation';
  }

  return result;
}

/**
 * Format confirmation summary for appointments
 */
export function formatAppointmentConfirmationSummary(draft, lang = 'en') {
  const dateStr = draft.displayDate || draft.date || 'Not specified';
  const timeStr = draft.time || 'Not specified';
  const doctorStr = draft.doctor || null;
  const hospitalStr = draft.hospital || null;
  const reasonStr = draft.reason || null;
  const notesStr = draft.notes || null;

  if (lang === 'te') {
    let summary = `నేను డాక్టర్ అపాయింట్మెంట్ వివరాలు నమోదు చేసుకున్నాను:\n• తేదీ: ${dateStr}\n• సమయం: ${timeStr}`;
    if (doctorStr) summary += `\n• డాక్టర్: ${doctorStr}`;
    if (hospitalStr) summary += `\n• ఆసుపత్రి/క్లినిక్: ${hospitalStr}`;
    if (reasonStr) summary += `\n• కారణం/పరిశీలన: ${reasonStr}`;
    if (notesStr) summary += `\n• గమనికలు: ${notesStr}`;
    summary += `\n\nఈ వివరాలు సరిగ్గా ఉన్నాయా? అపాయింట్మెంట్‌ను భద్రపరచమంటారా? ("అవును" లేదా "వద్దు" అని చెప్పండి)`;
    return summary;
  }

  if (lang === 'hi') {
    let summary = `कृपया अपनी अपॉइंटमेंट की जानकारी देख लें:\n• तारीख: ${dateStr}\n• समय: ${timeStr}`;
    if (doctorStr) summary += `\n• डॉक्टर: ${doctorStr}`;
    if (hospitalStr) summary += `\n• अस्पताल/क्लीनिक: ${hospitalStr}`;
    if (reasonStr) summary += `\n• किसलिए: ${reasonStr}`;
    if (notesStr) summary += `\n• निर्देश/नोट्स: ${notesStr}`;
    summary += `\n\nक्या यह जानकारी सही है? क्या मैं यह अपॉइंटमेंट सहेज लूँ? ("हाँ" या "नहीं" कहें)`;
    return summary;
  }

  // English default
  let summary = `Let me confirm your doctor appointment:\n• Date: ${dateStr}\n• Time: ${timeStr}`;
  if (doctorStr) summary += `\n• Doctor: ${doctorStr}`;
  if (hospitalStr) summary += `\n• Hospital/Clinic: ${hospitalStr}`;
  if (reasonStr) summary += `\n• Reason: ${reasonStr}`;
  if (notesStr) summary += `\n• Notes: ${notesStr}`;
  summary += `\n\nShould I save this appointment? (Say "Yes" to save or "No" to cancel)`;
  return summary;
}

/**
 * Check if user input represents an intent to mark appointment as completed / done
 */
export function isAppointmentCompletionIntent(text) {
  if (!text) return false;
  const t = text.toLowerCase().trim();

  const completionPhrases = [
    'mark my appointment as completed',
    'mark appointment as completed',
    'mark my appointment as done',
    'mark appointment as done',
    'mark today\'s appointment as done',
    'mark todays appointment as done',
    'mark appointment as finished',
    'i have finished my doctor\'s appointment',
    'i have finished my doctors appointment',
    'i have finished my appointment',
    'i finished my doctor\'s appointment',
    'i finished my doctors appointment',
    'i finished my appointment',
    'my doctor visit is completed',
    'doctor visit is completed',
    'doctor visit completed',
    'doctor visit is done',
    'doctor visit done',
    'appointment is completed',
    'appointment completed',
    'appointment is done',
    'appointment done',
    'finished my doctor visit',
    'finished doctor appointment',
    'completed doctor appointment',
    // Telugu
    'డాక్టర్ అపాయింట్‌మెంట్ పూర్తయింది',
    'అపాయింట్‌మెంట్ పూర్తయింది',
    'అపాయింట్మెంట్ పూర్తయింది',
    'డాక్టర్ విజిట్ పూర్తయింది',
    'డాక్టర్‌ను కలిశాను',
    'డాక్టర్ అపాయింట్మెంట్ అయిపోయింది',
    'అపాయింట్మెంట్ అయిపోయింది',
    // Hindi
    'अपॉइंटमेंट पूरा हो गया',
    'अपॉइंटमेंट पूरा हुआ',
    'डॉक्टर का अपॉइंटमेंट पूरा हो गया',
    'डॉक्टर से मिल लिया',
    'डॉक्टर विजिट हो गई',
    'डॉक्टर की विजिट पूरी हो गई',
    'अपॉइंटमेंट समाप्त हो गया',
    'अपॉइंटमेंट डन',
  ];

  if (completionPhrases.some((phrase) => t.includes(phrase))) {
    return true;
  }

  const actionWords = ['completed', 'finished', 'done', 'visited', 'met', 'seen', 'పూర్తయింది', 'అయిపోయింది', 'కలిశాను', 'पूरा हो गया', 'मिल लिया', 'हो गई'];
  const aptWords = ['appointment', 'doctor', 'clinic', 'hospital', 'dr.', 'dr ', 'అపాయింట్‌మెంట్', 'అపాయింట్మెంట్', 'డాక్టర్', 'अपॉइंटमेंट', 'डॉक्टर'];

  const hasAction = actionWords.some((w) => t.includes(w));
  const hasApt = aptWords.some((w) => t.includes(w));

  return hasAction && hasApt;
}

/**
 * Identify matching appointment from saved records based on utterance details.
 * Prevents arbitrary completion and detects ambiguity when multiple candidates exist.
 */
export function findMatchingAppointment(rawText, appointmentsList = []) {
  if (!appointmentsList || appointmentsList.length === 0) {
    return { match: null, nonePending: true, candidates: [] };
  }

  const upcoming = appointmentsList.filter((a) => (a.status || 'upcoming') !== 'completed' && a.status !== 'cancelled');
  const pool = upcoming.length > 0 ? upcoming : appointmentsList;

  if (pool.length === 0) {
    return { match: null, nonePending: true, candidates: [] };
  }

  const t = (rawText || '').toLowerCase().trim();

  // 1. Match by doctor name, hospital or clinic mentioned
  const doctorMatches = pool.filter((a) => {
    const doc = (a.doctor || '').toLowerCase().replace(/^dr\.?\s*/, '');
    const hosp = (a.hospital || a.clinic || '').toLowerCase();

    if (doc) {
      const parts = doc.split(/\s+/).filter((p) => p.length > 2 && !['doctor', 'sample', 'sample)'].includes(p));
      if (parts.some((p) => t.includes(p))) return true;
    }
    if (hosp) {
      const parts = hosp.split(/\s+/).filter((p) => p.length > 2 && !['hospital', 'clinic'].includes(p));
      if (parts.some((p) => t.includes(p))) return true;
    }
    return false;
  });

  if (doctorMatches.length === 1) {
    return { match: doctorMatches[0], ambiguous: false, candidates: doctorMatches };
  }
  if (doctorMatches.length > 1) {
    return { match: null, ambiguous: true, candidates: doctorMatches };
  }

  // 2. Match by relative date (e.g. "today's appointment", "tomorrow")
  if (t.includes('today') || t.includes('ఈరోజు') || t.includes('आज')) {
    const todayStr = new Date().toISOString().split('T')[0];
    const todayMatches = pool.filter((a) => a.date === todayStr || (a.displayDate && a.displayDate.toLowerCase().includes('today')));
    if (todayMatches.length === 1) {
      return { match: todayMatches[0], ambiguous: false, candidates: todayMatches };
    }
    if (todayMatches.length > 1) {
      return { match: null, ambiguous: true, candidates: todayMatches };
    }
  }

  // 3. Fallback: single upcoming appointment is an unambiguous match
  if (upcoming.length === 1) {
    return { match: upcoming[0], ambiguous: false, candidates: upcoming };
  }

  // 4. Multiple upcoming appointments exist without distinguishing cues -> Ambiguous
  if (upcoming.length > 1) {
    return { match: null, ambiguous: true, candidates: upcoming };
  }

  return { match: null, nonePending: true, candidates: [] };
}

/**
 * Format spoken and visible confirmation when appointment is marked completed
 */
export function formatAppointmentCompletedConfirmation(apt, lang = 'en') {
  const doc = apt.doctor || apt.hospital || apt.clinic || 'Scheduled Visit';
  const time = apt.time ? ` at ${apt.time}` : '';
  const date = apt.displayDate || apt.date ? ` (${apt.displayDate || apt.date}${time})` : '';

  if (lang === 'te') {
    return `అభినందనలు! నేను మీ ${doc}${date} అపాయింట్మెంట్‌ను పూర్తయినట్లుగా నమోదు చేశాను. మీరు దీన్ని అపాయింట్మెంట్స్ పేజీలో మరియు హోమ్ స్క్రీన్‌లో చూడవచ్చు.`;
  }
  if (lang === 'hi') {
    return `शानदार! मैंने आपकी ${doc}${date} की डॉक्टर अपॉइंटमेंट को पूरा हुआ मार्क कर दिया है। आप इसे अपॉइंटमेंट्स पेज और होम स्क्रीन पर देख सकते हैं।`;
  }
  return `Wonderful! I have marked your appointment with ${doc}${date} as completed. It has been updated on your Appointments page and Home screen.`;
}

/**
 * Format prompt asking user for clarification when multiple appointments match
 */
export function formatAppointmentDisambiguation(candidates, lang = 'en') {
  if (lang === 'te') {
    return `మీరు ఏ అపాయింట్మెంట్ పూర్తి చేసుకున్నారు? మీకు ఈ అపాయింట్మెంట్లు ఉన్నాయి:\n${candidates.map((c) => `• ${c.doctor || c.hospital || 'డాక్టర్ విజిట్'} (${c.displayDate || c.date || ''} ${c.time || ''})`).join('\n')}\n\nదయచేసి డాక్టర్ పేరు లేదా తేదీ చెప్పండి.`;
  }
  if (lang === 'hi') {
    return `आपकी कौन सी अपॉइंटमेंट पूरी हुई है? आपके पास ये अपॉइंटमेंट्स हैं:\n${candidates.map((c) => `• ${c.doctor || c.hospital || 'डॉक्टर अपॉइंटमेंट'} (${c.displayDate || c.date || ''} ${c.time || ''})`).join('\n')}\n\nकृपया डॉक्टर का नाम या तारीख बताएं।`;
  }
  return `Which appointment did you complete? You have:\n${candidates.map((c) => `• ${c.doctor || c.hospital || 'Doctor visit'} (${c.displayDate || c.date || ''} ${c.time || ''})`).join('\n')}\n\nPlease specify the doctor name or appointment date.`;
}

/**
 * Format response when no pending appointments remain
 */
export function formatNoPendingAppointments(lang = 'en') {
  if (lang === 'te') {
    return 'ప్రస్తుతానికి మీకు పెండింగ్‌లో ఉన్న డాక్టర్ అపాయింట్మెంట్లు ఏమీ లేవు.';
  }
  if (lang === 'hi') {
    return 'आपके पास इस समय कोई भी लंबित डॉक्टर अपॉइंटमेंट नहीं है।';
  }
  return 'You do not have any pending doctor appointments to complete right now.';
}
