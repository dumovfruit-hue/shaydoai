import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  signInWithPopup,
  signOut,
} from '../lib/firebase';
import {
  fetchPrayerTimesByCity,
  getOfflineVault,
  removeOfflineRecord,
  saveOfflineRecord,
  type PrayerTimesResult,
} from '../services/api';
import type {
  ActivityHistoryEntry,
  BookmarkItem,
  CategoryItem,
  CustomCategory,
  Language,
  MemorizationProgress,
  OfflineRecord,
  PageId,
  ThemeMode,
  UserProfile,
  WorshipLog,
} from '../types';

export interface ReminderItem {
  id: string;
  title: string;
  time: string;
  enabled: boolean;
  category: 'prayer' | 'zikr' | 'quran' | 'dua' | 'ramadan' | 'custom';
}

interface AppContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  selectedDuaCategory: string;
  setSelectedDuaCategory: (id: string) => void;
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  arabicFontSize: number;
  setArabicFontSize: (size: number) => void;

  // Auth & Profile
  authReady: boolean;
  user: User | null;
  profile: UserProfile;
  updateUserPrefs: (patch: Partial<UserProfile>) => Promise<void>;
  signInGoogle: () => Promise<void>;
  logoutUser: () => Promise<void>;
  authError: string | null;
  setAuthError: (msg: string | null) => void;

  // Prayer Times
  prayerTimes: PrayerTimesResult | null;
  prayerLoading: boolean;
  prayerError: string | null;
  refreshPrayerTimes: () => Promise<void>;

  // Personal Categories & Bookmarks
  categories: CustomCategory[];
  categoryItems: CategoryItem[];
  bookmarks: BookmarkItem[];
  createCategory: (input: { name: string; icon: string; color: string; description: string }) => Promise<CustomCategory>;
  updateCategory: (id: string, patch: Partial<Pick<CustomCategory, 'name' | 'icon' | 'color' | 'description' | 'isFavorite'>>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addItemToCategory: (input: Omit<CategoryItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  removeItemFromCategory: (itemId: string) => Promise<void>;
  moveItemToCategory: (itemId: string, targetCategoryId: string) => Promise<void>;
  toggleBookmark: (input: Omit<BookmarkItem, 'id' | 'userId' | 'createdAt'>) => Promise<boolean>;
  isBookmarked: (refId: string) => boolean;

  // Worship & Memorization & History
  todayLog: WorshipLog;
  togglePrayerDone: (key: 'bomdod' | 'peshin' | 'asr' | 'shom' | 'xufton') => Promise<void>;
  addTasbeehCount: (delta: number) => Promise<void>;
  setQuranPagesToday: (pages: number) => Promise<void>;
  toggleRamadanFasted: () => Promise<void>;
  memorizationMap: Record<string, MemorizationProgress>;
  updateMemorization: (surahId: number, memorizedCount: number, totalAyahs: number) => Promise<void>;
  history: ActivityHistoryEntry[];
  logActivity: (kind: ActivityHistoryEntry['kind'], refId: string, title: string, meta: string) => Promise<void>;

  // Continue Reading & Offline & Reminders
  lastRead: { surahNumber: number; ayahNumber: number } | null;
  setLastRead: (surahNumber: number, ayahNumber: number) => void;
  offlineVault: OfflineRecord[];
  saveOffline: (record: OfflineRecord) => void;
  removeOffline: (id: string) => void;
  reminders: ReminderItem[];
  setReminders: React.Dispatch<React.SetStateAction<ReminderItem[]>>;

  // Modals
  categoryPickerTarget: Omit<CategoryItem, 'id' | 'userId' | 'categoryId' | 'createdAt' | 'updatedAt'> | null;
  openCategoryPicker: (item: Omit<CategoryItem, 'id' | 'userId' | 'categoryId' | 'createdAt' | 'updatedAt'>) => void;
  closeCategoryPicker: () => void;
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  askShaydoPrompt: string | null;
  setAskShaydoPrompt: (prompt: string | null) => void;
  askShaydo: (promptText: string) => void;
}

const DEFAULT_PROFILE: UserProfile = {
  uid: 'guest',
  displayName: 'Mehmon foydalanuvchi',
  theme: 'dark',
  language: 'uz',
  arabicFontSize: 26,
  city: 'Tashkent',
  country: 'Uzbekistan',
  calculationMethod: 3,
  school: 1, // Hanafi
  dailyZikrTarget: 100,
  dailyQuranPagesGoal: 4,
  notificationsEnabled: false,
};

const DEFAULT_REMINDERS: ReminderItem[] = [
  { id: 'rem-prayer', title: 'Besh vaqt namoz eslatmalari', time: '05:00', enabled: true, category: 'prayer' },
  { id: 'rem-morning-zikr', title: 'Ertalabki zikr va duolar', time: '06:30', enabled: true, category: 'zikr' },
  { id: 'rem-quran', title: 'Kunlik Qur’on tilovati', time: '20:00', enabled: true, category: 'quran' },
  { id: 'rem-evening-dua', title: 'Kechki himoya duolari', time: '18:30', enabled: false, category: 'dua' },
  { id: 'rem-ramadan', title: 'Saharlik va iftorlik eslatmasi', time: '04:30', enabled: false, category: 'ramadan' },
];

function getTodayDateId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [selectedDuaCategory, setSelectedDuaCategory] = useState<string>('ertalabki');

  const [profile, setProfile] = useState<UserProfile>(() =>
    loadLocal<UserProfile>('shaydo_profile_v1', DEFAULT_PROFILE),
  );
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [prayerTimes, setPrayerTimes] = useState<PrayerTimesResult | null>(null);
  const [prayerLoading, setPrayerLoading] = useState(true);
  const [prayerError, setPrayerError] = useState<string | null>(null);

  const [categories, setCategories] = useState<CustomCategory[]>(() =>
    loadLocal<CustomCategory[]>('shaydo_categories_v1', [
      {
        id: 'cat_sevimli_duolar',
        userId: 'guest',
        name: 'Mening sevimli duolarim',
        icon: 'Heart',
        color: '#D4AF37',
        description: 'Har kuni o‘qiladigan tanlangan duolar to‘plami',
        isFavorite: true,
        sortOrder: 1,
      },
      {
        id: 'cat_yodlash_duolar',
        userId: 'guest',
        name: "Yodlashim kerak bo'lgan duolar",
        icon: 'BookOpen',
        color: '#10B981',
        description: 'Yod olish rejasidagi muborak duolar',
        isFavorite: false,
        sortOrder: 2,
      },
    ]),
  );
  const [categoryItems, setCategoryItems] = useState<CategoryItem[]>(() =>
    loadLocal<CategoryItem[]>('shaydo_category_items_v1', []),
  );
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() =>
    loadLocal<BookmarkItem[]>('shaydo_bookmarks_v1', []),
  );

  const dateId = getTodayDateId();
  const [todayLog, setTodayLog] = useState<WorshipLog>(() =>
    loadLocal<WorshipLog>(`shaydo_worship_${dateId}`, {
      dateId,
      userId: 'guest',
      bomdod: false,
      peshin: false,
      asr: false,
      shom: false,
      xufton: false,
      tasbeehCount: 0,
      quranPages: 0,
      ramadanFasted: false,
    }),
  );

  const [memorizationMap, setMemorizationMap] = useState<Record<string, MemorizationProgress>>(() =>
    loadLocal<Record<string, MemorizationProgress>>('shaydo_memorization_v1', {}),
  );
  const [history, setHistory] = useState<ActivityHistoryEntry[]>(() =>
    loadLocal<ActivityHistoryEntry[]>('shaydo_history_v1', []),
  );
  const [lastRead, setLastReadState] = useState<{ surahNumber: number; ayahNumber: number } | null>(() =>
    loadLocal<{ surahNumber: number; ayahNumber: number } | null>('shaydo_last_read_v1', null),
  );
  const [offlineVault, setOfflineVault] = useState<OfflineRecord[]>(() => getOfflineVault());
  const [reminders, setReminders] = useState<ReminderItem[]>(() =>
    loadLocal<ReminderItem[]>('shaydo_reminders_v1', DEFAULT_REMINDERS),
  );

  const [categoryPickerTarget, setCategoryPickerTarget] = useState<
    Omit<CategoryItem, 'id' | 'userId' | 'categoryId' | 'createdAt' | 'updatedAt'> | null
  >(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [askShaydoPrompt, setAskShaydoPrompt] = useState<string | null>(null);

  // Sync HTML theme class and RTL direction
  useEffect(() => {
    const root = document.documentElement;
    if (profile.theme === 'dark') {
      root.classList.add('dark');
      document.body.className =
        'bg-[#07100D] text-[#F5F2EB] antialiased selection:bg-[#D4AF37]/25 selection:text-[#F5F2EB]';
    } else {
      root.classList.remove('dark');
      document.body.className =
        'bg-[#FAF7F0] text-[#0F241D] antialiased selection:bg-[#0F4C3A]/20 selection:text-[#0F241D]';
    }
    root.lang = profile.language;
    root.dir = profile.language === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('shaydo_profile_v1', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('shaydo_reminders_v1', JSON.stringify(reminders));
  }, [reminders]);

  const isCloudVerified = Boolean(user && user.emailVerified);

  // Load Firestore data when authenticated & verified
  const loadCloudUserState = useCallback(
    async (firebaseUser: User) => {
      if (!firebaseUser.emailVerified) return;
      const uid = firebaseUser.uid;
      try {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          const initialProfile: UserProfile = {
            ...profile,
            uid,
            displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Foydalanuvchi',
            email: firebaseUser.email || '',
            photoURL: firebaseUser.photoURL || '',
          };
          await setDoc(userRef, {
            ...initialProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(initialProfile);
        } else {
          const data = userSnap.data() as Partial<UserProfile>;
          setProfile((prev) => ({
            ...prev,
            ...data,
            uid,
          }));
        }

        // Load Categories
        const catSnap = await getDocs(
          query(collection(db, `users/${uid}/categories`), where('userId', '==', uid), limit(100)),
        );
        if (!catSnap.empty) {
          setCategories(
            catSnap.docs
              .map((d) => d.data() as CustomCategory)
              .sort((a, b) => a.sortOrder - b.sortOrder),
          );
        }

        // Load Category Items
        const itemsSnap = await getDocs(
          query(collection(db, `users/${uid}/categoryItems`), where('userId', '==', uid), limit(250)),
        );
        setCategoryItems(itemsSnap.docs.map((d) => d.data() as CategoryItem));

        // Load Bookmarks
        const bmSnap = await getDocs(
          query(collection(db, `users/${uid}/bookmarks`), where('userId', '==', uid), limit(250)),
        );
        setBookmarks(bmSnap.docs.map((d) => d.data() as BookmarkItem));

        // Load Today's Worship Log
        const logSnap = await getDoc(doc(db, `users/${uid}/worshipLogs`, dateId));
        if (logSnap.exists()) {
          setTodayLog(logSnap.data() as WorshipLog);
        }

        // Load Memorization
        const memSnap = await getDocs(
          query(collection(db, `users/${uid}/memorization`), where('userId', '==', uid), limit(114)),
        );
        const memObj: Record<string, MemorizationProgress> = {};
        memSnap.docs.forEach((d) => {
          const val = d.data() as MemorizationProgress;
          memObj[val.surahId] = val;
        });
        setMemorizationMap(memObj);

        // Load History
        const histSnap = await getDocs(
          query(
            collection(db, `users/${uid}/history`),
            where('userId', '==', uid),
            orderBy('createdAt', 'desc'),
            limit(60),
          ),
        );
        setHistory(histSnap.docs.map((d) => d.data() as ActivityHistoryEntry));
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }
    },
    [dateId],
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser && firebaseUser.emailVerified) {
        loadCloudUserState(firebaseUser).catch((e) => console.error(e));
      }
    });
    return unsub;
  }, [loadCloudUserState]);

  const refreshPrayerTimes = useCallback(async () => {
    setPrayerLoading(true);
    setPrayerError(null);
    try {
      const data = await fetchPrayerTimesByCity(
        profile.city,
        profile.country,
        profile.calculationMethod,
        profile.school,
      );
      setPrayerTimes(data);
    } catch (err) {
      setPrayerError(err instanceof Error ? err.message : 'Namoz vaqtlarini yuklab bo‘lmadi.');
    } finally {
      setPrayerLoading(false);
    }
  }, [profile.city, profile.country, profile.calculationMethod, profile.school]);

  useEffect(() => {
    refreshPrayerTimes();
  }, [refreshPrayerTimes]);

  const updateUserPrefs = async (patch: Partial<UserProfile>) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    if (isCloudVerified && user) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
  };

  const setTheme = (theme: ThemeMode) => {
    updateUserPrefs({ theme });
  };

  const toggleTheme = () => {
    setTheme(profile.theme === 'dark' ? 'light' : 'dark');
  };

  const setLanguage = (language: Language) => {
    updateUserPrefs({ language });
  };

  const setArabicFontSize = (arabicFontSize: number) => {
    updateUserPrefs({ arabicFontSize: Math.min(44, Math.max(16, arabicFontSize)) });
  };

  const signInGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google orqali kirishda xatolik yuz berdi.');
    }
  };

  const logoutUser = async () => {
    await signOut(auth);
    setUser(null);
  };

  // Custom Categories CRUD
  const createCategory = async (input: {
    name: string;
    icon: string;
    color: string;
    description: string;
  }): Promise<CustomCategory> => {
    const id = makeId('cat');
    const uid = isCloudVerified && user ? user.uid : 'guest';
    const cat: CustomCategory = {
      id,
      userId: uid,
      name: input.name.trim().slice(0, 80),
      icon: input.icon.slice(0, 40) || 'Folder',
      color: input.color.slice(0, 32) || '#D4AF37',
      description: input.description.trim().slice(0, 300),
      isFavorite: false,
      sortOrder: categories.length + 1,
    };
    const next = [...categories, cat];
    setCategories(next);
    localStorage.setItem('shaydo_categories_v1', JSON.stringify(next));

    if (isCloudVerified && user) {
      try {
        await setDoc(doc(db, `users/${user.uid}/categories`, id), {
          ...cat,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/categories/${id}`);
      }
    }
    return cat;
  };

  const updateCategory = async (
    id: string,
    patch: Partial<Pick<CustomCategory, 'name' | 'icon' | 'color' | 'description' | 'isFavorite'>>,
  ) => {
    const next = categories.map((c) => (c.id === id ? { ...c, ...patch } : c));
    setCategories(next);
    localStorage.setItem('shaydo_categories_v1', JSON.stringify(next));

    if (isCloudVerified && user) {
      try {
        await updateDoc(doc(db, `users/${user.uid}/categories`, id), {
          ...patch,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/categories/${id}`);
      }
    }
  };

  const deleteCategory = async (id: string) => {
    const nextCats = categories.filter((c) => c.id !== id);
    const removedItems = categoryItems.filter((i) => i.categoryId === id);
    const nextItems = categoryItems.filter((i) => i.categoryId !== id);
    setCategories(nextCats);
    setCategoryItems(nextItems);
    localStorage.setItem('shaydo_categories_v1', JSON.stringify(nextCats));
    localStorage.setItem('shaydo_category_items_v1', JSON.stringify(nextItems));

    if (isCloudVerified && user) {
      try {
        for (const item of removedItems) {
          await deleteDoc(doc(db, `users/${user.uid}/categoryItems`, item.id));
        }
        await deleteDoc(doc(db, `users/${user.uid}/categories`, id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/categories/${id}`);
      }
    }
  };

  const addItemToCategory = async (
    input: Omit<CategoryItem, 'id' | 'userId' | 'createdAt' | 'updatedAt'>,
  ) => {
    const existsAlready = categoryItems.some(
      (i) => i.categoryId === input.categoryId && i.refId === input.refId,
    );
    if (existsAlready) return;

    const id = makeId('ci');
    const uid = isCloudVerified && user ? user.uid : 'guest';
    const item: CategoryItem = {
      id,
      userId: uid,
      categoryId: input.categoryId,
      itemType: input.itemType,
      refId: input.refId.slice(0, 160),
      title: input.title.slice(0, 200),
      subtitle: input.subtitle.slice(0, 300),
      arabicText: input.arabicText.slice(0, 2000),
    };
    const next = [item, ...categoryItems];
    setCategoryItems(next);
    localStorage.setItem('shaydo_category_items_v1', JSON.stringify(next));

    if (isCloudVerified && user) {
      try {
        const catRef = doc(db, `users/${user.uid}/categories`, input.categoryId);
        const catSnap = await getDoc(catRef);
        if (!catSnap.exists()) {
          const localCat = categories.find((c) => c.id === input.categoryId);
          if (localCat) {
            await setDoc(catRef, {
              ...localCat,
              userId: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        await setDoc(doc(db, `users/${user.uid}/categoryItems`, id), {
          ...item,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/categoryItems/${id}`);
      }
    }
  };

  const removeItemFromCategory = async (itemId: string) => {
    const next = categoryItems.filter((i) => i.id !== itemId);
    setCategoryItems(next);
    localStorage.setItem('shaydo_category_items_v1', JSON.stringify(next));

    if (isCloudVerified && user) {
      try {
        await deleteDoc(doc(db, `users/${user.uid}/categoryItems`, itemId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/categoryItems/${itemId}`);
      }
    }
  };

  const moveItemToCategory = async (itemId: string, targetCategoryId: string) => {
    const next = categoryItems.map((i) =>
      i.id === itemId ? { ...i, categoryId: targetCategoryId } : i,
    );
    setCategoryItems(next);
    localStorage.setItem('shaydo_category_items_v1', JSON.stringify(next));

    if (isCloudVerified && user) {
      try {
        await updateDoc(doc(db, `users/${user.uid}/categoryItems`, itemId), {
          categoryId: targetCategoryId,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/categoryItems/${itemId}`);
      }
    }
  };

  // Bookmarks
  const isBookmarked = useCallback(
    (refId: string) => bookmarks.some((b) => b.refId === refId),
    [bookmarks],
  );

  const toggleBookmark = async (
    input: Omit<BookmarkItem, 'id' | 'userId' | 'createdAt'>,
  ): Promise<boolean> => {
    const existingBm = bookmarks.find((b) => b.refId === input.refId);
    if (existingBm) {
      const next = bookmarks.filter((b) => b.id !== existingBm.id);
      setBookmarks(next);
      localStorage.setItem('shaydo_bookmarks_v1', JSON.stringify(next));
      if (isCloudVerified && user) {
        try {
          await deleteDoc(doc(db, `users/${user.uid}/bookmarks`, existingBm.id));
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/bookmarks/${existingBm.id}`);
        }
      }
      return false;
    }

    const id = makeId('bm');
    const uid = isCloudVerified && user ? user.uid : 'guest';
    const item: BookmarkItem = {
      id,
      userId: uid,
      itemType: input.itemType,
      refId: input.refId.slice(0, 160),
      title: input.title.slice(0, 200),
      subtitle: input.subtitle.slice(0, 300),
      arabicText: input.arabicText.slice(0, 2000),
    };
    const next = [item, ...bookmarks];
    setBookmarks(next);
    localStorage.setItem('shaydo_bookmarks_v1', JSON.stringify(next));

    if (isCloudVerified && user) {
      try {
        await setDoc(doc(db, `users/${user.uid}/bookmarks`, id), {
          ...item,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/bookmarks/${id}`);
      }
    }
    return true;
  };

  // Worship Log Persistence
  const persistWorshipLog = async (nextLog: WorshipLog) => {
    setTodayLog(nextLog);
    localStorage.setItem(`shaydo_worship_${dateId}`, JSON.stringify(nextLog));
    if (isCloudVerified && user) {
      const uid = user.uid;
      const logRef = doc(db, `users/${uid}/worshipLogs`, dateId);
      try {
        const snap = await getDoc(logRef);
        if (!snap.exists()) {
          await setDoc(logRef, {
            ...nextLog,
            userId: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(logRef, {
            bomdod: nextLog.bomdod,
            peshin: nextLog.peshin,
            asr: nextLog.asr,
            shom: nextLog.shom,
            xufton: nextLog.xufton,
            tasbeehCount: nextLog.tasbeehCount,
            quranPages: nextLog.quranPages,
            ramadanFasted: nextLog.ramadanFasted,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${uid}/worshipLogs/${dateId}`);
      }
    }
  };

  const togglePrayerDone = async (key: 'bomdod' | 'peshin' | 'asr' | 'shom' | 'xufton') => {
    await persistWorshipLog({ ...todayLog, [key]: !todayLog[key] });
  };

  const addTasbeehCount = async (delta: number) => {
    await persistWorshipLog({
      ...todayLog,
      tasbeehCount: Math.max(0, todayLog.tasbeehCount + delta),
    });
  };

  const setQuranPagesToday = async (pages: number) => {
    await persistWorshipLog({
      ...todayLog,
      quranPages: Math.max(0, Math.min(604, pages)),
    });
  };

  const toggleRamadanFasted = async () => {
    await persistWorshipLog({ ...todayLog, ramadanFasted: !todayLog.ramadanFasted });
  };

  const updateMemorization = async (surahId: number, memorizedCount: number, totalAyahs: number) => {
    const sid = String(surahId);
    const uid = isCloudVerified && user ? user.uid : 'guest';
    const nextRev = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
    const entry: MemorizationProgress = {
      surahId: sid,
      userId: uid,
      memorizedCount: Math.max(0, Math.min(totalAyahs, memorizedCount)),
      totalAyahs,
      nextRevisionDate: nextRev,
    };
    const nextMap = { ...memorizationMap, [sid]: entry };
    setMemorizationMap(nextMap);
    localStorage.setItem('shaydo_memorization_v1', JSON.stringify(nextMap));

    if (isCloudVerified && user) {
      const mRef = doc(db, `users/${user.uid}/memorization`, sid);
      try {
        const snap = await getDoc(mRef);
        if (!snap.exists()) {
          await setDoc(mRef, {
            ...entry,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(mRef, {
            memorizedCount: entry.memorizedCount,
            totalAyahs: entry.totalAyahs,
            nextRevisionDate: entry.nextRevisionDate,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/memorization/${sid}`);
      }
    }
  };

  const logActivity = useCallback(
    async (kind: ActivityHistoryEntry['kind'], refId: string, title: string, meta: string) => {
      const id = makeId('hist');
      const uid = isCloudVerified && user ? user.uid : 'guest';
      const entry: ActivityHistoryEntry = {
        id,
        userId: uid,
        kind,
        refId: refId.slice(0, 160),
        title: title.slice(0, 200),
        meta: meta.slice(0, 200),
        createdAt: new Date().toISOString(),
      };
      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, 80);
        localStorage.setItem('shaydo_history_v1', JSON.stringify(next));
        return next;
      });
      if (isCloudVerified && user) {
        try {
          await setDoc(doc(db, `users/${user.uid}/history`, id), {
            id,
            userId: user.uid,
            kind: entry.kind,
            refId: entry.refId,
            title: entry.title,
            meta: entry.meta,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/history/${id}`);
        }
      }
    },
    [isCloudVerified, user],
  );

  const setLastRead = (surahNumber: number, ayahNumber: number) => {
    const val = { surahNumber, ayahNumber };
    setLastReadState(val);
    localStorage.setItem('shaydo_last_read_v1', JSON.stringify(val));
  };

  const saveOffline = (record: OfflineRecord) => {
    setOfflineVault(saveOfflineRecord(record));
  };

  const removeOffline = (id: string) => {
    setOfflineVault(removeOfflineRecord(id));
  };

  const askShaydo = (promptText: string) => {
    setAskShaydoPrompt(promptText);
    setActivePage('shaydo-ai');
  };

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        selectedDuaCategory,
        setSelectedDuaCategory,
        theme: profile.theme,
        setTheme,
        toggleTheme,
        language: profile.language,
        setLanguage,
        arabicFontSize: profile.arabicFontSize,
        setArabicFontSize,
        authReady,
        user,
        profile,
        updateUserPrefs,
        signInGoogle,
        logoutUser,
        authError,
        setAuthError,
        prayerTimes,
        prayerLoading,
        prayerError,
        refreshPrayerTimes,
        categories,
        categoryItems,
        bookmarks,
        createCategory,
        updateCategory,
        deleteCategory,
        addItemToCategory,
        removeItemFromCategory,
        moveItemToCategory,
        toggleBookmark,
        isBookmarked,
        todayLog,
        togglePrayerDone,
        addTasbeehCount,
        setQuranPagesToday,
        toggleRamadanFasted,
        memorizationMap,
        updateMemorization,
        history,
        logActivity,
        lastRead,
        setLastRead,
        offlineVault,
        saveOffline,
        removeOffline,
        reminders,
        setReminders,
        categoryPickerTarget,
        openCategoryPicker: setCategoryPickerTarget,
        closeCategoryPicker: () => setCategoryPickerTarget(null),
        searchModalOpen,
        setSearchModalOpen,
        askShaydoPrompt,
        setAskShaydoPrompt,
        askShaydo,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
