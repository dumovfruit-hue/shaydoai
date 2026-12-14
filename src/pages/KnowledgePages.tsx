import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FolderPlus,
  Globe,
  ScrollText,
  Search,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HADITH_CATEGORIES, HADITHS_DATA } from '../data/hadiths';
import { DICTIONARY_TERMS, LIBRARY_CATEGORIES, LIBRARY_ENTRIES } from '../data/islamicContent';
import { ALL_25_PROPHETS } from '../data/prophets';
import { fetchExternalHadithSection } from '../services/api';

/* ============================================================================
   HADITH LIBRARY PAGE
   ============================================================================ */
export const HadithPage: React.FC = () => {
  const {
    arabicFontSize,
    isBookmarked,
    toggleBookmark,
    openCategoryPicker,
    saveOffline,
    offlineVault,
    logActivity,
    askShaydo,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Live external Sahih Bukhari / Muslim browser
  const [extEdition, setExtEdition] = useState<'ara-bukhari' | 'eng-bukhari' | 'rus-bukhari' | 'ara-muslim' | 'eng-muslim'>('eng-bukhari');
  const [extSection, setExtSection] = useState<number>(1);
  const [extHadiths, setExtHadiths] = useState<{ hadithnumber: number; text: string }[]>([]);
  const [extLoading, setExtLoading] = useState(false);
  const [extError, setExtError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return HADITHS_DATA.filter((h) => {
      const catOk = selectedCategory === 'all' || h.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        h.uzbek.toLowerCase().includes(q) ||
        h.arabic.includes(q) ||
        h.collection.toLowerCase().includes(q) ||
        h.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, search]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  const loadExternalSection = async () => {
    setExtLoading(true);
    setExtError(null);
    try {
      const list = await fetchExternalHadithSection(extEdition, extSection);
      setExtHadiths(list);
      logActivity('read', `ext-hadith-${extEdition}-${extSection}`, `${extEdition} · ${extSection}-bob`, 'Hadislar');
    } catch (err) {
      setExtError(err instanceof Error ? err.message : 'Hadislarni yuklashda xatolik yuz berdi.');
    } finally {
      setExtLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Hadislar Kutubxonasi
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Sahih al-Buxoriy, Sahih Muslim va mo‘tabar sunan to‘plamlaridan saralangan sahih hadislar
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#526B62]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Hadis matni, mavzu yoki to‘plam..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A] text-sm outline-none focus:border-[#0F4C3A] dark:focus:border-[#D4AF37]"
          />
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${
            selectedCategory === 'all'
              ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#07100D]'
              : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A]'
          }`}
        >
          Barcha mavzular ({HADITHS_DATA.length})
        </button>
        {HADITH_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${
              selectedCategory === cat
                ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#07100D]'
                : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Curated Uzbek Verified Hadiths */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((h) => {
          const saved = isBookmarked(h.id);
          const isOffline = offlineVault.some((o) => o.id === h.id);
          return (
            <article
              key={h.id}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-[#526B62] dark:text-[#9BB3A9]">
                  <span>
                    {h.category} · {h.collection} №{h.hadithNumber}
                  </span>
                  <span className="font-semibold text-[#0F4C3A] dark:text-[#D4AF37]">{h.grade}</span>
                </div>

                <p
                  dir="rtl"
                  style={{ fontSize: `${Math.min(34, arabicFontSize)}px` }}
                  className="font-arabic text-right leading-[2.0] text-[#0F241D] dark:text-[#F5F2EB] pt-1"
                >
                  {h.arabic}
                </p>

                <p className="text-sm leading-relaxed text-[#0F241D] dark:text-[#F5F2EB]">
                  «{h.uzbek}»
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-black/10 dark:border-white/10">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      toggleBookmark({
                        itemType: 'hadith',
                        refId: h.id,
                        title: `${h.collection} №${h.hadithNumber}`,
                        subtitle: h.uzbek.slice(0, 140),
                        arabicText: h.arabic,
                      })
                    }
                    className={`p-2 rounded-lg border text-xs transition-colors ${
                      saved
                        ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#B8902E] dark:text-[#D4AF37]'
                        : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                    title="Sevimlilarga saqlash"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openCategoryPicker({
                        itemType: 'hadith',
                        refId: h.id,
                        title: `${h.collection} №${h.hadithNumber}`,
                        subtitle: h.uzbek.slice(0, 140),
                        arabicText: h.arabic,
                      })
                    }
                    className="p-2 rounded-lg border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
                    title="Shaxsiy kategoriyaga qo‘shish"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      saveOffline({
                        id: h.id,
                        kind: 'hadith',
                        title: `${h.collection} №${h.hadithNumber}`,
                        subtitle: h.category,
                        savedAt: new Date().toISOString(),
                        payload: h,
                      })
                    }
                    className={`p-2 rounded-lg border text-xs ${
                      isOffline
                        ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                        : 'border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                    title="Oflayn saqlash"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopy(h.id, `${h.arabic}\n\n${h.uzbek}\n(${h.collection}, №${h.hadithNumber})`)}
                    className="p-2 rounded-lg border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
                    title="Nusxa olish"
                  >
                    {copiedId === h.id ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    logActivity('read', h.id, `${h.collection} №${h.hadithNumber}`, h.category);
                    askShaydo(
                      `Quyidagi hadisning sharhi, hukmlari va hayotiy foydalarini tushuntirib bering: "${h.uzbek}" (${h.collection}, №${h.hadithNumber})`,
                    );
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#0F4C3A] dark:text-[#D4AF37] hover:bg-[#0F4C3A]/10 dark:hover:bg-[#D4AF37]/10"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Sharh so‘rash
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Live External Authentic Hadith Books Browser */}
      <section className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#0F4C3A] dark:text-[#D4AF37]" />
              To‘liq Asl Manbalardan Qidiruv (Sahih al-Buxoriy & Sahih Muslim)
            </h2>
            <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
              Arabcha, inglizcha va ruscha to‘liq hadis bo‘limlarini to‘g‘ridan-to‘g‘ri onlayn manbadan oching
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={extEdition}
              onChange={(e) => setExtEdition(e.target.value as typeof extEdition)}
              className="px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-xs outline-none"
            >
              <option value="ara-bukhari">Sahih al-Buxoriy (Arabcha)</option>
              <option value="eng-bukhari">Sahih al-Buxoriy (Inglizcha)</option>
              <option value="rus-bukhari">Sahih al-Buxoriy (Ruscha)</option>
              <option value="ara-muslim">Sahih Muslim (Arabcha)</option>
              <option value="eng-muslim">Sahih Muslim (Inglizcha)</option>
            </select>

            <select
              value={extSection}
              onChange={(e) => setExtSection(Number(e.target.value))}
              className="px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-xs outline-none"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((s) => (
                <option key={s} value={s}>
                  {s}-kitob (Bob)
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={loadExternalSection}
              disabled={extLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold hover:opacity-90 disabled:opacity-50"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {extLoading ? 'Yuklanmoqda...' : 'Bobni yuklash'}
            </button>
          </div>
        </div>

        {extError && <p className="text-xs text-red-500">{extError}</p>}

        {extHadiths.length > 0 && (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {extHadiths.map((eh) => (
              <div
                key={`${extEdition}-${eh.hadithnumber}`}
                className="p-3.5 rounded-lg bg-black/[0.03] dark:bg-white/[0.03] border border-black/5 dark:border-white/5"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0F4C3A] dark:text-[#D4AF37] mb-1">
                  Hadis №{eh.hadithnumber}
                </p>
                <p
                  dir={extEdition.startsWith('ara') ? 'rtl' : 'ltr'}
                  className={`text-sm leading-relaxed ${extEdition.startsWith('ara') ? 'font-arabic text-lg text-right' : ''}`}
                >
                  {eh.text}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

/* ============================================================================
   PROPHETS STORIES PAGE (ALL 25 QURANIC PROPHETS)
   ============================================================================ */
export const ProphetsPage: React.FC = () => {
  const { logActivity, askShaydo } = useApp();
  const [selectedId, setSelectedId] = useState(ALL_25_PROPHETS[0].id);
  const [search, setSearch] = useState('');

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ALL_25_PROPHETS;
    return ALL_25_PROPHETS.filter(
      (p) =>
        p.nameUz.toLowerCase().includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.nameArabic.includes(q),
    );
  }, [search]);

  const active = ALL_25_PROPHETS.find((p) => p.id === selectedId) || ALL_25_PROPHETS[0];

  const selectProphet = (id: string) => {
    setSelectedId(id);
    const found = ALL_25_PROPHETS.find((p) => p.id === id);
    if (found) {
      logActivity('read', `prophet-${found.id}`, found.nameUz, "Payg'ambarlar qissasi");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Payg‘ambarlar Qissalari (25 Payg‘ambar)
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Qur’oni Karimda nomlari zikr etilgan barcha 25 payg‘ambarning hayoti, tarixiy muhiti va ibratlari
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#526B62]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Payg‘ambar ismini izlang..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A] text-sm outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left List */}
        <div className="lg:col-span-4 space-y-1.5 max-h-[650px] overflow-y-auto pr-1">
          {filteredList.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => selectProphet(p.id)}
              className={`w-full text-left px-3.5 py-3 rounded-xl border transition-colors flex items-center justify-between gap-2 ${
                active.id === p.id
                  ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37]/15 dark:border-[#D4AF37] dark:text-[#F5F2EB]'
                  : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] hover:border-[#0F4C3A]/40 dark:hover:border-[#D4AF37]/40'
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">
                  {p.order}. {p.nameUz}
                </p>
                <p
                  className={`text-[11px] truncate ${
                    active.id === p.id
                      ? 'text-white/80 dark:text-[#9BB3A9]'
                      : 'text-[#526B62] dark:text-[#9BB3A9]'
                  }`}
                >
                  {p.title}
                </p>
              </div>
              <span className="font-arabic text-base shrink-0 opacity-90">{p.nameArabic.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* Right Detail */}
        <div className="lg:col-span-8 rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#526B62] dark:text-[#9BB3A9]">
                {active.order}-payg‘ambar · {active.era}
              </p>
              <h2 className="font-display text-2xl font-bold mt-1">{active.nameUz}</h2>
              <p className="text-sm text-[#0F4C3A] dark:text-[#D4AF37] font-medium">{active.title}</p>
            </div>
            <p className="font-arabic text-2xl md:text-3xl text-[#0F4C3A] dark:text-[#D4AF37]" dir="rtl">
              {active.nameArabic}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#526B62] dark:text-[#9BB3A9]">
              Qisqacha hayot yo‘llari
            </h3>
            <p className="text-sm leading-relaxed">{active.biography}</p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#526B62] dark:text-[#9BB3A9]">
              Tarixiy muhit va da’vat
            </h3>
            <p className="text-sm leading-relaxed text-[#526B62] dark:text-[#9BB3A9]">
              {active.historicalContext}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.03] space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F4C3A] dark:text-[#D4AF37]">
                Muhim voqealar
              </h3>
              <ul className="space-y-1.5 text-sm list-disc list-inside">
                {active.keyEvents.map((ev) => (
                  <li key={ev}>{ev}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.03] space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F4C3A] dark:text-[#D4AF37]">
                Ibrat va saboqlar
              </h3>
              <ul className="space-y-1.5 text-sm list-disc list-inside">
                {active.lessons.map((ls) => (
                  <li key={ls}>{ls}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-black/10 dark:border-white/10">
            <div className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
              <span className="font-semibold">Qur’oni Karim manbalari:</span> {active.quranReferences.join(' · ')}
            </div>

            <button
              type="button"
              onClick={() =>
                askShaydo(
                  `${active.nameUz} qissasini Qur’on va sahih tarixiy manbalar asosida batafsil, ibratli qilib aytib bering.`,
                )
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Shaydo AI bilan batafsil o‘rganish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   ISLAMIC LIBRARY PAGE
   ============================================================================ */
export const LibraryPage: React.FC = () => {
  const {
    isBookmarked,
    toggleBookmark,
    openCategoryPicker,
    saveOffline,
    offlineVault,
    logActivity,
    askShaydo,
  } = useApp();

  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [activeEntryId, setActiveEntryId] = useState<string>(LIBRARY_ENTRIES[0].id);
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('shaydo_lib_done_v1');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LIBRARY_ENTRIES.filter((entry) => {
      if (selectedCat !== 'all' && entry.category !== selectedCat) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.author.toLowerCase().includes(q)
      );
    });
  }, [selectedCat, search]);

  const activeEntry = LIBRARY_ENTRIES.find((e) => e.id === activeEntryId) || LIBRARY_ENTRIES[0];

  const openEntry = (id: string) => {
    setActiveEntryId(id);
    const found = LIBRARY_ENTRIES.find((e) => e.id === id);
    if (found) {
      logActivity('read', found.id, found.title, 'Islomiy kutubxona');
    }
  };

  const toggleDone = (id: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem('shaydo_lib_done_v1', JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Islomiy Kutubxona
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Qur’on tafsiri, Islom tarixi, Siyrat, Sahobalar hayoti, Fiqh, Odoblar va Ruhiy tarbiya qo‘llanmalari
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#526B62]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Kitob yoki maqola izlash..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A] text-sm outline-none"
          />
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCat('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border ${
            selectedCat === 'all'
              ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#07100D]'
              : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A]'
          }`}
        >
          Barchasi ({LIBRARY_ENTRIES.length})
        </button>
        {LIBRARY_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedCat(c.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border ${
              selectedCat === c.id
                ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#07100D]'
                : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Entries list */}
        <div className="lg:col-span-5 space-y-2.5">
          {filtered.map((entry) => {
            const done = completedIds.includes(entry.id);
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => openEntry(entry.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors space-y-1.5 ${
                  activeEntry.id === entry.id
                    ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37]/15 dark:border-[#D4AF37] dark:text-[#F5F2EB]'
                    : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] hover:border-[#0F4C3A]/40 dark:hover:border-[#D4AF37]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider opacity-80">
                  <span>
                    {LIBRARY_CATEGORIES.find((c) => c.id === entry.category)?.label} · {entry.readTime}
                  </span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <p className="font-semibold text-sm">{entry.title}</p>
                <p className="text-xs opacity-80 line-clamp-2">{entry.summary}</p>
              </button>
            );
          })}
        </div>

        {/* Reader */}
        <div className="lg:col-span-7 rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-5">
          <div className="border-b border-black/10 dark:border-white/10 pb-4 space-y-2">
            <p className="text-[11px] uppercase tracking-wider text-[#526B62] dark:text-[#9BB3A9]">
              {activeEntry.author} · {activeEntry.readTime}
            </p>
            <h2 className="font-display text-2xl font-bold">{activeEntry.title}</h2>
            <p className="text-sm text-[#526B62] dark:text-[#9BB3A9]">{activeEntry.summary}</p>
          </div>

          <div className="space-y-5">
            {activeEntry.chapters.map((ch) => (
              <section key={ch.heading} className="space-y-1.5">
                <h3 className="font-semibold text-base text-[#0F4C3A] dark:text-[#D4AF37]">{ch.heading}</h3>
                <p className="text-sm leading-relaxed">{ch.body}</p>
              </section>
            ))}
          </div>

          <div className="text-xs text-[#526B62] dark:text-[#9BB3A9] pt-2">
            <span className="font-semibold">Manbalar:</span> {activeEntry.references.join(' · ')}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-black/10 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => toggleDone(activeEntry.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${
                  completedIds.includes(activeEntry.id)
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                    : 'border-black/10 dark:border-white/10'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {completedIds.includes(activeEntry.id) ? 'O‘qilgan' : 'O‘qildi deb belgilash'}
              </button>

              <button
                type="button"
                onClick={() =>
                  toggleBookmark({
                    itemType: 'article',
                    refId: activeEntry.id,
                    title: activeEntry.title,
                    subtitle: activeEntry.author,
                    arabicText: '',
                  })
                }
                className={`p-2 rounded-lg border ${
                  isBookmarked(activeEntry.id)
                    ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#B8902E] dark:text-[#D4AF37]'
                    : 'border-black/10 dark:border-white/10'
                }`}
                title="Sevimlilarga saqlash"
              >
                <Bookmark className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  openCategoryPicker({
                    itemType: 'article',
                    refId: activeEntry.id,
                    title: activeEntry.title,
                    subtitle: activeEntry.author,
                    arabicText: '',
                  })
                }
                className="p-2 rounded-lg border border-black/10 dark:border-white/10"
                title="Kategoriyaga qo‘shish"
              >
                <FolderPlus className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  saveOffline({
                    id: activeEntry.id,
                    kind: 'article',
                    title: activeEntry.title,
                    subtitle: activeEntry.author,
                    savedAt: new Date().toISOString(),
                    payload: activeEntry,
                  })
                }
                className={`p-2 rounded-lg border ${
                  offlineVault.some((o) => o.id === activeEntry.id)
                    ? 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                    : 'border-black/10 dark:border-white/10'
                }`}
                title="Oflayn saqlash"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                askShaydo(`"${activeEntry.title}" mavzusini yanada chuqurroq va savol-javob tarzida tushuntirib bering.`)
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Shaydo AI bilan muhokama
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   ISLAMIC DICTIONARY PAGE
   ============================================================================ */
export const DictionaryPage: React.FC = () => {
  const { arabicFontSize, askShaydo } = useApp();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return DICTIONARY_TERMS;
    return DICTIONARY_TERMS.filter(
      (t) =>
        t.termUz.toLowerCase().includes(q) ||
        t.transliteration.toLowerCase().includes(q) ||
        t.meaningUz.toLowerCase().includes(q) ||
        t.arabic.includes(q),
    );
  }, [search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Islomiy Atamalar Lug‘ati
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Asosiy shar’iy va ma’naviy istilohlarning arabcha asl shakli, ma’nosi va misollari
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#526B62]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Atama izlang (masalan: Taqvo)..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A] text-sm outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((term) => (
          <div
            key={term.id}
            className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
                  {term.termUz}
                </h2>
                <p className="text-xs italic text-[#526B62] dark:text-[#9BB3A9]">{term.transliteration}</p>
              </div>
              <span
                dir="rtl"
                style={{ fontSize: `${Math.min(30, arabicFontSize)}px` }}
                className="font-arabic text-[#0F4C3A] dark:text-[#D4AF37]"
              >
                {term.arabic}
              </span>
            </div>

            <p className="text-sm font-medium">{term.meaningUz}</p>
            <p className="text-xs leading-relaxed text-[#526B62] dark:text-[#9BB3A9]">{term.explanation}</p>

            <div className="pt-2 border-t border-black/10 dark:border-white/10 flex items-center justify-between gap-2 text-xs">
              <span className="text-[#526B62] dark:text-[#9BB3A9] flex items-center gap-1">
                <ScrollText className="w-3.5 h-3.5 shrink-0" />
                {term.example}
              </span>
              <button
                type="button"
                onClick={() =>
                  askShaydo(`Islomda "${term.termUz}" (${term.arabic}) tushunchasi haqida batafsil ma’lumot bering.`)
                }
                className="shrink-0 text-[#0F4C3A] dark:text-[#D4AF37] font-medium hover:underline flex items-center gap-1"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Batafsil
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
