import { LangCode } from './translations';

type PhraseLang = Exclude<LangCode, 'en'>;

const UNIT_WORDS: Record<
  'hrs' | 'hours' | 'hour' | 'pts' | 'points' | 'ac' | 'kmAway' | 'within' | 'under' | 'now' | 'feels' | 'updated' | 'of' | 'dry48h' | 'within48h' | 'maxProb' | 'rainWindow' | 'priorityBonus' | 'aiDecision' | 'dispatchProb' | 'dispatch' | 'km' | 'kmh' | 'autoCalc',
  Record<PhraseLang, string>
> = {
  hrs: {
    hi: 'घंटे', kn: 'ಗಂಟೆ', te: 'గం.', ta: 'மணி', ml: 'മണി', mr: 'तास',
    gu: 'કલાક', bn: 'ঘণ্টা', pa: 'ਘੰਟੇ', or: 'ଘଣ୍ଟା', as: 'ঘণ্টা', ur: 'گھنٹے',
  },
  hours: {
    hi: 'घंटे', kn: 'ಗಂಟೆಗಳು', te: 'గంటలు', ta: 'மணிநேரம்', ml: 'മണിക്കൂർ', mr: 'तास',
    gu: 'કલાક', bn: 'ঘণ্টা', pa: 'ਘੰਟੇ', or: 'ଘଣ୍ଟା', as: 'ঘণ্টা', ur: 'گھنٹے',
  },
  hour: {
    hi: 'घंटा', kn: 'ಗಂಟೆ', te: 'గంట', ta: 'மணி', ml: 'മണിക്കൂർ', mr: 'तास',
    gu: 'કલાક', bn: 'ঘণ্টা', pa: 'ਘੰਟਾ', or: 'ଘଣ୍ଟା', as: 'ঘণ্টা', ur: 'گھنٹہ',
  },
  pts: {
    hi: 'अंक', kn: 'ಅಂಕಗಳು', te: 'పాయింట్లు', ta: 'புள்ளிகள்', ml: 'പോയിന്റ്', mr: 'गुण',
    gu: 'પોઇન્ટ', bn: 'পয়েন্ট', pa: 'ਅੰਕ', or: 'ପଏଣ୍ଟ', as: 'পইণ্ট', ur: 'پوائنٹس',
  },
  points: {
    hi: 'अंक', kn: 'ಅಂಕಗಳು', te: 'పాయింట్లు', ta: 'புள்ளிகள்', ml: 'പോയിന്റുകൾ', mr: 'गुण',
    gu: 'પોઇન્ટ્સ', bn: 'পয়েন্ট', pa: 'ਅੰਕ', or: 'ପଏଣ୍ଟ', as: 'পইণ্ট', ur: 'پوائنٹس',
  },
  ac: {
    hi: 'एकड़', kn: 'ಎಕರೆ', te: 'ఎకరాలు', ta: 'ஏக்கர்', ml: 'ഏക്കർ', mr: 'एकर',
    gu: 'એકર', bn: 'একর', pa: 'ਏਕੜ', or: 'ଏକର', as: 'একৰ', ur: 'ایکڑ',
  },
  kmAway: {
    hi: 'किमी दूर', kn: 'ಕಿ.ಮೀ ದೂರ', te: 'కి.మీ దూరంలో', ta: 'கி.மீ தொலைவு', ml: 'കി.മീ അകലെ', mr: 'किमी दूर',
    gu: 'કિમી દૂર', bn: 'কিমি দূরে', pa: 'ਕਿ.ਮੀ. ਦੂਰ', or: 'କି.ମି. ଦୂର', as: 'কি.মি. দূৰ', ur: 'کلومیٹر دور',
  },
  within: {
    hi: 'के भीतर', kn: 'ಒಳಗೆ', te: 'లోపు', ta: 'உள்', ml: 'ഉള്ളിൽ', mr: 'आत',
    gu: 'અંદર', bn: 'মধ্যে', pa: 'ਅੰਦਰ', or: 'ଭିତରେ', as: 'ভিতৰত', ur: 'اندر',
  },
  under: {
    hi: 'से कम', kn: 'ಕಿಂತ ಕಡಿಮೆ', te: 'లోపు', ta: 'கீழ்', ml: 'താഴെ', mr: 'खाली',
    gu: 'ઓછું', bn: 'কম', pa: 'ਘੱਟ', or: 'ତଳେ', as: 'তলত', ur: 'کم',
  },
  now: {
    hi: 'अभी', kn: 'ಈಗ', te: 'ఇప్పుడు', ta: 'இப்போது', ml: 'ഇപ്പോൾ', mr: 'आता',
    gu: 'હવે', bn: 'এখন', pa: 'ਹੁਣ', or: 'ଏବେ', as: 'এতিয়া', ur: 'ابھی',
  },
  feels: {
    hi: 'अनुभव', kn: 'ಅನುಭವ', te: 'అనిపించేది', ta: 'உணர்வு', ml: 'അനുഭവപ്പെടുന്നത്', mr: 'जाणवणारे',
    gu: 'અનુભવ', bn: 'অনুভূত', pa: 'ਮਹਿਸੂਸ', or: 'ଅନୁଭବ', as: 'অনুভৱ', ur: 'محسوس',
  },
  updated: {
    hi: 'अपडेट:', kn: 'ನವೀಕರಿಸಲಾಗಿದೆ:', te: 'నవీకరించబడింది:', ta: 'புதுப்பிப்பு:', ml: 'പുതുക്കിയത്:', mr: 'अपडेट:',
    gu: 'અપડેટ:', bn: 'আপডেট:', pa: 'ਅੱਪਡੇਟ:', or: 'ଅପଡେଟ୍:', as: 'আপডেট:', ur: 'اپ ڈیٹ:',
  },
  of: {
    hi: 'में से', kn: 'ರಲ್ಲಿ', te: 'లో', ta: 'இல்', ml: '-ൽ', mr: 'पैकी',
    gu: 'માંથી', bn: 'এর মধ্যে', pa: 'ਵਿੱਚੋਂ', or: 'ମଧ୍ୟରୁ', as: 'ৰ ভিতৰত', ur: 'میں سے',
  },
  dry48h: {
    hi: '48 घंटे शुष्क', kn: '48 ಗಂಟೆ ಒಣ ಹವೆ', te: '48 గం. పొడి వాతావరణం', ta: '48 மணி வறண்ட', ml: '48 മണിക്കൂർ വരണ്ട', mr: '48 तास कोरडे',
    gu: '48 કલાક સૂકું', bn: '৪৮ ঘণ্টা শুষ্ক', pa: '48 ਘੰਟੇ ਖੁਸ਼ਕ', or: '୪୮ ଘଣ୍ଟା ଶୁଖିଲା', as: '৪৮ ঘণ্টা শুকান', ur: '48 گھنٹے خشک',
  },
  within48h: {
    hi: '48 घंटे में', kn: '48 ಗಂಟೆಗಳಲ್ಲಿ', te: '48 గం. లోపు', ta: '48 மணிக்குள்', ml: '48 മണിക്കൂറിനുള്ളിൽ', mr: '48 तासांत',
    gu: '48 કલાકમાં', bn: '৪৮ ঘণ্টার মধ্যে', pa: '48 ਘੰਟਿਆਂ ਵਿੱਚ', or: '୪୮ ଘଣ୍ଟା ମଧ୍ୟରେ', as: '৪৮ ঘণ্টাৰ ভিতৰত', ur: '48 گھنٹوں میں',
  },
  maxProb: {
    hi: 'अधिकतम संभावना', kn: 'ಗರಿಷ್ಠ ಸಾಧ್ಯತೆ', te: 'గరిష్ట అవకాశం', ta: 'அதிகபட்ச வாய்ப்பு', ml: 'പരമാവധി സാധ്യത', mr: 'कमाल शक्यता',
    gu: 'મહત્તમ શક્યતા', bn: 'সর্বোচ্চ সম্ভাবনা', pa: 'ਵੱਧ ਤੋਂ ਵੱਧ ਸੰਭਾਵਨਾ', or: 'ସର୍ବାଧିକ ସମ୍ଭାବନା', as: 'সৰ্বাধিক সম্ভাৱনা', ur: 'زیادہ سے زیادہ امکان',
  },
  rainWindow: {
    hi: 'बारिश विंडो', kn: 'ಮಳೆ ಅವಧಿ', te: 'వర్షం సమయం', ta: 'மழை நேரம்', ml: 'മഴ സമയം', mr: 'पाऊस कालावधी',
    gu: 'વરસાદ વિન્ડો', bn: 'বৃষ্টির সময়সীমা', pa: 'ਮੀਂਹ ਦਾ ਸਮਾਂ', or: 'ବର୍ଷା ସମୟ', as: 'বৰষুণৰ সময়', ur: 'بارش کا وقت',
  },
  priorityBonus: {
    hi: 'प्राथमिकता बोनस', kn: 'ಆದ್ಯತೆಯ ಬೋನಸ್', te: 'ప్రాధాన్యత బోనస్', ta: 'முன்னுரிமை போனஸ்', ml: 'മുൻഗണനാ ബോണസ്', mr: 'प्राधान्य बोनस',
    gu: 'પ્રાધાન્ય બોનસ', bn: 'অগ্রাধিকার বোনাস', pa: 'ਤਰਜੀਹ ਬੋਨਸ', or: 'ପ୍ରାଥମିକତା ବୋନସ୍', as: 'অগ্ৰাধিকাৰ বোনাচ', ur: 'ترجیحی بونس',
  },
  aiDecision: {
    hi: 'AI निर्णय', kn: 'AI ನಿರ್ಧಾರ', te: 'AI నిర్ణయం', ta: 'AI முடிவு', ml: 'AI തീരുമാനം', mr: 'AI निर्णय',
    gu: 'AI નિર્ણય', bn: 'AI সিদ্ধান্ত', pa: 'AI ਫ਼ੈਸਲਾ', or: 'AI ନିଷ୍ପତ୍ତି', as: 'AI সিদ্ধান্ত', ur: 'AI فیصلہ',
  },
  dispatchProb: {
    hi: 'डिस्पैच संभावना', kn: 'ರವಾನೆ ಸಂಭವನೀಯತೆ', te: 'డిస్పాచ్ సంభావ్యత', ta: 'அனுப்புதல் வாய்ப்பு', ml: 'ഡിസ്പാച്ച് സാധ്യത', mr: 'डिस्पॅच शक्यता',
    gu: 'ડિસ્પેચ સંભાવના', bn: 'ডিসপ্যাচ সম্ভাবনা', pa: 'ਡਿਸਪੈਚ ਸੰਭਾਵਨਾ', or: 'ଡିସପ୍ୟାଚ୍ ସମ୍ଭାବନା', as: 'ডিছপেচ সম্ভাৱনা', ur: 'ڈسپیچ امکان',
  },
  dispatch: {
    hi: 'डिस्पैच', kn: 'ರವಾನೆ', te: 'డిస్పాచ్', ta: 'அனுப்புதல்', ml: 'ഡിസ്പാച്ച്', mr: 'डिस्पॅच',
    gu: 'ડિસ્પેચ', bn: 'ডিসপ্যাচ', pa: 'ਡਿਸਪੈਚ', or: 'ଡିସପ୍ୟାଚ୍', as: 'ডিছপেচ', ur: 'ڈسپیچ',
  },
  km: {
    hi: 'किमी', kn: 'ಕಿ.ಮೀ', te: 'కి.మీ', ta: 'கி.மீ', ml: 'കി.മീ', mr: 'किमी',
    gu: 'કિમી', bn: 'কিমি', pa: 'ਕਿ.ਮੀ', or: 'କି.ମି', as: 'কি.মি', ur: 'کلومیٹر',
  },
  kmh: {
    hi: 'किमी/घंटा', kn: 'ಕಿ.ಮೀ/ಗಂ', te: 'కి.మీ/గం', ta: 'கி.மீ/ம', ml: 'കി.മീ/മ', mr: 'किमी/तास',
    gu: 'કિમી/ક', bn: 'কিমি/ঘণ্টা', pa: 'ਕਿ.ਮੀ/ਘੰਟਾ', or: 'କି.ମି/ଘଣ୍ଟା', as: 'কি.মি/ঘণ্টা', ur: 'کلومیٹر/گھنٹہ',
  },
  autoCalc: {
    hi: '(स्वतः गणना)', kn: '(ಸ್ವಯಂ ಲೆಕ್ಕಾಚಾರ)', te: '(స్వయంగా లెక్కించబడింది)', ta: '(தானாக கணக்கிடப்பட்டது)', ml: '(സ്വയം കണക്കാക്കിയത്)', mr: '(स्वयंचलित मोजणी)',
    gu: '(સ્વયં ગણતરી)', bn: '(স্বয়ংক্রিয় গণনা)', pa: '(ਆਪਣੇ ਆਪ ਗਿਣਿਆ)', or: '(ସ୍ୱୟଂଚାଳିତ ଗଣନା)', as: '(স্বয়ংক্ৰিয় গণনা)', ur: '(خودکار شمار)',
  },
};

const WEATHER_READING_LABELS: Record<
  'readingPrefix' | 'withWindDry' | 'rainEmergencyHigh' | 'rainProbMod' | 'dryWindy',
  Record<PhraseLang, string>
> = {
  readingPrefix: {
    hi: 'लाइव Open-Meteo रीडिंग:', kn: 'ನೇರ Open-Meteo ವರದಿ:', te: 'లైవ్ Open-Meteo రీడింగ్:',
    ta: 'நேரடி Open-Meteo தகவல்:', ml: 'തത്സമയ Open-Meteo വിവരം:', mr: 'थेट Open-Meteo वाचन:',
    gu: 'લાઇવ Open-Meteo વાંચન:', bn: 'লাইভ Open-Meteo তথ্য:', pa: 'ਲਾਈਵ Open-Meteo ਰੀਡਿੰਗ:',
    or: 'ଲାଇଭ୍ Open-Meteo ରିପୋର୍ଟ:', as: 'লাইভ Open-Meteo তথ্য:', ur: 'لائیو Open-Meteo ریڈنگ:',
  },
  withWindDry: {
    hi: 'हवा और 48 घंटे शुष्क मौसम', kn: 'ಗಾಳಿ ಮತ್ತು 48 ಗಂಟೆ ಒಣ ಹವಾಮಾನ', te: 'గాలి మరియు 48 గం. పొడి వాతావరణం',
    ta: 'காற்று மற்றும் 48 மணி வறண்ட வானிலை', ml: 'കാറ്റും 48 മണിക്കൂർ വരണ്ട കാലാവസ്ഥയും', mr: 'वारा आणि 48 तास कोरडे हवामान',
    gu: 'પવન અને 48 કલાક સૂકું હવામાન', bn: 'বাতাস ও ৪৮ ঘণ্টা শুষ্ক আবহাওয়া', pa: 'ਹਵਾ ਅਤੇ 48 ਘੰਟੇ ਖੁਸ਼ਕ ਮੌਸਮ',
    or: 'ପବନ ଓ ୪୮ ଘଣ୍ଟା ଶୁଖିଲା ପାଣିପାଗ', as: 'বতাহ আৰু ৪৮ ঘণ্টা শুকান বতৰ', ur: 'ہوا اور 48 گھنٹے خشک موسم',
  },
  rainEmergencyHigh: {
    hi: 'अधिक बारिश का जोखिम (48 घंटे में)। तुरंत फसल कटाई और अनाज ढकने की प्राथमिकता दें।',
    kn: 'ಹೆಚ್ಚಿನ ಮಳೆ ಅಪಾಯ (48 ಗಂಟೆಗಳಲ್ಲಿ). ತಕ್ಷಣ ಕೊಯ್ಲು ರವಾನೆಗೆ ಆದ್ಯತೆ ನೀಡಿ ಮತ್ತು ಧಾನ್ಯವನ್ನು ಮುಚ್ಚಿ.',
    te: 'అధిక వర్షం ప్రమాదం (48 గం.లో). వెంటనే కోత యంత్రాలను పంపి ధాన్యాన్ని రక్షించండి.',
    ta: 'அதிக மழை அபாயம் (48 மணிக்குள்). அறுவடை மற்றும் தானியப் பாதுகாப்பிற்கு முன்னுரிமை கொடுங்கள்.',
    ml: 'ഉയർന്ന മഴ സാധ്യത (48 മണിക്കൂറിൽ). വിളവെടുപ്പിന് മുൻഗണന നൽകുക.',
    mr: 'मुसळधार पावसाचा धोका (48 तासांत). कापणी आणि धान्य संरक्षणास प्राधान्य द्या.',
    gu: 'ભારે વરસાદનું જોખમ (48 કલાકમાં). કાપણી અને અનાજ સુરક્ષાને પ્રાથમિકતા આપો.',
    bn: 'ভারী বৃষ্টির ঝুঁকি (৪৮ ঘণ্টার মধ্যে)। ফসল কাটা ও শস্য ঢেকে রাখায় অগ্রাধিকার দিন।',
    pa: 'ਭਾਰੀ ਮੀਂਹ ਦਾ ਖ਼ਤਰਾ (48 ਘੰਟਿਆਂ ਵਿੱਚ)। ਵਾਢੀ ਅਤੇ ਅਨਾਜ ਢੱਕਣ ਨੂੰ ਤਰਜੀਹ ਦਿਓ।',
    or: 'ପ୍ରବଳ ବର୍ଷା ବିପଦ (୪୮ ଘଣ୍ଟାରେ)। ତୁରନ୍ତ ଅମଳ ଓ ଶସ୍ୟ ସୁରକ୍ଷାକୁ ପ୍ରାଥମିକତା ଦିଅନ୍ତୁ।',
    as: 'প্ৰবল বৰষুণৰ বিপদ (৪৮ ঘণ্টাত)। শস্য চপোৱা আৰু ৰক্ষণাবেক্ষণত অগ্ৰাধিকাৰ দিয়ক।',
    ur: 'شدید بارش کا خطرہ (48 گھنٹوں میں)۔ فوری کٹائی اور اناج ڈھانپنے کو ترجیح دیں۔',
  },
  rainProbMod: {
    hi: 'मध्यम बारिश की संभावना (48 घंटे में)। सुबह के समय खेत कार्य करने की सलाह दी जाती है।',
    kn: 'ಮಧ್ಯಮ ಮಳೆ ಸಾಧ್ಯತೆ (48 ಗಂಟೆಗಳಲ್ಲಿ). ಬೆಳಗಿನ ಕೃಷಿ ಕೆಲಸಗಳಿಗೆ ಸಲಹೆ ನೀಡಲಾಗಿದೆ.',
    te: 'మోస్తరు వర్షం అవకాశం (48 గం.లో). ఉదయం పూట వ్యవసాయ పనులు చేయడం మంచిది.',
    ta: 'மிதமான மழை வாய்ப்பு (48 மணிக்குள்). காலை நேர வயல் பணிகள் பரிந்துரைக்கப்படுகின்றன.',
    ml: 'മിതമായ മഴ സാധ്യത (48 മണിക്കൂറിൽ). രാവിലെ കൃഷിപ്പണികൾ നടത്തുക.',
    mr: 'मध्यम पावसाची शक्यता (48 तासांत). सकाळच्या वेळी शेतीकामे करण्याचा सल्ला.',
    gu: 'મધ્યમ વરસાદની શક્યતા (48 કલાકમાં). સવારના સમયે ખેતીકામની સલાહ.',
    bn: 'মাঝারি বৃষ্টির সম্ভাবনা (৪৮ ঘণ্টার মধ্যে)। সকালে মাঠের কাজের পরামর্শ দেওয়া হচ্ছে।',
    pa: 'ਦਰਮਿਆਨੇ ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ (48 ਘੰਟਿਆਂ ਵਿੱਚ)। ਸਵੇਰ ਵੇਲੇ ਖੇਤੀ ਕੰਮ ਦੀ ਸਲਾਹ।',
    or: 'ମଧ୍ୟମ ବର୍ଷା ସମ୍ଭାବନା (୪୮ ଘଣ୍ଟାରେ)। ସକାଳେ କ୍ଷେତ କାମ କରିବାକୁ ପରାମର୍ଶ।',
    as: 'মধ্যমীয়া বৰষুণৰ সম্ভাৱনা (৪৮ ঘণ্টাত)। ৰাতিপুৱা পথাৰৰ কাম কৰিবলৈ পৰামৰ্শ দিয়া হৈছে।',
    ur: 'معتدل بارش کا امکان (48 گھنٹوں میں)۔ صبح کھیتی باڑی کے کام کا مشورہ ہے۔',
  },
  dryWindy: {
    hi: 'शुष्क मौसम, लेकिन तेज हवा — छिड़काव से बचें।',
    kn: 'ಒಣ ಹವೆ, ಆದರೆ ಜೋರಾದ ಗಾಳಿ — ಸಿಂಪಡಣೆ ತಪ್ಪಿಸಿ.',
    te: 'పొడి వాతావరణం, కానీ బలమైన గాలి — పిచికారీ చేయవద్దు.',
    ta: 'வறண்ட வானிலை, ஆனால் அதிக காற்று — தெளிப்பதைத் தவிர்க்கவும்.',
    ml: 'വരണ്ട ആകാശം, പക്ഷേ ശക്തമായ കാറ്റ് — തളിക്കൽ ഒഴിവാക്കുക.',
    mr: 'कोरडे हवामान, परंतु जोरदार वारा — फवारणी टाळा.',
    gu: 'સૂકું હવામાન, પરંતુ તેજ પવન — છંટકાવ ટાળો.',
    bn: 'শুষ্ক আকাশ, তবে ঝোড়ো হাওয়া — স্প্রে করা এড়িয়ে চলুন।',
    pa: 'ਖੁਸ਼ਕ ਮੌਸਮ, ਪਰ ਤੇਜ਼ ਹਵਾ — ਛਿੜਕਾਅ ਤੋਂ ਬਚੋ।',
    or: 'ଶୁଖିଲା ପାଗ, କିନ୍ତୁ ଜୋର ପବନ — ସିଞ୍ଚନ ଏଡ଼ାନ୍ତୁ।',
    as: 'শুকান বতৰ, কিন্তু তীব্ৰ বতাহ — স্প্ৰে কৰাটো এৰাই চলক।',
    ur: 'خشک موسم، لیکن تیز ہوا — اسپرے سے پرہیز کریں۔',
  },
};

function lookupTerm(
  phrase: string,
  lookup: Map<string, string>,
  lowerLookup: Map<string, string>
): string | undefined {
  const t = phrase.trim();
  if (!t) return undefined;
  return lookup.get(t) ?? lowerLookup.get(t.toLowerCase());
}

function localizeMonthDay(weekday: string, month: string, day: string, lang: LangCode): string {
  const monthIdx: Record<string, number> = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
    Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
  };
  const m = monthIdx[month];
  if (m === undefined) return `${weekday}, ${month} ${day}`;
  try {
    // Use 2026 calendar aligned so formatted localized label stays natural
    const d = new Date(2026, m, Number(day));
    return new Intl.DateTimeFormat(`${lang}-IN`, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).format(d);
  } catch {
    return `${weekday}, ${month} ${day}`;
  }
}

export function translateSegment(
  raw: string,
  lang: LangCode,
  lookup: Map<string, string>,
  lowerLookup: Map<string, string>
): string {
  const trimmed = raw.trim();
  if (!trimmed || lang === 'en') return raw;
  const pLang = lang as PhraseLang;

  // 1. Direct or case-insensitive lookup
  const direct = lookupTerm(trimmed, lookup, lowerLookup);
  if (direct) return raw.replace(trimmed, direct);

  // 1.5 Standalone unit fragments created when React interpolates numbers before unit text nodes
  if (/^\/\s*(?:hour|hr)$/i.test(trimmed)) {
    const space = trimmed.includes(' ') ? ' ' : '';
    return raw.replace(trimmed, `/${space}${UNIT_WORDS.hour[pLang]}`);
  }
  if (/^%\s*Rain$/i.test(trimmed)) {
    const w = lookupTerm('Rain', lookup, lowerLookup) || 'Rain';
    return raw.replace(trimmed, `% ${w}`);
  }
  if (/^%\s*Humidity$/i.test(trimmed)) {
    const w = lookupTerm('Humidity', lookup, lowerLookup) || 'Humidity';
    return raw.replace(trimmed, `% ${w}`);
  }
  if (/^km\/h\s+Wind$/i.test(trimmed)) {
    const w = lookupTerm('Wind', lookup, lowerLookup) || 'Wind';
    return raw.replace(trimmed, `${UNIT_WORDS.kmh[pLang]} ${w}`);
  }
  if (/^km\/h$/i.test(trimmed)) {
    return raw.replace(trimmed, UNIT_WORDS.kmh[pLang]);
  }
  if (/^km$/i.test(trimmed)) {
    return raw.replace(trimmed, UNIT_WORDS.km[pLang]);
  }
  if (/^(?:hrs|hours)$/i.test(trimmed)) {
    const w = trimmed.toLowerCase() === 'hours' ? UNIT_WORDS.hours[pLang] : UNIT_WORDS.hrs[pLang];
    return raw.replace(trimmed, w);
  }
  if (/^(?:pts|points)$/i.test(trimmed)) {
    const w = trimmed.toLowerCase() === 'points' ? UNIT_WORDS.points[pLang] : UNIT_WORDS.pts[pLang];
    return raw.replace(trimmed, w);
  }
  if (/^ac$/i.test(trimmed)) {
    return raw.replace(trimmed, UNIT_WORDS.ac[pLang]);
  }

  // 2. Leading checkmark badge: "✓ OPTIMAL"
  if (trimmed.startsWith('✓ ')) {
    const rest = trimmed.slice(2).trim();
    const tr = lookupTerm(rest, lookup, lowerLookup);
    if (tr) return raw.replace(trimmed, `✓ ${tr}`);
  }

  // 3. Trailing or leading arrows
  if (trimmed.endsWith('→')) {
    const base = trimmed.slice(0, -1).trim();
    const tBase = translateSegment(base, lang, lookup, lowerLookup);
    if (tBase !== base) return raw.replace(trimmed, `${tBase} →`);
  }
  if (trimmed.startsWith('←')) {
    const base = trimmed.slice(1).trim();
    const tBase = translateSegment(base, lang, lookup, lowerLookup);
    if (tBase !== base) return raw.replace(trimmed, `← ${tBase}`);
  }

  // 4. Short forecast day label like "Sun, Dec 6"
  const dayMatch = trimmed.match(/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat),\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})$/);
  if (dayMatch) {
    return raw.replace(trimmed, localizeMonthDay(dayMatch[1], dayMatch[2], dayMatch[3], lang));
  }

  // 5. Common prefixes split by space/colon
  const showingBookings = trimmed.match(/^Showing bookings for(?:\s+(.*))?$/i);
  if (showingBookings) {
    const prefix = lookupTerm('Showing bookings for', lookup, lowerLookup) || 'Showing bookings for';
    const tail = showingBookings[1] ? ` ${showingBookings[1].trim()}` : '';
    return raw.replace(trimmed, `${prefix}${tail}`);
  }

  const bookingsFor = trimmed.match(/^Bookings for(?:\s+(.*))?$/i);
  if (bookingsFor) {
    const prefix = lookupTerm('Bookings for', lookup, lowerLookup) || 'Bookings for';
    const tail = bookingsFor[1] ? ` ${bookingsFor[1].trim()}` : '';
    return raw.replace(trimmed, `${prefix}${tail}`);
  }

  const aiDecisionMatch = trimmed.match(/^AI Decision for ([^:]+):(?:\s*(.+))?$/i);
  if (aiDecisionMatch) {
    const prefix = UNIT_WORDS.aiDecision[pLang] || 'AI Decision';
    const body = aiDecisionMatch[2]
      ? ` ${translateSegment(aiDecisionMatch[2], lang, lookup, lowerLookup)}`
      : '';
    return raw.replace(trimmed, `${prefix} (${aiDecisionMatch[1].trim()}):${body}`);
  }

  // Live Open-Meteo reading template
  const openMeteoMatch = trimmed.match(
    /^Live Open-Meteo reading:\s*(.+?),\s*(-?\d+°C)\s+with\s+([\d.]+\s*km\/h)\s+wind and dry 48h window\s+\((\d+%) max rain\)\.?$/i
  );
  if (openMeteoMatch) {
    const cond = translateSegment(openMeteoMatch[1], lang, lookup, lowerLookup);
    return raw.replace(
      trimmed,
      `${WEATHER_READING_LABELS.readingPrefix[pLang]} ${cond}, ${openMeteoMatch[2]} · ${openMeteoMatch[3]} (${openMeteoMatch[4]} ${UNIT_WORDS.maxProb[pLang]}, ${WEATHER_READING_LABELS.withWindDry[pLang]}).`
    );
  }

  const highRainMatch = trimmed.match(/^High rain risk\s*\((\d+%)\s*within 48h,\s*(.+?)\)\./i);
  if (highRainMatch) {
    const cond = translateSegment(highRainMatch[2], lang, lookup, lowerLookup);
    return raw.replace(
      trimmed,
      `${highRainMatch[1]} (${cond}) — ${WEATHER_READING_LABELS.rainEmergencyHigh[pLang]}`
    );
  }

  const modRainMatch = trimmed.match(/^Moderate rain probability\s*\((\d+%)\s*within 48h,\s*(.+?)\)\./i);
  if (modRainMatch) {
    const cond = translateSegment(modRainMatch[2], lang, lookup, lowerLookup);
    return raw.replace(
      trimmed,
      `${modRainMatch[1]} (${cond}) — ${WEATHER_READING_LABELS.rainProbMod[pLang]}`
    );
  }

  const dryWindMatch = trimmed.match(/^Dry sky\s*\((\d+%)\s*rain\),\s*but\s*([\d.]+\s*km\/h)\s*wind/i);
  if (dryWindMatch) {
    return raw.replace(
      trimmed,
      `${dryWindMatch[1]} · ${dryWindMatch[2]} — ${WEATHER_READING_LABELS.dryWindy[pLang]}`
    );
  }

  // Rain window & Priority bonus
  const rainWindowMatch = trimmed.match(/^Rain Window:\s*(.+)$/i);
  if (rainWindowMatch) {
    const rest = translateSegment(rainWindowMatch[1], lang, lookup, lowerLookup);
    return raw.replace(trimmed, `${UNIT_WORDS.rainWindow[pLang]}: ${rest}`);
  }

  const within48hMatch = trimmed.match(/^Within 48h \((\d+%) max prob\)$/i);
  if (within48hMatch) {
    return raw.replace(
      trimmed,
      `${UNIT_WORDS.within48h[pLang]} (${within48hMatch[1]} ${UNIT_WORDS.maxProb[pLang]})`
    );
  }

  const priorityBonusMatch = trimmed.match(/^Priority Bonus:\s*([+-]?\d+)\s*pts$/i);
  if (priorityBonusMatch) {
    return raw.replace(
      trimmed,
      `${UNIT_WORDS.priorityBonus[pLang]}: ${priorityBonusMatch[1]} ${UNIT_WORDS.pts[pLang]}`
    );
  }

  // Distance, pricing, and counts
  const allEquipMatch = trimmed.match(/^All Equipment\s*\((\d+)\)$/i);
  if (allEquipMatch) {
    const label = lookupTerm('All Equipment', lookup, lowerLookup) || 'All Equipment';
    return raw.replace(trimmed, `${label} (${allEquipMatch[1]})`);
  }

  const withinKmMatch = trimmed.match(/^Within\s+(\d+)\s*km$/i);
  if (withinKmMatch) {
    return raw.replace(trimmed, `${withinKmMatch[1]} km ${UNIT_WORDS.within[pLang]}`);
  }

  const underPriceMatch = trimmed.match(/^Under\s+(₹[\d,]+)\/hr$/i);
  if (underPriceMatch) {
    return raw.replace(trimmed, `${underPriceMatch[1]}/${UNIT_WORDS.hour[pLang]} ${UNIT_WORDS.under[pLang]}`);
  }

  const priceHourMatch = trimmed.match(/^(₹[\d,]+)\s*\/\s*(hour|hr)$/i);
  if (priceHourMatch) {
    return raw.replace(trimmed, `${priceHourMatch[1]} / ${UNIT_WORDS.hour[pLang]}`);
  }

  const kmAwayMatch = trimmed.match(/^([\d.]+)\s*km away$/i);
  if (kmAwayMatch) {
    return raw.replace(trimmed, `${kmAwayMatch[1]} ${UNIT_WORDS.kmAway[pLang]}`);
  }

  const hrsMatch = trimmed.match(/^([\d.]+)\s*(hrs|hours|hr)$/i);
  if (hrsMatch) {
    const unit = hrsMatch[2].toLowerCase() === 'hours' ? UNIT_WORDS.hours[pLang] : UNIT_WORDS.hrs[pLang];
    return raw.replace(trimmed, `${hrsMatch[1]} ${unit}`);
  }

  const ptsMatch = trimmed.match(/^([+-]?[\d.]+)\s*(pts|points)$/i);
  if (ptsMatch) {
    const unit = ptsMatch[2].toLowerCase() === 'points' ? UNIT_WORDS.points[pLang] : UNIT_WORDS.pts[pLang];
    return raw.replace(trimmed, `${ptsMatch[1]} ${unit}`);
  }

  const acMatch = trimmed.match(/^([\d.]+)\s*ac$/i);
  if (acMatch) {
    return raw.replace(trimmed, `${acMatch[1]} ${UNIT_WORDS.ac[pLang]}`);
  }

  const pctRainMatch = trimmed.match(/^(\d+%)\s*Rain$/i);
  if (pctRainMatch) {
    const w = lookupTerm('Rain', lookup, lowerLookup) || 'Rain';
    return raw.replace(trimmed, `${pctRainMatch[1]} ${w}`);
  }

  const pctHumMatch = trimmed.match(/^(\d+%)\s*Humidity$/i);
  if (pctHumMatch) {
    const w = lookupTerm('Humidity', lookup, lowerLookup) || 'Humidity';
    return raw.replace(trimmed, `${pctHumMatch[1]} ${w}`);
  }

  const windTailMatch = trimmed.match(/^([\d.]+\s*km\/h)\s*Wind$/i);
  if (windTailMatch) {
    const w = lookupTerm('Wind', lookup, lowerLookup) || 'Wind';
    return raw.replace(trimmed, `${windTailMatch[1]} ${w}`);
  }

  const nowPctMatch = trimmed.match(/^Now\s+(\d+%)$/i);
  if (nowPctMatch) {
    return raw.replace(trimmed, `${UNIT_WORDS.now[pLang]} ${nowPctMatch[1]}`);
  }

  const feelsMatch = trimmed.match(/^Feels\s+(-?\d+°C)$/i);
  if (feelsMatch) {
    return raw.replace(trimmed, `${UNIT_WORDS.feels[pLang]} ${feelsMatch[1]}`);
  }

  const updatedMatch = trimmed.match(/^Updated\s+(.+)$/i);
  if (updatedMatch) {
    return raw.replace(trimmed, `${UNIT_WORDS.updated[pLang]} ${updatedMatch[1]}`);
  }

  const rankOfMatch = trimmed.match(/^(Rank\s+)?#(\d+)\s+of\s+(\d+)$/i);
  if (rankOfMatch) {
    const r = lookupTerm('Rank', lookup, lowerLookup) || 'Rank';
    const prefix = rankOfMatch[1] ? `${r} ` : '';
    return raw.replace(trimmed, `${prefix}#${rankOfMatch[2]} ${UNIT_WORDS.of[pLang]} ${rankOfMatch[3]}`);
  }

  const rankNumMatch = trimmed.match(/^Rank\s*#(\d+)$/i);
  if (rankNumMatch) {
    const r = lookupTerm('Rank', lookup, lowerLookup) || 'Rank';
    return raw.replace(trimmed, `${r} #${rankNumMatch[1]}`);
  }

  const dispatchProbFor = trimmed.match(/^Dispatch Probability for\s+(.+)$/i);
  if (dispatchProbFor) {
    const rest = translateSegment(dispatchProbFor[1], lang, lookup, lowerLookup);
    return raw.replace(trimmed, `${UNIT_WORDS.dispatchProb[pLang]}: ${rest}`);
  }

  const dispatchPct = trimmed.match(/^Dispatch:\s*(\d+%)$/i);
  if (dispatchPct) {
    return raw.replace(trimmed, `${UNIT_WORDS.dispatch[pLang]}: ${dispatchPct[1]}`);
  }

  const standbyMatch = trimmed.match(/^Standby Readiness\s*\((.+)\)$/i);
  if (standbyMatch) {
    const base = lookupTerm('Standby Readiness', lookup, lowerLookup) || 'Standby Readiness';
    const inner = translateSegment(standbyMatch[1], lang, lookup, lowerLookup);
    return raw.replace(trimmed, `${base} (${inner})`);
  }

  const priorityScoreParen = trimmed.match(/^Priority Score:\s*(\d+\/100)\s*\((Rank\s*#\d+)\)$/i);
  if (priorityScoreParen) {
    const label = lookupTerm('Priority Score', lookup, lowerLookup) || 'Priority Score';
    const r = translateSegment(priorityScoreParen[2], lang, lookup, lowerLookup);
    return raw.replace(trimmed, `${label}: ${priorityScoreParen[1]} (${r})`);
  }

  // Colon-separated prefixes: "Owner: ...", "Rain: ...", "Wind: ...", "Demand: ...", "Live: ...", "Account: ..."
  const colonIdx = trimmed.indexOf(':');
  if (colonIdx > 1 && colonIdx < 40) {
    const prefix = trimmed.slice(0, colonIdx).trim();
    const rest = trimmed.slice(colonIdx + 1).trim();
    const tPrefix = lookupTerm(prefix, lookup, lowerLookup);
    if (tPrefix) {
      const tRest = rest ? translateSegment(rest, lang, lookup, lowerLookup) : '';
      return raw.replace(trimmed, tRest ? `${tPrefix}: ${tRest}` : `${tPrefix}:`);
    }
  }

  // Composite separator splitting: " — ", " · ", " • "
  for (const sep of [' — ', ' · ', ' • ']) {
    if (trimmed.includes(sep)) {
      const parts = trimmed.split(sep);
      let changed = false;
      const mapped = parts.map((p) => {
        const res = translateSegment(p, lang, lookup, lowerLookup);
        if (res !== p) changed = true;
        return res;
      });
      if (changed) {
        return raw.replace(trimmed, mapped.join(sep));
      }
    }
  }

  // Trailing parenthetical translation e.g. "Overcast (0% rain)" or "Swaraj 744 FE Tractor (Paddy)" or "48°C (Partly Cloudy)"
  const parenMatch = trimmed.match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  if (parenMatch && (parenMatch[1].trim() || parenMatch[2].trim())) {
    const basePart = parenMatch[1].trim();
    const innerPart = parenMatch[2].trim();
    let tInner = translateSegment(innerPart, lang, lookup, lowerLookup);
    // Also handle "0% rain" inside parens
    if (tInner === innerPart) {
      const pctRainLower = innerPart.match(/^(\d+%)\s*rain$/i);
      if (pctRainLower) {
        const w = lookupTerm('Rain', lookup, lowerLookup) || 'rain';
        tInner = `${pctRainLower[1]} ${w}`;
      }
    }
    const tBase = basePart ? translateSegment(basePart, lang, lookup, lowerLookup) : '';
    if (tInner !== innerPart || (basePart && tBase !== basePart)) {
      const rebuilt = basePart ? `${tBase} (${tInner})` : `(${tInner})`;
      return raw.replace(trimmed, rebuilt);
    }
  }

  return raw;
}

