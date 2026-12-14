export type Language = 'uz' | 'ar' | 'en' | 'ru';
export type ThemeMode = 'dark' | 'light';

export type PageId =
  | 'home'
  | 'shaydo-ai'
  | 'quran'
  | 'duas'
  | 'names-99'
  | 'nasheeds'
  | 'zikr'
  | 'namoz'
  | 'hadith'
  | 'prophets'
  | 'library'
  | 'prayer-times'
  | 'qibla'
  | 'tasbeeh'
  | 'hijri-calendar'
  | 'ramadan'
  | 'quiz'
  | 'dictionary'
  | 'memorization'
  | 'reminders'
  | 'wallpapers'
  | 'kids'
  | 'my-life'
  | 'my-categories'
  | 'favorites'
  | 'downloads'
  | 'listening-history'
  | 'reading-history'
  | 'profile'
  | 'settings';

export type ContentItemType =
  | 'dua'
  | 'ayah'
  | 'surah'
  | 'hadith'
  | 'name99'
  | 'nasheed'
  | 'article'
  | 'book'
  | 'zikr'
  | 'wallpaper';

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  photoURL?: string;
  theme: ThemeMode;
  language: Language;
  arabicFontSize: number;
  city: string;
  country: string;
  calculationMethod: number;
  school: number; // 1 = Hanafi, 0 = Shafi'i/Standard
  dailyZikrTarget: number;
  dailyQuranPagesGoal: number;
  notificationsEnabled: boolean;
}

export interface CustomCategory {
  id: string;
  userId: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  isFavorite: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryItem {
  id: string;
  userId: string;
  categoryId: string;
  itemType: 'dua' | 'ayah' | 'surah' | 'hadith' | 'nasheed' | 'article' | 'book' | 'zikr';
  refId: string;
  title: string;
  subtitle: string;
  arabicText: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BookmarkItem {
  id: string;
  userId: string;
  itemType: 'dua' | 'ayah' | 'surah' | 'hadith' | 'name99' | 'nasheed' | 'article' | 'book' | 'wallpaper';
  refId: string;
  title: string;
  subtitle: string;
  arabicText: string;
  createdAt?: string;
}

export interface AiChatThread {
  id: string;
  userId: string;
  title: string;
  mode: 'islamic' | 'general';
  language: Language;
  messagesCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AiChatMessage {
  id: string;
  userId: string;
  chatId: string;
  role: 'user' | 'model';
  text: string;
  createdAt?: string;
}

export interface WorshipLog {
  dateId: string; // YYYY-MM-DD
  userId: string;
  bomdod: boolean;
  peshin: boolean;
  asr: boolean;
  shom: boolean;
  xufton: boolean;
  tasbeehCount: number;
  quranPages: number;
  ramadanFasted: boolean;
}

export interface MemorizationProgress {
  surahId: string;
  userId: string;
  memorizedCount: number;
  totalAyahs: number;
  nextRevisionDate: string;
}

export interface ActivityHistoryEntry {
  id: string;
  userId: string;
  kind: 'listen' | 'read' | 'quiz' | 'tasbeeh';
  refId: string;
  title: string;
  meta: string;
  createdAt?: string;
}

export interface DuaCategory {
  id: string;
  title: string;
  subtitle: string;
}

export interface DuaItem {
  id: string;
  categoryId: string;
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  explanation: string;
  source: string;
  audioUrl?: string;
}

export interface Name99 {
  number: number;
  arabic: string;
  transliteration: string;
  meaningUz: string;
  explanationUz: string;
}

export interface SurahMeta {
  number: number;
  arabic: string;
  nameUz: string;
  nameEn: string;
  ayahs: number;
  type: 'Makkiy' | 'Madaniy';
  juz: number;
}

export interface AyahData {
  number: number; // global ayah number
  numberInSurah: number;
  arabic: string;
  transliteration: string;
  uzbek: string;
  english: string;
  russian: string;
  juz: number;
  page: number;
}

export interface HadithItem {
  id: string;
  category: string;
  arabic: string;
  uzbek: string;
  collection: string;
  hadithNumber: string;
  grade: string;
}

export interface ProphetStory {
  id: string;
  order: number;
  nameUz: string;
  nameArabic: string;
  title: string;
  era: string;
  biography: string;
  historicalContext: string;
  keyEvents: string[];
  lessons: string[];
  quranReferences: string[];
}

export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  category:
    | 'arabic'
    | 'uzbek'
    | 'english'
    | 'turkish'
    | 'inspirational'
    | 'peaceful'
    | 'educational';
  durationLabel: string;
  audioUrl: string;
  sourceNote: string;
  arabicSubtitle?: string;
}

export interface LibraryEntry {
  id: string;
  category:
    | 'tafsir'
    | 'history'
    | 'seerah'
    | 'sahaba'
    | 'fiqh'
    | 'manners'
    | 'spirituality'
    | 'beginner'
    | 'articles';
  title: string;
  author: string;
  readTime: string;
  summary: string;
  chapters: { heading: string; body: string }[];
  references: string[];
}

export interface QuizQuestion {
  id: string;
  category:
    | 'quran'
    | 'prophets'
    | 'sahaba'
    | 'hadith'
    | 'namoz'
    | 'history'
    | 'terminology'
    | 'general';
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: string;
}

export interface DictionaryTerm {
  id: string;
  arabic: string;
  transliteration: string;
  termUz: string;
  meaningUz: string;
  explanation: string;
  example: string;
}

export interface OfflineRecord {
  id: string;
  kind: 'surah' | 'dua' | 'hadith' | 'article' | 'audio';
  title: string;
  subtitle: string;
  savedAt: string;
  payload: unknown;
}
