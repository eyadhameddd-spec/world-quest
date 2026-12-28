// Hand-curated data layered on top of the `world-countries` package.
// Arabic capital names and landmarks are editorial content: see docs/DATA.md.

export const CAPITALS_AR = `AF:كابل|AO:لواندا|AL:تيرانا|AD:أندورا لا فيلا|AE:أبوظبي|AR:بوينس آيرس|AM:يريفان|AG:سانت جونز|AU:كانبرا|AT:فيينا|AZ:باكو|BI:غيتيغا|BE:بروكسل|BJ:بورتو نوفو|BF:واغادوغو|BD:دكا|BG:صوفيا|BH:المنامة|BS:ناساو|BA:سراييفو|BY:مينسك|BZ:بلموبان|BO:سوكري|BR:برازيليا|BB:بريدجتاون|BN:بندر سري بغاوان|BT:تيمفو|BW:غابورون|CF:بانغي|CA:أوتاوا|CH:برن|CL:سانتياغو|CN:بكين|CI:ياموسوكرو|CM:ياوندي|CD:كينشاسا|CG:برازافيل|CO:بوغوتا|KM:موروني|CV:برايا|CR:سان خوسيه|CU:هافانا|CY:نيقوسيا|CZ:براغ|DE:برلين|DJ:جيبوتي|DM:روسو|DK:كوبنهاغن|DO:سانتو دومينغو|DZ:الجزائر|EC:كيتو|EG:القاهرة|ER:أسمرة|ES:مدريد|EE:تالين|ET:أديس أبابا|FI:هلسنكي|FJ:سوفا|FR:باريس|FM:باليكير|GA:ليبرفيل|GB:لندن|GE:تبليسي|GH:أكرا|GN:كوناكري|GM:بانجول|GW:بيساو|GQ:سيوداد دي لا باز|GR:أثينا|GD:سانت جورجز|GT:مدينة غواتيمالا|GY:جورج تاون|HN:تيغوسيغالبا|HR:زغرب|HT:بورت أو برانس|HU:بودابست|ID:جاكرتا|IN:نيودلهي|IE:دبلن|IR:طهران|IQ:بغداد|IS:ريكيافيك|IL:القدس|IT:روما|JM:كينغستون|JO:عمّان|JP:طوكيو|KZ:أستانا|KE:نيروبي|KG:بيشكيك|KH:بنوم بنه|KI:جنوب تاراوا|KN:باستير|KR:سيول|KW:مدينة الكويت|LA:فيينتيان|LB:بيروت|LR:مونروفيا|LY:طرابلس|LC:كاستريس|LI:فادوز|LK:كولومبو|LS:ماسيرو|LT:فيلنيوس|LU:لوكسمبورغ|LV:ريغا|MA:الرباط|MC:موناكو|MD:كيشيناو|MG:أنتاناناريفو|MV:ماليه|MX:مكسيكو سيتي|MH:ماجورو|MK:سكوبيه|ML:باماكو|MT:فاليتا|MM:نايبيداو|ME:بودغوريتسا|MN:أولان باتور|MZ:مابوتو|MR:نواكشوط|MU:بورت لويس|MW:ليلونغوي|MY:كوالالمبور|NA:ويندهوك|NE:نيامي|NG:أبوجا|NI:ماناغوا|NL:أمستردام|NO:أوسلو|NP:كاتماندو|NR:يارين|NZ:ويلينغتون|OM:مسقط|PK:إسلام آباد|PA:مدينة بنما|PE:ليما|PH:مانيلا|PW:نغيرولمود|PG:بورت مورسبي|PL:وارسو|KP:بيونغ يانغ|PT:لشبونة|PY:أسونسيون|PS:رام الله|QA:الدوحة|RO:بوخارست|RU:موسكو|RW:كيغالي|SA:الرياض|SD:الخرطوم|SN:داكار|SG:سنغافورة|SB:هونيارا|SL:فريتاون|SV:سان سلفادور|SM:سان مارينو|SO:مقديشو|RS:بلغراد|SS:جوبا|ST:ساو تومي|SR:باراماريبو|SK:براتيسلافا|SI:ليوبليانا|SE:ستوكهولم|SZ:مبابان|SC:فيكتوريا|SY:دمشق|TD:نجامينا|TG:لومي|TH:بانكوك|TJ:دوشنبه|TM:عشق آباد|TL:ديلي|TO:نوكو ألوفا|TT:بورت أوف سبين|TN:تونس|TR:أنقرة|TV:فونافوتي|TZ:دودوما|UG:كمبالا|UA:كييف|UY:مونتيفيديو|US:واشنطن العاصمة|UZ:طشقند|VA:مدينة الفاتيكان|VC:كينغستاون|VE:كاراكاس|VN:هانوي|VU:بورت فيلا|WS:أبيا|YE:صنعاء|ZA:بريتوريا|ZM:لوساكا|ZW:هراري`;

export const OVERRIDES = {
  BG: { currencies: ["EUR"] },
  CU: { currencies: ["CUP"] },
  FM: { currencies: ["USD"] },
  KI: { currencies: ["AUD"] },
  TV: { currencies: ["AUD"] },
  SL: { currencies: ["SLE"] },
  ZW: { currencies: ["ZWG", "USD"] },
  PS: { currencies: ["ILS", "JOD"], capital: "Ramallah", note: ["East Jerusalem is claimed as the capital; Ramallah is the administrative centre.", "تُعد القدس الشرقية العاصمة المعلنة، ورام الله المركز الإداري."] },
  IL: { note: ["The status of Jerusalem is internationally disputed.", "وضع القدس محل نزاع دولي."] },
  GQ: { capital: "Ciudad de la Paz", note: ["The capital moved from Malabo in January 2026.", "انتقلت العاصمة من مالابو في يناير 2026."] },
  SZ: { capital: "Mbabane", note: ["Mbabane is the administrative capital; Lobamba is the royal and legislative capital.", "مبابان العاصمة الإدارية، ولوبامبا العاصمة الملكية والتشريعية."] },
  ZA: { capital: "Pretoria", alt: ["Cape Town", "Bloemfontein"], note: ["Three capitals: Pretoria (executive), Cape Town (legislative), Bloemfontein (judicial).", "ثلاث عواصم: بريتوريا (تنفيذية) وكيب تاون (تشريعية) وبلومفونتين (قضائية)."] },
  BO: { alt: ["La Paz"], note: ["Sucre is the constitutional capital; La Paz is the seat of government.", "سوكري العاصمة الدستورية، ولاباز مقر الحكومة."] },
  LK: { note: ["Sri Jayawardenepura Kotte is the legislative capital.", "سري جاياواردنابورا كوتي هي العاصمة التشريعية."], alt: ["Sri Jayawardenepura Kotte"] },
  NR: { note: ["Nauru has no official capital; Yaren is the de facto seat.", "لا توجد عاصمة رسمية لناورو، ويارين هي المقر الفعلي."] },
  MN: { capital: "Ulaanbaatar" },
};

// Contested capitals are never asked in the capital quiz.
export const NO_CAPITAL_QUIZ = ["IL", "PS"];
// Disputed boundaries make these silhouettes ambiguous, so they are not used in the shape quiz.
export const NO_SHAPE_QUIZ = ["IL", "PS", "MA", "SO", "CY", "RS"];

// Familiar countries form the "easy" tier.
export const EASY = "EG SA AE MA DZ NG ZA KE ET CN JP IN KR TR ID TH PK IR IQ FR DE IT ES GB RU GR NL SE NO CH PL PT UA US CA MX BR AR CL CO PE CU AU NZ JM BE AT IE VN QA".split(" ");

// [english, arabic] landmark names, only for countries where they are well established.
export const LANDMARKS = {
  EG: [["Giza pyramids", "أهرامات الجيزة"], ["Karnak Temple", "معبد الكرنك"]],
  SA: [["AlUla (Hegra)", "العلا (الحِجر)"], ["Diriyah", "الدرعية"]],
  JO: [["Petra", "البتراء"], ["Wadi Rum", "وادي رم"]],
  AE: [["Burj Khalifa", "برج خليفة"], ["Sheikh Zayed Grand Mosque", "جامع الشيخ زايد الكبير"]],
  MA: [["Hassan II Mosque", "مسجد الحسن الثاني"]],
  DZ: [["Tassili n'Ajjer", "طاسيلي ناجر"]],
  TN: [["Amphitheatre of El Jem", "مدرج الجم"]],
  IQ: [["Babylon", "بابل"]], LB: [["Baalbek", "بعلبك"]], SY: [["Palmyra", "تدمر"]],
  SD: [["Meroë pyramids", "أهرامات مروي"]], LY: [["Leptis Magna", "لبدة الكبرى"]],
  FR: [["Eiffel Tower", "برج إيفل"], ["Mont-Saint-Michel", "جبل القديس ميشيل"]],
  IT: [["Colosseum", "الكولوسيوم"], ["Leaning Tower of Pisa", "برج بيزا المائل"]],
  ES: [["Alhambra", "قصر الحمراء"], ["Sagrada Família", "كنيسة ساغرادا فاميليا"]],
  GB: [["Stonehenge", "ستونهنج"], ["Big Ben", "ساعة بيغ بن"]],
  DE: [["Brandenburg Gate", "بوابة براندنبورغ"]], GR: [["Acropolis of Athens", "أكروبوليس أثينا"]],
  TR: [["Hagia Sophia", "آيا صوفيا"], ["Cappadocia", "كابادوكيا"]],
  RU: [["Saint Basil's Cathedral", "كاتدرائية القديس باسيل"]],
  CN: [["Great Wall", "سور الصين العظيم"], ["Forbidden City", "المدينة المحرمة"]],
  IN: [["Taj Mahal", "تاج محل"]], JP: [["Mount Fuji", "جبل فوجي"]],
  KH: [["Angkor Wat", "أنغكور وات"]], ID: [["Borobudur", "بوروبودور"]],
  NP: [["Mount Everest (southern side)", "جبل إيفرست (السفح الجنوبي)"]],
  US: [["Statue of Liberty", "تمثال الحرية"], ["Grand Canyon", "الأخدود العظيم"]],
  MX: [["Chichén Itzá", "تشيتشن إيتزا"]], BR: [["Christ the Redeemer", "تمثال المسيح الفادي"]],
  PE: [["Machu Picchu", "ماتشو بيتشو"]], AU: [["Uluru", "أولورو"], ["Sydney Opera House", "دار أوبرا سيدني"]],
  NZ: [["Milford Sound", "ميلفورد ساوند"]], TZ: [["Mount Kilimanjaro", "جبل كليمنجارو"]],
  ZW: [["Victoria Falls", "شلالات فيكتوريا"]], ZM: [["Victoria Falls", "شلالات فيكتوريا"]],
  KE: [["Maasai Mara", "ماساي مارا"]], ET: [["Lalibela churches", "كنائس لاليبيلا"]],
};
