import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FolderPlus,
  Heart,
  Search,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DUA_CATEGORIES, DUAS_LIST } from '../data/duas';
import type { DuaItem } from '../types';

export const DuasPage: React.FC = () => {
  const {
    selectedDuaCategory,
    setSelectedDuaCategory,
    toggleBookmark,
    isBookmarked,
    openCategoryPicker,
    saveOffline,
    offlineVault,
    logActivity,
  } = useApp();

  const [viewMode, setViewMode] = useState<'category' | 'all'>('category');
  const [searchText, setSearchText] = useState('');
  const [duaFontSize, setDuaFontSize] = useState(24);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sharedId, setSharedId] = useState<string | null>(null);

  const activeCategory =
    DUA_CATEGORIES.find((c) => c.id === selectedDuaCategory) || DUA_CATEGORIES[0];

  const filteredDuas = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const base =
      viewMode === 'all'
        ? DUAS_LIST
        : DUAS_LIST.filter((d) => d.categoryId === activeCategory.id);
    if (!q) return base;
    return base.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.translation.toLowerCase().includes(q) ||
        d.transliteration.toLowerCase().includes(q) ||
        d.arabic.includes(searchText.trim()),
    );
  }, [activeCategory.id, searchText, viewMode]);

  const handleCopy = (d: DuaItem) => {
    const text = `${d.title}\n\n${d.arabic}\n\n${d.transliteration}\n\n${d.translation}\nManba: ${d.source}`;
    navigator.clipboard.writeText(text);
    setCopiedId(d.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleShare = async (d: DuaItem) => {
    const text = `${d.title}\n\n${d.arabic}\n\n${d.translation}\n(${d.source})`;
    if (navigator.share) {
      try {
        await navigator.share({ title: d.title, text });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    navigator.clipboard.writeText(text);
    setSharedId(d.id);
    setTimeout(() => setSharedId(null), 1500);
  };

  const handleOfflineSave = (d: DuaItem) => {
    saveOffline({
      id: `dua-${d.id}`,
      kind: 'dua',
      title: d.title,
      subtitle: d.source,
      savedAt: new Date().toISOString(),
      payload: d,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Barcha Duolar Kutubxonasi
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            30 ta mustaqil duo toifasi · Arabcha matn, o‘qilishi, tarjima, ma’no va sahih manbalar
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-white dark:bg-[#0E1F1A] border border-black/10 dark:border-white/10">
            <button
              type="button"
              onClick={() => setViewMode('category')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                viewMode === 'category'
                  ? 'bg-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:text-[#07100D]'
                  : 'text-[#526B62] dark:text-[#9BB3A9]'
              }`}
            >
              Toifa bo‘yicha
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                viewMode === 'all'
                  ? 'bg-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:text-[#07100D]'
                  : 'text-[#526B62] dark:text-[#9BB3A9]'
              }`}
            >
              Barchasi ({DUAS_LIST.length})
            </button>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A]">
            <span className="text-[11px] text-[#526B62] dark:text-[#9BB3A9]">Matn:</span>
            <button
              type="button"
              onClick={() => setDuaFontSize((s) => Math.max(18, s - 2))}
              className="px-1.5 text-xs font-bold"
            >
              A-
            </button>
            <span className="text-xs font-mono-num">{duaFontSize}</span>
            <button
              type="button"
              onClick={() => setDuaFontSize((s) => Math.min(40, s + 2))}
              className="px-1.5 text-xs font-bold"
            >
              A+
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 30 Independent Categories */}
        <aside className="lg:col-span-4 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] max-h-[75vh] overflow-y-auto divide-y divide-black/5 dark:divide-white/5">
          {DUA_CATEGORIES.map((cat) => {
            const active = viewMode === 'category' && activeCategory.id === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setViewMode('category');
                  setSelectedDuaCategory(cat.id);
                  logActivity('read', `dua-cat-${cat.id}`, cat.title, 'Duolar toifasi');
                }}
                className={`w-full px-4 py-3 text-left transition-colors ${
                  active
                    ? 'bg-[#0F4C3A]/10 dark:bg-[#D4AF37]/15 border-r-2 border-[#D4AF37]'
                    : 'hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <div className="text-sm font-semibold">{cat.title}</div>
                <div className="text-[11px] text-[#526B62] dark:text-[#9BB3A9] mt-0.5">
                  {cat.subtitle}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Category Page & Duas List */}
        <section className="lg:col-span-8 space-y-4">
          <div className="rounded-xl border border-[#D4AF37]/25 bg-white dark:bg-[#0E1F1A] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
                {viewMode === 'all' ? 'Barcha tasdiqlangan duolar' : activeCategory.title}
              </h2>
              <p className="text-xs text-[#526B62] dark:text-[#9BB3A9] mt-0.5">
                {viewMode === 'all'
                  ? 'Barcha 30 ta toifa bo‘yicha qidiruv va o‘qish'
                  : activeCategory.subtitle}
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Duolardan qidirish..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#FAF7F0] dark:bg-[#07100D] border border-black/15 dark:border-white/15 text-xs focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          {filteredDuas.length === 0 ? (
            <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-8 text-center text-sm text-[#526B62] dark:text-[#9BB3A9]">
              Ushbu so‘rov bo‘yicha duo topilmadi.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDuas.map((dua) => {
                const fav = isBookmarked(dua.id);
                const isOffline = offlineVault.some((o) => o.id === `dua-${dua.id}`);
                return (
                  <article
                    key={dua.id}
                    className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold">{dua.title}</h3>
                        <div className="text-xs text-[#B38B2D] dark:text-[#D4AF37]">
                          Manba: {dua.source}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopy(dua)}
                          className="px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10 text-xs flex items-center gap-1 hover:border-[#D4AF37]"
                        >
                          {copiedId === dua.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === dua.id ? 'Nusxa olindi' : 'Nusxa'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleBookmark({
                              itemType: 'dua',
                              refId: dua.id,
                              title: dua.title,
                              subtitle: dua.source,
                              arabicText: dua.arabic,
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10 text-xs flex items-center gap-1 hover:border-[#D4AF37]"
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${fav ? 'fill-[#D4AF37] text-[#D4AF37]' : ''}`}
                          />
                          <span>{fav ? 'Sevimli' : 'Saqlash'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openCategoryPicker({
                              itemType: 'dua',
                              refId: dua.id,
                              title: dua.title,
                              subtitle: dua.source,
                              arabicText: dua.arabic,
                            })
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10 text-xs flex items-center gap-1 hover:border-[#D4AF37]"
                        >
                          <FolderPlus className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>Kategoriya</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShare(dua)}
                          className="px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10 text-xs flex items-center gap-1 hover:border-[#D4AF37]"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>{sharedId === dua.id ? 'Ulashildi' : 'Ulashish'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOfflineSave(dua)}
                          className="px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10 text-xs flex items-center gap-1 hover:border-[#D4AF37]"
                        >
                          <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>{isOffline ? 'Oflayn' : 'Yuklash'}</span>
                        </button>
                      </div>
                    </div>

                    <p
                      className="font-arabic text-right leading-[2.2] text-[#0F4C3A] dark:text-[#F5F2EB]"
                      style={{ fontSize: `${duaFontSize}px` }}
                    >
                      {dua.arabic}
                    </p>

                    <div className="space-y-2 pt-2 border-t border-black/10 dark:border-white/10">
                      <p className="text-xs italic text-[#526B62] dark:text-[#9BB3A9]">
                        <strong className="not-italic font-semibold">O‘qilishi: </strong>
                        {dua.transliteration}
                      </p>
                      <p className="text-sm leading-relaxed">
                        <strong className="font-semibold">Ma’nosi: </strong>
                        {dua.translation}
                      </p>
                      <p className="text-xs text-[#526B62] dark:text-[#9BB3A9] leading-relaxed">
                        <strong className="font-semibold">Izoh: </strong>
                        {dua.explanation}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
