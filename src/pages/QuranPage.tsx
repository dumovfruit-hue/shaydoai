import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  FolderPlus,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAudio } from '../context/AudioContext';
import { ALL_114_SURAHS, QARI_OPTIONS } from '../data/quranMeta';
import { fetchSurahDetail, getAyahAudioUrl } from '../services/api';
import type { AyahData, SurahMeta } from '../types';

export const QuranPage: React.FC = () => {
  const {
    arabicFontSize,
    setArabicFontSize,
    lastRead,
    setLastRead,
    toggleBookmark,
    isBookmarked,
    openCategoryPicker,
    saveOffline,
    offlineVault,
    logActivity,
    askShaydo,
  } = useApp();

  const { currentTrack, isPlaying, playTrack, togglePlayPause, repeatOne, toggleRepeat } = useAudio();

  const [surahQuery, setSurahQuery] = useState('');
  const [selectedSurah, setSelectedSurah] = useState<SurahMeta>(() => {
    const startNum = lastRead?.surahNumber || 1;
    return ALL_114_SURAHS.find((s) => s.number === startNum) || ALL_114_SURAHS[0];
  });
  const [ayahs, setAyahs] = useState<AyahData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qari, setQari] = useState(QARI_OPTIONS[0].id);
  const [fullScreen, setFullScreen] = useState(false);
  const [showTranslit, setShowTranslit] = useState(true);
  const [translationLang, setTranslationLang] = useState<'uz' | 'en' | 'ru'>('uz');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const loadSurah = async (surahNumber: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSurahDetail(surahNumber);
      setAyahs(data);
      const meta = ALL_114_SURAHS.find((s) => s.number === surahNumber);
      if (meta) {
        logActivity('read', `surah-${surahNumber}`, `${meta.number}. ${meta.nameUz} surasi`, `${meta.ayahs} oyat`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Surani yuklab bo‘lmadi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSurah(selectedSurah.number);
    setLastRead(selectedSurah.number, 1);
  }, [selectedSurah.number]);

  const filteredSurahs = useMemo(() => {
    const q = surahQuery.trim().toLowerCase();
    if (!q) return ALL_114_SURAHS;
    return ALL_114_SURAHS.filter(
      (s) =>
        s.nameUz.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.arabic.includes(surahQuery.trim()) ||
        String(s.number) === q,
    );
  }, [surahQuery]);

  const isSurahOffline = offlineVault.some((o) => o.id === `surah-${selectedSurah.number}`);

  const handleSaveOfflineSurah = () => {
    if (ayahs.length === 0) return;
    saveOffline({
      id: `surah-${selectedSurah.number}`,
      kind: 'surah',
      title: `${selectedSurah.number}. ${selectedSurah.nameUz} surasi`,
      subtitle: `${selectedSurah.ayahs} oyat · ${selectedSurah.type}`,
      savedAt: new Date().toISOString(),
      payload: ayahs,
    });
  };

  const handlePlayAyah = (ayah: AyahData) => {
    const trackId = `quran-${qari}-${ayah.number}`;
    if (currentTrack?.id === trackId) {
      togglePlayPause();
      return;
    }
    const queue = ayahs.map((a) => ({
      id: `quran-${qari}-${a.number}`,
      title: `${selectedSurah.nameUz} surasi, ${a.numberInSurah}-oyat`,
      subtitle: QARI_OPTIONS.find((q) => q.id === qari)?.name || qari,
      audioUrl: getAyahAudioUrl(qari, a.number),
    }));
    const target = queue.find((item) => item.id === trackId);
    if (target) {
      playTrack(target, queue);
      setLastRead(selectedSurah.number, ayah.numberInSurah);
    }
  };

  const handleCopyAyah = (a: AyahData) => {
    const trans =
      translationLang === 'en' ? a.english : translationLang === 'ru' ? a.russian : a.uzbek;
    const text = `${a.arabic}\n\n${trans}\n(${selectedSurah.nameUz}, ${selectedSurah.number}:${a.numberInSurah})`;
    navigator.clipboard.writeText(text);
    setCopiedKey(`ayah-${a.number}`);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className={fullScreen ? 'fixed inset-0 z-50 bg-[#FAF7F0] dark:bg-[#07100D] p-4 md:p-8 overflow-y-auto' : 'space-y-6'}>
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Qur’oni Karim
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Barcha 114 sura · Usmoniy arab yozuvi, transliteratsiya va Shayx Muhammad Sodiq Muhammad Yusuf tarjimasi
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={qari}
            onChange={(e) => setQari(e.target.value)}
            className="px-3 py-2 rounded-lg text-xs border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A]"
            aria-label="Qori tanlash"
          >
            {QARI_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name}
              </option>
            ))}
          </select>

          <select
            value={translationLang}
            onChange={(e) => setTranslationLang(e.target.value as 'uz' | 'en' | 'ru')}
            className="px-3 py-2 rounded-lg text-xs border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A]"
            aria-label="Tarjima tili"
          >
            <option value="uz">O‘zbekcha tarjima</option>
            <option value="en">English (Sahih Int.)</option>
            <option value="ru">Русский (Кулиев)</option>
          </select>

          <button
            type="button"
            onClick={() => setShowTranslit((t) => !t)}
            className={`px-3 py-2 rounded-lg text-xs font-medium border ${
              showTranslit
                ? 'border-[#D4AF37] text-[#B38B2D] dark:text-[#D4AF37]'
                : 'border-black/15 dark:border-white/15'
            }`}
          >
            O‘qilishi
          </button>

          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A]">
            <span className="text-[11px] text-[#526B62] dark:text-[#9BB3A9]">Arabcha:</span>
            <button
              type="button"
              onClick={() => setArabicFontSize(arabicFontSize - 2)}
              className="px-1.5 text-xs font-bold"
            >
              A-
            </button>
            <span className="text-xs font-mono-num">{arabicFontSize}</span>
            <button
              type="button"
              onClick={() => setArabicFontSize(arabicFontSize + 2)}
              className="px-1.5 text-xs font-bold"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFullScreen((f) => !f)}
            className="p-2 rounded-lg border border-black/15 dark:border-white/15 hover:border-[#D4AF37]"
            aria-label="To‘liq ekran"
          >
            {fullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className={`grid grid-cols-1 ${fullScreen ? '' : 'lg:grid-cols-12'} gap-6`}>
        {/* 114 Surah List */}
        {!fullScreen && (
          <aside className="lg:col-span-4 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] flex flex-col max-h-[75vh] overflow-hidden">
            <div className="p-3 border-b border-black/10 dark:border-white/10 flex items-center gap-2">
              <Search className="w-4 h-4 text-[#D4AF37]" />
              <input
                type="text"
                value={surahQuery}
                onChange={(e) => setSurahQuery(e.target.value)}
                placeholder="Sura nomi yoki raqami (1–114)..."
                className="flex-1 bg-transparent text-xs md:text-sm focus:outline-none"
              />
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-black/5 dark:divide-white/5">
              {filteredSurahs.map((s) => {
                const active = selectedSurah.number === s.number;
                return (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => setSelectedSurah(s)}
                    className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 transition-colors ${
                      active
                        ? 'bg-[#0F4C3A]/10 dark:bg-[#D4AF37]/15 border-r-2 border-[#D4AF37]'
                        : 'hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg border border-[#D4AF37]/30 flex items-center justify-center font-mono-num text-xs font-semibold shrink-0">
                        {s.number}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{s.nameUz}</div>
                        <div className="text-[11px] text-[#526B62] dark:text-[#9BB3A9]">
                          {s.type} · {s.ayahs} oyat · {s.juz}-juz
                        </div>
                      </div>
                    </div>
                    <div className="font-arabic text-xl text-[#0F4C3A] dark:text-[#D4AF37] shrink-0">
                      {s.arabic}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        )}

        {/* Surah Reading Viewport */}
        <section className={`${fullScreen ? 'max-w-4xl mx-auto w-full' : 'lg:col-span-8'} space-y-4`}>
          <div className="rounded-xl border border-[#D4AF37]/25 bg-white dark:bg-[#0E1F1A] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-[#B38B2D] dark:text-[#D4AF37]">
                {selectedSurah.number}-sura · {selectedSurah.type} · {selectedSurah.ayahs} oyat · {selectedSurah.juz}-juz
              </div>
              <h2 className="font-display text-2xl font-bold mt-0.5">
                {selectedSurah.nameUz} ({selectedSurah.nameEn})
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="font-arabic text-3xl text-[#0F4C3A] dark:text-[#D4AF37] mr-2">
                {selectedSurah.arabic}
              </div>
              <button
                type="button"
                onClick={toggleRepeat}
                className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 ${
                  repeatOne
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#B38B2D] dark:text-[#D4AF37]'
                    : 'border-black/15 dark:border-white/15'
                }`}
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>Oyatni takrorlash</span>
              </button>
              <button
                type="button"
                onClick={handleSaveOfflineSurah}
                className="px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 text-xs font-medium flex items-center gap-1.5 hover:border-[#D4AF37]"
              >
                <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{isSurahOffline ? 'Oflayn saqlangan' : 'Oflayn yuklash'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  openCategoryPicker({
                    itemType: 'surah',
                    refId: `surah-${selectedSurah.number}`,
                    title: `${selectedSurah.number}. ${selectedSurah.nameUz} surasi`,
                    subtitle: `${selectedSurah.ayahs} oyat · ${selectedSurah.type}`,
                    arabicText: selectedSurah.arabic,
                  })
                }
                className="px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 text-xs font-medium flex items-center gap-1.5 hover:border-[#D4AF37]"
              >
                <FolderPlus className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Kategoriya</span>
              </button>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-32 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 space-y-3">
              <div className="text-sm font-medium text-rose-600 dark:text-rose-300">{error}</div>
              <button
                type="button"
                onClick={() => loadSurah(selectedSurah.number)}
                className="px-4 py-2 rounded-lg bg-[#D4AF37] text-[#07100D] text-xs font-semibold flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Qayta urinish</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {ayahs.map((ayah) => {
                const trackId = `quran-${qari}-${ayah.number}`;
                const activePlaying = currentTrack?.id === trackId && isPlaying;
                const refId = `ayah-${selectedSurah.number}-${ayah.numberInSurah}`;
                const saved = isBookmarked(refId);
                const trans =
                  translationLang === 'en'
                    ? ayah.english
                    : translationLang === 'ru'
                      ? ayah.russian
                      : ayah.uzbek;

                return (
                  <article
                    key={ayah.number}
                    className={`rounded-xl border p-5 space-y-4 transition-colors ${
                      currentTrack?.id === trackId
                        ? 'border-[#D4AF37] bg-[#D4AF37]/5 dark:bg-[#132922]'
                        : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-xs text-[#526B62] dark:text-[#9BB3A9]">
                      <span className="font-mono-num font-semibold text-[#0F4C3A] dark:text-[#D4AF37]">
                        {selectedSurah.number}:{ayah.numberInSurah} · {ayah.juz}-juz · {ayah.page}-sahifa
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handlePlayAyah(ayah)}
                          className="p-2 rounded-lg border border-black/10 dark:border-white/10 hover:border-[#D4AF37]"
                          title="Tinglash"
                        >
                          {activePlaying ? (
                            <Pause className="w-3.5 h-3.5 text-[#D4AF37]" />
                          ) : (
                            <Play className="w-3.5 h-3.5 text-[#D4AF37]" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyAyah(ayah)}
                          className="p-2 rounded-lg border border-black/10 dark:border-white/10 hover:border-[#D4AF37]"
                          title="Nusxa olish"
                        >
                          {copiedKey === `ayah-${ayah.number}` ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            toggleBookmark({
                              itemType: 'ayah',
                              refId,
                              title: `${selectedSurah.nameUz} ${selectedSurah.number}:${ayah.numberInSurah}`,
                              subtitle: ayah.uzbek.slice(0, 140),
                              arabicText: ayah.arabic,
                            })
                          }
                          className="p-2 rounded-lg border border-black/10 dark:border-white/10 hover:border-[#D4AF37]"
                          title="Xatcho‘p"
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 ${
                              saved ? 'fill-[#D4AF37] text-[#D4AF37]' : ''
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openCategoryPicker({
                              itemType: 'ayah',
                              refId,
                              title: `${selectedSurah.nameUz} ${selectedSurah.number}:${ayah.numberInSurah}`,
                              subtitle: ayah.uzbek.slice(0, 140),
                              arabicText: ayah.arabic,
                            })
                          }
                          className="p-2 rounded-lg border border-black/10 dark:border-white/10 hover:border-[#D4AF37]"
                          title="Kategoriyaga qo‘shish"
                        >
                          <FolderPlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            askShaydo(
                              `${selectedSurah.nameUz} surasi ${selectedSurah.number}:${ayah.numberInSurah} oyatining ma’nosi va tafsirini tushuntirib bering: "${ayah.uzbek}"`,
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10 text-[11px] font-medium hover:border-[#D4AF37]"
                        >
                          AI Tafsir
                        </button>
                      </div>
                    </div>

                    <p
                      className="font-arabic text-right leading-[2.2]"
                      style={{ fontSize: `${arabicFontSize}px` }}
                    >
                      {ayah.arabic}
                    </p>

                    {showTranslit && ayah.transliteration && (
                      <p className="text-xs italic text-[#526B62] dark:text-[#9BB3A9]">
                        {ayah.transliteration}
                      </p>
                    )}

                    <p className="text-sm md:text-base leading-relaxed">{trans}</p>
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
