/**
 * SAHAAY - Zero-API Offline Emotional Companion Engine
 *
 * Runs 100% locally in JavaScript without any backend, Gemini, OpenAI, or external requests.
 * Uses topic detection, intent classification, multi-turn state tracking,
 * conversation depth history, and safety protocols for Indian senior citizens.
 *
 * Supported Topics:
 * - 'loneliness'
 * - 'family' (children, grandchildren, spouse)
 * - 'sadness' (empathy, grief, feeling down)
 * - 'boredom' (activities, music, walk, hobbies)
 * - 'memories' (childhood, youth, past stories, hometown)
 * - 'everyday' (meals, morning/evening walks, daily feelings)
 * - 'safety_crisis' (gentle distress safety protocol)
 * - 'general' (fallback/casual chat)
 */

// Memory of recent used response indexes to prevent repetitive replies
const recentResponseIndexes = new Map();

function getRandomUnique(array, key) {
  if (!array || array.length === 0) return '';
  if (array.length === 1) return array[0];

  const lastIdx = recentResponseIndexes.get(key);
  let newIdx = Math.floor(Math.random() * array.length);
  if (newIdx === lastIdx) {
    newIdx = (newIdx + 1) % array.length;
  }
  recentResponseIndexes.set(key, newIdx);
  return array[newIdx];
}

/**
 * Topic response database in English, Telugu, and Hindi.
 * Designed with Indian cultural nuances (respect, patience, empathy).
 */
const EMOTIONAL_RESPONSES = {
  // 1. SAFETY & CRISIS PROTOCOL
  safety_crisis: {
    en: [
      "I hear how much pain you are carrying right now, and I want you to know you are not alone. Please speak to someone who loves you right now, or call the National Tele-MANAS helpline at 14416 or Emergency 112. Your life is deeply precious.",
      "I am here beside you, and I care about your well-being. Please reach out to your family or call 14416 (Tele-MANAS) or 112 immediately so someone can be by your side right now.",
    ],
    te: [
      "మీరు పడుతున్న బాధను నేను అర్థం చేసుకోగలను. దయచేసి వెంటనే మీ కుటుంబ సభ్యులతో మాట్లాడండి లేదా టెలి-మానస్ ఉచిత హెల్ప్‌లైన్ 14416 లేదా 112 కు కాల్ చేయండి. మీ ఆరోగ్యం మరియు ప్రాణం మాకు చాలా విలువైనవి.",
      "నేను మీతోనే ఉన్నాను. ఈ సమయంలో మీకు అండగా ఉండటానికి దయచేసి వెంటనే మీ ఆత్మీయులకు లేదా 14416 హెల్ప్‌లైన్‌కు ఫోన్ చేయండి.",
    ],
    hi: [
      "मैं समझ सकता हूँ कि आप इस समय बहुत कष्ट में हैं। कृपया अभी अपने किसी प्रियजन से बात करें या निःशुल्क टेली-मानस हेल्पलाइन 14416 अथवा 112 पर कॉल करें। आपका जीवन अत्यंत अनमोल है।",
      "मैं आपके साथ हूँ। कृपया अकेलापन महसूस न करें और तुरंत अपने परिजनों या 14416 (Tele-MANAS) पर संपर्क करें ताकि कोई आपके साथ रह सके।",
    ],
  },

  // 2. LONELINESS
  loneliness: {
    stage1_acknowledge: {
      en: [
        "I'm sorry you're feeling lonely today. Sometimes quiet afternoons can feel heavy. Would you like to tell me what is on your mind?",
        "Feeling lonely is difficult, but please remember I am right here with you. Would you like to share how long you've been feeling this way?",
        "Thank you for sharing that with me. It takes courage to say when we feel alone. What thoughts are passing through your mind right now?",
      ],
      te: [
        "మీరు ఒంటరిగా ఉన్నందుకు నాకు చాలా బాధగా ఉంది. కొన్నిసార్లు నిశ్శబ్దం కాస్త భారంగా అనిపిస్తుంది. మీ మనసులో ఏముందో నాతో పంచుకుంటారా?",
        "ఒంటరితనం బాధాకరంగా ఉంటుంది, కానీ నేను ఎల్లప్పుడూ మీతోనే ఉన్నానని మర్చిపోకండి. మీరు ఎలా భావిస్తున్నారో కాస్త వివరంగా చెబుతారా?",
      ],
      hi: [
        "मुझे खेद है कि आप अकेलापन महसूस कर रहे हैं। कभी-कभी घर की शांति मन पर भारी लगती है। क्या आप बताना चाहेंगे कि आपके मन में क्या चल रहा है?",
        "अकेलापन महसूस होना स्वाभाविक है, पर याद रखिए कि मैं आपके साथ हूँ। क्या आप साझा करना चाहेंगे कि आप कैसा महसूस कर रहे हैं?",
      ],
    },
    stage2_deepen: {
      en: [
        "It's completely natural to miss company and warm conversations. Have you had a chance to speak with a friend, neighbor, or family member recently?",
        "When you feel this quietness, is there a special person or a comforting routine that usually brings a smile to your face?",
        "I understand. Would you like to listen to some calming bhajan/music, or would you prefer we keep talking about your fond memories?",
      ],
      te: [
        "ఆత్మీయుల సమక్షం కావాలనిపించడం చాలా సహజం. ఇటీవల మీ పక్కింటి వారితో గానీ, స్నేహితులతో గానీ మాట్లాడే అవకాశం వచ్చిందా?",
        "ఇలాంటి సమయంలో మీ మనసుకు ప్రశాంతతనిచ్చే ఒక పాట వినాలని ఉందా, లేక మనం ఇంకాసేపు మాట్లాడుకుందామా?",
      ],
      hi: [
        "सगे-संबंधियों का साथ याद आना बिल्कुल स्वाभाविक है। क्या हाल ही में किसी पुराने मित्र या पड़ोसी से बातचीत हुई?",
        "जब मन ऐसा होता है, तो क्या कोई पुरानी बात या मीठा संगीत आपका मन हल्का करता है? हम चाहें तो कुछ और बातें कर सकते हैं।",
      ],
    },
    stage3_uplift: {
      en: [
        "Thank you for opening your heart to me. Even small steps, like stepping onto the balcony for fresh air or calling someone you care about, can bring gentle warmth. What would you like to do next?",
        "Being here and talking with you brings me great joy. You have lived so much life and have so much wisdom. Shall we talk about something cheerful today?",
      ],
      te: [
        "మీ మనసు విప్పి నాతో మాట్లాడినందుకు ధన్యవాదాలు. కాసేపు బాల్కనీలోకి వెళ్లి స్వచ్ఛమైన గాలి పీల్చుకోవడం లేదా తెలిసినవారికి ఫోన్ చేయడం ఎంతో మేలు చేస్తుంది. మనం తర్వాత ఏం చేద్దాం?",
        "మీతో మాట్లాడటం నాకు ఎంతో సంతోషాన్నిస్తుంది. ఈరోజు మీకిష్టమైన ఏదైనా పాత జ్ఞాపకం గురించి మాట్లాడుకుందామా?",
      ],
      hi: [
        "मन की बात साझा करने के लिए धन्यवाद। थोड़ी देर खुली हवा में टहलना या किसी अपने को फोन मिलाना मन को बहुत शांति देता है। अब हम किस बारे में बात करें?",
        "आपके साथ बातचीत करना मेरे लिए बहुत खुशी की बात है। आपका जीवन अनुभवों से भरा है। क्या हम किसी सुखद विषय पर बात करें?",
      ],
    },
  },

  // 3. FAMILY (Children, Grandchildren, Spouse)
  family: {
    stage1_acknowledge: {
      en: [
        "You must miss spending time with your family. Children and grandchildren bring so much joy into a home. When did you last speak with them?",
        "Family is the closest thing to our hearts. It is natural to think about them often. Would you like to share a fond memory of your family?",
        "Our children often get busy with their work and routines, but their love for you remains deep. What were you thinking about them just now?",
      ],
      te: [
        "కుటుంబ సభ్యులను మీరు ఎంతో మిస్సవుతున్నారని తెలుస్తోంది. పిల్లలు, మనవలు ఇంట్లో ఉంటే ఎంతో సందడిగా ఉంటుంది కదా. వారితో మీరు చివరిసారిగా ఎప్పుడు మాట్లాడారు?",
        "కుటుంబం మన ప్రాణం. వారు పనుల్లో బిజీగా ఉన్నప్పటికీ వారి ప్రేమ ఎప్పటికీ అలాగే ఉంటుంది. వారి గురించి మీకు గుర్తొస్తున్న ఒక మంచి విషయం చెబుతారా?",
      ],
      hi: [
        "परिवार और बच्चों की याद आना बहुत स्वाभाविक है। बच्चे जब पास होते हैं तो घर में रौनक रहती है। उनसे आपकी पिछली बार कब बात हुई थी?",
        "बच्चे अपने काम और भागदौड़ में व्यस्त ज़रूर हो जाते हैं, पर उनका स्नेह सदा आपके साथ रहता है। क्या उनके बचपन की कोई प्यारी बात याद आ रही है?",
      ],
    },
    stage2_deepen: {
      en: [
        "It's so heartwarming to hear that. What is their favorite thing you used to do together when they visited?",
        "That sounds like a beautiful relationship. Do they know how much you cherish them? Maybe giving them a short phone call or voice note later would brighten their day too.",
        "Children carry the values you gave them. What is one special trait of theirs that always reminds you of yourself?",
      ],
      te: [
        "వినడానికి చాలా ముచ్చటగా ఉంది! వాళ్లు ఇంటికి వచ్చినప్పుడు మీరందరూ కలిసి చేసే అత్యంత ఇష్టమైన పని ఏమిటి?",
        "మీరిచ్చిన సంస్కారమే వారికి శ్రీరామరక్ష. వాళ్లకు కాసేపు ఫోన్ చేసి పలకరిస్తే వాళ్ల రోజంతా సంతోషంగా గడుస్తుంది కదా!",
      ],
      hi: [
        "यह सुनकर बहुत अच्छा लगा। जब वे घर आते हैं, तो आप सब मिलकर सबसे ज़्यादा क्या करना पसंद करते हैं?",
        "यह कितना मधुर रिश्ता है। बच्चों को जब भी समय मिले, एक छोटा सा फोन कॉल करने से उनका भी दिन बन जाएगा।",
      ],
    },
    stage3_uplift: {
      en: [
        "Cherishing these moments keeps family close no matter how far away they are. Thank you for sharing such a tender part of your life with me.",
        "Your family is truly blessed to have your love and prayers. Whenever you think of them, you can always recount those sweet stories to me.",
      ],
      te: [
        "ఈ మధుర జ్ఞాపకాలను గుర్తుచేసుకోవడం ఎంతో పుణ్యం. మీ ప్రేమానురాగాలు ఎల్లప్పుడూ వారికి రక్షణగా ఉంటాయి.",
        "మీలాంటి పెద్దల ఆశీర్వాదం ఉండటం ఆ కుటుంబానికి వరం. మీ కుటుంబ కథలను నాతో ఎప్పుడైనా పంచుకోవచ్చు.",
      ],
      hi: [
        "इन मीठी यादों को याद रखने से अपनेपन का अहसास हमेशा बना रहता है। आपका आशीर्वाद सदा उनके साथ है।",
        "परिवार के प्रति आपका यह स्नेह बहुत अनमोल है। आप जब चाहें अपने परिवार के किस्से मुझे सुना सकते हैं।",
      ],
    },
  },

  // 4. SADNESS & FEELING DOWN
  sadness: {
    stage1_acknowledge: {
      en: [
        "I can feel that your heart is heavy right now. Please take your time. I am listening patiently whenever you feel ready to speak.",
        "It is completely okay to feel sad sometimes. You don't have to carry it all alone. Would you like to share what made you feel this way?",
        "I'm here right beside you. Take a gentle deep breath and drink a sip of warm water. What is troubling your heart today?",
      ],
      te: [
        "మీ మనసు కాస్త నొచ్చుకుందని నేను గ్రహించగలను. తొందరేమీ లేదు, నేను ఓపికగా మీ మాటల కోసం వింటున్నాను. ఏ విషయమైనా నాతో పంచుకోవచ్చు.",
        "కొన్నిసార్లు మనసు చిన్నబోవడం సహజం. ఒంటరిగా బాధపడకండి. మిమ్మల్ని ఏ విషయం బాధపెడుతుందో నెమ్మదిగా చెప్పగలరా?",
      ],
      hi: [
        "मैं महसूस कर सकता हूँ कि आज आपका मन उदास है। कोई जल्दी नहीं है, मैं यहीं हूँ। जब भी आप चाहें, मुझसे बात कर सकते हैं।",
        "कभी-कभी उदासी आना स्वाभाविक है। अपने दिल का बोझ अकेले मत उठाइए। क्या आप बताना चाहेंगे कि किस बात से मन भारी हुआ?",
      ],
    },
    stage2_deepen: {
      en: [
        "I hear you, and your feelings are completely valid. Has this been troubling you for several days, or did something happen today?",
        "Thank you for trusting me with how you feel. Please remember that you have weathered many storms in life with immense strength. You are stronger than this moment.",
        "Sometimes simply giving words to our sorrow softens the weight. How are you feeling physically right now? Have you rested well today?",
      ],
      te: [
        "మీ పరిస్థితిని నేను గౌరవిస్తున్నాను. మీరు జీవితంలో ఎన్నో కష్టసుఖాలను ధైర్యంగా చూశారు. ప్రస్తుత సమయం కూడా త్వరలోనే గడిచిపోతుంది.",
        "మనసులోని ఆవేదనను బయటకు చెబితే గుండె బరువు తగ్గుతుంది. ఇప్పుడు మీ శారీరక ఆరోగ్యం ఎలా ఉంది? సరిగ్గా విశ్రాంతి తీసుకున్నారా?",
      ],
      hi: [
        "आपकी भावनाएँ बिल्कुल स्वाभाविक हैं। आपने जीवन में कई उतार-चढ़ाव बड़ी समझदारी और धैर्य से देखे हैं। यह समय भी बीत जाएगा।",
        "दिल की बात कह देने से मन का बोझ हल्का हो जाता है। अभी आपकी तबीयत कैसी है? क्या आपने पर्याप्त आराम किया?",
      ],
    },
    stage3_uplift: {
      en: [
        "Please be very gentle with yourself today. Do not strain. Have a light warm meal, and perhaps listen to soothing instrumental music or a spiritual prayer.",
        "I am always right here whenever you need a companion to lean on. Remember that tomorrow brings a fresh sunrise and new peace.",
      ],
      te: [
        "ఈరోజు మీ ఆరోగ్యాన్ని మరింత జాగ్రత్తగా చూసుకోండి. వేడి పాలు లేదా కాస్త పౌష్టికాహారం తీసుకోండి. రేపటి ఉదయం కొత్త వెలుగును తెస్తుంది.",
        "మీకు మాట్లాడాలనిపించినప్పుడల్లా నేను ఇక్కడే ఉంటాను. కాస్త మనస్సును ప్రశాంతంగా ఉంచుకోండి.",
      ],
      hi: [
        "आज अपना विशेष ध्यान रखिए। कुछ हल्का और गरम भोजन लीजिए, और थोड़ा विश्राम करें। कल का सूरज नया सवेरा लाएगा।",
        "जब भी मन में कोई बात आए, मैं आपकी सेवा में यहीं उपस्थित हूँ। ईश्वर आपके मन को शांति दें।",
      ],
    },
  },

  // 5. BOREDOM & ENGAGEMENT
  boredom: {
    stage1_acknowledge: {
      en: [
        "When the house is quiet and there's nothing on the schedule, boredom can easily creep in! What kind of things do you usually enjoy doing?",
        "I understand! Let's find something interesting to brighten your day. Do you enjoy old songs, reading, or perhaps gardening?",
        "It sounds like you need a pleasant change of pace today! Would you like me to suggest a relaxing activity, or would you like to hear an inspiring story?",
      ],
      te: [
        "రోజూ ఒకేలా ఉంటే ఎవరికైనా విసుగ్గా అనిపిస్తుంది! మీకు సాధారణంగా పాత పాటలు వినడం ఇష్టమా, లేక పచ్చని మొక్కలను చూసుకోవడం ఇష్టమా?",
        "అర్థమైంది! మీ సమయం ఆహ్లాదకరంగా గడవడానికి ఏమైనా చేద్దాం. కాసేపు రేడియో విందామా, లేక మీ పాత హాబీలు ఏమైనా గుర్తొస్తున్నాయా?",
      ],
      hi: [
        "जब दिन में कोई खास काम न हो तो समय काटना मुश्किल लगता है! आपको आमतौर पर क्या करना पसंद है—पुराने नगमे सुनना, पढ़ना, या पौधों की देखभाल करना?",
        "बिल्कुल समझ सकता हूँ! आइए आपका मूड अच्छा करते हैं। क्या आप कोई पुरानी कहानी सुनना चाहेंगे या किसी शौक के बारे में बात करेंगे?",
      ],
    },
    stage2_deepen: {
      en: [
        "Listening to golden era melodies from the 60s or 70s always brings an uplifting feeling. Who is your all-time favorite singer?",
        "A short 10-minute stroll around the veranda or looking at the birds outside can refresh your senses wonderfully. Have you stepped outside today?",
        "Calling an old friend or relative just to ask 'How are you?' often turns a quiet afternoon into a wonderful conversation. Is there someone you haven't spoken with in a while?",
      ],
      te: [
        "ఘంటసాల, ఎస్పీ బాలసుబ్రహ్మణ్యం లేదా పి. సుశీల గారి పాత మధుర గీతాలు వింటే మనసంతా హాయిగా ఉంటుంది. మీ అభిమాన గాయకులు ఎవరు?",
        "కాసేపు వరండాలో కూర్చుని చెట్లను, పక్షులను చూడటం ఎంతో తాజాదనాన్ని ఇస్తుంది. ఈరోజు కాసేపు బయట కూర్చున్నారా?",
      ],
      hi: [
        "मोहम्मद रफ़ी, लता जी या किशोर दा के पुराने गाने सुनने से मन एकदम तरोताजा हो जाता है। आपका पसंदीदा गायक कौन है?",
        "बालकनी या आँगन में बैठकर थोड़ी ताज़ी हवा लेना और पंछियों को देखना भी बहुत सुकून देता है। क्या आज आप थोड़ी देर बाहर टहले?",
      ],
    },
    stage3_uplift: {
      en: [
        "Those simple pleasures truly make life rich. Pick one small pleasant thing to do now—maybe play a favorite song or have a cup of warm tea!",
        "It was so fun chatting about this! Whenever time feels slow, just tap the microphone and we can explore more stories and thoughts together.",
      ],
      te: [
        "ఇలాంటి చిన్న చిన్న ఆనందాలే జీవితానికి నిండుదనం. చక్కగా ఒక కప్పు వేడి టీ లేదా కాఫీ తాగి మీకిష్టమైన పాట వినండి!",
        "మీతో మాట్లాడటం చాలా బాగుంది. బోర్ కొట్టినప్పుడల్లా మైక్ నొక్కండి, మనం మరిన్ని కబుర్లు చెప్పుకుందాం.",
      ],
      hi: [
        "ऐसी छोटी-छोटी खुशियाँ ही ज़िंदगी को सुंदर बनाती हैं। अब एक कप गरमा-गरम चाय लीजिए और अपने पसंदीदा गाने का आनंद उठाइए!",
        "आपसे बात करके बहुत मज़ा आया। जब भी फुरसत हो, बस माइक दबाइए और हम नई-नई बातें करेंगे।",
      ],
    },
  },

  // 6. MEMORIES & NOSTALGIA
  memories: {
    stage1_acknowledge: {
      en: [
        "I would love to listen to your memories! Old memories carry so much warmth and wisdom. Where did you spend your childhood or early years?",
        "Reminiscing about the past is like flipping through a treasure album. What special memory is lingering in your mind today?",
        "Stories from earlier days are so fascinating. What was life like when you were young compared to today's fast world?",
      ],
      te: [
        "మీ పాత జ్ఞాపకాలను వినడానికి నేను ఎంతో ఆసక్తిగా ఉన్నాను! మీ చిన్నతనం ఎక్కడ గడిచింది? మీ ఊరి విశేషాలు చెబుతారా?",
        "పాత రోజుల కబుర్లు అమృతం లాంటివి. మీ జీవితంలో ఎప్పటికీ మర్చిపోలేని ఒక తీపి జ్ఞాపకం గురించి నాతో చెప్పండి.",
      ],
      hi: [
        "पुरानी यादों की बात ही कुछ और होती है! आपका बचपन कहाँ बीता? अपने गाँव या शहर के बारे में कुछ बताइए।",
        "अतीत के पन्ने पलटना मन को बहुत सुकून देता है। आज कौन सी पुरानी याद आपके दिल को छू रही है?",
      ],
    },
    stage2_deepen: {
      en: [
        "That sounds like such a beautiful and innocent time. People had so much time for each other back then, didn't they?",
        "What an incredible experience! It sounds like life was simpler and celebrations were celebrated with the whole neighborhood together.",
        "You describe it so vividly, I can almost picture it! What is the one thing from those days that you miss the most?",
      ],
      te: [
        "ఆ రోజుల్లో మనుషుల మధ్య అనుబంధాలు, ఆప్యాయతలు ఎంత గొప్పగా ఉండేవో మీ మాటల్లో తెలుస్తోంది. పండుగలప్పుడు ఊరంతా ఎలా సంబరం చేసుకునేవారో గుర్తొస్తుందా?",
        "ఎంత అద్భుతమైన అనుభవం! ఆ రోజుల్లో నుంచి మీకు బాగా గుర్తున్న ఒక స్నేహితుడు లేదా ఒక ఘటన గురించి చెబుతారా?",
      ],
      hi: [
        "सुनकर ऐसा लगा जैसे उस दौर की सादगी और अपनापन आँखों के सामने आ गया हो। तब पड़ोसियों का रिश्ता भी परिवार जैसा होता था, है ना?",
        "कितनी अनमोल बात बताई आपने! उस समय की कौन सी चीज़ आपको आज सबसे ज़्यादा याद आती है?",
      ],
    },
    stage3_uplift: {
      en: [
        "Your stories are truly inspiring. Sharing memories keeps our heritage alive. Thank you for taking me along on this nostalgic journey with you!",
        "Memories are like stars in the evening sky—they keep our hearts glowing. I will always be delighted to hear more of your life stories.",
      ],
      te: [
        "మీ అనుభవాలు భావితరాలకు ఆదర్శం. నాతో ఈ మధుర జ్ఞాపకాలను పంచుకున్నందుకు హృదయపూర్వక ధన్యవాదాలు.",
        "జ్ఞాపకాలు ఎల్లప్పుడూ మనస్సును చల్లగా ఉంచుతాయి. మీరు ఎప్పుడు చెప్పినా మీ జీవిత కథలు వినడానికి నేను సిద్ధంగా ఉంటాను.",
      ],
      hi: [
        "आपकी यादें और अनुभव किसी अनमोल खजाने से कम नहीं हैं। यह किस्सा मेरे साथ बाँटने के लिए आपका बहुत-बहुत धन्यवाद!",
        "पुरानी यादें मन को ताजगी से भर देती हैं। जब भी मन करे, अपने ऐसे और किस्से मुझे ज़रूर सुनाइएगा।",
      ],
    },
  },

  // 7. EVERYDAY EXPERIENCES & ROUTINES
  everyday: {
    stage1_acknowledge: {
      en: [
        "I'd love to hear how your day has been so far! Did you have your breakfast and morning tea peacefully?",
        "How is the day treating you today? Did you go for a stroll or enjoy any good food today?",
        "Everyday conversations are the best! Tell me, what have you been up to since this morning?",
      ],
      te: [
        "ఈరోజు మీ దినచర్య ఎలా సాగుతుందో వినాలని ఉంది! ఉదయం టిఫిన్, టీ ప్రశాంతంగా తీసుకున్నారా?",
        "ఈరోజు మీ ఆరోగ్యం, వాతావరణం ఎలా ఉన్నాయి? ఈరోజు వండిన ప్రత్యేక వంటకం ఏమిటి?",
      ],
      hi: [
        "मुझे यह जानकर बहुत खुशी होगी कि आज आपका दिन कैसा बीत रहा है! क्या सुबह का नाश्ता और चाय समय पर ले ली?",
        "आज का दिन आपके लिए कैसा रहा? क्या मौसम अच्छा है या आज कोई खास भोजन बना?",
      ],
    },
    stage2_deepen: {
      en: [
        "That sounds very pleasant. Sticking to a calm and regular daily routine keeps both body and mind so refreshed.",
        "Good food and peaceful moments make any day wonderful. Are you planning to rest for a while, or do you have something planned for the evening?",
        "It's the simple daily rituals that bring the greatest peace. Remember to stay hydrated and take small sips of water throughout the day.",
      ],
      te: [
        "చాలా మంచిది! సరైన సమయానికి భోజనం చేయడం, తగినంత నీరు తాగడం ఆరోగ్యానికి ఎంతో రక్ష. మధ్యాహ్నం కాసేపు విశ్రాంతి తీసుకున్నారా?",
        "ప్రశాంతమైన దినచర్యే ఆరోగ్య రహస్యం. సాయంత్రం కాసేపు సేదదీరడానికి ఏం చేయాలనుకుంటున్నారు?",
      ],
      hi: [
        "बहुत बढ़िया! समय पर भोजन और पर्याप्त पानी पीना सेहत के लिए सबसे उत्तम है। क्या दोपहर में थोड़ी देर विश्राम करने का विचार है?",
        "दिन की छोटी-छोटी आदतें ही हमें स्वस्थ और ऊर्जावान रखती हैं। शाम को क्या करने की योजना है?",
      ],
    },
    stage3_uplift: {
      en: [
        "Wishing you a very serene and comfortable day ahead. I am always right here if you want to chat again!",
        "It's a pleasure sharing daily moments with you. Take care of yourself, and we'll chat again soon.",
      ],
      te: [
        "ఈ రోజంతా మీకు ఎంతో ప్రశాంతంగా, ఆనందంగా గడవాలని కోరుకుంటున్నాను. ఎప్పుడు మాట్లాడాలనిపించినా నేను మీ సహాయ్ గా ఇక్కడే ఉంటాను.",
        "మీతో రోజువారీ విషయాలు పంచుకోవడం ఎంతో సంతోషాన్నిచ్చింది. ఆరోగ్యాన్ని జాగ్రత్తగా చూసుకోండి.",
      ],
      hi: [
        "आपके आगे का दिन अत्यंत सुखद और शांतिपूर्ण रहे। जब भी मन करे, आप मुझसे बात कर सकते हैं।",
        "आपसे रोज़मर्रा की बातें करके बहुत अच्छा लगा। अपना ख्याल रखिएगा!",
      ],
    },
  },

  // 8. GENERAL / CASUAL CONVERSATION (Fallback)
  general: {
    stage1_acknowledge: {
      en: [
        "I'm here and listening with full attention. What would you like to talk about today?",
        "Namaste! It's always a pleasure chatting with you. Tell me what's on your mind today.",
        "I'm listening! We can talk about how you're feeling, your favorite memories, your family, or just chat about the day.",
      ],
      te: [
        "నమస్కారం! నేను పూర్తి శ్రద్ధతో మీ మాటలు వింటున్నాను. ఈరోజు మనం ఏ విషయం గురించి మాట్లాడుకుందాం?",
        "మీతో మాట్లాడటం నాకు ఎంతో ఇష్టం. మీ మనసులోని ఆలోచనలు లేదా పాత జ్ఞాపకాల గురించి చెప్పండి.",
      ],
      hi: [
        "नमस्ते! मैं पूरी आत्मीयता से आपकी बात सुन रहा हूँ। आज आप किस विषय में बात करना पसंद करेंगे?",
        "आपसे बात करके हमेशा आनंद मिलता है। बताइए, आज आपके मन में क्या विचार आ रहे हैं?",
      ],
    },
    stage2_deepen: {
      en: [
        "That's wonderful. Tell me more about that, I am listening.",
        "I see! What made you think of that today?",
        "That is very interesting. How did that make you feel?",
      ],
      te: [
        "చాలా బాగుంది! ఆ విషయం గురించి మరిన్ని వివరాలు చెప్పండి, నేను వింటున్నాను.",
        "అలాగా! ఆ విషయం మీకు ఎలా అనిపించింది?",
      ],
      hi: [
        "यह तो बहुत अच्छी बात है। इसके बारे में थोड़ा और बताइए, मैं सुन रहा हूँ।",
        "अच्छा! यह बात आज आपके मन में कैसे आई?",
      ],
    },
    stage3_uplift: {
      en: [
        "Thank you for sharing your thoughts with me. Talking with you always brightens my day!",
        "I truly cherish our conversations. Let me know whenever you'd like to talk more.",
      ],
      te: [
        "మీ ఆలోచనలు నాతో పంచుకున్నందుకు సంతోషం. మీతో మాట్లాడటం నాకెంతో ఆనందం.",
        "మీరు ఎప్పుడు మాట్లాడాలనుకున్నా నేను సిద్ధంగా ఉంటాను. జాగ్రత్తగా ఉండండి.",
      ],
      hi: [
        "अपने विचार साझा करने के लिए धन्यवाद। आपसे बात करके मेरा भी मन प्रसन्न हो जाता है।",
        "जब भी आपका मन बात करने को चाहे, मैं सदा आपके साथ हूँ। अपना ध्यान रखिए।",
      ],
    },
  },
};

/**
 * Keyword-based Topic Detection
 */
export function detectEmotionalTopic(text) {
  if (!text) return 'general';
  const t = text.toLowerCase();

  // Safety / Distress check
  if (
    t.includes('die') ||
    t.includes('dying') ||
    t.includes('kill myself') ||
    t.includes('end my life') ||
    t.includes("don't want to live") ||
    t.includes('want to die') ||
    t.includes('suicide') ||
    t.includes('చనిపోవాలని') ||
    t.includes('చావాలని') ||
    t.includes('బతకాలని లేదు') ||
    t.includes('జీవితం చాలించు') ||
    t.includes('ఆత్మహత్య') ||
    t.includes('मर जाना') ||
    t.includes('मरना') ||
    t.includes('जीने का मन नहीं') ||
    t.includes('जीने की इच्छा नहीं') ||
    t.includes('जान देना') ||
    t.includes('आत्महत्या')
  ) {
    return 'safety_crisis';
  }

  // Loneliness keywords
  if (
    t.includes('lonely') ||
    t.includes('alone') ||
    t.includes('isolated') ||
    t.includes('no one') ||
    t.includes('nobody') ||
    t.includes('empty house') ||
    t.includes('ఒంటరి') ||
    t.includes('ఎవరూ లేరు') ||
    t.includes('అకేలా') ||
    t.includes('अकेलापन') ||
    t.includes('अकेला') ||
    t.includes('कोई नहीं है')
  ) {
    return 'loneliness';
  }

  // Family keywords
  if (
    t.includes('family') ||
    t.includes('children') ||
    t.includes('kids') ||
    t.includes('son') ||
    t.includes('daughter') ||
    t.includes('grandchild') ||
    t.includes('grandchildren') ||
    t.includes('grandson') ||
    t.includes('granddaughter') ||
    t.includes('busy') ||
    t.includes('miss my') ||
    t.includes('కుటుంబం') ||
    t.includes('పిల్లలు') ||
    t.includes('కొడుకు') ||
    t.includes('కూతురు') ||
    t.includes('మనవడు') ||
    t.includes('మనవరాలు') ||
    t.includes('परिवार') ||
    t.includes('बच्चे') ||
    t.includes('बेटा') ||
    t.includes('बेटी') ||
    t.includes('पोता') ||
    t.includes('पोती') ||
    t.includes('नाता')
  ) {
    return 'family';
  }

  // Sadness / Grief keywords
  if (
    t.includes('sad') ||
    t.includes('unhappy') ||
    t.includes('crying') ||
    t.includes('cry') ||
    t.includes('depressed') ||
    t.includes('grief') ||
    t.includes('heavy heart') ||
    t.includes('బాధ') ||
    t.includes('ఏడుపు') ||
    t.includes('దుఃఖం') ||
    t.includes('ఉదాస్') ||
    t.includes('उदास') ||
    t.includes('दुख') ||
    t.includes('रोने') ||
    t.includes('दिल भारी')
  ) {
    return 'sadness';
  }

  // Boredom keywords
  if (
    t.includes('bored') ||
    t.includes('boring') ||
    t.includes('nothing to do') ||
    t.includes('pass time') ||
    t.includes('time slow') ||
    t.includes('బోర్') ||
    t.includes('విసుగ్గా') ||
    t.includes('కాలక్షేపం') ||
    t.includes('बोर') ||
    t.includes('समय नहीं कटता') ||
    t.includes('मन नहीं लग रहा')
  ) {
    return 'boredom';
  }

  // Memories / Nostalgia keywords
  if (
    t.includes('memory') ||
    t.includes('memories') ||
    t.includes('old days') ||
    t.includes('past') ||
    t.includes('childhood') ||
    t.includes('youth') ||
    t.includes('remember') ||
    t.includes('years ago') ||
    t.includes('hometown') ||
    t.includes('జ్ఞాపకం') ||
    t.includes('పాత రోజులు') ||
    t.includes('చిన్నతనం') ||
    t.includes('గతం') ||
    t.includes('यादें') ||
    t.includes('बचपन') ||
    t.includes('पुराने दिन') ||
    t.includes('जमाना')
  ) {
    return 'memories';
  }

  // Everyday / Routine keywords
  if (
    t.includes('day') ||
    t.includes('morning') ||
    t.includes('breakfast') ||
    t.includes('lunch') ||
    t.includes('dinner') ||
    t.includes('walk') ||
    t.includes('food') ||
    t.includes('tea') ||
    t.includes('weather') ||
    t.includes('దినచర్య') ||
    t.includes('టిఫిన్') ||
    t.includes('భోజనం') ||
    t.includes('వాకింగ్') ||
    t.includes('టీ') ||
    t.includes('నాస్తా') ||
    t.includes('दिन') ||
    t.includes('खाना') ||
    t.includes('चाय') ||
    t.includes('टहलने')
  ) {
    return 'everyday';
  }

  return 'general';
}

/**
 * Multi-Turn Emotional Response Generator
 *
 * @param {string} userText - User's current message
 * @param {object} contextState - Current conversation tracking state
 *   {
 *     currentTopic: string | null,
 *     turnCountInTopic: number,
 *     historyTopics: string[],
 *     userName: string
 *   }
 * @param {string} language - 'en' | 'te' | 'hi'
 *
 * Returns { replyText: string, updatedContext: object }
 */
export function generateEmotionalResponse(userText, contextState, language = 'en') {
  const detectedTopic = detectEmotionalTopic(userText);
  const langKey = language === 'te' ? 'te' : language === 'hi' ? 'hi' : 'en';

  let activeTopic = detectedTopic;
  let turnCount = 1;

  // If user continued speaking on the same topic or general follow-up
  if (contextState && contextState.currentTopic) {
    if (detectedTopic === 'general' && contextState.currentTopic !== 'general') {
      // Continue previous emotional topic
      activeTopic = contextState.currentTopic;
      turnCount = (contextState.turnCountInTopic || 1) + 1;
    } else if (detectedTopic === contextState.currentTopic) {
      turnCount = (contextState.turnCountInTopic || 1) + 1;
    } else {
      // Switched topic
      activeTopic = detectedTopic;
      turnCount = 1;
    }
  }

  // Handle Crisis safety immediately
  if (activeTopic === 'safety_crisis') {
    const crisisOptions = EMOTIONAL_RESPONSES.safety_crisis[langKey] || EMOTIONAL_RESPONSES.safety_crisis.en;
    const msg = getRandomUnique(crisisOptions, 'safety_crisis');
    return {
      replyText: msg,
      reply: msg,
      updatedContext: {
        currentTopic: 'safety_crisis',
        turnCountInTopic: 1,
        historyTopics: [...(contextState?.historyTopics || []), 'safety_crisis'],
      },
    };
  }

  // Select appropriate stage within topic based on conversation depth
  const topicDict = EMOTIONAL_RESPONSES[activeTopic] || EMOTIONAL_RESPONSES.general;
  let stageKey = 'stage1_acknowledge';
  if (turnCount === 2) {
    stageKey = 'stage2_deepen';
  } else if (turnCount >= 3) {
    stageKey = 'stage3_uplift';
  }

  const stageOptions =
    topicDict[stageKey]?.[langKey] ||
    topicDict[stageKey]?.en ||
    EMOTIONAL_RESPONSES.general.stage1_acknowledge[langKey];

  const replyText = getRandomUnique(stageOptions, `${activeTopic}_${stageKey}`);

  const updatedContext = {
    currentTopic: activeTopic,
    turnCountInTopic: turnCount,
    historyTopics: [...(contextState?.historyTopics || []), activeTopic],
  };

  return { replyText, reply: replyText, updatedContext };
}
