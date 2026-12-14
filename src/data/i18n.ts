import type { Language, PageId } from '../types';

export const LANGUAGE_LABELS: Record<Language, string> = {
  uz: "O'zbek",
  ar: 'العربية',
  en: 'English',
  ru: 'Русский',
};

export interface NavItemDef {
  id: PageId;
  group: 'main' | 'quran_dua' | 'worship' | 'learning' | 'personal';
  labels: Record<Language, string>;
}

export const NAV_GROUPS: Record<NavItemDef['group'], Record<Language, string>> = {
  main: { uz: 'Asosiy', ar: 'الرئيسية', en: 'Core', ru: 'Основное' },
  quran_dua: { uz: "Qur'on va Duolar", ar: 'القرآن والأدعية', en: 'Quran & Duas', ru: 'Коран и Дуа' },
  worship: { uz: 'Ibodat va Vaqt', ar: 'العبادة والمواقيت', en: 'Worship & Time', ru: 'Поклонение' },
  learning: { uz: "Ta'lim va Kutubxona", ar: 'التعليم والمكتبة', en: 'Learning & Library', ru: 'Обучение' },
  personal: { uz: 'Shaxsiy Kabinet', ar: 'حسابي', en: 'Personal', ru: 'Личное' },
};

export const NAV_ITEMS: NavItemDef[] = [
  { id: 'home', group: 'main', labels: { uz: 'Bosh sahifa', ar: 'الصفحة الرئيسية', en: 'Home', ru: 'Главная' } },
  { id: 'shaydo-ai', group: 'main', labels: { uz: 'Shaydo AI', ar: 'شيدو الذكي', en: 'Shaydo AI', ru: 'Shaydo AI' } },

  { id: 'quran', group: 'quran_dua', labels: { uz: "Qur'oni Karim", ar: 'القرآن الكريم', en: 'Quran Karim', ru: 'Священный Коран' } },
  { id: 'duas', group: 'quran_dua', labels: { uz: 'Barcha duolar', ar: 'جميع الأدعية', en: 'All Duas', ru: 'Все дуа' } },
  { id: 'names-99', group: 'quran_dua', labels: { uz: 'Allohning 99 ismi', ar: 'أسماء الله الحسنى', en: '99 Names of Allah', ru: '99 имён Аллаха' } },
  { id: 'nasheeds', group: 'quran_dua', labels: { uz: 'Nashidalar', ar: 'الأناشيد', en: 'Nasheeds', ru: 'Нашиды' } },
  { id: 'zikr', group: 'quran_dua', labels: { uz: 'Zikrlar', ar: 'الأذكار', en: 'Zikr', ru: 'Зикры' } },

  { id: 'namoz', group: 'worship', labels: { uz: "Namoz o'rganish", ar: 'تعلم الصلاة', en: 'Namoz Learning', ru: 'Обучение намазу' } },
  { id: 'prayer-times', group: 'worship', labels: { uz: 'Namoz vaqtlari', ar: 'مواقيت الصلاة', en: 'Prayer Times', ru: 'Время намаза' } },
  { id: 'qibla', group: 'worship', labels: { uz: 'Qibla kompas', ar: 'بوصلة القبلة', en: 'Qibla Compass', ru: 'Компас Киблы' } },
  { id: 'tasbeeh', group: 'worship', labels: { uz: 'Elektron tasbeh', ar: 'المسبحة الإلكترونية', en: 'Digital Tasbeeh', ru: 'Электронный тасбих' } },
  { id: 'hijri-calendar', group: 'worship', labels: { uz: 'Hijriy taqvim', ar: 'التقويم الهجري', en: 'Hijri Calendar', ru: 'Хиджри календарь' } },
  { id: 'ramadan', group: 'worship', labels: { uz: 'Ramazon markazi', ar: 'مركز رمضان', en: 'Ramadan Center', ru: 'Центр Рамадана' } },

  { id: 'hadith', group: 'learning', labels: { uz: 'Hadislar', ar: 'الأحاديث', en: 'Hadith Library', ru: 'Хадисы' } },
  { id: 'prophets', group: 'learning', labels: { uz: "Payg'ambarlar qissalari", ar: 'قصص الأنبياء', en: "Prophets' Stories", ru: 'Истории пророков' } },
  { id: 'library', group: 'learning', labels: { uz: 'Islomiy kutubxona', ar: 'المكتبة الإسلامية', en: 'Islamic Library', ru: 'Исламская библиотека' } },
  { id: 'quiz', group: 'learning', labels: { uz: 'Islomiy viktorina', ar: 'مسابقة إسلامية', en: 'Islamic Quiz', ru: 'Исламская викторина' } },
  { id: 'dictionary', group: 'learning', labels: { uz: "Islomiy lug'at", ar: 'القاموس الإسلامي', en: 'Islamic Dictionary', ru: 'Исламский словарь' } },
  { id: 'memorization', group: 'learning', labels: { uz: "Qur'on yodlash", ar: 'تحفيظ القرآن', en: 'Quran Memorization', ru: 'Заучивание Корана' } },
  { id: 'reminders', group: 'learning', labels: { uz: 'Kunlik eslatmalar', ar: 'تذكيرات يومية', en: 'Daily Reminders', ru: 'Ежедневные напоминания' } },
  { id: 'wallpapers', group: 'learning', labels: { uz: 'Islomiy fon rasmlari', ar: 'خلفيات إسلامية', en: 'Islamic Wallpapers', ru: 'Исламские обои' } },
  { id: 'kids', group: 'learning', labels: { uz: 'Bolalar uchun Islom', ar: 'الإسلام للأطفال', en: 'Kids Islamic Learning', ru: 'Ислам для детей' } },

  { id: 'my-life', group: 'personal', labels: { uz: 'Mening Islomiy hayotim', ar: 'حياتي الإسلامية', en: 'My Islamic Life', ru: 'Моя исламская жизнь' } },
  { id: 'my-categories', group: 'personal', labels: { uz: 'Mening kategoriyalarim', ar: 'فئاتي الخاصة', en: 'My Categories', ru: 'Мои категории' } },
  { id: 'favorites', group: 'personal', labels: { uz: 'Sevimlilar', ar: 'المفضلة', en: 'Favorites', ru: 'Избранное' } },
  { id: 'downloads', group: 'personal', labels: { uz: 'Yuklab olinganlar', ar: 'التنزيلات', en: 'Downloads', ru: 'Загрузки' } },
  { id: 'listening-history', group: 'personal', labels: { uz: 'Tinglash tarixi', ar: 'سجل الاستماع', en: 'Listening History', ru: 'История прослушивания' } },
  { id: 'reading-history', group: 'personal', labels: { uz: "O'qish tarixi", ar: 'سجل القراءة', en: 'Reading History', ru: 'История чтения' } },
  { id: 'profile', group: 'personal', labels: { uz: 'Profil', ar: 'الملف الشخصي', en: 'Profile', ru: 'Профиль' } },
  { id: 'settings', group: 'personal', labels: { uz: 'Sozlamalar', ar: 'الإعدادات', en: 'Settings', ru: 'Настройки' } },
];

export const UI_STRINGS: Record<Language, {
  tagline: string;
  searchPlaceholder: string;
  askShaydo: string;
  signIn: string;
  guestMode: string;
  copy: string;
  copied: string;
  favorite: string;
  saved: string;
  addToCategory: string;
  share: string;
  downloadOffline: string;
  offlineSaved: string;
  loading: string;
  retry: string;
  noResults: string;
}> = {
  uz: {
    tagline: 'Sizning Aqlli Islomiy Hamrohingiz',
    searchPlaceholder: "Qur'on, duo, hadis, 99 ism yoki lug'atdan qidiring...",
    askShaydo: "Shaydo AI dan so'rash",
    signIn: 'Kirish',
    guestMode: 'Mehmon rejimi',
    copy: 'Nusxa olish',
    copied: 'Nusxa olindi',
    favorite: 'Saqlash',
    saved: 'Saqlangan',
    addToCategory: "Kategoriyaga qo'shish",
    share: 'Ulashish',
    downloadOffline: 'Oflayn saqlash',
    offlineSaved: 'Oflayn mavjud',
    loading: 'Yuklanmoqda...',
    retry: 'Qayta urinish',
    noResults: "Hech qanday natija topilmadi.",
  },
  ar: {
    tagline: 'رفيقك الإسلامي الذكي',
    searchPlaceholder: 'ابحث في القرآن والأدعية والأحاديث والأسماء الحسنى...',
    askShaydo: 'اسأل شيدو الذكي',
    signIn: 'تسجيل الدخول',
    guestMode: 'وضع الضيف',
    copy: 'نسخ',
    copied: 'تم النسخ',
    favorite: 'حفظ',
    saved: 'محفوظ',
    addToCategory: 'إضافة إلى فئة',
    share: 'مشاركة',
    downloadOffline: 'حفظ دون إنترنت',
    offlineSaved: 'متاح دون إنترنت',
    loading: 'جارٍ التحميل...',
    retry: 'إعادة المحاولة',
    noResults: 'لم يتم العثور على نتائج.',
  },
  en: {
    tagline: 'Your Intelligent Islamic Companion',
    searchPlaceholder: 'Search Quran, duas, hadith, 99 names, or dictionary...',
    askShaydo: 'Ask Shaydo AI',
    signIn: 'Sign In',
    guestMode: 'Guest Mode',
    copy: 'Copy',
    copied: 'Copied',
    favorite: 'Save',
    saved: 'Saved',
    addToCategory: 'Add to Category',
    share: 'Share',
    downloadOffline: 'Save Offline',
    offlineSaved: 'Saved Offline',
    loading: 'Loading...',
    retry: 'Retry',
    noResults: 'No matching results found.',
  },
  ru: {
    tagline: 'Ваш умный исламский спутник',
    searchPlaceholder: 'Поиск по Корану, дуа, хадисам, 99 именам и словарю...',
    askShaydo: 'Спросить Shaydo AI',
    signIn: 'Войти',
    guestMode: 'Гостевой режим',
    copy: 'Копировать',
    copied: 'Скопировано',
    favorite: 'Сохранить',
    saved: 'Сохранено',
    addToCategory: 'В категорию',
    share: 'Поделиться',
    downloadOffline: 'Сохранить офлайн',
    offlineSaved: 'Доступно офлайн',
    loading: 'Загрузка...',
    retry: 'Повторить',
    noResults: 'Ничего не найдено.',
  },
};
