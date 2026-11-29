export type AssistantIntent =
  | 'pharmacy'
  | 'registration'
  | 'ahead'
  | 'token'
  | 'lab'
  | 'toilet'
  | 'next'
  | 'lift'
  | 'help';

const KEYWORDS: Record<AssistantIntent, Record<string, string[]>> = {
  pharmacy: {
    en: ['pharmacy', 'medicine', 'medicines', 'chemist', 'drug', 'drugs'],
    hi: ['दवा', 'दवाई', 'दवाख़ाना', 'दवाखाना', 'फार्मेसी'],
    pa: ['ਦਵਾਈ', 'ਫਾਰਮੇਸੀ'],
    bn: ['ঔষধ', 'ফার্মেসি'],
    mr: ['औषध', 'फार्मसी'],
    ta: ['மருந்து', 'மருந்தகம்'],
    te: ['మందు', 'ఫార్మసీ'],
  },
  registration: {
    en: ['registration', 'register', 'enroll', 'enrol'],
    hi: ['पंजीकरण', 'रजिस्ट्रेशन', 'नाम लिख'],
    pa: ['ਰਜਿਸਟ੍ਰੇਸ਼ਨ'],
    bn: ['নিবন্ধন', 'রেজিস্ট্রেশন'],
    mr: ['नोंदणी', 'रजिस्ट्रेशन'],
    ta: ['பதிவு'],
    te: ['నమోదు', 'రిజిస్ట్రేషన్'],
  },
  ahead: {
    en: ['ahead', 'how many', 'patients before', 'before me', 'wait', 'position', 'queue'],
    hi: ['आगे', 'कितने', 'मरीज़', 'प्रतीक्षा', 'इंतज़ार', 'बारी'],
    pa: ['ਅੱਗੇ', 'ਕਿੰਨੇ', 'ਉਡੀਕ'],
    bn: ['আগে', 'কত', 'অপেক্ষা'],
    mr: ['पुढे', 'किती', 'प्रतीक्षा'],
    ta: ['முன்னால்', 'எத்தனை', 'காத்திருப்பு'],
    te: ['ముందు', 'ఎంతమంది', 'నిరీక్షణ'],
  },
  token: {
    en: ['token', 'token number', 'my number', 'ticket'],
    hi: ['टोकन', 'नंबर', 'संख्या'],
    pa: ['ਟੋਕਨ', 'ਨੰਬਰ'],
    bn: ['টোকেন', 'নম্বর'],
    mr: ['टोकन', 'नंबर'],
    ta: ['டோக்கன்', 'எண்'],
    te: ['టోకెన్', 'నంబర్'],
  },
  lab: {
    en: ['lab', 'laboratory', 'pathology', 'blood', 'sample', 'test', 'xray', 'x-ray', 'radiology'],
    hi: ['लैब', 'प्रयोगशाला', 'जाँच', 'रक्त', 'एक्स-रे'],
    pa: ['ਲੈਬ', 'ਪ੍ਰਯੋਗਸ਼ਾਲਾ'],
    bn: ['ল্যাব', 'পরীক্ষাগার'],
    mr: ['लॅब', 'प्रयोगशाळा'],
    ta: ['ஆய்வகம்', 'லேப்'],
    te: ['ల్యాబ్', 'ప్రయోగశాల'],
  },
  toilet: {
    en: ['toilet', 'toilets', 'washroom', 'restroom', 'bathroom', 'lavatory'],
    hi: ['शौचालय', 'टॉयलेट', 'शौच'],
    pa: ['ਪਖਾਨਾ', 'ਟਾਇਲਟ'],
    bn: ['শৌচাগার', 'টয়লেট'],
    mr: ['शौचालय', 'टॉयलेट'],
    ta: ['கழிப்பறை'],
    te: ['మరుగుదొడ్డి', 'టాయిలెట్'],
  },
  next: {
    en: ['next', 'next stop', 'where do i go', 'where should i go', 'go now'],
    hi: ['अगला', 'अगला पड़ाव', 'कहाँ जाऊँ'],
    pa: ['ਅਗਲਾ', 'ਕਿੱਥੇ ਜਾਵਾਂ'],
    bn: ['পরবর্তী', 'কোথায় যাব'],
    mr: ['पुढील', 'कुठे जाऊ'],
    ta: ['அடுத்து', 'எங்கு செல்வது'],
    te: ['తదుపరి', 'ఎక్కడికి వెళ్లాలి'],
  },
  lift: {
    en: ['lift', 'elevator', 'lifts'],
    hi: ['लिफ्ट', 'लिफ़्ट'],
    pa: ['ਲਿਫਟ'],
    bn: ['লিফট'],
    mr: ['लिफ्ट'],
    ta: ['மின்தூக்கி', 'லிப்ட்'],
    te: ['లిఫ్ట్'],
  },
  help: {
    en: ['help', 'help desk', 'assistance', 'information'],
    hi: ['मदद', 'सहायता', 'हेल्प डेस्क'],
    pa: ['ਮਦਦ', 'ਸਹਾਇਤਾ'],
    bn: ['সাহায্য', 'সহায়তা'],
    mr: ['मदत', 'सहाय्य'],
    ta: ['உதவி'],
    te: ['సహాయం'],
  },
};

const ORDER: AssistantIntent[] = [
  'pharmacy',
  'registration',
  'token',
  'ahead',
  'lab',
  'toilet',
  'lift',
  'next',
  'help',
];

export function matchIntent(text: string, lang: string): AssistantIntent | null {
  const lower = text.toLowerCase();
  for (const intent of ORDER) {
    const words = KEYWORDS[intent];
    const candidates = [...(words.en ?? []), ...(words[lang] ?? [])];
    if (candidates.some((w) => lower.includes(w.toLowerCase()))) {
      return intent;
    }
  }
  return null;
}
