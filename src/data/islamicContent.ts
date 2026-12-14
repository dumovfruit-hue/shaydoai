import type { AudioTrack, DictionaryTerm, LibraryEntry, QuizQuestion } from '../types';

export interface NamozPrayerGuide {
  id: string;
  nameUz: string;
  arabic: string;
  rakatsSummary: string;
  preparation: string[];
  steps: {
    title: string;
    arabic?: string;
    transliteration?: string;
    translation?: string;
    instruction: string;
  }[];
  schoolNotes: string;
}

export const NAMOZ_GUIDES: NamozPrayerGuide[] = [
  {
    id: 'bomdod',
    nameUz: 'Bomdod namozi',
    arabic: 'صَلَاةُ الْفَجْرِ',
    rakatsSummary: 'Jami 4 rakat: 2 rakat sunnat (muakkada) + 2 rakat farz',
    preparation: [
      'Pok tahorat oling, badan va kiyim pok bo‘lsin.',
      'Qiblaga yuzlaning va qalbdan niyat qiling.',
      'Tong otgandan quyosh chiqquniga qadar ado etiladi.',
    ],
    steps: [
      {
        title: '1. Niyat va Takbiri Tahrima',
        arabic: 'اللَّهُ أَكْبَرُ',
        transliteration: 'Allohu Akbar',
        translation: 'Alloh eng buyukdir',
        instruction: 'Erkaklar qo‘llarini quloq barobariga, ayollar yelka barobariga ko‘tarib «Allohu Akbar» deydi va qo‘llarni bog‘laydi.',
      },
      {
        title: '2. Sano, Fotiha va Zamm Sura',
        arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
        transliteration: 'Subhanakallohumma va bihamdika... Alhamdu lillahi Robbil-alamin...',
        translation: 'Sano duosidan keyin Fotiha surasi va biror qisqa sura (masalan, Ixlos) o‘qiladi.',
        instruction: 'Qiyom holatida sajdagohga qarab turiladi.',
      },
      {
        title: '3. Ruku va Qavma',
        arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
        transliteration: 'Subhana Robbiyal-Azim (3 marta)',
        translation: 'Ulug‘ Robbim barcha nuqsonlardan pokdir',
        instruction: 'Belni tekis qilib egiling, tizzalarni qo‘llar bilan tuting. Qaddini rostlaganda «Sami’allohu liman hamidah, Robbana lakal-hamd» deyiladi.',
      },
      {
        title: '4. Sajda va Jalsa',
        arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى',
        transliteration: 'Subhana Robbiyal-A’lo (3 marta)',
        translation: 'Eng oliy Robbim barcha nuqsonlardan pokdir',
        instruction: 'Peshona, burun, ikki kaft, ikki tizza va oyoq barmoqlari yerga tegadi. Ikki sajda orasida qisqa o‘tiriladi.',
      },
      {
        title: '5. Qa’da (O‘tirish) va Salom',
        arabic: 'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ',
        transliteration: 'Attahiyyatu lillahi vas-solavatu vat-toyyibat...',
        translation: 'Barcha ta’zimlar, salovotlar va pok amallar Alloh uchundir...',
        instruction: '2-rakat oxirida Attahiyyot, Salovot va «Robbana atina» o‘qilib, o‘ng va chap yelkaga «Assalomu alaykum va rohmatulloh» deb salom beriladi.',
      },
    ],
    schoolNotes: 'Hanafiy mazhabida Bomdodning 2 rakat sunnati ham, farzi ham ovoz chiqarib (farz imom bilan jahriy) o‘qiladi; qo‘l bog‘lash erkaklarda kindik ostida, ayollarda ko‘krak ustida bo‘ladi. Shofi’iy mazhabida esa ko‘krak ostida bog‘lanadi va Fotihadan keyin «Omin» ovoz chiqarib aytiladi.',
  },
  {
    id: 'peshin',
    nameUz: 'Peshin namozi',
    arabic: 'صَلَاةُ الظُّهْرِ',
    rakatsSummary: 'Jami 10 rakat: 4 rakat ilk sunnat + 4 rakat farz + 2 rakat oxirgi sunnat',
    preparation: ['Quyosh zavoldan o‘tgandan keyin boshlanadi.', 'Tahorat va pok libos tayyorlanadi.'],
    steps: [
      { title: '1. Ilk 4 rakat sunnat', instruction: 'Har 2 rakatdan keyin Qa’dada faqat Attahiyyot o‘qilib 3-rakatga turiladi, 4-rakatda to‘liq o‘tirib salom beriladi.' },
      { title: '2. 4 rakat farz', instruction: '1- va 2-rakatda Fotiha va zam sura ichda o‘qiladi; 3- va 4-rakatda faqat Fotiha surasi ichda o‘qiladi.' },
      { title: '3. Oxirgi 2 rakat sunnat', instruction: 'Bomdod sunnati kabi 2 rakat maxfiy o‘qilib yakunlanadi.' },
    ],
    schoolNotes: 'Hanafiy mazhabida Asr vaqti har bir narsaning soyasi o‘z bo‘yidan ikki barobar oshganda kiradi; Shofi’iy va ko‘pchilik boshqa mazhablarda esa bir barobar oshganda kiradi.',
  },
  {
    id: 'asr',
    nameUz: 'Asr namozi',
    arabic: 'صَلَاةُ الْعَصْرِ',
    rakatsSummary: 'Jami 4 rakat farz (ixtiyoriy 4 rakat g‘ayri muakkada sunnat ham mavjud)',
    preparation: ['Kunning ikkinchi yarmida, quyosh botishidan avval ado etiladi.'],
    steps: [
      { title: '1. 4 rakat farz niyati', instruction: 'Peshin farzi kabi 1–2-rakatlarda Fotiha + zam sura, 3–4-rakatlarda faqat Fotiha ichda o‘qiladi.' },
    ],
    schoolNotes: 'Qur’oni Karimda alohida asrash buyurilgan «O‘rta namoz» ko‘pchilik ulamolar fikricha Asr namozidir.',
  },
  {
    id: 'shom',
    nameUz: 'Shom namozi',
    arabic: 'صَلَاةُ الْمَغْرِبِ',
    rakatsSummary: 'Jami 5 rakat: 3 rakat farz + 2 rakat sunnat',
    preparation: ['Quyosh botishi bilan darhol ado etish mustahabdir.'],
    steps: [
      { title: '1. 3 rakat farz', instruction: 'Avvalgi 2 rakatda Fotiha va zam sura, 3-rakatda faqat Fotiha o‘qiladi.' },
      { title: '2. 2 rakat sunnat', instruction: 'Farzdan keyin 2 rakat sunnat o‘qiladi.' },
    ],
    schoolNotes: 'Shom namozini kechiktirmasdan shafaq yo‘qolishidan oldin o‘qish afzaldir.',
  },
  {
    id: 'xufton',
    nameUz: 'Xufton namozi',
    arabic: 'صَلَاةُ الْعِشَاءِ',
    rakatsSummary: 'Jami 6 rakat asosiy (4 farz + 2 sunnat) + keyin 3 rakat Vitr',
    preparation: ['Kechki qizil shafaq yo‘qolgandan boshlab tong otgunicha o‘qiladi.'],
    steps: [
      { title: '1. 4 rakat farz', instruction: 'Peshin farzi tartibida (jamoatda avvalgi 2 rakat jahriy) o‘qiladi.' },
      { title: '2. 2 rakat sunnat', instruction: 'Farzdan keyin 2 rakat sunnat o‘qiladi.' },
    ],
    schoolNotes: 'Xuftondan keyin 3 rakat Vitr namozi o‘qiladi.',
  },
  {
    id: 'vitr',
    nameUz: 'Vitr namozi',
    arabic: 'صَلَاةُ الْوِتْرِ',
    rakatsSummary: '3 rakat (Hanafiy mazhabida vojib)',
    preparation: ['Xufton namozidan so‘ng tunda ado etiladi.'],
    steps: [
      { title: '1. 1- va 2-rakat', instruction: 'Har ikki rakatda Fotiha va zam sura o‘qiladi, 2-rakatda Attahiyyotdan so‘ng 3-rakatga turiladi.' },
      {
        title: '2. 3-rakat va Qunut duosi',
        arabic: 'اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ...',
        transliteration: 'Allohumma inna nasta’inuka va nastag‘firuka...',
        translation: 'Ey Allohim, Sendan madad va mag‘firat so‘raymiz...',
        instruction: 'Fotiha va zam suradan keyin «Allohu Akbar» deb qo‘llar quloqqa ko‘tarilib qayta bog‘lanadi va Qunut duosi o‘qiladi, so‘ng ruku qilinadi.',
      },
    ],
    schoolNotes: 'Hanafiy mazhabida Vitr 3 rakat bir salom bilan vojib sifatida o‘qiladi; Shofi’iy va Hanbaliylarda 2+1 rakat sunnati muakkada shaklida ham o‘qiladi.',
  },
  {
    id: 'juma',
    nameUz: 'Juma namozi',
    arabic: 'صَلَاةُ الْجُمُعَةِ',
    rakatsSummary: '4 rakat ilk sunnat + Xutba + 2 rakat juma farzi + 4 rakat oxirgi sunnat',
    preparation: ['G‘usl qilish, pok va chiroyli kiyim kiyish, xushbo‘ylanish va masjidga ertaroq borish sunnatdir.'],
    steps: [
      { title: '1. Xutbani tinglash', instruction: 'Imom minbarga chiqqanda suhbatlashmasdan diqqat bilan xutba tinglanadi.' },
      { title: '2. 2 rakat farz (jamoat bilan)', instruction: 'Imom orqasida ovozli tilovat bilan 2 rakat Juma farzi ado etiladi.' },
    ],
    schoolNotes: 'Juma namozini o‘qigan kishidan o‘sha kungi Peshin farzi soqit bo‘ladi.',
  },
  {
    id: 'tahajjud',
    nameUz: 'Tahajjud namozi',
    arabic: 'صَلَاةُ التَّهَجُّدِ',
    rakatsSummary: '2 rakatdan 8 yoki 12 rakatgacha nafl',
    preparation: ['Tunning oxirgi uchdan bir qismida (sahar vaqtida) uyg‘onib tahorat olinadi.'],
    steps: [
      { title: '1. Ikki rakatdan ado etish', instruction: 'Xotirjamlik bilan uzun qiroat va ko‘p duo-istig‘for bilan o‘qiladi.' },
    ],
    schoolNotes: 'Farz namozlardan keyingi eng fazilatli namoz — tun yarmidan keyingi Tahajjud namozidir.',
  },
  {
    id: 'nafl',
    nameUz: 'Nafl namozlar (Zuho, Tahiyyatul-masjid, Istixora)',
    arabic: 'صَلَاةُ النَّافِلَةِ',
    rakatsSummary: '2 rakatdan ixtiyoriy qo‘shimcha ibodat',
    preparation: ['Makruh vaqtlardan (quyosh chiqishi, qiyom va botish paytidan) tashqari vaqtlarda o‘qiladi.'],
    steps: [
      { title: '1. Zuho (Choshgoh) namozi', instruction: 'Quyosh nayza bo‘yi ko‘tarilgandan tush vaqtigacha 2–8 rakat o‘qiladi.' },
      { title: '2. Istixora namozi', instruction: 'Muhim qaror oldidan 2 rakat nafl o‘qilib, maxsus Istixora duosi qilinadi.' },
    ],
    schoolNotes: 'Nafl namozlar bandani Allohga yaqinlashtiradi va farzlardagi kamchiliklarni to‘ldiradi.',
  },
];

export interface ZikrPreset {
  id: string;
  arabic: string;
  title: string;
  meaningUz: string;
  virtue: string;
  recommendedCount: number;
}

export const ZIKR_PRESETS: ZikrPreset[] = [
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    title: 'Subhanalloh',
    meaningUz: 'Alloh barcha nuqsonlardan pokdir',
    virtue: 'Namozdan keyin 33 marta aytiladigan tasbeh va qalbni yengillashtiruvchi zikr.',
    recommendedCount: 33,
  },
  {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    title: 'Alhamdulillah',
    meaningUz: 'Barcha hamd Allohga xosdir',
    virtue: 'Mezonni to‘ldiruvchi va ne’matlarga shukr ifodasi (Muslim, 223).',
    recommendedCount: 33,
  },
  {
    id: 'allahuakbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    title: 'Allohu Akbar',
    meaningUz: 'Alloh eng buyukdir',
    virtue: 'Dunyo tashvishlari ustidan Allohning buyukligini yodga soluvchi takbir.',
    recommendedCount: 34,
  },
  {
    id: 'astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ',
    title: 'Astag‘firulloh al-Azim',
    meaningUz: 'Ulug‘ Allohdan mag‘firat so‘rayman',
    virtue: 'Payg‘ambarimiz ﷺ har kuni 70–100 martadan ortiq istig‘for aytar edilar (Buxoriy, 6307).',
    recommendedCount: 100,
  },
  {
    id: 'tahlil',
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ',
    title: 'La ilaha illalloh',
    meaningUz: 'Allohdan o‘zga iloh yo‘q',
    virtue: 'Zikrlarning eng afzali — «Afdaluz-zikri la ilaha illalloh» (Termiziy, 3383).',
    recommendedCount: 100,
  },
  {
    id: 'salawat',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ',
    title: 'Salovat',
    meaningUz: 'Ey Allohim, Muhammadga va ul zotning oilasiga salovot yo‘lla',
    virtue: 'Bir salovat aytgan kishiga Alloh o‘n marta rahmat yo‘llaydi (Muslim, 408).',
    recommendedCount: 100,
  },
  {
    id: 'subhanallahi-wabihamdihi',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    title: 'Subhanallohi va bihamdihi',
    meaningUz: 'Allohga hamd bilan Uni poklayman, Ulug‘ Alloh pokdir',
    virtue: 'Tilga yengil, mezonda og‘ir va Rahmonga suyukli ikki kalima (Buxoriy, 6406).',
    recommendedCount: 100,
  },
];

// Legitimate, verified audio streams (Islamic Network Quran Audio CDN — real playable MP3 streams)
export const NASHEED_AND_AUDIO_TRACKS: AudioTrack[] = [
  {
    id: 'trk-rahman',
    title: 'Ar-Rahmon surasi tilovati',
    artist: 'Mishary Rashid Alafasy',
    category: 'arabic',
    durationLabel: 'Tilovat · 78 oyat',
    audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/55.mp3',
    sourceNote: 'Islamic Network CDN (Tasdiqlangan Qur’on tilovati)',
    arabicSubtitle: 'سُورَةُ الرَّحْمَنِ',
  },
  {
    id: 'trk-yasin',
    title: 'Yosin surasi (Qalblar oromi)',
    artist: 'Mahmoud Khalil Al-Husary',
    category: 'peaceful',
    durationLabel: 'Tilovat · 83 oyat',
    audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.husary/36.mp3',
    sourceNote: 'Islamic Network CDN (Murattal)',
    arabicSubtitle: 'سُورَةُ يس',
  },
  {
    id: 'trk-mulk',
    title: 'Mulk surasi (Kechki tilovat)',
    artist: 'Mishary Rashid Alafasy',
    category: 'inspirational',
    durationLabel: 'Tilovat · 30 oyat',
    audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/67.mp3',
    sourceNote: 'Islamic Network CDN',
    arabicSubtitle: 'سُورَةُ الْمُلْكِ',
  },
  {
    id: 'trk-fatiha-uz',
    title: 'Fotiha surasi (Ta’lim uslubi)',
    artist: 'Muhammad Siddiq Al-Minshawi',
    category: 'educational',
    durationLabel: 'Ta’lim · 7 oyat',
    audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.minshawi/1.mp3',
    sourceNote: 'Islamic Network CDN (Tajvid ta’limi uchun)',
    arabicSubtitle: 'سُورَةُ الْفَاتِحَةِ',
  },
  {
    id: 'trk-duha',
    title: 'Zuho surasi (Umid va tasalli)',
    artist: 'Abdul Basit Abdus Samad',
    category: 'uzbek',
    durationLabel: 'Tilovat · 11 oyat',
    audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.abdulbasitmurattal/93.mp3',
    sourceNote: 'Islamic Network CDN',
    arabicSubtitle: 'سُورَةُ الضُّحَى',
  },
  {
    id: 'trk-inshirah',
    title: 'Sharh surasi (Qalb kengligi)',
    artist: 'Mishary Rashid Alafasy',
    category: 'english',
    durationLabel: 'Tilovat · 8 oyat',
    audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/94.mp3',
    sourceNote: 'Islamic Network CDN',
    arabicSubtitle: 'سُورَةُ الشَّرْحِ',
  },
  {
    id: 'trk-kahf',
    title: 'Kahf surasi (Juma kuni sunnati)',
    artist: 'Ali Al-Hudhaify',
    category: 'turkish',
    durationLabel: 'Tilovat · 110 oyat',
    audioUrl: 'https://cdn.islamic.network/quran/audio-surah/128/ar.hudhaify/18.mp3',
    sourceNote: 'Islamic Network CDN',
    arabicSubtitle: 'سُورَةُ الْكَهْفِ',
  },
];

export const LIBRARY_CATEGORIES = [
  { id: 'tafsir', label: "Qur'on Tafsiri" },
  { id: 'history', label: 'Islom tarixi' },
  { id: 'seerah', label: 'Siyrati Nabaviy' },
  { id: 'sahaba', label: 'Sahobalar hayoti' },
  { id: 'fiqh', label: "Fiqh ta'limi" },
  { id: 'manners', label: 'Islom odoblari' },
  { id: 'spirituality', label: 'Ruhiy tarbiya' },
  { id: 'beginner', label: 'Boshlovchilar uchun' },
  { id: 'articles', label: 'Ilmiy maqolalar' },
] as const;

export const LIBRARY_ENTRIES: LibraryEntry[] = [
  {
    id: 'lib-tafsir-fatiha',
    category: 'tafsir',
    title: 'Fotiha surasining ma’naviy tafsiri',
    author: 'Tafsiri Hilol va klassik tafsirlar asosida',
    readTime: '6 daqiqa',
    summary: '«Ummul-Kitob» — Qur’onning ochuvchi surasi bandalik, hamd, rahmat va hidoyat so‘rash odobini o‘rgatadi.',
    chapters: [
      {
        heading: '1. Hamd va Shukrning mohiyati',
        body: '«Alhamdu lillahi Robbil-alamin» — butun olamlarning Tarbiyachisi va Egasi bo‘lgan Allohga chin hamd aytish inson qalbini kibrdan tozalaydi va minnatdorlik ruhini uyg‘otadi.',
      },
      {
        heading: '2. Siroti Mustaqim — To‘g‘ri yo‘l',
        body: '«Iyyaka na’budu va iyyaka nasta’in» oyati tavhid va tavakkulning kalitidir: ibodat ham, yordam so‘rash ham yolg‘iz Allohga qaratiladi.',
      },
    ],
    references: ['Fotiha surasi 1:1-7', 'Tafsiri Ibn Kasir', 'Tafsiri Hilol'],
  },
  {
    id: 'lib-seerah-makkah',
    category: 'seerah',
    title: 'Payg‘ambarimiz ﷺ ning Makka davri va sabrlari',
    author: 'Ar-Rahiq al-Maxtum asosida',
    readTime: '8 daqiqa',
    summary: 'Ilk vahiydan Madinaga hijratgacha bo‘lgan 13 yillik sabr, da’vat va axloqiy matonat maktabi.',
    chapters: [
      {
        heading: '1. Hiro g‘oridagi ilk vahiy',
        body: '40 yoshlarida Jabroil alayhissalom «Iqra’» — «O‘qi!» degan ilohiy amr bilan kelib, insoniyat tarixida yangi ma’rifat asrini boshlab berdilar.',
      },
      {
        heading: '2. Go‘zal xulq bilan da’vat',
        body: 'Qiyinchilik va ozorlarga qaramay, Rasululloh ﷺ kechirimlilik, halollik va rahmat bilan qalblarni fath etdilar.',
      },
    ],
    references: ['Alaq surasi 96:1-5', 'Safiyyurrahmon Muborakpuriy — Ar-Rahiq al-Maxtum'],
  },
  {
    id: 'lib-sahaba-abubakr',
    category: 'sahaba',
    title: 'Abu Bakr Siddiq roziyallohu anhuning sadoqatlari',
    author: 'Sahobalar siyratidan',
    readTime: '5 daqiqa',
    summary: 'Ikkilanmasdan imon keltirgan, mol-mulkini Islom yo‘lida sarflagan va Savr g‘orida hamroh bo‘lgan buyuk sahoba.',
    chapters: [
      {
        heading: '1. «Siddiq» laqabining siri',
        body: 'Isro va Me’roj hodisasi haqida eshitgan zahoti: «Agar buni u zot aytgan bo‘lsalar, albatta rostdir», deb tasdiqladilar.',
      },
    ],
    references: ['Tavba surasi 9:40', 'Sahih al-Buxoriy, 3661'],
  },
  {
    id: 'lib-fiqh-tahorat',
    category: 'fiqh',
    title: 'Tahorat va poklikning fiqhiy asoslari',
    author: 'Hanafiy fiqhi qo‘llanmasi',
    readTime: '6 daqiqa',
    summary: 'Tahoratning 4 farzi, sunnatlari va tahoratni buzuvchi holatlar haqida tushunarli bayon.',
    chapters: [
      {
        heading: '1. Tahoratning farzlari (Moida surasi, 6-oyat)',
        body: '1) Yuzni yuvish; 2) Ikki qo‘lni tirsaklari bilan yuvish; 3) Boshning to‘rtdan biriga mash tortish; 4) Ikki oyoqni to‘piqlari bilan yuvish.',
      },
      {
        heading: '2. Sunnat odoblari',
        body: 'Bismillah bilan boshlash, misvok ishlatish, uch martadan yuvish va a’zolarni ketma-ket uzluksiz yuvish sunnatdir.',
      },
    ],
    references: ['Moida surasi 5:6', 'Muxtasar ul-Viqoya'],
  },
  {
    id: 'lib-manners-adab',
    category: 'manners',
    title: 'Musulmonning kundalik odoblari',
    author: 'Imom Buxoriy «Al-Adab al-Mufrad» asosida',
    readTime: '5 daqiqa',
    summary: 'Ota-onaga hurmat, qo‘shnichilik haqqi, salomlashish va tilni saqlash odoblari.',
    chapters: [
      {
        heading: '1. Shirin so‘z va salomlashish',
        body: 'Tanigan va tanimagan musulmonga salom berish qalblar orasida mehr va tinchlik urug‘ini sochadi.',
      },
    ],
    references: ['Al-Adab al-Mufrad', 'Sahih al-Buxoriy'],
  },
  {
    id: 'lib-history-samarkand',
    category: 'history',
    title: 'Movarounnahr va Imom Buxoriy merosi',
    author: 'Islom sivilizatsiyasi tarixi',
    readTime: '7 daqiqa',
    summary: 'Samarqand, Buxoro va Termiz allomalarining hadis, tafsir, fiqh va tabiiy fanlarga qo‘shgan beqiyos hissasi.',
    chapters: [
      {
        heading: '1. Hadis ilmining oltin davri',
        body: 'Imom al-Buxoriy, Imom at-Termiziy va Imom al-Moturidiy kabi yurtdosh allomalarimiz islomiy ilmlarni tizimlashtirganlar.',
      },
    ],
    references: ['Tarixi Buxoro', 'Siyaru A’lamin-Nubala'],
  },
  {
    id: 'lib-spirituality-ikhlas',
    category: 'spirituality',
    title: 'Qalb tarbiyasi: Ixlos va Tavakkul',
    author: 'Ruhiy tarbiya darslari',
    readTime: '5 daqiqa',
    summary: 'Amallarning qabul bo‘lish sharti — niyatni xolis Alloh uchun qilish va natijani Unga topshirish.',
    chapters: [
      {
        heading: '1. Riyo va ixlos farqi',
        body: 'Insonlar maqtovi uchun emas, Yaratganning roziligi uchun qilingan kichik amal ham barakali bo‘ladi.',
      },
    ],
    references: ['Bayyina surasi 98:5', 'Sahih al-Buxoriy, 1'],
  },
  {
    id: 'lib-beginner-arkan',
    category: 'beginner',
    title: 'Islomning besh ustuni va Imon shartlari',
    author: 'Boshlovchilar uchun qo‘llanma',
    readTime: '5 daqiqa',
    summary: 'Shahodat, Namoz, Zakot, Ro‘za va Haj hamda Imonning olti rukni haqida qisqa va ravon qo‘llanma.',
    chapters: [
      {
        heading: '1. Islomning 5 ustuni',
        body: '1) Kalimayi shahodat; 2) Besh vaqt namoz; 3) Zakot; 4) Ramazon ro‘zasi; 5) Qodir bo‘lganda Haj.',
      },
      {
        heading: '2. Imonning 6 sharti',
        body: 'Allohga, farishtalariga, kitoblariga, payg‘ambarlariga, oxirat kuniga va qadarning yaxshi-yomoni Allohdan ekaniga ishonish.',
      },
    ],
    references: ['Jibril hadisi — Sahih Muslim, 8'],
  },
  {
    id: 'lib-articles-ilm',
    category: 'articles',
    title: 'Zamonaviy hayotda vaqt barakasi',
    author: 'Shaydo Ilmiy Jamoasi',
    readTime: '4 daqiqa',
    summary: 'Tonggi bomdoddan boshlab kunni rejalashtirish va sunnatga muvofiq vaqtdan unumli foydalanish.',
    chapters: [
      {
        heading: '1. Tonggi soatlardagi baraka',
        body: 'Payg‘ambarimiz ﷺ: «Ey Allohim, ummatimning tonggi vaqtiga baraka bergin», deb duo qilganlar (Termiziy, 1212).',
      },
    ],
    references: ['Sunan at-Termiziy, 1212'],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-1',
    category: 'quran',
    difficulty: 'easy',
    question: 'Qur’oni Karim nechta suradan iborat?',
    options: ['110 ta', '114 ta', '120 ta', '99 ta'],
    correctIndex: 1,
    explanation: 'Qur’oni Karim Fotiha surasidan boshlanib Nos surasida yakunlanuvchi 114 ta suradan iborat.',
    source: 'Mushafi Sharif',
  },
  {
    id: 'q-2',
    category: 'quran',
    difficulty: 'medium',
    question: 'Qur’oni Karimdagi eng uzun sura qaysi?',
    options: ['Oli Imron', 'Niso', 'Baqara', 'A’rof'],
    correctIndex: 2,
    explanation: 'Baqara surasi 286 oyatdan iborat bo‘lib, Qur’ondagi eng uzun suradir.',
    source: 'Qur’oni Karim, 2-sura',
  },
  {
    id: 'q-3',
    category: 'prophets',
    difficulty: 'easy',
    question: 'Qur’onda qaysi payg‘ambar «Xalilulloh» (Allohning do‘sti) deb zikr etilgan?',
    options: ['Muso alayhissalom', 'Ibrohim alayhissalom', 'Nuh alayhissalom', 'Dovud alayhissalom'],
    correctIndex: 1,
    explanation: 'Niso surasi 125-oyatda Alloh taolo Ibrohim alayhissalomni do‘st (Xalil) tutgani bayon qilingan.',
    source: 'Niso surasi, 4:125',
  },
  {
    id: 'q-4',
    category: 'hadith',
    difficulty: 'easy',
    question: '«Albatta, amallar niyatlarga bog‘liqdir» hadisi qaysi to‘plamning eng birinchi hadisidir?',
    options: ['Sahih al-Buxoriy', 'Sunan Abu Dovud', 'Muvatto Molik', 'Sunan Nasaiy'],
    correctIndex: 0,
    explanation: 'Imom al-Buxoriy «Al-Jome’ as-Sahih» kitoblarini Umar ibn Xattob (r.a.) rivoyat qilgan ushbu hadis bilan boshlaganlar.',
    source: 'Sahih al-Buxoriy, 1',
  },
  {
    id: 'q-5',
    category: 'namoz',
    difficulty: 'medium',
    question: 'Hanafiy mazhabida Vitr namozi necha rakat va hukmi nima?',
    options: ['2 rakat sunnat', '3 rakat vojib', '4 rakat farz', '1 rakat nafl'],
    correctIndex: 1,
    explanation: 'Hanafiy mazhabida Vitr namozi 3 rakat bo‘lib, hukmi vojib hisoblanadi.',
    source: 'Hanafiy fiqh manbalari',
  },
  {
    id: 'q-6',
    category: 'sahaba',
    difficulty: 'medium',
    question: '«Asadulloh» (Allohning sheri) unvoniga sazovor bo‘lgan sahoba kim?',
    options: ['Xolid ibn Valid', 'Hamza ibn Abdulmuttalib', 'Bilol ibn Raboh', 'Salmon Forsiy'],
    correctIndex: 1,
    explanation: 'Payg‘ambarimiz ﷺ ning amakilari Hamza ibn Abdulmuttalib (r.a.) Asadulloh unvoni bilan mashhur.',
    source: 'Siyrat kitoblari',
  },
  {
    id: 'q-7',
    category: 'history',
    difficulty: 'hard',
    question: 'Hijriy taqvim qaysi ulug‘ voqeadan boshlab hisoblanadi?',
    options: ['Ilk vahiy tushishidan', 'Madinaga hijratdan', 'Makka fathidan', 'Badr g‘azotidan'],
    correctIndex: 1,
    explanation: 'Umar ibn Xattob (r.a.) xalifaligi davrida Payg‘ambarimiz ﷺ ning Makkadan Madinaga hijratlari yil boshi etib belgilangan.',
    source: 'Islom tarixi',
  },
  {
    id: 'q-8',
    category: 'terminology',
    difficulty: 'easy',
    question: '«Tavakkul» so‘zining ma’nosi nima?',
    options: ['Sababsiz o‘tirish', 'Sabablarni qilib, natijani Allohga topshirish', 'Faqat safar qilish', 'Ro‘za tutish'],
    correctIndex: 1,
    explanation: 'Tavakkul — inson qo‘lidan kelgan barcha halol sabablarni bajarib, qalbi bilan faqat Allohga suyanishidir.',
    source: 'Termiziy, 2517 («Tuyangni bog‘la, keyin tavakkul qil»)',
  },
];

export const DICTIONARY_TERMS: DictionaryTerm[] = [
  {
    id: 'dict-taqvo',
    arabic: 'التَّقْوَى',
    transliteration: 'At-Taqva',
    termUz: 'Taqvo',
    meaningUz: 'Allohdan qo‘rqib, gunohlardan saqlanish va buyruqlarni bajarish',
    explanation: 'Qalb hushyorligi bo‘lib, har bir holatda Allohning ko‘rib turganini his etib yashash.',
    example: '«Albatta, Alloh huzurida eng hurmatlingiz taqvodorrog‘ingizdir» (Hujurot, 49:13).',
  },
  {
    id: 'dict-ihsan',
    arabic: 'الْإِحْسَانُ',
    transliteration: 'Al-Ihsan',
    termUz: 'Ehson',
    meaningUz: 'Allohni ko‘rib turgandek ibodat qilish va barchaga yaxshilik ulashish',
    explanation: 'Jibril hadisida ibodat va xulqning eng oliy darajasi sifatida ta’riflangan.',
    example: '«Alloh yaxshilik (ehson) qiluvchilarni sevadi» (Baqara, 2:195).',
  },
  {
    id: 'dict-tavakkul',
    arabic: 'التَّوَكُّلُ',
    transliteration: 'At-Tavakkul',
    termUz: 'Tavakkul',
    meaningUz: 'Sabablarni qo‘llab, natijada Allohga suyanish',
    explanation: 'Harakat va duoni jamlab, qalbdan xotirjam bo‘lish.',
    example: '«Kim Allohga tavakkul qilsa, U unga kifoyadir» (Taloq, 65:3).',
  },
  {
    id: 'dict-sunnat',
    arabic: 'السُّنَّةُ',
    transliteration: 'As-Sunnah',
    termUz: 'Sunnat',
    meaningUz: 'Payg‘ambarimiz ﷺ ning so‘zlari, amallari va tasdiqlari',
    explanation: 'Qur’oni Karimdan keyingi ikkinchi asosiy shariat manbai va hayotiy namuna.',
    example: 'Masjidga o‘ng oyoq bilan kirish — sunnat.',
  },
  {
    id: 'dict-baraka',
    arabic: 'الْبَرَكَةُ',
    transliteration: 'Al-Barakah',
    termUz: 'Baraka',
    meaningUz: 'Oz narsada ko‘p xayr, unum va ilohiy fayz bo‘lishi',
    explanation: 'Vaqt, rizq, ilm yoki umrning sifat va manfaat jihatidan boyishi.',
    example: 'Saharlikda va halol kasbda baraka bor.',
  },
  {
    id: 'dict-istigfor',
    arabic: 'الْاِسْتِغْفَارُ',
    transliteration: "Al-Istig'far",
    termUz: "Istig'for",
    meaningUz: 'Allohdan gunohlarning kechirilishini so‘rash',
    explanation: 'Qalb zangini ketkazuvchi va rizq hamda xotirjamlik keltiruvchi zikr.',
    example: '«Astag‘firulloh» — Allohdan mag‘firat so‘rayman.',
  },
  {
    id: 'dict-zakat',
    arabic: 'الزَّكَاةُ',
    transliteration: 'Az-Zakah',
    termUz: 'Zakot',
    meaningUz: 'Poklanish va o‘sish; nisobga yetgan moldan farz qilingan ulush',
    explanation: 'Islomning besh ustunidan biri bo‘lib, muhtojlarga yordam va molni poklash vositasidir.',
    example: 'Nisobga yetgan va bir yil aylangan moldan 2,5% zakot beriladi.',
  },
  {
    id: 'dict-sabr',
    arabic: 'الصَّبْرُ',
    transliteration: 'As-Sabr',
    termUz: 'Sabr',
    meaningUz: 'Sinov va qiyinchilikda bardoshli bo‘lish, nafisni tutish',
    explanation: 'Toatda sobitlik, gunohdan tiyilish va musibatga matonat.',
    example: '«Albatta, Alloh sabr qiluvchilar bilan birgadir» (Baqara, 2:153).',
  },
];

export const ARABIC_ALPHABET = [
  { letter: 'ا', name: 'Alif', sound: 'a / o' },
  { letter: 'ب', name: 'Ba', sound: 'b' },
  { letter: 'ت', name: 'Ta', sound: 't' },
  { letter: 'ث', name: 'Sa', sound: 's (yumshoq)' },
  { letter: 'ج', name: 'Jim', sound: 'j' },
  { letter: 'ح', name: 'Ḥa', sound: 'h (tomoqdan)' },
  { letter: 'خ', name: 'Xo', sound: 'x' },
  { letter: 'د', name: 'Dol', sound: 'd' },
  { letter: 'ذ', name: 'Zol', sound: 'z (yumshoq)' },
  { letter: 'ر', name: 'Ro', sound: 'r' },
  { letter: 'ز', name: 'Zay', sound: 'z' },
  { letter: 'س', name: 'Sin', sound: 's' },
  { letter: 'ش', name: 'Shin', sound: 'sh' },
  { letter: 'ص', name: 'Sod', sound: 's (yo‘g‘on)' },
  { letter: 'ض', name: 'Zod', sound: 'z (yo‘g‘on)' },
  { letter: 'ط', name: 'To', sound: 't (yo‘g‘on)' },
  { letter: 'ظ', name: 'Zo', sound: 'z (yo‘g‘on)' },
  { letter: 'ع', name: 'Ayn', sound: '‘ (tomoqdan)' },
  { letter: 'غ', name: "G'ayn", sound: "g'" },
  { letter: 'ف', name: 'Fa', sound: 'f' },
  { letter: 'ق', name: 'Qof', sound: 'q' },
  { letter: 'ك', name: 'Kof', sound: 'k' },
  { letter: 'ل', name: 'Lom', sound: 'l' },
  { letter: 'م', name: 'Mim', sound: 'm' },
  { letter: 'ن', name: 'Nun', sound: 'n' },
  { letter: 'ه', name: 'Ha', sound: 'h (yumshoq)' },
  { letter: 'و', name: 'Vov', sound: 'v / u' },
  { letter: 'ي', name: 'Ya', sound: 'y / i' },
];

export interface WallpaperItem {
  id: string;
  category: 'names99' | 'quran' | 'calligraphy' | 'mosques' | 'kaaba' | 'geometric' | 'ramadan' | 'eid';
  title: string;
  subtitle: string;
  imageUrl?: string;
  arabicOverlay?: string;
  uzbekOverlay?: string;
  palette: [string, string];
}

export const WALLPAPERS_DATA: WallpaperItem[] = [
  {
    id: 'wp-mosque-1',
    category: 'mosques',
    title: 'Samarqand oqshomi va zumrad arklar',
    subtitle: 'Masjid hovlisi · Yuqori aniqlik',
    imageUrl: '/src/assets/images/hero_emerald_mosque_1797137867233.jpg',
    palette: ['#07100D', '#D4AF37'],
  },
  {
    id: 'wp-kaaba-1',
    category: 'kaaba',
    title: 'Baytulloh — Ka’batulloh tuni',
    subtitle: 'Masjidul Harom · Makka',
    imageUrl: '/src/assets/images/kaaba_sacred_night_1797137867716.jpg',
    palette: ['#090D12', '#D4AF37'],
  },
  {
    id: 'wp-ramadan-1',
    category: 'ramadan',
    title: 'Ramazon chirog‘i va oltin hilol',
    subtitle: 'Muborak oy · Zumrad va oltin',
    imageUrl: '/src/assets/images/ramadan_golden_crescent_1797137867904.jpg',
    palette: ['#061511', '#E2C05B'],
  },
  {
    id: 'wp-geo-1',
    category: 'geometric',
    title: 'Buxoro yulduzli naqshi',
    subtitle: 'Islomiy geometrik san’at · 9:16',
    imageUrl: '/src/assets/images/wallpaper_geometric_gold_1797137868109.jpg',
    palette: ['#0D2E23', '#D4AF37'],
  },
  {
    id: 'wp-names-1',
    category: 'names99',
    title: 'Ar-Rohman — Mehribon Zot',
    subtitle: 'Asmo ul-Husno xattotlik kartasi',
    arabicOverlay: 'الرَّحْمَٰنُ',
    uzbekOverlay: 'Cheksiz mehribon Zot',
    palette: ['#0A231C', '#D4AF37'],
  },
  {
    id: 'wp-quran-1',
    category: 'quran',
    title: 'Inna ma’al-usri yusro',
    subtitle: 'Sharh surasi 94:6',
    arabicOverlay: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    uzbekOverlay: 'Albatta, har bir qiyinchilik bilan birga yengillik bordir',
    palette: ['#071713', '#C9A23F'],
  },
  {
    id: 'wp-calligraphy-1',
    category: 'calligraphy',
    title: 'Bismillahir Rohmanir Rohim',
    subtitle: 'Suls xattotlik kompozitsiyasi',
    arabicOverlay: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    uzbekOverlay: 'Mehribon va rahmli Allohning nomi bilan',
    palette: ['#101815', '#D4AF37'],
  },
  {
    id: 'wp-eid-1',
    category: 'eid',
    title: 'Iyd Muborak — Hayit ayyomi',
    subtitle: 'Bayram tabrik fon rasmi',
    arabicOverlay: 'عِيدٌ مُبَارَكٌ',
    uzbekOverlay: 'Hayit ayyomingiz muborak bo‘lsin',
    palette: ['#0D2B22', '#F2D06B'],
  },
];

export const DAILY_FACTS: { fact: string; source: string }[] = [
  {
    fact: 'Movarounnahr zaminidan yetishib chiqqan Imom al-Buxoriy (810–870) 600 ming hadis ichidan eng sahihlarini saralab, «Sahih al-Buxoriy» kitobini jamlaganlar.',
    source: 'Siyaru A’lamin-Nubala',
  },
  {
    fact: 'Qur’oni Karimdagi «Sharh» surasida «Albatta, qiyinchilik bilan birga yengillik bordir» oyati ketma-ket ikki marta takrorlanib, umid va tasalli beradi.',
    source: 'Sharh surasi 94:5-6',
  },
  {
    fact: 'Islomda tabassum qilish, yo‘ldan ozor beruvchi narsani olib tashlash va shirin so‘z aytish ham sadaqa savobiga teng deb baholangan.',
    source: 'Sahih al-Buxoriy va Termiziy',
  },
];
