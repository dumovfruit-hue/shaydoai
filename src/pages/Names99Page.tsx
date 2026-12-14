import React, { useMemo, useState } from 'react';
import { Check, Copy, Grid, Heart, LayoutList, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_99_NAMES } from '../data/names99';
import type { Name99 } from '../types';

export const Names99Page: React.FC = () => {
  const { toggleBookmark, isBookmarked, askShaydo } = useApp();
  const [search, setSearch] = useState('');
  const [viewAllPoster, setViewAllPoster] = useState(false);
  const [copiedNum, setCopiedNum] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ALL_99_NAMES;
    return ALL_99_NAMES.filter(
      (n) =>
        n.transliteration.toLowerCase().includes(q) ||
        n.meaningUz.toLowerCase().includes(q) ||
        n.explanationUz.toLowerCase().includes(q) ||
        n.arabic.includes(search.trim()) ||
        String(n.number) === q,
    );
  }, [search]);

  const handleCopy = (n: Name99) => {
    navigator.clipboard.writeText(
      `${n.number}. ${n.arabic} — ${n.transliteration} (${n.meaningUz}): ${n.explanationUz}`,
    );
    setCopiedNum(n.number);
    setTimeout(() => setCopiedNum(null), 1400);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Asmo ul-Husno — Allohning 99 Go‘zal Ismi
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Arabcha yozilishi, talaffuzi, o‘zbekcha ma’nosi va tafsiloti
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ism yoki ma’nosi bo‘yicha..."
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-[#0E1F1A] border border-black/15 dark:border-white/15 text-xs focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <button
            type="button"
            onClick={() => setViewAllPoster((v) => !v)}
            className={`px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              viewAllPoster
                ? 'bg-[#D4AF37] border-[#D4AF37] text-[#07100D]'
                : 'border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A]'
            }`}
          >
            {viewAllPoster ? <LayoutList className="w-4 h-4" /> : <Grid className="w-4 h-4" />}
            <span>{viewAllPoster ? 'Batafsil kartalar' : 'Barcha 99 ism birgalikda'}</span>
          </button>
        </div>
      </div>

      {viewAllPoster ? (
        <div className="rounded-xl border border-[#D4AF37]/30 bg-white dark:bg-[#0E1F1A] p-5 md:p-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2.5">
            {filtered.map((n) => (
              <button
                key={n.number}
                type="button"
                onClick={() => handleCopy(n)}
                className="p-3 rounded-lg border border-black/10 dark:border-white/10 bg-[#FAF7F0] dark:bg-[#07100D] text-center hover:border-[#D4AF37] transition-colors space-y-1"
              >
                <div className="text-[10px] font-mono-num text-[#B38B2D] dark:text-[#D4AF37]">
                  {n.number}
                </div>
                <div className="font-arabic text-xl text-[#0F4C3A] dark:text-[#F5F2EB]">
                  {n.arabic}
                </div>
                <div className="text-xs font-semibold truncate">{n.transliteration}</div>
                <div className="text-[11px] text-[#526B62] dark:text-[#9BB3A9] truncate">
                  {n.meaningUz}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((name) => {
            const refId = `name99-${name.number}`;
            const fav = isBookmarked(refId);
            return (
              <article
                key={name.number}
                className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono-num text-xs font-semibold text-[#B38B2D] dark:text-[#D4AF37]">
                      {String(name.number).padStart(2, '0')}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleCopy(name)}
                        className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
                        title="Nusxa olish"
                      >
                        {copiedNum === name.number ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          toggleBookmark({
                            itemType: 'name99',
                            refId,
                            title: `${name.number}. ${name.transliteration}`,
                            subtitle: name.meaningUz,
                            arabicText: name.arabic,
                          })
                        }
                        className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
                        title="Sevimlilarga saqlash"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${fav ? 'fill-[#D4AF37] text-[#D4AF37]' : ''}`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="font-arabic text-3xl text-center py-1 text-[#0F4C3A] dark:text-[#D4AF37]">
                    {name.arabic}
                  </div>
                  <div className="text-center">
                    <h3 className="text-lg font-bold">{name.transliteration}</h3>
                    <div className="text-xs font-medium text-[#B38B2D] dark:text-[#D4AF37]">
                      {name.meaningUz}
                    </div>
                  </div>
                  <p className="text-xs text-[#526B62] dark:text-[#9BB3A9] leading-relaxed pt-1">
                    {name.explanationUz}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    askShaydo(
                      `Allohning "${name.transliteration}" (${name.arabic}) ismi ma’nosi va mo‘minning hayotidagi tarbiyaviy ahamiyatini tushuntirib bering.`,
                    )
                  }
                  className="text-xs font-medium text-[#0F4C3A] dark:text-[#D4AF37] hover:underline text-left"
                >
                  Shaydo AI bilan chuqurroq o‘rganish →
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
