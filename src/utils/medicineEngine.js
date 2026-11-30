/**
 * Utilities and conversational engine for Medicine Reminders in SAHAAY.
 * Supports offline intent detection, parsing natural time expressions,
 * dynamic multi-turn conversation, and validation in English, Telugu, and Hindi.
 */

// Time parser: converts natural phrases like "8 PM", "8:30 AM", "సాయంత్రం 8 గంటలకు", "रात 8 बजे" into standard "8:00 PM"
export function parseNaturalTime(input) {
  if (!input) return null;
  const str = input.toLowerCase().trim();

  // 1. Direct standard patterns: 8:30 pm, 8 pm, 20:00, 8.30 am
  const standardMatch = str.match(/(\d{1,2})(?::|\.)?(\d{2})?\s*(am|pm|a\.m\.|p\.m\.)?/i);
  let hours = null;
  let minutes = '00';
  let meridiem = null;

  if (standardMatch) {
    hours = parseInt(standardMatch[1], 10);
    if (standardMatch[2]) {
      minutes = standardMatch[2].padStart(2, '0');
    }
    if (standardMatch[3]) {
      meridiem = standardMatch[3].replace(/\./g, '').toUpperCase();
    }
  }

  // Check language-specific morning / afternoon / evening / night cues
  const isNightOrEvening =
    str.includes('pm') ||
    str.includes('evening') ||
    str.includes('night') ||
    str.includes('సాయంత్రం') ||
    str.includes('రాత్రి') ||
    str.includes('शाम') ||
    str.includes('रात') ||
    str.includes('दोपहर');

  const isMorning =
    str.includes('am') ||
    str.includes('morning') ||
    str.includes('breakfast') ||
    str.includes('ఉదయం') ||
    str.includes('టిఫిన్') ||
    str.includes('सुबह') ||
    str.includes('नाश्ता');

  if (hours !== null && hours >= 1 && hours <= 24) {
    // 24-hour format
    if (hours > 12) {
      hours = hours - 12;
      meridiem = 'PM';
    } else if (hours === 12) {
      meridiem = isMorning ? 'AM' : 'PM';
    } else if (!meridiem) {
      if (isNightOrEvening) {
        meridiem = 'PM';
      } else if (isMorning) {
        meridiem = 'AM';
      } else {
        // Reasonable senior citizen assumption: 1-6 is afternoon/evening unless AM stated
        meridiem = hours >= 7 && hours <= 11 ? 'AM' : 'PM';
      }
    }
    return `${hours}:${minutes} ${meridiem}`;
  }

  // Look for standalone digits like "8" or "9"
  const digitsMatch = str.match(/\b(\d{1,2})\b/);
  if (digitsMatch) {
    let h = parseInt(digitsMatch[1], 10);
    if (h >= 1 && h <= 12) {
      const m = isNightOrEvening ? 'PM' : isMorning ? 'AM' : h >= 7 && h <= 11 ? 'AM' : 'PM';
      return `${h}:00 ${m}`;
    }
  }

  return null;
}

// Convert "8:00 PM" to "20:00" for standard HTML time input
export function time12To24(time12) {
  if (!time12) return '';
  const match = time12.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return time12;
  let h = parseInt(match[1], 10);
  const m = match[2];
  const ampm = match[3].toUpperCase();
  if (ampm === 'PM' && h < 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return `${h.toString().padStart(2, '0')}:${m}`;
}

// Convert "20:00" to "8:00 PM"
export function time24To12(time24) {
  if (!time24) return '';
  const parts = time24.split(':');
  if (parts.length < 2) return time24;
  let h = parseInt(parts[0], 10);
  const m = parts[1].padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${m} ${ampm}`;
}

// Check if an utterance is an intent to add a medicine reminder
export function isMedicineReminderIntent(text) {
  if (!text) return false;
  const t = text.toLowerCase();
  const keywords = [
    'remind',
    'medicine',
    'tablet',
    'pill',
    'dose',
    'dosage',
    'bp',
    'sugar',
    'మందు',
    'మాత్ర',
    'టాబ్లెట్',
    'గుర్తు',
    'దవా',
    'दवा',
    'गोली',
    'याद',
    'रिमाइंडर',
  ];
  return keywords.some((kw) => t.includes(kw));
}

// Check if user answer is a skip or "I don't know" / "no"
export function isSkipOrUnknown(text) {
  if (!text) return true;
  const t = text.toLowerCase().trim();
  const skipKeywords = [
    'skip',
    'no',
    'nah',
    'dont know',
    "don't know",
    'do not know',
    'not now',
    'nothing',
    'none',
    'dont want',
    "don't want",
    'తెలియదు',
    'వద్దు',
    'స్కిప్',
    'ఏమీ లేదు',
    'पता नहीं',
    'मालूम नहीं',
    'नहीं',
    'छोड़ो',
    'कुछ नहीं',
  ];
  return skipKeywords.some((kw) => t === kw || t.startsWith(kw));
}

// Check if user answer is an affirmative confirmation ("yes", "ha", "correct", etc.)
export function isAffirmative(text) {
  if (!text) return false;
  const t = text.toLowerCase().trim();
  const yesKeywords = [
    'yes',
    'yeah',
    'yep',
    'correct',
    'right',
    'save',
    'sure',
    'okay',
    'ok',
    'confirm',
    'done',
    'అవును',
    'సరే',
    'కరెక్ట్',
    'భద్రపరచు',
    'హౌ',
    'హా',
    'हाँ',
    'हां',
    'सही',
    'ठीक है',
    'सहेजें',
    'पक्का',
  ];
  return yesKeywords.some((kw) => t === kw || t.startsWith(kw));
}

// Check if user answer is a cancellation ("cancel", "no", "stop", etc.)
export function isNegativeOrCancel(text) {
  if (!text) return false;
  const t = text.toLowerCase().trim();
  const noKeywords = [
    'cancel',
    'no',
    'nope',
    'dont save',
    "don't save",
    'stop',
    'wrong',
    'రద్దు',
    'వద్దు',
    'తప్పు',
    'కాదు',
    'रद्द',
    'नहीं',
    'गलत',
    'मत करो',
  ];
  return noKeywords.some((kw) => t === kw || t.startsWith(kw));
}

// Extract any embedded details from user's initial sentence
export function extractInitialMedicineDetails(rawText) {
  const result = {
    time: null,
    purpose: null,
    name: null,
    dosage: null,
    instructions: null,
  };

  if (!rawText) return result;
  const t = rawText.toLowerCase();

  // Try extracting time
  result.time = parseNaturalTime(rawText);

  // Common purposes
  if (t.includes('bp') || t.includes('blood pressure')) result.purpose = 'Blood Pressure';
  else if (t.includes('sugar') || t.includes('diabetes')) result.purpose = 'Diabetes / Sugar';
  else if (t.includes('heart') || t.includes('గుండె') || t.includes('दिल')) result.purpose = 'Heart';
  else if (t.includes('thyroid')) result.purpose = 'Thyroid';
  else if (t.includes('pain') || t.includes('నొప్పి') || t.includes('दर्द')) result.purpose = 'Pain relief';

  // Common dosage mentions
  const doseMatch = rawText.match(/(\d+\s*(?:tablet|tablets|pill|pills|capsule|capsules|mg|drops|spoon|spoons|మాత్ర|గోలీ))/i);
  if (doseMatch) {
    result.dosage = doseMatch[1];
  } else if (t.includes('one tablet') || t.includes('1 tablet') || t.includes('ఒక మాత్ర') || t.includes('एक गोली')) {
    result.dosage = '1 tablet';
  } else if (t.includes('half tablet') || t.includes('సగం మాత్ర') || t.includes('आधी गोली')) {
    result.dosage = 'Half tablet';
  }

  // Common timing instructions
  if (t.includes('after food') || t.includes('after breakfast') || t.includes('after lunch') || t.includes('after dinner') || t.includes('భోజనం తర్వాత') || t.includes('खाने के बाद')) {
    result.instructions = 'After meal with water';
  } else if (t.includes('before food') || t.includes('empty stomach') || t.includes('పరగడుపున') || t.includes('खाली पेट')) {
    result.instructions = 'Before meal (Empty stomach)';
  }

  return result;
}

// Build human-friendly read-back confirmation message for confirmation step
export function formatConfirmationSummary(draft, lang = 'en') {
  const timeStr = draft.time || 'Not specified';
  const nameStr = draft.name || null;
  const purposeStr = draft.purpose || null;
  const dosageStr = draft.dosage || null;
  const instructionsStr = draft.instructions || null;

  if (lang === 'te') {
    let summary = `నేను ఈ వివరాలు నమోదు చేసుకున్నాను:\n• సమయం: ${timeStr}`;
    if (nameStr) summary += `\n• మందు పేరు: ${nameStr}`;
    if (purposeStr) summary += `\n• ప్రయోజనం: ${purposeStr}`;
    if (dosageStr) summary += `\n• మోతాదు (Dosage): ${dosageStr}`;
    if (instructionsStr) summary += `\n• సూచనలు: ${instructionsStr}`;
    summary += `\n\nఈ వివరాలు సరిగ్గా ఉన్నాయా? రిమైండర్‌ను భద్రపరచమంటారా? ("అవును" లేదా "వద్దు" అని చెప్పండి)`;
    return summary;
  }

  if (lang === 'hi') {
    let summary = `कृपया एक बार पुष्टि कर लें:\n• समय: ${timeStr}`;
    if (nameStr) summary += `\n• दवा का नाम: ${nameStr}`;
    if (purposeStr) summary += `\n• किसलिए: ${purposeStr}`;
    if (dosageStr) summary += `\n• मात्रा (Dosage): ${dosageStr}`;
    if (instructionsStr) summary += `\n• निर्देश: ${instructionsStr}`;
    summary += `\n\nक्या यह जानकारी सही है? क्या मैं यह रिमाइंडर सहेज लूँ? ("हाँ" या "नहीं" कहें)`;
    return summary;
  }

  // English default
  let summary = `Let me confirm your reminder details:\n• Time: ${timeStr}`;
  if (nameStr) summary += `\n• Medicine: ${nameStr}`;
  if (purposeStr) summary += `\n• For: ${purposeStr}`;
  if (dosageStr) summary += `\n• Dosage: ${dosageStr}`;
  if (instructionsStr) summary += `\n• Instructions: ${instructionsStr}`;
  summary += `\n\nIs this correct? Should I save this reminder? (Say "Yes" to save or "No" to cancel)`;
  return summary;
}

/**
 * Check if user input represents an intent to mark medicine as taken / completed
 */
export function isMedicineCompletionIntent(text) {
  if (!text) return false;
  const t = text.toLowerCase().trim();

  const completionPhrases = [
    'mark my medicine as taken',
    'mark medicine as taken',
    'mark as taken',
    'marked as taken',
    'mark my medicine as completed',
    'mark the medicine as completed',
    'mark medicine as completed',
    'mark as completed',
    'i have taken my medicine',
    'i have taken medicine',
    'i have taken my tablets',
    'i have taken my tablet',
    'i have taken my pills',
    'i took my medicine',
    'i took my tablet',
    'i took my tablets',
    'i took my pills',
    'i already took my medicine',
    'i already took my tablets',
    'i already took my tablet',
    'i already took my pills',
    'already took my medicine',
    'already took my tablets',
    'already took my tablet',
    'already taken my medicine',
    'already taken',
    'medicine taken',
    'tablets taken',
    'tablet taken',
    'pill taken',
    'pills taken',
    'finished my medicine',
    'completed my medicine',
    'took the medicine',
    'took the tablet',
    'took the pill',
    // Telugu
    'మందులు వేసుకున్నాను',
    'మందు వేసుకున్నాను',
    'మాత్రలు వేసుకున్నాను',
    'మాత్ర వేసుకున్నాను',
    'టాబ్లెట్ వేసుకున్నా',
    'టాబ్లెట్లు వేసుకున్నా',
    'మందు తీసుకున్నాను',
    'తీసుకున్నాను',
    'తీసుకున్నా',
    'వేసుకున్నాను',
    'వేసుకున్నా',
    // Hindi
    'दवाई ले ली',
    'दवा ले ली',
    'दवाई ले ली है',
    'दवा ले ली है',
    'दवाई खा ली',
    'दवा खा ली',
    'गोली ले ली',
    'गोली खा ली',
    'दवाई पूरी हो गई',
    'दवा पूरी हो गई',
    'लिया हुआ मार्क करें',
    'दवाई ले चुका हूँ',
    'दवाई ले चुकी हूँ',
    'दवा ले चुका',
    'दवा ले चुकी',
  ];

  if (completionPhrases.some((phrase) => t.includes(phrase))) {
    return true;
  }

  const actionWords = ['taken', 'took', 'completed', 'finished', 'done', 'had', 'వేసుకున్నా', 'తీసుకున్నా', 'లే లీ', 'खा ली', 'ले ली'];
  const medWords = ['medicine', 'tablet', 'pill', 'tablets', 'pills', 'dose', 'dosage', 'మందు', 'మాత్ర', 'టాబ్లెట్', 'दवा', 'दवाई', 'गोली'];

  const hasAction = actionWords.some((w) => t.includes(w));
  const hasMed = medWords.some((w) => t.includes(w));

  return hasAction && hasMed;
}

/**
 * Identify matching medicine from saved records based on utterance details.
 * Prevents arbitrary completion and detects ambiguity when multiple candidates exist.
 */
export function findMatchingMedicine(rawText, medicinesList = []) {
  if (!medicinesList || medicinesList.length === 0) {
    return { match: null, nonePending: true, candidates: [] };
  }

  // Filter candidates that are not already marked taken
  const pending = medicinesList.filter((m) => (m.status || 'upcoming') !== 'taken');
  const pool = pending.length > 0 ? pending : medicinesList;

  if (pool.length === 0) {
    return { match: null, nonePending: true, candidates: [] };
  }

  const t = (rawText || '').toLowerCase().trim();

  // 1. Time-based matching (e.g. "mark the 8 PM medicine as completed")
  const parsedTime = parseNaturalTime(t);
  if (parsedTime) {
    const timeMatches = pool.filter((m) => {
      if (!m.time) return false;
      if (m.time.toLowerCase() === parsedTime.toLowerCase()) return true;
      const medParsed = parseNaturalTime(m.time);
      return medParsed && medParsed.toLowerCase() === parsedTime.toLowerCase();
    });

    if (timeMatches.length === 1) {
      return { match: timeMatches[0], ambiguous: false, candidates: timeMatches };
    }
    if (timeMatches.length > 1) {
      return { match: null, ambiguous: true, candidates: timeMatches };
    }
  }

  // 2. Name or Purpose matching (e.g. "BP tablet", "Calcium", "Telmisartan")
  const nameMatches = pool.filter((m) => {
    const medName = (m.name || '').toLowerCase();
    const medPurpose = (m.purpose || '').toLowerCase();

    const words = medName.split(/\s+/).filter((w) => w.length > 2 && !['tablet', 'tablets', 'sample', 'sample:', 'medicine'].includes(w));
    const nameMatch = words.some((w) => t.includes(w));
    const purposeMatch = medPurpose && t.includes(medPurpose);

    if (t.includes('bp') && (medName.includes('bp') || medPurpose.includes('pressure') || medPurpose.includes('bp'))) return true;
    if (t.includes('sugar') && (medName.includes('sugar') || medPurpose.includes('sugar') || medPurpose.includes('diabetes'))) return true;
    if (t.includes('calcium') && medName.includes('calcium')) return true;

    return nameMatch || purposeMatch;
  });

  if (nameMatches.length === 1) {
    return { match: nameMatches[0], ambiguous: false, candidates: nameMatches };
  }
  if (nameMatches.length > 1) {
    return { match: null, ambiguous: true, candidates: nameMatches };
  }

  // 3. Fallback: If only 1 pending medicine exists, it's an unambiguous match
  if (pending.length === 1) {
    return { match: pending[0], ambiguous: false, candidates: pending };
  }

  // 4. Multiple pending medicines exist without distinguishing cues -> Ambiguous
  if (pending.length > 1) {
    return { match: null, ambiguous: true, candidates: pending };
  }

  return { match: null, nonePending: true, candidates: [] };
}

/**
 * Format spoken and visible confirmation when medicine is marked taken
 */
export function formatMedicineTakenConfirmation(med, lang = 'en') {
  const name = med.name || (med.purpose ? `${med.purpose} medicine` : 'medicine');
  const time = med.time ? ` (${med.time})` : '';

  if (lang === 'te') {
    return `చాలా మంచిది! నేను మీ ${name}${time} మందును తీసుకున్నట్లుగా నమోదు చేశాను. హోమ్ స్క్రీన్ మరియు మందుల పేజీలో ఇది అప్‌డేట్ చేయబడింది.`;
  }
  if (lang === 'hi') {
    return `बहुत बढ़िया! मैंने आपकी ${name}${time} की दवा को लिया हुआ मार्क कर दिया है। यह होम स्क्रीन और दवाइयों के पेज पर अपडेट हो गया है।`;
  }
  return `Great! I have marked your ${name}${time} as taken. It has been updated on your Medicines page and Home screen.`;
}

/**
 * Format prompt asking user for clarification when multiple medicines match
 */
export function formatMedicineDisambiguation(candidates, lang = 'en') {
  if (lang === 'te') {
    return `మీరు ఏ మందు తీసుకున్నారు? మీకు ఈ మందులు ఉన్నాయి:\n${candidates.map((c) => `• ${c.name || c.purpose} (${c.time})`).join('\n')}\n\nదయచేసి మందు పేరు లేదా సమయం చెప్పండి.`;
  }
  if (lang === 'hi') {
    return `आपने कौन सी दवा ली है? आपके पास ये दवाइयाँ हैं:\n${candidates.map((c) => `• ${c.name || c.purpose} (${c.time})`).join('\n')}\n\nकृपया दवा का नाम या समय बताएं।`;
  }
  return `Which medicine did you take? You have:\n${candidates.map((c) => `• ${c.name || c.purpose} (${c.time})`).join('\n')}\n\nPlease specify the medicine name or reminder time.`;
}

/**
 * Format response when no pending medicines remain
 */
export function formatNoPendingMedicines(lang = 'en') {
  if (lang === 'te') {
    return 'ప్రస్తుతానికి మీరు వేసుకోవలసిన మందులు ఏమీ లేవు. మీ మందులన్నీ ఇప్పటికే పూర్తయ్యాయి!';
  }
  if (lang === 'hi') {
    return 'आपके पास इस समय कोई भी लंबित दवा नहीं है। सभी दवाएं पहले ही ली जा चुकी हैं!';
  }
  return 'All your medicines are already marked as taken! You have no pending medicine reminders right now.';
}
