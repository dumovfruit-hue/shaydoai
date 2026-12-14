import React, { useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Download,
  Edit3,
  Folder,
  FolderPlus,
  Heart,
  History,
  Info,
  LogOut,
  Mail,
  Moon,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Sun,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  auth,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from '../lib/firebase';
import { LANGUAGE_LABELS } from '../data/i18n';
import { CALCULATION_METHODS, POPULAR_CITIES } from '../services/api';
import type { Language } from '../types';

/* ============================================================================
   MY ISLAMIC LIFE (MENING ISLOMIY HAYOTIM) PAGE — PRIVATE DASHBOARD
   ============================================================================ */
export const MyLifePage: React.FC = () => {
  const {
    todayLog,
    togglePrayerDone,
    setQuranPagesToday,
    profile,
    memorizationMap,
    bookmarks,
    history,
    setActivePage,
  } = useApp();

  const prayers: { key: 'bomdod' | 'peshin' | 'asr' | 'shom' | 'xufton'; label: string }[] = [
    { key: 'bomdod', label: 'Bomdod' },
    { key: 'peshin', label: 'Peshin' },
    { key: 'asr', label: 'Asr' },
    { key: 'shom', label: 'Shom' },
    { key: 'xufton', label: 'Xufton' },
  ];

  const completedPrayers = prayers.filter((p) => todayLog[p.key]).length;
  const totalMemAyahs = Object.values(memorizationMap).reduce((s, m) => s + m.memorizedCount, 0);
  const quizCount = history.filter((h) => h.kind === 'quiz').length;

  const milestones = [
    {
      title: 'Besh vaqt namoz muhofizasi',
      achieved: completedPrayers === 5,
      detail: `${completedPrayers}/5 namoz belgilangan`,
    },
    {
      title: 'Kunlik Zikr maqsadi',
      achieved: todayLog.tasbeehCount >= profile.dailyZikrTarget,
      detail: `${todayLog.tasbeehCount}/${profile.dailyZikrTarget} zikr`,
    },
    {
      title: 'Kunlik Qur’on tilovati',
      achieved: todayLog.quranPages >= profile.dailyQuranPagesGoal,
      detail: `${todayLog.quranPages}/${profile.dailyQuranPagesGoal} sahifa`,
    },
    {
      title: 'Hifz boshlovchisi',
      achieved: totalMemAyahs >= 10,
      detail: `${totalMemAyahs} oyat yodlangan`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Mening Islomiy Hayotim
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Shaxsiy ibodat kundaligingiz — ma’lumotlar faqat sizning hisobingizda maxfiy saqlanadi
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActivePage('tasbeeh')}
          className="px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
        >
          Tasbehga o‘tish ({todayLog.tasbeehCount})
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#526B62] dark:text-[#9BB3A9]">Bugungi namozlar</p>
          <p className="font-mono-num text-2xl font-bold mt-1">{completedPrayers} / 5</p>
        </div>
        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#526B62] dark:text-[#9BB3A9]">Qur’on sahifalari</p>
          <p className="font-mono-num text-2xl font-bold mt-1">
            {todayLog.quranPages} / {profile.dailyQuranPagesGoal}
          </p>
        </div>
        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#526B62] dark:text-[#9BB3A9]">Yodlangan oyatlar</p>
          <p className="font-mono-num text-2xl font-bold mt-1">{totalMemAyahs}</p>
        </div>
        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#526B62] dark:text-[#9BB3A9]">Sevimlilar · Viktorina</p>
          <p className="font-mono-num text-2xl font-bold mt-1">
            {bookmarks.length} · {quizCount}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Prayers Checklist */}
        <div className="lg:col-span-6 rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-4">
          <h2 className="font-display text-lg font-bold">Bugungi Besh Vaqt Namoz</h2>
          <div className="space-y-2">
            {prayers.map((p) => {
              const done = todayLog[p.key];
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => togglePrayerDone(p.key)}
                  className={`w-full px-4 py-3 rounded-xl border flex items-center justify-between text-sm font-medium transition-colors ${
                    done
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                      : 'border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02]'
                  }`}
                >
                  <span>{p.label}</span>
                  <CheckCircle2 className={`w-4 h-4 ${done ? 'opacity-100' : 'opacity-25'}`} />
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-3">
            <span className="text-xs font-medium">Bugun o‘qilgan Qur’on sahifalari:</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuranPagesToday(todayLog.quranPages - 1)}
                className="w-8 h-8 rounded-lg border border-black/15 dark:border-white/15 font-bold"
              >
                -
              </button>
              <span className="font-mono-num font-bold w-8 text-center">{todayLog.quranPages}</span>
              <button
                type="button"
                onClick={() => setQuranPagesToday(todayLog.quranPages + 1)}
                className="w-8 h-8 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] font-bold"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Private Milestones */}
        <div className="lg:col-span-6 rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-4">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Award className="w-5 h-5 text-[#D4AF37]" />
            Shaxsiy Yutuqlar (Maxfiy)
          </h2>
          <div className="space-y-2.5">
            {milestones.map((m) => (
              <div
                key={m.title}
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                  m.achieved
                    ? 'border-[#D4AF37]/50 bg-[#D4AF37]/10'
                    : 'border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02]'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold">{m.title}</p>
                  <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">{m.detail}</p>
                </div>
                <CheckCircle2
                  className={`w-5 h-5 shrink-0 ${
                    m.achieved ? 'text-[#D4AF37]' : 'text-[#526B62]/30'
                  }`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   MY CATEGORIES (MENING KATEGORIYALARIM) PAGE — FULL CRUD
   ============================================================================ */
const COLOR_OPTIONS = ['#D4AF37', '#10B981', '#0F4C3A', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B'];
const ICON_OPTIONS = ['Heart', 'BookOpen', 'Folder', 'Star', 'Bookmark', 'Moon'];

export const MyCategoriesPage: React.FC = () => {
  const {
    categories,
    categoryItems,
    createCategory,
    updateCategory,
    deleteCategory,
    removeItemFromCategory,
    moveItemToCategory,
  } = useApp();

  const [selectedCatId, setSelectedCatId] = useState<string>(() => categories[0]?.id || '');
  const [sortBy, setSortBy] = useState<'order' | 'name' | 'favorite'>('order');
  const [itemSearch, setItemSearch] = useState('');

  // Create / Edit Form State
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#D4AF37');
  const [icon, setIcon] = useState('Heart');

  const sortedCategories = useMemo(() => {
    const copy = [...categories];
    if (sortBy === 'name') return copy.sort((a, b) => a.name.localeCompare(b.name));
    if (sortBy === 'favorite') return copy.sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite));
    return copy.sort((a, b) => a.sortOrder - b.sortOrder);
  }, [categories, sortBy]);

  const activeCategory =
    categories.find((c) => c.id === selectedCatId) || sortedCategories[0] || null;

  const itemsInCategory = useMemo(() => {
    if (!activeCategory) return [];
    const q = itemSearch.trim().toLowerCase();
    return categoryItems.filter((item) => {
      if (item.categoryId !== activeCategory.id) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.arabicText.includes(q)
      );
    });
  }, [activeCategory, categoryItems, itemSearch]);

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingId) {
      await updateCategory(editingId, { name: name.trim(), description: description.trim(), color, icon });
      setEditingId(null);
    } else {
      const created = await createCategory({ name, description, color, icon });
      setSelectedCatId(created.id);
    }
    setName('');
    setDescription('');
    setShowCreate(false);
  };

  const startEdit = (catId: string) => {
    const c = categories.find((x) => x.id === catId);
    if (!c) return;
    setEditingId(c.id);
    setName(c.name);
    setDescription(c.description);
    setColor(c.color);
    setIcon(c.icon);
    setShowCreate(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Mening Kategoriyalarim
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Cheksiz shaxsiy to‘plamlar yarating: duolar, oyatlar, hadislar, nashidalar va maqolalarni saralang
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A] text-xs outline-none"
          >
            <option value="order">Tartib bo‘yicha</option>
            <option value="name">Nomi bo‘yicha</option>
            <option value="favorite">Sevimlilar avval</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setName('');
              setDescription('');
              setShowCreate((s) => !s);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Yangi kategoriya
          </button>
        </div>
      </div>

      {showCreate && (
        <form
          onSubmit={handleSaveCategory}
          className="rounded-2xl border border-[#D4AF37]/40 bg-white dark:bg-[#0E1F1A] p-5 space-y-4"
        >
          <h2 className="font-display text-lg font-bold">
            {editingId ? 'Kategoriyani tahrirlash' : 'Yangi shaxsiy kategoriya'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
                Kategoriya nomi
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masalan: Ramazon duolarim"
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
                Qisqa tavsif
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Bu to‘plam haqida izoh..."
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#526B62] dark:text-[#9BB3A9]">Rang:</span>
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full border-2 ${color === c ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-[#526B62] dark:text-[#9BB3A9]">Belgi:</span>
              {ICON_OPTIONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`px-2.5 py-1 rounded-lg text-xs border ${
                    icon === ic
                      ? 'bg-[#0F4C3A] text-white border-[#0F4C3A] dark:bg-[#D4AF37] dark:text-[#07100D]'
                      : 'border-black/15 dark:border-white/15'
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
            >
              Saqlash
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 rounded-lg border border-black/15 dark:border-white/15 text-xs"
            >
              Bekor qilish
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category List */}
        <div className="lg:col-span-4 space-y-2">
          {sortedCategories.map((cat) => {
            const count = categoryItems.filter((i) => i.categoryId === cat.id).length;
            const active = activeCategory?.id === cat.id;
            return (
              <div
                key={cat.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  active
                    ? 'border-[#0F4C3A] bg-[#0F4C3A]/10 dark:border-[#D4AF37] dark:bg-[#D4AF37]/10'
                    : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCatId(cat.id)}
                    className="flex-1 text-left min-w-0"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                      <p className="font-semibold text-sm truncate">{cat.name}</p>
                    </div>
                    <p className="text-[11px] text-[#526B62] dark:text-[#9BB3A9] mt-0.5 truncate">
                      {count} ta element · {cat.description || 'Izoh yo‘q'}
                    </p>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateCategory(cat.id, { isFavorite: !cat.isFavorite })}
                      className={`p-1.5 rounded-lg ${cat.isFavorite ? 'text-[#D4AF37]' : 'text-[#526B62]'}`}
                      title="Muhim"
                    >
                      <Star className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(cat.id)}
                      className="p-1.5 rounded-lg text-[#526B62] hover:text-[#0F4C3A] dark:hover:text-[#D4AF37]"
                      title="Tahrirlash"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCategory(cat.id)}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10"
                      title="O‘chirish"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Category Items */}
        <div className="lg:col-span-8 rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-4">
          {!activeCategory ? (
            <div className="py-12 text-center text-sm text-[#526B62] dark:text-[#9BB3A9]">
              Boshlash uchun yangi kategoriya yarating.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 dark:border-white/10 pb-3">
                <div>
                  <h2 className="font-display text-xl font-bold flex items-center gap-2">
                    <Folder className="w-5 h-5" style={{ color: activeCategory.color }} />
                    {activeCategory.name}
                  </h2>
                  <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
                    {activeCategory.description || 'Shaxsiy saqlangan elementlar'}
                  </p>
                </div>

                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#526B62]" />
                  <input
                    type="text"
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                    placeholder="Kategoriya ichidan izlash..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-xs outline-none"
                  />
                </div>
              </div>

              {itemsInCategory.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <FolderPlus className="w-8 h-8 mx-auto text-[#526B62]/50" />
                  <p className="text-sm font-medium">Bu kategoriyada hozircha element yo‘q.</p>
                  <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
                    Qur’on, Duolar, Hadislar, Nashidalar yoki Kutubxona bo‘limlarida papka belgisini bosib shu yerga qo‘shing.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {itemsInCategory.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] space-y-2"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-[#0F4C3A] dark:text-[#D4AF37] font-semibold">
                            {item.itemType}
                          </p>
                          <p className="font-semibold text-sm">{item.title}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          {categories.length > 1 && (
                            <div className="flex items-center gap-1">
                              <ArrowRightLeft className="w-3 h-3 text-[#526B62]" />
                              <select
                                value={item.categoryId}
                                onChange={(e) => moveItemToCategory(item.id, e.target.value)}
                                className="px-2 py-1 rounded border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A] text-[11px] outline-none"
                              >
                                {categories.map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => removeItemFromCategory(item.id)}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10"
                            title="Kategoriyadan olib tashlash"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {item.arabicText && (
                        <p dir="rtl" className="font-arabic text-xl text-right leading-loose">
                          {item.arabicText}
                        </p>
                      )}
                      {item.subtitle && (
                        <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">{item.subtitle}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   FAVORITES (SEVIMLILAR) PAGE
   ============================================================================ */
export const FavoritesPage: React.FC = () => {
  const { bookmarks, toggleBookmark, openCategoryPicker } = useApp();
  const [filter, setFilter] = useState<string>('all');

  const list = useMemo(
    () => (filter === 'all' ? bookmarks : bookmarks.filter((b) => b.itemType === filter)),
    [bookmarks, filter],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Sevimlilar
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Saqlangan duolar, Qur’on oyatlari, hadislar, 99 ism va maqolalar ({bookmarks.length} ta)
          </p>
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A] text-xs outline-none"
        >
          <option value="all">Barcha turlar</option>
          <option value="dua">Duolar</option>
          <option value="ayah">Oyatlar</option>
          <option value="hadith">Hadislar</option>
          <option value="name99">99 Ism</option>
          <option value="nasheed">Nashidalar</option>
          <option value="article">Maqolalar</option>
          <option value="wallpaper">Fon rasmlari</option>
        </select>
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-12 text-center space-y-2">
          <Heart className="w-8 h-8 mx-auto text-[#D4AF37]/60" />
          <p className="text-sm font-semibold">Sevimlilar ro‘yxati hozircha bo‘sh</p>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Istalgan duo, oyat yoki hadisdagi saqlash belgisini bosing.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((b) => (
            <div
              key={b.id}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#0F4C3A] dark:text-[#D4AF37] font-semibold">
                    {b.itemType}
                  </p>
                  <p className="font-semibold text-sm">{b.title}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  {b.itemType !== 'name99' && b.itemType !== 'wallpaper' && (
                    <button
                      type="button"
                      onClick={() =>
                        openCategoryPicker({
                          itemType: b.itemType as any,
                          refId: b.refId,
                          title: b.title,
                          subtitle: b.subtitle,
                          arabicText: b.arabicText,
                        })
                      }
                      className="p-2 rounded-lg border border-black/10 dark:border-white/10"
                      title="Kategoriyaga qo‘shish"
                    >
                      <FolderPlus className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      toggleBookmark({
                        itemType: b.itemType,
                        refId: b.refId,
                        title: b.title,
                        subtitle: b.subtitle,
                        arabicText: b.arabicText,
                      })
                    }
                    className="p-2 rounded-lg border border-black/10 dark:border-white/10 text-red-500 hover:bg-red-500/10"
                    title="Olib tashlash"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {b.arabicText && (
                <p dir="rtl" className="font-arabic text-xl text-right leading-loose">
                  {b.arabicText}
                </p>
              )}
              <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">{b.subtitle}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   DOWNLOADS (YUKLAB OLINGANLAR) PAGE — OFFLINE VAULT
   ============================================================================ */
export const DownloadsPage: React.FC = () => {
  const { offlineVault, removeOffline } = useApp();
  const [previewId, setPreviewId] = useState<string | null>(null);
  const previewRecord = offlineVault.find((r) => r.id === previewId) || null;

  return (
    <div className="space-y-6">
      <div className="border-b border-black/10 dark:border-white/10 pb-4">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
          Yuklab Olinganlar (Oflayn Ombor)
        </h1>
        <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
          Internetsiz holatda ham o‘qish uchun saqlangan suralar, duolar, hadislar va maqolalar ({offlineVault.length} ta)
        </p>
      </div>

      {offlineVault.length === 0 ? (
        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-12 text-center space-y-2">
          <Download className="w-8 h-8 mx-auto text-[#0F4C3A]/60 dark:text-[#D4AF37]/60" />
          <p className="text-sm font-semibold">Oflayn omboringiz bo‘sh</p>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Qur’on, Duolar, Hadislar yoki Kutubxonada yuklab olish tugmasini bosing.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {offlineVault.map((rec) => (
            <div
              key={rec.id}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-[#0F4C3A] dark:text-[#D4AF37] font-semibold">
                  {rec.kind} · {new Date(rec.savedAt).toLocaleDateString()}
                </p>
                <p className="font-semibold text-sm truncate mt-0.5">{rec.title}</p>
                <p className="text-xs text-[#526B62] dark:text-[#9BB3A9] truncate">{rec.subtitle}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreviewId(previewId === rec.id ? null : rec.id)}
                  className="px-3 py-1.5 rounded-lg border border-black/15 dark:border-white/15 text-xs font-medium"
                >
                  {previewId === rec.id ? 'Yopish' : 'Ochish'}
                </button>
                <button
                  type="button"
                  onClick={() => removeOffline(rec.id)}
                  className="p-2 rounded-lg text-red-500 hover:bg-red-500/10"
                  title="O‘chirish"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewRecord && (
        <div className="rounded-2xl border border-[#D4AF37]/40 bg-white dark:bg-[#0E1F1A] p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold">{previewRecord.title}</h2>
            <button
              type="button"
              onClick={() => setPreviewId(null)}
              className="text-xs text-[#526B62] hover:underline"
            >
              Yopish
            </button>
          </div>
          <pre className="text-xs whitespace-pre-wrap leading-relaxed bg-black/5 dark:bg-white/5 p-4 rounded-xl max-h-96 overflow-y-auto">
            {JSON.stringify(previewRecord.payload, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   LISTENING & READING HISTORY PAGES
   ============================================================================ */
export const ActivityHistoryPage: React.FC<{ mode: 'listen' | 'read' }> = ({ mode }) => {
  const { history } = useApp();
  const filtered = useMemo(() => history.filter((h) => h.kind === mode), [history, mode]);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="border-b border-black/10 dark:border-white/10 pb-4">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
          {mode === 'listen' ? 'Tinglash Tarixi' : 'O‘qish Tarixi'}
        </h1>
        <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
          {mode === 'listen'
            ? 'Yaqinda tinglangan Qur’on tilovatlari va nashidalar'
            : 'Yaqinda o‘qilgan suralar, hadislar, qissalar va maqolalar'}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-12 text-center space-y-2">
          <History className="w-8 h-8 mx-auto text-[#526B62]/50" />
          <p className="text-sm font-semibold">Hozircha tarix bo‘sh</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] px-5 py-3.5 flex items-center justify-between gap-4"
            >
              <div>
                <p className="font-semibold text-sm">{item.title}</p>
                <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">{item.meta}</p>
              </div>
              <span className="text-[11px] font-mono-num text-[#526B62] dark:text-[#9BB3A9]">
                {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Yaqinda'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   PROFILE PAGE — GOOGLE SIGN-IN + EMAIL/PASSWORD + RECOVERY + EDIT PROFILE
   ============================================================================ */
export const ProfilePage: React.FC = () => {
  const { user, profile, updateUserPrefs, signInGoogle, logoutUser, authError, setAuthError, bookmarks, categories } =
    useApp();

  const [authTab, setAuthTab] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [needsConsoleInstructions, setNeedsConsoleInstructions] = useState(false);

  const [editName, setEditName] = useState(profile.displayName);
  const [editPhoto, setEditPhoto] = useState(profile.photoURL || '');

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setAuthError(null);
    setStatusMsg(null);
    setNeedsConsoleInstructions(false);

    try {
      if (authTab === 'login') {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        setStatusMsg('Hisobingizga muvaffaqiyatli kirdingiz!');
      } else if (authTab === 'register') {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (fullName.trim()) {
          await updateProfile(cred.user, { displayName: fullName.trim() });
        }
        await sendEmailVerification(cred.user);
        setStatusMsg(
          'Ro‘yxatdan o‘tish muvaffaqiyatli! Bulutli sinxronizatsiyani yoqish uchun emailingizga yuborilgan tasdiqlash havolasini bosing.',
        );
      } else {
        await sendPasswordResetEmail(auth, email.trim());
        setStatusMsg('Parolni tiklash havolasi elektron pochtangizga yuborildi.');
      }
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/operation-not-allowed') {
        setNeedsConsoleInstructions(true);
        setAuthError(
          'Firebase loyihangizda Email/Parol usuli hali yoqilmagan. Quyidagi yo‘riqnomaga amal qiling yoki Google bilan kiring.',
        );
      } else if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        setAuthError('Email yoki parol noto‘g‘ri.');
      } else if (code === 'auth/email-already-in-use') {
        setAuthError('Ushbu email allaqachon ro‘yxatdan o‘tgan.');
      } else if (code === 'auth/weak-password') {
        setAuthError('Parol kamida 6 ta belgidan iborat bo‘lishi kerak.');
      } else {
        setAuthError(err?.message || 'Autentifikatsiya xatosi yuz berdi.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setBusy(true);
    try {
      await sendEmailVerification(user);
      setStatusMsg('Tasdiqlash xati qayta yuborildi. Spam papkasini ham tekshiring.');
    } catch (err: any) {
      setAuthError(err?.message || 'Xat yuborishda xatolik.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="border-b border-black/10 dark:border-white/10 pb-4">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
          Foydalanuvchi Profili
        </h1>
        <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
          Bulutli sinxronizatsiya, Google va Email orqali kirish hamda shaxsiy profil sozlamalari
        </p>
      </div>

      {/* Verification Warning if logged in via unverified email */}
      {user && !user.emailVerified && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs space-y-1">
            <p className="font-semibold text-amber-700 dark:text-amber-300">
              Email manzilingiz hali tasdiqlanmagan ({user.email})
            </p>
            <p className="text-[#526B62] dark:text-[#9BB3A9]">
              Xavfsizlik qoidalariga ko‘ra, bulutli sinxronizatsiya faqat tasdiqlangan email bilan ishlaydi. Ungacha ma’lumotlaringiz qurilmangizda saqlanadi.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResendVerification}
            disabled={busy}
            className="px-3.5 py-2 rounded-lg bg-[#D4AF37] text-[#07100D] text-xs font-semibold"
          >
            Tasdiqlash xatini qayta yuborish
          </button>
        </div>
      )}

      {user ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-5 rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-4">
            <div className="flex items-center gap-4">
              {profile.photoURL || user.photoURL ? (
                <img
                  src={profile.photoURL || user.photoURL || ''}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-full object-cover border border-[#D4AF37]/40"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] flex items-center justify-center text-2xl font-bold">
                  {(profile.displayName || 'U').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-display text-xl font-bold truncate">{profile.displayName}</p>
                <p className="text-xs text-[#526B62] dark:text-[#9BB3A9] truncate">{user.email}</p>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {user.emailVerified ? 'Bulutli sinxronizatsiya faol' : 'Lokal rejim (tasdiqlash kutilmoqda)'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-black/10 dark:border-white/10 text-center">
              <div className="p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.03]">
                <p className="font-mono-num text-lg font-bold">{categories.length}</p>
                <p className="text-[11px] text-[#526B62] dark:text-[#9BB3A9]">Kategoriyalar</p>
              </div>
              <div className="p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.03]">
                <p className="font-mono-num text-lg font-bold">{bookmarks.length}</p>
                <p className="text-[11px] text-[#526B62] dark:text-[#9BB3A9]">Sevimlilar</p>
              </div>
            </div>

            <button
              type="button"
              onClick={logoutUser}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/30 text-red-500 text-xs font-semibold hover:bg-red-500/10"
            >
              <LogOut className="w-4 h-4" />
              Hisobdan chiqish
            </button>
          </div>

          <div className="md:col-span-7 rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Profil ma’lumotlarini tahrirlash</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
                  Ismingiz
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
                  Profil rasmi URL (ixtiyoriy)
                </label>
                <input
                  type="url"
                  value={editPhoto}
                  onChange={(e) => setEditPhoto(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  await updateUserPrefs({ displayName: editName.trim() || profile.displayName, photoURL: editPhoto.trim() });
                  setStatusMsg('Profil ma’lumotlari saqlandi.');
                }}
                className="px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
              >
                O‘zgarishlarni saqlash
              </button>
              {statusMsg && <p className="text-xs text-emerald-500">{statusMsg}</p>}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Google Sign-In Card */}
          <div className="md:col-span-5 rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#0F4C3A]/10 dark:bg-[#D4AF37]/15 flex items-center justify-center text-[#0F4C3A] dark:text-[#D4AF37]">
              <UserIcon className="w-6 h-6" />
            </div>
            <h2 className="font-display text-xl font-bold">Hisobingizni ulang</h2>
            <p className="text-xs leading-relaxed text-[#526B62] dark:text-[#9BB3A9]">
              Shaxsiy kategoriyalaringiz, sevimlilar, hifz jadvali va AI suhbatlaringizni barcha qurilmalarda xavfsiz saqlash uchun Google yoki Email bilan kiring.
            </p>
            <button
              type="button"
              onClick={signInGoogle}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold hover:opacity-95"
            >
              Google orqali kirish
            </button>
            <p className="text-[11px] text-[#526B62] dark:text-[#9BB3A9]">
              Hozircha mehmon rejimidasiz — barcha funksiyalar qurilmangizda ham to‘liq ishlaydi.
            </p>
          </div>

          {/* Email / Password Tabs */}
          <div className="md:col-span-7 rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-black/10 dark:border-white/10 pb-3">
              {[
                { id: 'login', label: 'Kirish' },
                { id: 'register', label: 'Ro‘yxatdan o‘tish' },
                { id: 'reset', label: 'Parolni tiklash' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setAuthTab(t.id as typeof authTab);
                    setAuthError(null);
                    setStatusMsg(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    authTab === t.id
                      ? 'bg-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:text-[#07100D]'
                      : 'text-[#526B62] dark:text-[#9BB3A9]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-3">
              {authTab === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
                    To‘liq ismingiz
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Abdulloh Karimov"
                    className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
                  Elektron pochta (Email)
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ism@example.com"
                  className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
                />
              </div>

              {authTab !== 'reset' && (
                <div>
                  <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
                    Parol
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Kamida 6 ta belgi"
                    className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
                  />
                </div>
              )}

              {authError && <p className="text-xs text-red-500">{authError}</p>}
              {statusMsg && <p className="text-xs text-emerald-500">{statusMsg}</p>}

              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold disabled:opacity-50"
              >
                <Mail className="w-3.5 h-3.5" />
                {busy
                  ? 'Bajarilmoqda...'
                  : authTab === 'login'
                    ? 'Email bilan kirish'
                    : authTab === 'register'
                      ? 'Ro‘yxatdan o‘tish'
                      : 'Tiklash havolasini yuborish'}
              </button>
            </form>

            {needsConsoleInstructions && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-1.5">
                <p className="font-semibold flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                  <Info className="w-4 h-4" />
                  Firebase Console sozlamasi
                </p>
                <p className="text-[#526B62] dark:text-[#9BB3A9]">
                  Email/Parol kirishini faollashtirish uchun: Firebase Console → Authentication → Sign-in method → Email/Password bo‘limini ochib Enable tugmasini yoqing.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   SETTINGS (SOZLAMALAR) PAGE
   ============================================================================ */
export const SettingsPage: React.FC = () => {
  const {
    theme,
    setTheme,
    language,
    setLanguage,
    arabicFontSize,
    setArabicFontSize,
    profile,
    updateUserPrefs,
  } = useApp();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="border-b border-black/10 dark:border-white/10 pb-4">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37] flex items-center gap-2">
          <Settings className="w-6 h-6" />
          Ilova Sozlamalari
        </h1>
        <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
          Mavzu, interfeys tili, arab shrifti hajmi, namoz hisob-kitobi va kunlik maqsadlar
        </p>
      </div>

      {/* Theme & Language */}
      <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-5">
        <h2 className="font-display text-lg font-bold">Ko‘rinish va Til</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9]">
              Rang mavzusi
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 ${
                  theme === 'dark'
                    ? 'bg-[#0F4C3A] border-[#D4AF37] text-[#F5F2EB]'
                    : 'border-black/15 dark:border-white/15'
                }`}
              >
                <Moon className="w-4 h-4 text-[#D4AF37]" />
                Tungi Zumrad
              </button>
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 ${
                  theme === 'light'
                    ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white'
                    : 'border-black/15 dark:border-white/15'
                }`}
              >
                <Sun className="w-4 h-4 text-amber-500" />
                Yorug‘ Qaymoqrang
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9]">
              Interfeys tili
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(LANGUAGE_LABELS) as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold ${
                    language === lang
                      ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#07100D]'
                      : 'border-black/15 dark:border-white/15'
                  }`}
                >
                  {LANGUAGE_LABELS[lang]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Arabic font slider */}
        <div className="pt-3 border-t border-black/10 dark:border-white/10 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#526B62] dark:text-[#9BB3A9]">Arabcha matn o‘lchami</span>
            <span className="font-mono-num font-bold">{arabicFontSize}px</span>
          </div>
          <input
            type="range"
            min={18}
            max={42}
            value={arabicFontSize}
            onChange={(e) => setArabicFontSize(Number(e.target.value))}
            className="w-full accent-[#0F4C3A] dark:accent-[#D4AF37]"
          />
          <p
            dir="rtl"
            style={{ fontSize: `${arabicFontSize}px` }}
            className="font-arabic text-right pt-1 text-[#0F4C3A] dark:text-[#D4AF37]"
          >
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
        </div>
      </div>

      {/* Prayer & Location */}
      <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">Namoz Vaqtlari va Mazhab</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
              Shahar
            </label>
            <select
              value={profile.city}
              onChange={(e) => {
                const found = POPULAR_CITIES.find((c) => c.city === e.target.value);
                if (found) updateUserPrefs({ city: found.city, country: found.country });
              }}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
            >
              {POPULAR_CITIES.map((c) => (
                <option key={c.city} value={c.city}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
              Mazhab (Asr hisobi)
            </label>
            <select
              value={profile.school}
              onChange={(e) => updateUserPrefs({ school: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
            >
              <option value={1}>Hanafiy (Standart O‘zbekiston)</option>
              <option value={0}>Shofi’iy / Molikiy / Hanbaliy</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
              Hisoblash usuli
            </label>
            <select
              value={profile.calculationMethod}
              onChange={(e) => updateUserPrefs({ calculationMethod: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
            >
              {CALCULATION_METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Daily Targets */}
      <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">Kunlik Maqsadlar</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
              Kunlik zikr maqsadi
            </label>
            <input
              type="number"
              min={33}
              max={10000}
              value={profile.dailyZikrTarget}
              onChange={(e) => updateUserPrefs({ dailyZikrTarget: Math.max(10, Number(e.target.value)) })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
              Kunlik Qur’on sahifalari maqsadi
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={profile.dailyQuranPagesGoal}
              onChange={(e) => updateUserPrefs({ dailyQuranPagesGoal: Math.max(1, Number(e.target.value)) })}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
