import type { Difficulty, Text } from "@/types";

export interface CuratedQuestion {
  id: string;
  category: "countries" | "languages" | "continents" | "geography" | "landmarks" | "nature";
  difficulty: Difficulty;
  question: Text;
  /** The first option is the correct one; order is shuffled at runtime. */
  options: [Text, Text, Text, Text];
}

type Row = [CuratedQuestion["category"], Difficulty, string, string, string];

// Each option is "English=Arabic", separated by ";". The first is correct.
const ROWS: Row[] = [
  ["continents", "easy", "Which is the largest continent by area?", "ما أكبر القارات مساحة؟", "Asia=آسيا;Africa=أفريقيا;North America=أمريكا الشمالية;Europe=أوروبا"],
  ["continents", "easy", "Which continent has no permanent residents?", "أي قارة ليس لها سكان دائمون؟", "Antarctica=القارة القطبية الجنوبية;Oceania=أوقيانوسيا;Africa=أفريقيا;South America=أمريكا الجنوبية"],
  ["continents", "easy", "Which is the smallest continent by land area?", "ما أصغر القارات مساحة؟", "Oceania (Australia)=أوقيانوسيا (أستراليا);Europe=أوروبا;Antarctica=القارة القطبية الجنوبية;South America=أمريكا الجنوبية"],
  ["continents", "medium", "Which continent has the most sovereign states?", "أي قارة تضم أكبر عدد من الدول المستقلة؟", "Africa=أفريقيا;Asia=آسيا;Europe=أوروبا;North America=أمريكا الشمالية"],
  ["geography", "easy", "Which is the largest ocean?", "ما أكبر المحيطات؟", "Pacific Ocean=المحيط الهادئ;Atlantic Ocean=المحيط الأطلسي;Indian Ocean=المحيط الهندي;Arctic Ocean=المحيط المتجمد الشمالي"],
  ["geography", "easy", "Which canal links the Mediterranean Sea and the Red Sea?", "ما القناة التي تربط البحر المتوسط بالبحر الأحمر؟", "Suez Canal=قناة السويس;Panama Canal=قناة بنما;Kiel Canal=قناة كيل;Corinth Canal=قناة كورنث"],
  ["geography", "medium", "Which strait separates Spain from Morocco?", "ما المضيق الذي يفصل إسبانيا عن المغرب؟", "Strait of Gibraltar=مضيق جبل طارق;Bosporus=البوسفور;Strait of Hormuz=مضيق هرمز;Bab-el-Mandeb=باب المندب"],
  ["geography", "medium", "Which strait separates Yemen from Djibouti?", "ما المضيق الذي يفصل اليمن عن جيبوتي؟", "Bab-el-Mandeb=باب المندب;Strait of Hormuz=مضيق هرمز;Strait of Malacca=مضيق ملقا;Strait of Gibraltar=مضيق جبل طارق"],
  ["geography", "medium", "Which line of latitude is at 0 degrees?", "ما دائرة العرض التي تقع عند صفر درجة؟", "Equator=خط الاستواء;Tropic of Cancer=مدار السرطان;Tropic of Capricorn=مدار الجدي;Arctic Circle=الدائرة القطبية الشمالية"],
  ["geography", "hard", "Which two continents does the Bering Strait separate?", "بين أي قارتين يقع مضيق بيرينغ؟", "Asia and North America=آسيا وأمريكا الشمالية;Europe and Africa=أوروبا وأفريقيا;Asia and Africa=آسيا وأفريقيا;Europe and North America=أوروبا وأمريكا الشمالية"],
  ["countries", "easy", "Which is the largest country by area?", "ما أكبر دولة في العالم مساحة؟", "Russia=روسيا;Canada=كندا;China=الصين;United States=الولايات المتحدة"],
  ["countries", "easy", "Which is the smallest sovereign state by area?", "ما أصغر دولة مستقلة مساحة؟", "Vatican City=مدينة الفاتيكان;Monaco=موناكو;Nauru=ناورو;San Marino=سان مارينو"],
  ["countries", "medium", "Which is the largest country in Africa by area?", "ما أكبر دولة أفريقية مساحة؟", "Algeria=الجزائر;Sudan=السودان;Libya=ليبيا;DR Congo=الكونغو الديمقراطية"],
  ["countries", "medium", "Which country is completely surrounded by South Africa?", "ما الدولة التي تحيط بها جنوب أفريقيا من كل جانب؟", "Lesotho=ليسوتو;Eswatini=إسواتيني;Botswana=بوتسوانا;Namibia=ناميبيا"],
  ["countries", "hard", "Which of these countries is doubly landlocked?", "أي من هذه الدول حبيسة حبسًا مزدوجًا؟", "Uzbekistan=أوزبكستان;Mongolia=منغوليا;Chad=تشاد;Bolivia=بوليفيا"],
  ["languages", "easy", "What is the main official language of Brazil?", "ما اللغة الرسمية الرئيسية في البرازيل؟", "Portuguese=البرتغالية;Spanish=الإسبانية;French=الفرنسية;English=الإنجليزية"],
  ["languages", "medium", "Which of these languages is official in Switzerland?", "أي من هذه اللغات رسمية في سويسرا؟", "Romansh=الرومانشية;Dutch=الهولندية;Danish=الدنماركية;Polish=البولندية"],
  ["languages", "medium", "What is the official language of Iran?", "ما اللغة الرسمية في إيران؟", "Persian=الفارسية;Arabic=العربية;Turkish=التركية;Urdu=الأردية"],
  ["languages", "hard", "Which language is official in Suriname?", "ما اللغة الرسمية في سورينام؟", "Dutch=الهولندية;Spanish=الإسبانية;Portuguese=البرتغالية;French=الفرنسية"],
  ["landmarks", "easy", "In which country are the Giza pyramids?", "في أي دولة تقع أهرامات الجيزة؟", "Egypt=مصر;Sudan=السودان;Mexico=المكسيك;Iraq=العراق"],
  ["landmarks", "easy", "In which country is the Taj Mahal?", "في أي دولة يقع تاج محل؟", "India=الهند;Pakistan=باكستان;Iran=إيران;Bangladesh=بنغلاديش"],
  ["landmarks", "easy", "Petra is in which country?", "في أي دولة تقع البتراء؟", "Jordan=الأردن;Lebanon=لبنان;Saudi Arabia=السعودية;Syria=سوريا"],
  ["landmarks", "medium", "Machu Picchu is in which country?", "في أي دولة تقع ماتشو بيتشو؟", "Peru=بيرو;Chile=تشيلي;Bolivia=بوليفيا;Ecuador=الإكوادور"],
  ["landmarks", "medium", "Angkor Wat is in which country?", "في أي دولة يقع أنغكور وات؟", "Cambodia=كمبوديا;Thailand=تايلاند;Laos=لاوس;Myanmar=ميانمار"],
  ["landmarks", "hard", "Borobudur temple is in which country?", "في أي دولة يقع معبد بوروبودور؟", "Indonesia=إندونيسيا;Malaysia=ماليزيا;Sri Lanka=سريلانكا;Nepal=نيبال"],
  ["landmarks", "hard", "The rock-hewn churches of Lalibela are in which country?", "في أي دولة تقع كنائس لاليبيلا المنحوتة في الصخر؟", "Ethiopia=إثيوبيا;Eritrea=إريتريا;Armenia=أرمينيا;Georgia=جورجيا"],
  ["nature", "easy", "What is the largest hot desert in the world?", "ما أكبر صحراء حارة في العالم؟", "Sahara=الصحراء الكبرى;Arabian Desert=صحراء الربع العربي;Gobi=صحراء غوبي;Kalahari=صحراء كالاهاري"],
  ["nature", "easy", "What is the highest mountain above sea level?", "ما أعلى جبل فوق مستوى سطح البحر؟", "Everest=إيفرست;K2=كي 2;Kilimanjaro=كليمنجارو;Mont Blanc=مون بلان"],
  ["nature", "medium", "What is the deepest lake in the world?", "ما أعمق بحيرة في العالم؟", "Lake Baikal=بحيرة بايكال;Lake Tanganyika=بحيرة تنجانيقا;Lake Superior=بحيرة سوبيريور;Lake Victoria=بحيرة فيكتوريا"],
  ["nature", "medium", "The Great Barrier Reef lies off the coast of which country?", "قبالة سواحل أي دولة يقع الحاجز المرجاني العظيم؟", "Australia=أستراليا;Indonesia=إندونيسيا;Philippines=الفلبين;Mexico=المكسيك"],
  ["nature", "medium", "Which mountain range contains Aconcagua?", "ما السلسلة الجبلية التي تضم قمة أكونكاغوا؟", "Andes=الأنديز;Rockies=روكي;Alps=الألب;Himalayas=الهيمالايا"],
  ["nature", "hard", "The Dead Sea shore is best known as what?", "بماذا يشتهر شاطئ البحر الميت؟", "Lowest land elevation on Earth=أخفض نقطة على اليابسة;Largest lake on Earth=أكبر بحيرة على الأرض;Deepest lake on Earth=أعمق بحيرة على الأرض;Largest river delta=أكبر دلتا نهرية"],
  ["nature", "hard", "Victoria Falls is on which river?", "على أي نهر تقع شلالات فيكتوريا؟", "Zambezi=الزمبيزي;Nile=النيل;Congo=الكونغو;Niger=النيجر"],
];

export const CURATED: CuratedQuestion[] = ROWS.map(([category, difficulty, en, ar, options], i) => ({
  id: `t${i}`,
  category,
  difficulty,
  question: { en, ar },
  options: options.split(";").map((o) => {
    const [oe, oa] = o.split("=");
    return { en: oe, ar: oa };
  }) as CuratedQuestion["options"],
}));
