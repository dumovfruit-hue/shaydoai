import React, { useMemo, useState } from 'react';
import { FolderPlus, Heart, Music, Pause, Play, RotateCcw, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAudio } from '../context/AudioContext';
import { NASHEED_AND_AUDIO_TRACKS, ZIKR_PRESETS } from '../data/islamicContent';
import type { AudioTrack } from '../types';

const NASHEED_CATS: { id: 'all' | AudioTrack['category']; label: string }[] = [
  { id: 'all', label: 'Barchasi' },
  { id: 'arabic', label: 'Arabcha' },
  { id: 'uzbek', label: 'O‘zbekcha ruhiyat' },
  { id: 'english', label: 'Inglizcha izohli' },
  { id: 'turkish', label: 'Turkcha uslub' },
  { id: 'inspirational', label: 'Ilhomlantiruvchi' },
  { id: 'peaceful', label: 'Tinchlantiruvchi' },
  { id: 'educational', label: 'Ta’limiy audio' },
];

export const NasheedsPage: React.FC = () => {
  const { toggleBookmark, isBookmarked, openCategoryPicker, history } = useApp();
  const { currentTrack, isPlaying, playTrack, togglePlayPause } = useAudio();
  const [cat, setCat] = useState<'all' | AudioTrack['category']>('all');
  const [search, setSearch] = useState('');

  const tracks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return NASHEED_AND_AUDIO_TRACKS.filter((t) => {
      const matchCat = cat === 'all' || t.category === cat;
      const matchSearch =
        !q || t.title.toLowerCase().includes(q) || t.artist.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [cat, search]);

  const recentlyPlayed = history.filter((h) => h.kind === 'listen').slice(0, 5);

  const handlePlay = (track: AudioTrack) => {
    if (currentTrack?.id === track.id) {
      togglePlayPause();
      return;
    }
    const queue = tracks.map((t) => ({
      id: t.id,
      title: t.title,
      subtitle: `${t.artist} · ${t.sourceNote}`,
      audioUrl: t.audioUrl,
    }));
    const target = queue.find((q) => q.id === track.id);
    if (target) playTrack(target, queue);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Nashidalar va Ma’rifiy Audio Kutubxona
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Faqat qonuniy va tasdiqlangan islomiy audio manbalar (soxta treklarsiz)
          </p>
        </div>

        <div className="relative w-64">
          <Search className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Audio qidirish..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-[#0E1F1A] border border-black/15 dark:border-white/15 text-xs focus:outline-none focus:border-[#D4AF37]"
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {NASHEED_CATS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
              cat === c.id
                ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#07100D]'
                : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-3">
          {tracks.map((track) => {
            const active = currentTrack?.id === track.id;
            const fav = isBookmarked(track.id);
            return (
              <div
                key={track.id}
                className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-4 transition-colors ${
                  active
                    ? 'border-[#D4AF37] bg-[#D4AF37]/10 dark:bg-[#132922]'
                    : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => handlePlay(track)}
                    className="w-11 h-11 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] flex items-center justify-center shrink-0 hover:opacity-90"
                    aria-label={active && isPlaying ? 'To‘xtatish' : 'Ijro etish'}
                  >
                    {active && isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{track.title}</div>
                    <div className="text-xs text-[#526B62] dark:text-[#9BB3A9] truncate">
                      {track.artist} · {track.durationLabel} · {track.sourceNote}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {track.arabicSubtitle && (
                    <span className="font-arabic text-lg text-[#0F4C3A] dark:text-[#D4AF37] hidden sm:inline mr-2">
                      {track.arabicSubtitle}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      toggleBookmark({
                        itemType: 'nasheed',
                        refId: track.id,
                        title: track.title,
                        subtitle: track.artist,
                        arabicText: track.arabicSubtitle || '',
                      })
                    }
                    className="p-2 rounded-lg border border-black/10 dark:border-white/10 hover:border-[#D4AF37]"
                  >
                    <Heart className={`w-4 h-4 ${fav ? 'fill-[#D4AF37] text-[#D4AF37]' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openCategoryPicker({
                        itemType: 'nasheed',
                        refId: track.id,
                        title: track.title,
                        subtitle: track.artist,
                        arabicText: track.arabicSubtitle || '',
                      })
                    }
                    className="p-2 rounded-lg border border-black/10 dark:border-white/10 hover:border-[#D4AF37]"
                  >
                    <FolderPlus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="lg:col-span-4 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-3 h-fit">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Music className="w-4 h-4 text-[#D4AF37]" />
            <span>So‘nggi tinglanganlar</span>
          </div>
          {recentlyPlayed.length === 0 ? (
            <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
              Hali audio tinglanmadi. Ijro etish tugmasini bosing.
            </p>
          ) : (
            <div className="space-y-2 divide-y divide-black/5 dark:divide-white/5">
              {recentlyPlayed.map((item) => (
                <div key={item.id} className="pt-2 first:pt-0">
                  <div className="text-xs font-medium truncate">{item.title}</div>
                  <div className="text-[11px] text-[#526B62] dark:text-[#9BB3A9] truncate">
                    {item.meta}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export const ZikrPage: React.FC = () => {
  const { setActivePage, openCategoryPicker, toggleBookmark, isBookmarked } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Zikrlar To‘plami
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Kundalik tasbeh, tahlil, istig‘for va salovatlar hamda ularning fazilatlari
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActivePage('tasbeeh')}
          className="px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Elektron tasbehni ochish</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ZIKR_PRESETS.map((z) => {
          const fav = isBookmarked(`zikr-${z.id}`);
          return (
            <article
              key={z.id}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{z.title}</h2>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      toggleBookmark({
                        itemType: 'dua',
                        refId: `zikr-${z.id}`,
                        title: z.title,
                        subtitle: z.meaningUz,
                        arabicText: z.arabic,
                      })
                    }
                    className="p-1.5 rounded-lg border border-black/10 dark:border-white/10 hover:border-[#D4AF37]"
                  >
                    <Heart className={`w-4 h-4 ${fav ? 'fill-[#D4AF37] text-[#D4AF37]' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openCategoryPicker({
                        itemType: 'zikr',
                        refId: `zikr-${z.id}`,
                        title: z.title,
                        subtitle: z.meaningUz,
                        arabicText: z.arabic,
                      })
                    }
                    className="p-1.5 rounded-lg border border-black/10 dark:border-white/10 hover:border-[#D4AF37]"
                  >
                    <FolderPlus className="w-4 h-4 text-[#D4AF37]" />
                  </button>
                </div>
              </div>

              <p className="font-arabic text-2xl text-right text-[#0F4C3A] dark:text-[#D4AF37]">
                {z.arabic}
              </p>
              <p className="text-sm font-medium">{z.meaningUz}</p>
              <p className="text-xs text-[#526B62] dark:text-[#9BB3A9] leading-relaxed">
                {z.virtue} · Tavsiya etilgan soni:{' '}
                <span className="font-mono-num font-semibold">{z.recommendedCount}</span> marta
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
};
