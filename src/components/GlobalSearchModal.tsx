import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_114_SURAHS } from '../data/quranMeta';
import { DUAS_LIST } from '../data/duas';
import { ALL_99_NAMES } from '../data/names99';
import { HADITHS_DATA } from '../data/hadiths';
import { ALL_25_PROPHETS } from '../data/prophets';
import {
  DICTIONARY_TERMS,
  LIBRARY_ENTRIES,
  NASHEED_AND_AUDIO_TRACKS,
} from '../data/islamicContent';
import type { PageId } from '../types';

type SearchFilter =
  | 'all'
  | 'quran'
  | 'duas'
  | 'hadith'
  | 'names99'
  | 'nasheeds'
  | 'library'
  | 'prophets'
  | 'dictionary'
  | 'categories';

interface SearchResultItem {
  id: string;
  filter: SearchFilter;
  sectionLabel: string;
  title: string;
  subtitle: string;
  arabic?: string;
  targetPage: PageId;
  action?: () => void;
}

const RECENT_KEY = 'shaydo_recent_searches_v1';

export const GlobalSearchModal: React.FC = () => {
  const {
    searchModalOpen,
    setSearchModalOpen,
    setActivePage,
    setSelectedDuaCategory,
    categories,
    categoryItems,
    setLastRead,
  } = useApp();

  const [queryText, setQueryText] = useState('');
  const [filter, setFilter] = useState<SearchFilter>('all');
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      return raw ? JSON.parse(raw) : ['Fotiha', 'Istig‘for', 'Sabr', 'Ar-Rohman'];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(!searchModalOpen);
      } else if (e.key === 'Escape' && searchModalOpen) {
        setSearchModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchModalOpen, setSearchModalOpen]);

  const allEntries = useMemo<SearchResultItem[]>(() => {
    const list: SearchResultItem[] = [];

    ALL_114_SURAHS.forEach((s) => {
      list.push({
        id: `surah-${s.number}`,
        filter: 'quran',
        sectionLabel: 'Qur’oni Karim',
        title: `${s.number}. ${s.nameUz} (${s.nameEn})`,
        subtitle: `${s.type} · ${s.ayahs} oyat · ${s.juz}-juz`,
        arabic: s.arabic,
        targetPage: 'quran',
        action: () => setLastRead(s.number, 1),
      });
    });

    DUAS_LIST.forEach((d) => {
      list.push({
        id: d.id,
        filter: 'duas',
        sectionLabel: 'Duolar',
        title: d.title,
        subtitle: `${d.transliteration} · ${d.source}`,
        arabic: d.arabic,
        targetPage: 'duas',
        action: () => setSelectedDuaCategory(d.categoryId),
      });
    });

    HADITHS_DATA.forEach((h) => {
      list.push({
        id: h.id,
        filter: 'hadith',
        sectionLabel: 'Hadislar',
        title: `${h.category}: ${h.uzbek.slice(0, 90)}...`,
        subtitle: `${h.collection}, №${h.hadithNumber} · ${h.grade}`,
        arabic: h.arabic,
        targetPage: 'hadith',
      });
    });

    ALL_99_NAMES.forEach((n) => {
      list.push({
        id: `n99-${n.number}`,
        filter: 'names99',
        sectionLabel: 'Allohning 99 ismi',
        title: `${n.number}. ${n.transliteration} — ${n.meaningUz}`,
        subtitle: n.explanationUz,
        arabic: n.arabic,
        targetPage: 'names-99',
      });
    });

    NASHEED_AND_AUDIO_TRACKS.forEach((t) => {
      list.push({
        id: t.id,
        filter: 'nasheeds',
        sectionLabel: 'Audio va Nashidalar',
        title: t.title,
        subtitle: `${t.artist} · ${t.durationLabel}`,
        arabic: t.arabicSubtitle,
        targetPage: 'nasheeds',
      });
    });

    LIBRARY_ENTRIES.forEach((b) => {
      list.push({
        id: b.id,
        filter: 'library',
        sectionLabel: 'Islomiy kutubxona',
        title: b.title,
        subtitle: `${b.author} · ${b.readTime}`,
        targetPage: 'library',
      });
    });

    ALL_25_PROPHETS.forEach((p) => {
      list.push({
        id: p.id,
        filter: 'prophets',
        sectionLabel: 'Payg‘ambarlar qissalari',
        title: p.nameUz,
        subtitle: `${p.title} · ${p.quranReferences.join(', ')}`,
        arabic: p.nameArabic,
        targetPage: 'prophets',
      });
    });

    DICTIONARY_TERMS.forEach((dt) => {
      list.push({
        id: dt.id,
        filter: 'dictionary',
        sectionLabel: 'Islomiy lug‘at',
        title: `${dt.termUz} (${dt.transliteration})`,
        subtitle: dt.meaningUz,
        arabic: dt.arabic,
        targetPage: 'dictionary',
      });
    });

    categories.forEach((c) => {
      const count = categoryItems.filter((i) => i.categoryId === c.id).length;
      list.push({
        id: c.id,
        filter: 'categories',
        sectionLabel: 'Shaxsiy kategoriya',
        title: c.name,
        subtitle: `${c.description || 'Shaxsiy to‘plam'} · ${count} ta element`,
        targetPage: 'my-categories',
      });
    });

    return list;
  }, [categories, categoryItems, setLastRead, setSelectedDuaCategory]);

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const scoped = filter === 'all' ? allEntries : allEntries.filter((e) => e.filter === filter);
    if (!q) return scoped.slice(0, 14);
    return scoped
      .filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.subtitle.toLowerCase().includes(q) ||
          (e.arabic && e.arabic.includes(queryText.trim())),
      )
      .slice(0, 30);
  }, [allEntries, filter, queryText]);

  if (!searchModalOpen) return null;

  const commitRecent = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recentSearches.filter((r) => r !== clean)].slice(0, 8);
    setRecentSearches(next);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  };

  const handleSelect = (item: SearchResultItem) => {
    if (queryText.trim()) commitRecent(queryText);
    if (item.action) item.action();
    setActivePage(item.targetPage);
    setSearchModalOpen(false);
  };

  const filterButtons: { id: SearchFilter; label: string }[] = [
    { id: 'all', label: 'Barchasi' },
    { id: 'quran', label: 'Qur’on' },
    { id: 'duas', label: 'Duolar' },
    { id: 'hadith', label: 'Hadis' },
    { id: 'names99', label: '99 Ism' },
    { id: 'prophets', label: 'Qissalar' },
    { id: 'library', label: 'Kutubxona' },
    { id: 'dictionary', label: 'Lug‘at' },
    { id: 'nasheeds', label: 'Audio' },
    { id: 'categories', label: 'Kategoriyalar' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-sm p-4 pt-12 md:pt-20">
      <div className="w-full max-w-3xl rounded-xl border border-[#D4AF37]/25 bg-white dark:bg-[#0E1F1A] text-[#0F241D] dark:text-[#F5F2EB] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-black/10 dark:border-white/10">
          <Search className="w-5 h-5 text-[#D4AF37] shrink-0" />
          <input
            type="text"
            autoFocus
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="O‘zbekcha, arabcha (العربية) yoki transliteratsiya bo‘yicha qidiring..."
            className="flex-1 bg-transparent text-sm md:text-base focus:outline-none"
          />
          {queryText && (
            <button
              type="button"
              onClick={() => setQueryText('')}
              className="text-xs text-[#526B62] dark:text-[#9BB3A9] hover:text-[#D4AF37]"
            >
              Tozalash
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchModalOpen(false)}
            className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
            aria-label="Yopish"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 px-4 py-2.5 overflow-x-auto border-b border-black/10 dark:border-white/10 bg-[#FAF7F0] dark:bg-[#07100D]/60">
          {filterButtons.map((fb) => (
            <button
              key={fb.id}
              type="button"
              onClick={() => setFilter(fb.id)}
              className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                filter === fb.id
                  ? 'bg-[#D4AF37] text-[#07100D]'
                  : 'text-[#526B62] dark:text-[#9BB3A9] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              {fb.label}
            </button>
          ))}
        </div>

        {!queryText && recentSearches.length > 0 && (
          <div className="px-4 py-2.5 border-b border-black/10 dark:border-white/10 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="text-[#526B62] dark:text-[#9BB3A9]">So‘nggi:</span>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQueryText(term)}
                  className="px-2 py-0.5 rounded border border-black/10 dark:border-white/10 hover:border-[#D4AF37]"
                >
                  {term}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setRecentSearches([]);
                localStorage.removeItem(RECENT_KEY);
              }}
              className="flex items-center gap-1 text-xs text-[#526B62] dark:text-[#9BB3A9] hover:text-rose-400"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Tarixni tozalash</span>
            </button>
          </div>
        )}

        <div className="max-h-[55vh] overflow-y-auto divide-y divide-black/5 dark:divide-white/5">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#526B62] dark:text-[#9BB3A9]">
              «{queryText}» bo‘yicha natija topilmadi. Boshqa so‘z bilan urinib ko‘ring.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item)}
                className="w-full px-4 py-3 text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[11px] text-[#B38B2D] dark:text-[#D4AF37] font-medium">
                    {item.sectionLabel}
                  </div>
                  <div className="text-sm font-semibold truncate">{item.title}</div>
                  <div className="text-xs text-[#526B62] dark:text-[#9BB3A9] truncate">
                    {item.subtitle}
                  </div>
                </div>
                {item.arabic && (
                  <div className="font-arabic text-lg text-[#0F4C3A] dark:text-[#D4AF37] shrink-0">
                    {item.arabic.slice(0, 32)}
                  </div>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
