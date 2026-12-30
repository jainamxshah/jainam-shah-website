/* What the assistant can say and understand in English, Hindi and Gujarati */
const LANG = { en: 'English', hi: 'Hindi', gu: 'Gujarati' };
const digits = s => s.replace(/[०-९]/g, d => d.charCodeAt(0) - 0x966).replace(/[૦-૯]/g, d => d.charCodeAt(0) - 0xae6);
const norm = s => digits(String(s)).normalize('NFD').replace(/[\u093c\u0300-\u036f]/g, '').normalize('NFC').toLowerCase().replace(/ँ/g, 'ं').replace(/ન્ટ/g, 'ન્ટ').replace(/(\d)\.(\d)/g, '$1:$2').replace(/[^\p{L}\p{M}\p{N}:\/]+/gu, ' ').trim();
/* "word|two words|stem*" */
const has = (t, list) => list.split('|').some(w => { w = w.trim(); const stem = w.endsWith('*'); w = norm(w); return w && (` ${t} `).includes(stem ? ` ${w}` : ` ${w} `); });

const W = {
  yes: 'yes|yeah|yep|sure|ok|okay|correct|right|please do|book it|haan|ha|ji|theek hai|sahi|हाँ|हां|जी|ठीक है|सही|कर दीजिए|હા|બરાબર|ઠીક છે|કરી દો|barabar',
  no: 'no|not correct|not right|wrong|गलत|ખોટું|nope|nothing|not that|nahi|nahin|na|नहीं|बस|ना|ના|નહીં|નથી|બસ',
  thanks: 'thank you|thanks|bye|that is all|that s all|dhanyavaad|shukriya|धन्यवाद|शुक्रिया|આભાર|આવજો|aabhar',
  person: '0|person|human|receptionist|staff|operator|speak to someone|talk to someone|front desk|insaan|kisi se baat|इंसान|किसी से बात|स्टाफ|रिसेप्शन|માણસ|કોઈ સાથે વાત|સ્ટાફ|રિસેપ્શન|koi sathe vaat',
  cancel: 'cancel*|रद्द|कैंसल|कैंसिल|રદ|કેન્સલ', move: 'move|change my|reschedule|shift|postpone|badal*|बदल*|आगे बढ़ा*|બદલ*|ફેરવ*',
  book: 'book*|appointment*|a visit|see the dentist|see a doctor|dikhana|अपॉइंटमेंट*|अपॉइंटमेन्ट|दिखाना|एपॉइंटमेंट|એપોઇન્ટમેન્ટ*|અપોઇન્ટમેન્ટ*|બતાવવું|karwana hai|karavvu',
  message: 'message|संदेश|मैसेज|સંદેશ*|મેસેજ', wrong: 'wrong number|galat number|गलत नंबर|रॉन्ग नंबर|ખોટો નંબર|રોંગ નંબર',
  advice: 'medicine|tablet*|painkiller*|antibiotic*|is it serious|should i take|which drug|dawa*|दवा*|गोली|દવા*|ગોળી', family: 'husband|wife|son|daughter|mother|father|spouse|friend|pati|patni|पति|पत्नी|बेटे|बेटी|પતિ|પત્ની',
  asking: 'does|did|has|is my|coming|was|kya|क्या|છે કે|શું', wanting: 'book|want|need|like|chahiye|चाहिए|જોઈએ|છે મારે|move|cancel',
  fee: 'fee|fees|cost*|charge*|price*|how much|kitna|kitne ka|कितना|कितने का|खर्च|फीस|ખર્ચ|કેટલા*|ફી',
  question: 'what|when|where|how|which|do you|are you|is there|can i|kya|kahan|kab|kitn*|क्या|कहाँ|कब|कित*|શું|ક્યાં|ક્યારે|કેટલ*', other: 'other|another|different|neither|later|doosra time|कोई और|और समय|दूसरा समय|બીજો સમય|બીજું',
  first: 'first|1|pehla|पहला|पहले वाला|પહેલો|પહેલું|earlier', second: 'second|2|doosra|दूसरा|બીજો|the later', repeat: 'repeat|say again|pardon|phir se|फिर से|दोबारा|ફરીથી|ફરી કહો'
};
const EMERGENCY = { en: ['cannot breathe', "can't breathe", 'trouble breathing', 'chest pain', 'unconscious', 'not waking up', 'bleeding will not stop', "bleeding won't stop", 'bleeding a lot', 'throat is swelling', 'face is swelling fast'], hi: ['सांस नहीं', 'सांस लेने में', 'सीने में दर्द', 'बेहोश', 'खून बंद नहीं', 'saans nahi', 'saans lene me', 'behosh', 'khoon band nahi', 'seene me dard'], gu: ['શ્વાસ નથી', 'શ્વાસ લેવામાં', 'છાતીમાં દુખ', 'બેભાન', 'લોહી બંધ નથી', 'shwas nathi', 'shwas leva', 'lohi bandh nathi', 'bebhan'] };
const SVC_WORDS = { child: 'child|child s|kid|kids|बच्चे*|बच्चा|बच्ची|bachche*|bacche*|બાળક*|balak*', root: 'root canal|rct|रूट कैनाल|રૂટ કેનાલ', braces: 'brace*|aligner*|ब्रेसेस|तार|બ્રેસિસ|તાર', removal: 'remove a tooth|tooth removed|extraction|tooth removal|दांत निकल*|daant nikal*|દાંત કઢ*', clean: 'clean*|scaling|सफाई|safai', check: 'check up|checkup|toothache|pain|hurts|dard|चेकअप|चेक अप|जांच|दर्द|ચેકઅપ|ચેક અપ|તપાસ|દુખ*|dukhe*' };
const DAYW = ['sunday|रविवार|રવિવાર*|ravivar', 'monday|सोमवार|સોમવાર*|somvar', 'tuesday|मंगलवार|મંગળવાર*|mangalvar', 'wednesday|बुधवार|બુધવાર*|budhvar', 'thursday|गुरुवार|ગુરુવાર*|guruvar', 'friday|शुक्रवार|શુક્રવાર*|shukravar', 'saturday|शनिवार|શનિવાર*|shanivar'];
const MONW = ['jan\\S*|जनवरी|જાન્યુઆરી', 'feb\\S*|फरवरी|ફેબ્રુઆરી', 'mar\\S*|मार्च|માર્ચ', 'apr\\S*|अप्रैल|એપ્રિલ', 'may|मई|મે', 'jun\\S*|जून|જૂન', 'jul\\S*|जुलाई|જુલાઈ', 'aug\\S*|अगस्त|ઓગસ્ટ', 'sep\\S*|सितंबर|સપ્ટેમ્બર', 'oct\\S*|अक्टूबर|ઓક્ટોબર', 'nov\\S*|नवंबर|નવેમ્બર', 'dec\\S*|दिसंबर|ડિસેમ્બર'];

const isoOf = (y, m, d) => { const s = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, x = new Date(s + 'T00:00:00Z'); return !isNaN(x) && x.getUTCDate() === +d ? s : null; };
function dayMonth(t) { for (let m = 0; m < 12; m++) { const a = t.match(new RegExp(`(?:^| )(\\d{1,2})(?:st|nd|rd|th)? (?:of )?(?:${norm2(MONW[m])})(?: (\\d{4}))?(?= |$)`)) || t.match(new RegExp(`(?:^| )(?:${norm2(MONW[m])}) (\\d{1,2})(?:st|nd|rd|th)?(?: (\\d{4}))?(?= |$)`)); if (a) return { d: +a[1], m: m + 1, y: a[2] && +a[2] }; } return null; }
const norm2 = s => s.replace(/\u093c/g, '');
function readDate(t) {
  if (has(t, 'day after tomorrow|parso|परसों|પરમ દિવસે|પરમદિવસે|param divse')) return addDays(S.today, 2);
  if (has(t, 'today|aaj|aaje|आज|આજે')) return S.today;
  if (has(t, 'tomorrow|kal|kale|कल|કાલે|આવતીકાલે|આવતી કાલે')) return addDays(S.today, 1);
  for (let i = 0; i < 7; i++) if (has(t, DAYW[i])) { let d = addDays(S.today, 1); while (dow(d) !== i) d = addDays(d, 1); return d; }
  const x = dayMonth(t); if (x) { let y = x.y || +S.today.slice(0, 4), r = isoOf(y, x.m, x.d); if (r && !x.y && r < S.today) r = isoOf(y + 1, x.m, x.d); return r; }
  const n = t.match(/(?:^| )(\d{1,2}) (?:तारीख|તારીખે?|tarikh|tareekh)/); if (n) { for (let i = 0; i < 40; i++) { const d = addDays(S.today, i); if (+d.slice(8) === +n[1]) return d; } }
  return null;
}
const readPart = t => has(t, 'morning|subah|savare|सुबह|સવાર*') ? 'am' : has(t, 'afternoon|dopahar|बपोरे|दोपहर|બપોર*') ? 'noon' : has(t, 'evening|shaam|sham|sanje|शाम|સાંજ*') ? 'pm' : null;
function readTime(t) {
  const a = t.match(/(?:^| )(\d{1,2})(?::(\d\d))? ?(am|pm|a m|p m|baje|बजे|vagye|vage|વાગ્યે|વાગે|o clock)(?= |$)/) || t.match(/(?:^| )(\d{1,2}):(\d\d)(?= |$)/); if (!a) return null;
  let h = +a[1]; const m = +(a[2] || 0), z = (a[3] || '').replace(' ', ''); if (h > 23 || m > 59) return null;
  if (z === 'pm' ? h < 12 : z !== 'am' && h < 8) h += 12; if (z === 'am' && h === 12) h = 0; return h * 60 + m;
}
function readBirth(t) { const a = t.match(/(\d{1,2})[\/ ](\d{1,2})[\/ ](\d{4})/); if (a) return isoOf(a[3], a[2], a[1]); const x = dayMonth(t); return x && x.y ? isoOf(x.y, x.m, x.d) : null; }
const readPhone = t => { const d = t.replace(/\D/g, ''); return d.length === 10 ? d : d.length === 12 && d.startsWith('91') ? d.slice(2) : null; };
const readName = s => String(s).replace(/[.,!?।]/g, ' ').replace(/^\s*(hi|hello|yes|haan|हाँ|હા)\b/i, '').replace(/(my name is|the name is|name is|this is|it is|it's|mera naam|maru naam|मेरा नाम|नाम|મારું નામ|નામ|i am)/gi, ' ').replace(/( hai| che| chhe| है| છે)\s*$/i, '').replace(/\s+/g, ' ').trim();
function heardLang(raw, t) {
  if (/[\u0a80-\u0aff]/.test(raw)) return 'gu'; if (/[\u0900-\u097f]/.test(raw)) return 'hi';
  const n = l => l.split('|').filter(w => ` ${t} `.includes(` ${w} `)).length;
  const h = n('mujhe|hai|nahi|kya|chahiye|kal|mera|meri|aap|haan|baje|karna|ka|ke|ki|ko|baad|subah|shaam|se'), g = n('mare|mane|che|chhe|nathi|shu|kale|tame|joie|savare|sanje|vagye|karavvu|maru|nu|ni'), e = n('i|the|is|my|want|to|for|please|you|can|a|do|would');
  return g >= 2 && g > h ? 'gu' : h >= 2 ? 'hi' : e >= 4 && !h && !g ? 'en' : null;
}
const askedLang = t => has(t, 'hindi|हिंदी|हिन्दी|હિન્દી|હિંદી') ? 'hi' : has(t, 'gujarati|ગુજરાતી|गुजराती') ? 'gu' : has(t, 'english|इंग्लिश|अंग्रेजी|અંગ્રેજી|ઇંગ્લિશ') ? 'en' : null;

/* ---------- speaking dates and times ---------- */
const sayDay = (l, d) => new Intl.DateTimeFormat({ en: 'en-GB', hi: 'hi-IN', gu: 'gu-IN' }[l], { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(d + 'T00:00:00Z'));
const sayTime = (l, m) => { const h = Math.floor(m / 60), s = `${h % 12 || 12}:${String(m % 60).padStart(2, '0')}`; return l === 'en' ? `${s} ${h < 12 ? 'am' : 'pm'}` : l === 'hi' ? `${h < 12 ? 'सुबह' : h < 17 ? 'दोपहर' : 'शाम'} ${s} बजे` : `${h < 12 ? 'સવારે' : h < 17 ? 'બપોરે' : 'સાંજે'} ${s} વાગ્યે`; };
const sayDoc = (l, id) => { const d = doc(id); return l === 'en' ? d.n : d[l]; };
const saySvc = (l, id) => svc(id).say[l];
const saySlot = (l, s) => l === 'en' ? `${sayDay(l, s.date)} at ${sayTime(l, s.start)} with ${sayDoc(l, s.doc)}` : l === 'hi' ? `${sayDay(l, s.date)}, ${sayTime(l, s.start)}, ${sayDoc(l, s.doc)} के साथ` : `${sayDay(l, s.date)}, ${sayTime(l, s.start)}, ${sayDoc(l, s.doc)} સાથે`;
const sayList = (l, a) => a.map(s => saySlot(l, s) + (a.some(x => x.branch !== a[0].branch) ? { en: ` in ${sayBranch(l, s.branch)}`, hi: ` ${sayBranch(l, s.branch)} में`, gu: ` ${sayBranch(l, s.branch)}માં` }[l] : '')).join({ en: ', or ', hi: ', या ', gu: ', અથવા ' }[l]);
const sayBranch = (l, id) => branch(id).say[l];
const four = p => String(p).replace(/\D/g, '').slice(-4).split('').join(' ');

const L = {
  greet: { en: v => v.text, hi: v => v.text, gu: v => v.text },
  rec: { en: () => 'This call is recorded.', hi: () => 'यह कॉल रिकॉर्ड हो रही है।', gu: () => 'આ કૉલ રેકોર્ડ થાય છે.' },
  ask_svc: { en: () => 'What is the visit for? For example, a check-up, cleaning or braces.', hi: () => 'किस लिए आना है? जैसे चेकअप, दाँतों की सफाई या ब्रेसेस।', gu: () => 'શાના માટે આવવું છે? જેમ કે ચેકઅપ, દાંતની સફાઈ અથવા બ્રેસિસ.' },
  ask_planned: { en: v => `The dentist has to plan a ${saySvc('en', v.svc)} first. Has our dentist already planned it with you?`, hi: v => `${saySvc('hi', v.svc)} की योजना पहले डॉक्टर बनाते हैं। क्या हमारे डॉक्टर ने यह पहले से तय किया है?`, gu: v => `${saySvc('gu', v.svc)} પહેલાં ડૉક્ટર નક્કી કરે છે. શું અમારા ડૉક્ટરે તે નક્કી કર્યું છે?` },
  ask_name: { en: () => "What is the patient's full name?", hi: () => 'मरीज़ का पूरा नाम क्या है?', gu: () => 'દર્દીનું પૂરું નામ શું છે?' },
  ask_dob: { en: () => "To keep things private, what is the patient's date of birth?", hi: () => 'जानकारी सुरक्षित रखने के लिए, मरीज़ की जन्म तारीख बताइए।', gu: () => 'માહિતી ખાનગી રાખવા માટે, દર્દીની જન્મ તારીખ જણાવો.' },
  ask_four: { en: () => "What are the last four digits of the patient's phone number?", hi: () => 'मरीज़ के फ़ोन नंबर के आख़िरी चार अंक क्या हैं?', gu: () => 'દર્દીના ફોન નંબરના છેલ્લા ચાર અંક શું છે?' },
  ask_when: { en: () => 'Which day suits you, and morning or evening?', hi: () => 'कौन सा दिन ठीक रहेगा, सुबह या शाम?', gu: () => 'કયો દિવસ અનુકૂળ છે, સવારે કે સાંજે?' },
  checking: { en: v => v.doc ? `I'm checking ${sayDoc('en', v.doc)}'s calendar.` : "I'm checking the calendar.", hi: () => 'कैलेंडर देख रहे हैं।', gu: () => 'કૅલેન્ડર જોઈએ છીએ.' },
  offer: { en: v => `${v.far ? 'Nothing is free at that time. ' : ''}I can offer ${sayList('en', v.slots)}. ${v.slots.length > 1 ? 'Which one?' : 'Does that work?'}`, hi: v => `${v.far ? 'उस समय कुछ खाली नहीं है। ' : ''}${sayList('hi', v.slots)} खाली है। ${v.slots.length > 1 ? 'कौन सा ठीक रहेगा?' : 'क्या यह ठीक है?'}`, gu: v => `${v.far ? 'તે સમયે કંઈ ખાલી નથી. ' : ''}${sayList('gu', v.slots)} ખાલી છે. ${v.slots.length > 1 ? 'કયો સમય ફાવશે?' : 'શું આ ફાવશે?'}` },
  none: { en: () => 'I cannot find a free time in our booking period. Would you like to leave a message for the team?', hi: () => 'अभी कोई खाली समय नहीं मिल रहा। क्या आप टीम के लिए संदेश छोड़ना चाहेंगे?', gu: () => 'અત્યારે કોઈ ખાલી સમય મળતો નથી. શું તમે ટીમ માટે સંદેશ મૂકશો?' },
  stale: { en: v => `I can't see ${sayDoc('en', v.doc)}'s calendar right now, so I won't guess.`, hi: v => `अभी ${sayDoc('hi', v.doc)} का कैलेंडर नहीं दिख रहा, इसलिए अंदाज़ा नहीं लगाएँगे।`, gu: v => `અત્યારે ${sayDoc('gu', v.doc)}નું કૅલેન્ડર દેખાતું નથી, એટલે અંદાજ નહીં લગાવીએ.` },
  confirm: { en: v => `Let me repeat that. ${saySvc('en', v.svc)} for ${v.name}, ${saySlot('en', v.slot)}, at our ${sayBranch('en', v.slot.branch)} clinic. The message goes to the number ending ${four(v.phone)}. Is that correct?`, hi: v => `एक बार दोहरा लेते हैं। ${v.name} के लिए ${saySvc('hi', v.svc)}, ${saySlot('hi', v.slot)}, ${sayBranch('hi', v.slot.branch)} क्लिनिक में। संदेश ${four(v.phone)} वाले नंबर पर जाएगा। क्या यह सही है?`, gu: v => `ફરી કહીએ. ${v.name} માટે ${saySvc('gu', v.svc)}, ${saySlot('gu', v.slot)}, ${sayBranch('gu', v.slot.branch)} ક્લિનિકમાં. સંદેશ ${four(v.phone)} વાળા નંબર પર જશે. શું આ બરાબર છે?` },
  saved: { en: () => 'It is booked, and the details are on their way by message. Is there anything else?', hi: () => 'अपॉइंटमेंट हो गया है और जानकारी संदेश से भेज दी है। और कुछ मदद चाहिए?', gu: () => 'એપોઇન્ટમેન્ટ થઈ ગઈ છે અને વિગતો સંદેશથી મોકલી છે. બીજું કંઈ?' },
  moved: { en: () => 'Your visit is moved. The old time is free again, and we have sent the new details. Is there anything else?', hi: () => 'आपका समय बदल गया है और नई जानकारी भेज दी है। और कुछ?', gu: () => 'તમારો સમય બદલાઈ ગયો છે અને નવી વિગતો મોકલી છે. બીજું કંઈ?' },
  cancelled: { en: () => 'The visit is cancelled. Is there anything else?', hi: () => 'अपॉइंटमेंट रद्द हो गया है। और कुछ?', gu: () => 'એપોઇન્ટમેન્ટ રદ થઈ ગઈ છે. બીજું કંઈ?' },
  taken: { en: () => 'Sorry, that time was just taken.', hi: () => 'माफ़ कीजिए, वह समय अभी भर गया।', gu: () => 'માફ કરશો, તે સમય હમણાં જ ભરાઈ ગયો.' },
  change: { en: () => 'No problem. What should I change?', hi: () => 'कोई बात नहीं। क्या बदलना है?', gu: () => 'વાંધો નહીં. શું બદલવું છે?' },
  visit: { en: v => `Thank you. The next visit is ${saySlot('en', v.slot)}. ${v.want === 'cancel' ? 'Shall I cancel it?' : 'Which new day suits you?'}`, hi: v => `धन्यवाद। अगला अपॉइंटमेंट ${saySlot('hi', v.slot)} है। ${v.want === 'cancel' ? 'क्या इसे रद्द कर दें?' : 'नया दिन कौन सा ठीक रहेगा?'}`, gu: v => `આભાર. આગલી એપોઇન્ટમેન્ટ ${saySlot('gu', v.slot)} છે. ${v.want === 'cancel' ? 'શું તેને રદ કરીએ?' : 'નવો દિવસ કયો ફાવશે?'}` },
  noVisit: { en: () => 'Thank you. I do not see an upcoming visit. Is there anything else?', hi: () => 'धन्यवाद। आगे कोई अपॉइंटमेंट नहीं दिख रहा। और कुछ?', gu: () => 'આભાર. આગળ કોઈ એપોઇન્ટમેન્ટ દેખાતી નથી. બીજું કંઈ?' },
  idFail: { en: () => 'I could not confirm those details. Let us try once more.', hi: () => 'जानकारी की पुष्टि नहीं हो सकी। एक बार फिर कोशिश करते हैं।', gu: () => 'વિગતોની ખાતરી થઈ શકી નથી. ફરી એક વાર પ્રયત્ન કરીએ.' },
  late: { en: () => 'This visit is very soon, so our team has to make that change.', hi: () => 'यह अपॉइंटमेंट बहुत पास है, इसलिए बदलाव हमारी टीम करेगी।', gu: () => 'આ એપોઇન્ટમેન્ટ બહુ નજીક છે, એટલે ફેરફાર અમારી ટીમ કરશે.' },
  person: { en: () => 'I will connect you to our team now. Please stay on the line.', hi: () => 'आपको हमारी टीम से जोड़ रहे हैं। कृपया लाइन पर रहें।', gu: () => 'તમને અમારી ટીમ સાથે જોડીએ છીએ. કૃપા કરીને લાઇન પર રહો.' },
  busy: { en: () => 'Nobody can pick up right now. Our team will call you back on this number. Would you like to add a message?', hi: () => 'अभी कोई फ़ोन नहीं उठा पा रहा। हमारी टीम इसी नंबर पर कॉल करेगी। क्या कोई संदेश जोड़ना है?', gu: () => 'અત્યારે કોઈ ફોન ઉપાડી શકતું નથી. અમારી ટીમ આ જ નંબર પર કૉલ કરશે. શું કોઈ સંદેશ ઉમેરવો છે?' },
  ask_msg: { en: () => 'Please say your message after this.', hi: () => 'कृपया अपना संदेश बताइए।', gu: () => 'કૃપા કરીને તમારો સંદેશ જણાવો.' },
  gotMsg: { en: () => 'Thank you. I have passed your message to the team. Is there anything else?', hi: () => 'धन्यवाद। आपका संदेश टीम को दे दिया है। और कुछ?', gu: () => 'આભાર. તમારો સંદેશ ટીમને આપી દીધો છે. બીજું કંઈ?' },
  emergency: { en: v => v.text, hi: v => v.text, gu: v => v.text },
  emergNo: { en: () => 'Our team is not answering. Please call 112 now. Do not wait for us to call back.', hi: () => 'हमारी टीम फ़ोन नहीं उठा रही। कृपया अभी 112 पर कॉल करें। हमारे कॉल का इंतज़ार न करें।', gu: () => 'અમારી ટીમ ફોન ઉપાડતી નથી. કૃપા કરીને હમણાં જ 112 પર કૉલ કરો. અમારા કૉલની રાહ ન જુઓ.' },
  miss: { en: () => 'Sorry, I did not catch that.', hi: () => 'माफ़ कीजिए, समझ नहीं आया।', gu: () => 'માફ કરશો, સમજાયું નહીં.' },
  help: { en: () => 'I can book, move or cancel a visit, or answer a question. How can I help?', hi: () => 'अपॉइंटमेंट लेना, बदलना या रद्द करना हो, या कोई सवाल हो, तो बताइए।', gu: () => 'એપોઇન્ટમેન્ટ લેવી, બદલવી કે રદ કરવી હોય, અથવા કોઈ પ્રશ્ન હોય તો જણાવો.' },
  silent: { en: () => 'Are you still there?', hi: () => 'क्या आप लाइन पर हैं?', gu: () => 'શું તમે લાઇન પર છો?' },
  advice: { en: () => 'I cannot give medical advice. I can book a visit or connect you to our team. Which would you like?', hi: () => 'हम चिकित्सा सलाह नहीं दे सकते। अपॉइंटमेंट ले सकते हैं या टीम से जोड़ सकते हैं। आप क्या चाहेंगे?', gu: () => 'અમે તબીબી સલાહ આપી શકતા નથી. એપોઇન્ટમેન્ટ લઈ શકીએ અથવા ટીમ સાથે જોડી શકીએ. તમે શું પસંદ કરશો?' },
  privacy: { en: () => 'I cannot say whether anyone is a patient here. If you are calling for yourself, I can help. Is there anything else?', hi: () => 'हम यह नहीं बता सकते कि कोई यहाँ का मरीज़ है या नहीं। अपने लिए कुछ पूछना हो तो बताइए।', gu: () => 'કોઈ અહીંના દર્દી છે કે નહીં તે અમે કહી શકતા નથી. તમારા પોતાના માટે કંઈ હોય તો જણાવો.' },
  unknown: { en: () => 'I do not have an approved answer for that. Would you like to leave a message for the team?', hi: () => 'इसका पक्का जवाब हमारे पास नहीं है। क्या आप टीम के लिए संदेश छोड़ना चाहेंगे?', gu: () => 'આનો પાકો જવાબ અમારી પાસે નથી. શું તમે ટીમ માટે સંદેશ મૂકશો?' },
  answer: { en: v => v.text.en, hi: v => v.text.hi || v.text.en, gu: v => v.text.gu || v.text.en },
  fee: { en: v => { const f = svc(v.svc).fee; return f.type === 'ask' ? `Our team will confirm the fee for ${saySvc('en', v.svc)}.` : `The fee for ${saySvc('en', v.svc)} is ${f.type === 'from' ? 'from ' : ''}${f.amount} rupees.`; }, hi: v => { const f = svc(v.svc).fee; return f.type === 'ask' ? `${saySvc('hi', v.svc)} की फ़ीस हमारी टीम बताएगी।` : `${saySvc('hi', v.svc)} की फ़ीस ${f.amount} रुपये ${f.type === 'from' ? 'से शुरू होती है' : 'है'}।`; }, gu: v => { const f = svc(v.svc).fee; return f.type === 'ask' ? `${saySvc('gu', v.svc)}ની ફી અમારી ટીમ જણાવશે.` : `${saySvc('gu', v.svc)}ની ફી ${f.amount} રૂપિયા${f.type === 'from' ? 'થી શરૂ થાય છે' : ' છે'}.`; } },
  more: { en: () => 'Is there anything else?', hi: () => 'और कुछ मदद चाहिए?', gu: () => 'બીજું કંઈ?' },
  switched: { en: () => 'Sure, let us speak in English.', hi: () => 'ज़रूर, हिंदी में बात करते हैं।', gu: () => 'જરૂર, ગુજરાતીમાં વાત કરીએ.' },
  wrong: { en: () => 'No problem. This is a dental clinic. Goodbye.', hi: () => 'कोई बात नहीं। यह दाँतों का क्लिनिक है। नमस्ते।', gu: () => 'વાંધો નહીં. આ દાંતનું ક્લિનિક છે. આવજો.' },
  callback: { en: () => 'Our team can call you back. What should they know?', hi: () => 'हमारी टीम आपको कॉल कर सकती है। उन्हें क्या बताना है?', gu: () => 'અમારી ટીમ તમને કૉલ કરી શકે છે. તેમને શું જણાવવું છે?' },
  bye: { en: v => `Thank you for calling ${v.clinic}. Goodbye.`, hi: v => `${v.clinic} को कॉल करने के लिए धन्यवाद। नमस्ते।`, gu: v => `${v.clinic}ને કૉલ કરવા બદલ આભાર. આવજો.` }
};

/* Short replies a caller can tap */
const SUGGEST = {
  en: { understand: ['I want to book a check-up', 'I need to move my appointment', 'Cancel my appointment', 'What time do you close?', 'How much is a cleaning?', 'Which painkiller should I take?', 'Is my husband a patient there?', 'I want to speak to a person'], svc: ['Cleaning', 'Check-up', 'Root canal', 'It is for my child'], planned: ['Yes, he planned it', 'No'], when: ['Tomorrow morning', 'Saturday', 'Evening after 5 pm'], confirm: ['Yes, that is correct', 'No, change the day'], cancelok: ['Yes, cancel it', 'No'], msgask: ['Yes', 'No, thank you'], msg: ['Please call me about my bill'], more: ['No, thank you', 'Where can I park?'], change: ['Saturday morning instead', 'Make it a cleaning'], advice: ['Book a check-up', 'Connect me to a person'] },
  hi: { understand: ['मुझे चेकअप के लिए अपॉइंटमेंट चाहिए', 'अपॉइंटमेंट बदलना है', 'अपॉइंटमेंट रद्द करना है', 'क्लिनिक कब खुलता है?', 'सफाई की फीस कितनी है?', 'किसी से बात करनी है'], svc: ['सफाई', 'चेकअप', 'रूट कैनाल', 'बच्चे के लिए'], planned: ['हाँ', 'नहीं'], when: ['कल सुबह', 'शनिवार शाम', 'परसों 11 बजे'], confirm: ['हाँ, सही है', 'नहीं'], cancelok: ['हाँ', 'नहीं'], msgask: ['हाँ', 'नहीं, धन्यवाद'], msg: ['बिल के बारे में कॉल कीजिए'], more: ['नहीं, धन्यवाद', 'पार्किंग कहाँ है?'], change: ['शनिवार सुबह कर दीजिए'], advice: ['चेकअप के लिए अपॉइंटमेंट', 'किसी से बात करनी है'] },
  gu: { understand: ['મારે ચેકઅપ માટે એપોઇન્ટમેન્ટ જોઈએ છે', 'મારે દાંત સાફ કરાવવા છે', 'એપોઇન્ટમેન્ટ બદલવી છે', 'ક્લિનિક ક્યારે ખુલે છે?', 'મારે કોઈ સાથે વાત કરવી છે'], svc: ['ચેકઅપ', 'બ્રેસિસ', 'બાળક માટે'], planned: ['હા', 'ના'], when: ['કાલે સવારે', 'શનિવારે સાંજે'], confirm: ['હા, બરાબર છે', 'ના'], cancelok: ['હા', 'ના'], msgask: ['હા', 'ના, આભાર'], msg: ['બિલ વિશે કૉલ કરજો'], more: ['ના, આભાર', 'પાર્કિંગ ક્યાં છે?'], change: ['શનિવારે સવારે કરો'], advice: ['ચેકઅપ માટે એપોઇન્ટમેન્ટ', 'કોઈ સાથે વાત કરવી છે'] }
};
