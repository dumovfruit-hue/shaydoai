import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Calendar,
  CheckCircle2,
  Compass,
  FolderHeart,
  HelpCircle,
  RotateCcw,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DUAS_LIST } from '../data/duas';
import { HADITHS_DATA } from '../data/hadiths';
import { DAILY_FACTS, QUIZ_QUESTIONS, ZIKR_PRESETS } from '../data/islamicContent';

function parseHHMMToMinutes(timeStr: string): number {
  const clean = timeStr.split(' ')[0];
  const [h, m] = clean.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export const HomePage: React.FC = () => {
  const {
    setActivePage,
    profile,
    prayerTimes,
    prayerLoading,
    todayLog,
    togglePrayerDone,
    lastRead,
    askShaydo,
  } = useApp();

  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  const [dailyQuizAnswer, setDailyQuizAnswer] = useState<number | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  const dayIndex = useMemo(() => new Date().getDate(), []);
  const dailyDua = DUAS_LIST[dayIndex % DUAS_LIST.length];
  const dailyHadith = HADITHS_DATA[dayIndex % HADITHS_DATA.length];
  const dailyZikr = ZIKR_PRESETS[dayIndex % ZIKR_PRESETS.length];
  const dailyFact = DAILY_FACTS[dayIndex % DAILY_FACTS.length];
  const dailyQuiz = QUIZ_QUESTIONS[dayIndex % QUIZ_QUESTIONS.length];

  const nextPrayerInfo = useMemo(() => {
    if (!prayerTimes) return null;
    const now = new Date(nowSec * 1000);
    const curMinutes = now.getHours() * 60 + now.getMinutes();
    const curSeconds = now.getSeconds();
    const entries: { key: string; label: string; time: string }[] = [
      { key: 'Fajr', label: 'Bomdod', time: prayerTimes.timings.Fajr },
      { key: 'Dhuhr', label: 'Peshin', time: prayerTimes.timings.Dhuhr },
      { key: 'Asr', label: 'Asr', time: prayerTimes.timings.Asr },
      { key: 'Maghrib', label: 'Shom', time: prayerTimes.timings.Maghrib },
      { key: 'Isha', label: 'Xufton', time: prayerTimes.timings.Isha },
    ];
    for (const item of entries) {
      const targetMin = parseHHMMToMinutes(item.time);
      if (targetMin > curMinutes) {
        const diffSec = (targetMin - curMinutes) * 60 - curSeconds;
        const hh = Math.floor(diffSec / 3600);
        const mm = Math.floor((diffSec % 3600) / 60);
        const ss = diffSec % 60;
        return {
          ...item,
          cleanTime: item.time.split(' ')[0],
          countdown: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`,
        };
      }
    }
    const fajrMin = parseHHMMToMinutes(entries[0].time) + 24 * 60;
    const diffSec = (fajrMin - curMinutes) * 60 - curSeconds;
    const hh = Math.floor(diffSec / 3600);
    const mm = Math.floor((diffSec % 3600) / 60);
    const ss = diffSec % 60;
    return {
      ...entries[0],
      cleanTime: entries[0].time.split(' ')[0],
      countdown: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`,
    };
  }, [prayerTimes, nowSec]);

  const prayersCompletedCount = [
    todayLog.bomdod,
    todayLog.peshin,
    todayLog.asr,
    todayLog.shom,
    todayLog.xufton,
  ].filter(Boolean).length;

  return (
    <div className="space-y-8">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 relative rounded-xl overflow-hidden border border-[#D4AF37]/25 bg-[#0E1F1A] min-h-[300px] flex flex-col justify-end p-6 md:p-8">
          <img
            src="/src/assets/images/hero_emerald_mosque_1797137867233.jpg"
            alt="SHAYDO ISLAM AI Samarqand uslubidagi masjid hovlisi"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07100D] via-[#07100D]/75 to-transparent" />
          <div className="relative z-10 space-y-4 max-w-2xl">
            <div className="text-xs font-medium text-[#D4AF37]">
              SHAYDO ISLAM AI · {prayerTimes?.hijriDate || 'Islomiy kunlik hamroh'}
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-[#F5F2EB] leading-tight text-balance">
              Assalomu alaykum! Ma’rifat, Qur’on va ibodatda sizning aqlli hamrohingiz
            </h1>
            <p className="text-sm text-[#D1DDD8] leading-relaxed">
              Shaydo AI bilan savollarga manbali javob oling, 114 surani tilovat qiling, 30 toifali duolarni o‘rganing va shaxsiy kategoriyalaringizni yarating.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setActivePage('shaydo-ai')}
                className="px-4 py-2.5 rounded-lg bg-[#D4AF37] text-[#07100D] text-sm font-semibold hover:bg-[#E2C05B] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Bot className="w-4 h-4" />
                <span>Shaydo AI bilan suhbat</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePage('quran')}
                className="px-4 py-2.5 rounded-lg border border-[#D4AF37]/40 bg-[#07100D]/70 text-[#F5F2EB] text-sm font-medium hover:border-[#D4AF37] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <BookOpen className="w-4 h-4 text-[#D4AF37]" />
                <span>{lastRead ? `Davom etish (${lastRead.surahNumber}-sura)` : 'Qur’oni Karim'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Prayer Card + Quick Worship */}
        <div className="lg:col-span-5 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-[#526B62] dark:text-[#9BB3A9]">
              <span>
                {profile.city}, {profile.country} · {profile.school === 1 ? 'Hanafiy' : 'Standart'}
              </span>
              <button
                type="button"
                onClick={() => setActivePage('prayer-times')}
                className="text-[#0F4C3A] dark:text-[#D4AF37] font-medium hover:underline"
              >
                Barcha vaqtlar
              </button>
            </div>

            {prayerLoading ? (
              <div className="h-16 rounded-lg bg-black/5 dark:bg-white/5 animate-pulse" />
            ) : nextPrayerInfo ? (
              <div className="flex items-end justify-between border-b border-black/10 dark:border-white/10 pb-4">
                <div>
                  <div className="text-xs text-[#526B62] dark:text-[#9BB3A9]">Keyingi namoz</div>
                  <div className="text-2xl font-bold mt-0.5">
                    {nextPrayerInfo.label}{' '}
                    <span className="font-mono-num text-[#0F4C3A] dark:text-[#D4AF37]">
                      {nextPrayerInfo.cleanTime}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-[#526B62] dark:text-[#9BB3A9]">Qolgan vaqt</div>
                  <div className="font-mono-num text-xl font-semibold text-[#0F4C3A] dark:text-[#D4AF37]">
                    {nextPrayerInfo.countdown}
                  </div>
                </div>
              </div>
            ) : null}

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">Bugungi namoz nazorati</span>
                <span className="font-mono-num text-[#526B62] dark:text-[#9BB3A9]">
                  {prayersCompletedCount} / 5 ado etildi
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {(
                  [
                    { key: 'bomdod', label: 'Bomdod' },
                    { key: 'peshin', label: 'Peshin' },
                    { key: 'asr', label: 'Asr' },
                    { key: 'shom', label: 'Shom' },
                    { key: 'xufton', label: 'Xufton' },
                  ] as const
                ).map((p) => {
                  const done = todayLog[p.key];
                  return (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => togglePrayerDone(p.key)}
                      className={`py-2 px-1 rounded-lg border text-xs font-medium transition-colors ${
                        done
                          ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#07100D]'
                          : 'border-black/10 dark:border-white/10 hover:border-[#D4AF37]/50'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-black/10 dark:border-white/10">
            <button
              type="button"
              onClick={() => setActivePage('tasbeeh')}
              className="p-2.5 rounded-lg bg-[#FAF7F0] dark:bg-[#07100D] border border-black/10 dark:border-white/10 text-left hover:border-[#D4AF37]/60 transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-[#D4AF37] mb-1" />
              <div className="text-xs font-semibold">Tasbeh</div>
              <div className="text-[11px] font-mono-num text-[#526B62] dark:text-[#9BB3A9]">
                {todayLog.tasbeehCount} bugun
              </div>
            </button>
            <button
              type="button"
              onClick={() => setActivePage('qibla')}
              className="p-2.5 rounded-lg bg-[#FAF7F0] dark:bg-[#07100D] border border-black/10 dark:border-white/10 text-left hover:border-[#D4AF37]/60 transition-colors"
            >
              <Compass className="w-4 h-4 text-[#D4AF37] mb-1" />
              <div className="text-xs font-semibold">Qibla</div>
              <div className="text-[11px] text-[#526B62] dark:text-[#9BB3A9]">Kompas</div>
            </button>
            <button
              type="button"
              onClick={() => setActivePage('my-categories')}
              className="p-2.5 rounded-lg bg-[#FAF7F0] dark:bg-[#07100D] border border-black/10 dark:border-white/10 text-left hover:border-[#D4AF37]/60 transition-colors"
            >
              <FolderHeart className="w-4 h-4 text-[#D4AF37] mb-1" />
              <div className="text-xs font-semibold">To‘plamlar</div>
              <div className="text-[11px] text-[#526B62] dark:text-[#9BB3A9]">Shaxsiy</div>
            </button>
          </div>
        </div>
      </section>

      {/* Daily Quran Verse & Daily Hadith */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <article className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#526B62] dark:text-[#9BB3A9]">
            <span>Kunlik Qur’on oyati · Sharh surasi, 94:5–6</span>
            <button
              type="button"
              onClick={() => setActivePage('quran')}
              className="text-[#0F4C3A] dark:text-[#D4AF37] font-medium hover:underline flex items-center gap-1"
            >
              <span>Surani ochish</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="font-arabic text-2xl md:text-3xl text-right leading-loose text-[#0F4C3A] dark:text-[#F5F2EB]">
            فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا
          </p>
          <p className="text-sm leading-relaxed">
            «Albatta, qiyinchilik bilan birga yengillik bordir. Albatta, qiyinchilik bilan birga yengillik bordir.»
          </p>
          <div className="pt-2 flex items-center justify-between border-t border-black/10 dark:border-white/10 text-xs">
            <span className="text-[#526B62] dark:text-[#9BB3A9]">Manba: Qur’oni Karim, 94:5-6</span>
            <button
              type="button"
              onClick={() => askShaydo('Sharh surasi 94:5-6 oyatlarining tafsirini tushuntirib bering.')}
              className="text-[#0F4C3A] dark:text-[#D4AF37] font-medium hover:underline"
            >
              Shaydo AI tafsiri
            </button>
          </div>
        </article>

        <article className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#526B62] dark:text-[#9BB3A9]">
            <span>Kunlik sahih hadis · {dailyHadith.category}</span>
            <button
              type="button"
              onClick={() => setActivePage('hadith')}
              className="text-[#0F4C3A] dark:text-[#D4AF37] font-medium hover:underline flex items-center gap-1"
            >
              <span>Hadislar kutubxonasi</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="font-arabic text-xl md:text-2xl text-right leading-loose text-[#0F4C3A] dark:text-[#F5F2EB]">
            {dailyHadith.arabic}
          </p>
          <p className="text-sm leading-relaxed">{dailyHadith.uzbek}</p>
          <div className="pt-2 flex items-center justify-between border-t border-black/10 dark:border-white/10 text-xs text-[#526B62] dark:text-[#9BB3A9]">
            <span>
              {dailyHadith.collection}, №{dailyHadith.hadithNumber} · {dailyHadith.grade}
            </span>
          </div>
        </article>
      </section>

      {/* Daily Dua, Daily Zikr, Fact & Quiz */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B38B2D] dark:text-[#D4AF37]">
              <ScrollText className="w-4 h-4" />
              <span>Kunlik duo</span>
            </div>
            <h3 className="font-semibold text-base">{dailyDua.title}</h3>
            <p className="font-arabic text-lg text-right leading-loose">{dailyDua.arabic}</p>
            <p className="text-xs text-[#526B62] dark:text-[#9BB3A9] leading-relaxed">
              {dailyDua.translation}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('duas')}
            className="text-xs font-semibold text-[#0F4C3A] dark:text-[#D4AF37] hover:underline text-left"
          >
            30 ta duo toifasini ochish →
          </button>
        </div>

        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B38B2D] dark:text-[#D4AF37]">
              <Sparkles className="w-4 h-4" />
              <span>Kunlik zikr</span>
            </div>
            <h3 className="font-semibold text-base">{dailyZikr.title}</h3>
            <p className="font-arabic text-xl text-right">{dailyZikr.arabic}</p>
            <p className="text-xs text-[#526B62] dark:text-[#9BB3A9] leading-relaxed">
              {dailyZikr.meaningUz} · Tavsiya: {dailyZikr.recommendedCount} marta
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('tasbeeh')}
            className="text-xs font-semibold text-[#0F4C3A] dark:text-[#D4AF37] hover:underline text-left"
          >
            Elektron tasbehda sanash →
          </button>
        </div>

        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B38B2D] dark:text-[#D4AF37]">
              <Calendar className="w-4 h-4" />
              <span>Kunlik islomiy fakt</span>
            </div>
            <p className="text-sm leading-relaxed">{dailyFact.fact}</p>
            <div className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
              Manba: {dailyFact.source}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('hijri-calendar')}
            className="text-xs font-semibold text-[#0F4C3A] dark:text-[#D4AF37] hover:underline text-left"
          >
            Muhim Hijriy sanalarni ko‘rish →
          </button>
        </div>

        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#B38B2D] dark:text-[#D4AF37]">
              <HelpCircle className="w-4 h-4" />
              <span>Kunlik savol</span>
            </div>
            <p className="text-sm font-medium leading-snug">{dailyQuiz.question}</p>
            <div className="space-y-1.5">
              {dailyQuiz.options.map((opt, idx) => {
                const chosen = dailyQuizAnswer === idx;
                const isCorrect = idx === dailyQuiz.correctIndex;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setDailyQuizAnswer(idx)}
                    className={`w-full px-2.5 py-1.5 rounded-lg border text-left text-xs transition-colors flex items-center justify-between ${
                      dailyQuizAnswer === null
                        ? 'border-black/10 dark:border-white/10 hover:border-[#D4AF37]'
                        : isCorrect
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold'
                          : chosen
                            ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            : 'border-black/10 dark:border-white/10 opacity-60'
                    }`}
                  >
                    <span>{opt}</span>
                    {dailyQuizAnswer !== null && isCorrect && (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('quiz')}
            className="text-xs font-semibold text-[#0F4C3A] dark:text-[#D4AF37] hover:underline text-left"
          >
            To‘liq viktorinani boshlash →
          </button>
        </div>
      </section>
    </div>
  );
};
