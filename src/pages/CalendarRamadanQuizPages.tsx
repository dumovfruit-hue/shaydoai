import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpenCheck,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Moon,
  RefreshCw,
  Repeat,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAudio } from '../context/AudioContext';
import { DUAS_LIST } from '../data/duas';
import { QUIZ_QUESTIONS } from '../data/islamicContent';
import { ALL_114_SURAHS, QARI_OPTIONS } from '../data/quranMeta';
import {
  fetchHijriCalendarMonth,
  fetchSurahDetail,
  getAyahAudioUrl,
  type HijriMonthDay,
} from '../services/api';
import type { AyahData } from '../types';

const HIJRI_MONTHS_UZ = [
  'Muharram',
  'Safar',
  "Rabi'ul-avval",
  "Rabi'us-soniy",
  'Jumodul-avval',
  'Jumodus-soniy',
  'Rajab',
  "Sha'bon",
  'Ramazon',
  'Shavvol',
  "Zul-qa'da",
  'Zul-hijja',
];

const KEY_ISLAMIC_EVENTS = [
  { hijri: '1-Muharram', title: 'Hijriy yangi yil boshlanishi' },
  { hijri: '10-Muharram', title: 'Ashuro kuni (nafl ro‘za tutish mustahab)' },
  { hijri: '12-Rabi’ul-avval', title: 'Payg‘ambarimiz Muhammad ﷺ ning tavallud oylari' },
  { hijri: '27-Rajab', title: 'Isro va Me’roj xotirasi' },
  { hijri: '1-Ramazon', title: 'Muborak Ramazon oyining boshlanishi' },
  { hijri: '21–29-Ramazon', title: 'Qadr kechasi (oxirgi o‘n kunlikning toq kechalari)' },
  { hijri: '1-Shavvol', title: 'Ramazon hayiti (Iyd al-Fitr)' },
  { hijri: '9-Zul-hijja', title: 'Arafa kuni' },
  { hijri: '10-Zul-hijja', title: 'Qurbon hayiti (Iyd al-Adho)' },
];

/* ============================================================================
   HIJRI CALENDAR PAGE
   ============================================================================ */
export const HijriCalendarPage: React.FC = () => {
  const { profile, prayerTimes } = useApp();
  const [hijriMonth, setHijriMonth] = useState<number>(prayerTimes?.hijriMonthNum || 9);
  const [hijriYear, setHijriYear] = useState<number>(prayerTimes?.hijriYear || 1447);
  const [days, setDays] = useState<HijriMonthDay[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (prayerTimes?.hijriMonthNum && prayerTimes?.hijriYear) {
      setHijriMonth(prayerTimes.hijriMonthNum);
      setHijriYear(prayerTimes.hijriYear);
    }
  }, [prayerTimes?.hijriMonthNum, prayerTimes?.hijriYear]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchHijriCalendarMonth(
      profile.city,
      profile.country,
      hijriMonth,
      hijriYear,
      profile.calculationMethod,
      profile.school,
    )
      .then((res) => {
        if (!cancelled) setDays(res);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Taqvimni yuklab bo‘lmadi.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [profile.city, profile.country, profile.calculationMethod, profile.school, hijriMonth, hijriYear]);

  const shiftMonth = (delta: number) => {
    let nextM = hijriMonth + delta;
    let nextY = hijriYear;
    if (nextM > 12) {
      nextM = 1;
      nextY += 1;
    } else if (nextM < 1) {
      nextM = 12;
      nextY -= 1;
    }
    setHijriMonth(nextM);
    setHijriYear(nextY);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Hijriy Taqvim
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            {profile.city}, {profile.country} · Bugun: {prayerTimes?.hijriDate || 'Yuklanmoqda...'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="p-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A]"
            title="Oldingi oy"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-4 py-2 rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] text-xs font-semibold">
            {HIJRI_MONTHS_UZ[hijriMonth - 1]} {hijriYear} hijriy
          </span>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="p-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A]"
            title="Keyingi oy"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p className="text-xs px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-300">
        Eslatma: Rasmiy diniy bayramlar va Ramazon boshlanishi mahalliy oy ko‘rinishi (hilol) hamda O‘zbekiston musulmonlari idorasi qaroriga bog‘liq holda ±1 kun farq qilishi mumkin.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5">
          {loading ? (
            <div className="py-12 text-center text-sm text-[#526B62] dark:text-[#9BB3A9]">
              Hijriy taqvim yuklanmoqda...
            </div>
          ) : error ? (
            <div className="py-8 text-center text-sm text-red-500">{error}</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
              {days.map((d) => {
                const isToday =
                  prayerTimes?.hijriDay === d.hijriDay &&
                  prayerTimes?.hijriMonthNum === d.hijriMonth &&
                  prayerTimes?.hijriYear === d.hijriYear;
                return (
                  <div
                    key={`${d.hijriDay}-${d.gregorian}`}
                    className={`p-3 rounded-xl border space-y-1 ${
                      isToday
                        ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37]/20 dark:border-[#D4AF37] dark:text-[#F5F2EB]'
                        : 'border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-lg font-bold">{d.hijriDay}</span>
                      <span className="text-[10px] opacity-75">{d.gregorian}</span>
                    </div>
                    <p className="text-[10px] opacity-80">
                      Bomdod {d.fajr} · Shom {d.maghrib}
                    </p>
                    {d.holidays.length > 0 && (
                      <p className="text-[10px] font-semibold text-[#D4AF37] truncate">{d.holidays[0]}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-4">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#0F4C3A] dark:text-[#D4AF37]" />
            Muhim Islomiy Sanalar
          </h2>
          <div className="space-y-2.5">
            {KEY_ISLAMIC_EVENTS.map((ev) => (
              <div
                key={ev.hijri}
                className="p-3 rounded-xl bg-black/[0.02] dark:bg-white/[0.02] border border-black/5 dark:border-white/5"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0F4C3A] dark:text-[#D4AF37]">
                  {ev.hijri}
                </p>
                <p className="text-xs mt-0.5">{ev.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   RAMADAN CENTER PAGE
   ============================================================================ */
export const RamadanPage: React.FC = () => {
  const { prayerTimes, todayLog, toggleRamadanFasted, setQuranPagesToday, profile, setActivePage } = useApp();
  const [fastedDays, setFastedDays] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('shaydo_ramadan_days_v1');
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  const ramadanDuas = DUAS_LIST.filter(
    (d) => d.categoryId === 'saharlik' || d.categoryId === 'iftorlik',
  );

  const toggleDay = (day: number) => {
    setFastedDays((prev) => {
      const next = prev.includes(day) ? prev.filter((x) => x !== day) : [...prev, day];
      localStorage.setItem('shaydo_ramadan_days_v1', JSON.stringify(next));
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 min-h-[210px] flex items-end p-6">
        <img
          src="/src/assets/images/ramadan_golden_crescent_1797137867904.jpg"
          alt="Ramazon markazi"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07100D]/95 via-[#07100D]/60 to-transparent" />
        <div className="relative z-10 w-full flex flex-wrap items-end justify-between gap-4 text-[#F5F2EB]">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-[#D4AF37]">
              Ramazon Markazi · {profile.city}
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-bold mt-1">
              Muborak Ramazon Kuzatuvchisi
            </h1>
            <p className="text-xs text-[#F5F2EB]/80 mt-1">
              Saharlik, iftorlik vaqtlari, ro‘za kundaligi va Qur’on xatm rejasi (hilol ko‘rinishiga ko‘ra ±1 kun)
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-xl bg-black/50 backdrop-blur border border-white/15 text-center">
              <p className="text-[10px] uppercase tracking-wider text-[#D4AF37]">Saharlik (Bomdod)</p>
              <p className="font-mono-num text-xl font-bold">{prayerTimes?.timings.Fajr || '--:--'}</p>
            </div>
            <div className="px-4 py-2.5 rounded-xl bg-black/50 backdrop-blur border border-white/15 text-center">
              <p className="text-[10px] uppercase tracking-wider text-[#D4AF37]">Iftorlik (Shom)</p>
              <p className="font-mono-num text-xl font-bold">{prayerTimes?.timings.Maghrib || '--:--'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Fast + Quran Goal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#526B62] dark:text-[#9BB3A9]">
              Bugungi ro‘za holati
            </p>
            <h2 className="font-display text-xl font-bold mt-1">
              {todayLog.ramadanFasted ? 'Alhamdulillah, ro‘zador!' : 'Bugun ro‘za belgilang'}
            </h2>
          </div>
          <button
            type="button"
            onClick={toggleRamadanFasted}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
              todayLog.ramadanFasted
                ? 'bg-emerald-500 text-white'
                : 'bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D]'
            }`}
          >
            {todayLog.ramadanFasted ? 'Belgilangan ✓' : 'Ro‘za tutdim'}
          </button>
        </div>

        <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#526B62] dark:text-[#9BB3A9]">
              Kunlik Qur’on maqsadi ({todayLog.quranPages} / {profile.dailyQuranPagesGoal} sahifa)
            </p>
            <p className="text-xs text-[#526B62] dark:text-[#9BB3A9] mt-1">
              Bir xatm uchun kuniga 20 sahifa (1 juz) o‘qish tavsiya etiladi
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQuranPagesToday(todayLog.quranPages + 1)}
              className="px-3.5 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
            >
              +1 sahifa
            </button>
            <button
              type="button"
              onClick={() => setActivePage('quran')}
              className="px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 text-xs"
            >
              Qur’on
            </button>
          </div>
        </div>
      </div>

      {/* 30-day Ramadan Grid */}
      <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Moon className="w-4 h-4 text-[#0F4C3A] dark:text-[#D4AF37]" />
            30 kunlik Ro‘za Taqvimingiz ({fastedDays.length}/30 kun)
          </h2>
          <span className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Kunlarni bosib belgilang
          </span>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
            const done = fastedDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`py-2.5 rounded-xl border text-xs font-mono-num font-bold transition-colors ${
                  done
                    ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#07100D]'
                    : 'border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] hover:border-[#0F4C3A]/40'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      {/* Saharlik & Iftorlik Duas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ramadanDuas.map((d) => (
          <div
            key={d.id}
            className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-2.5"
          >
            <p className="text-[11px] uppercase tracking-wider text-[#0F4C3A] dark:text-[#D4AF37] font-semibold">
              {d.title}
            </p>
            <p dir="rtl" className="font-arabic text-2xl text-right leading-[2.0]">
              {d.arabic}
            </p>
            <p className="text-xs italic text-[#526B62] dark:text-[#9BB3A9]">{d.transliteration}</p>
            <p className="text-sm">{d.translation}</p>
            <p className="text-[11px] text-[#526B62] dark:text-[#9BB3A9]">Manba: {d.source}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
   ISLAMIC QUIZ PAGE
   ============================================================================ */
export const QuizPage: React.FC = () => {
  const { logActivity } = useApp();
  const [category, setCategory] = useState<string>('all');
  const [difficulty, setDifficulty] = useState<string>('all');
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('shaydo_quiz_best_v1') || '0');
    } catch {
      return 0;
    }
  });

  const questions = useMemo(() => {
    return QUIZ_QUESTIONS.filter((q) => {
      if (category !== 'all' && q.category !== category) return false;
      if (difficulty !== 'all' && q.difficulty !== difficulty) return false;
      return true;
    });
  }, [category, difficulty]);

  const current = questions[index];

  const handleChoose = (optIdx: number) => {
    if (selectedOption !== null || !current) return;
    setSelectedOption(optIdx);
    const isCorrect = optIdx === current.correctIndex;
    const nextScore = isCorrect ? score + 1 : score;
    setScore(nextScore);
    setAnsweredCount((c) => c + 1);
    if (nextScore > bestScore) {
      setBestScore(nextScore);
      localStorage.setItem('shaydo_quiz_best_v1', String(nextScore));
    }
    if (index + 1 === questions.length) {
      logActivity(
        'quiz',
        `quiz-${category}-${Date.now()}`,
        `Islomiy viktorina (${nextScore}/${questions.length})`,
        'Viktorina yakuni',
      );
    }
  };

  const resetQuiz = () => {
    setIndex(0);
    setSelectedOption(null);
    setScore(0);
    setAnsweredCount(0);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Islomiy Viktorina
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Qur’on, Payg‘ambarlar, Sahobalar, Hadis, Namoz va Islomiy atamalar bo‘yicha bilimingizni sinang
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="px-3 py-1.5 rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] font-semibold">
            Ball: {score} / {answeredCount}
          </span>
          <span className="px-3 py-1.5 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#B8902E] dark:text-[#D4AF37] font-semibold">
            Eng yaxshi natija: {bestScore}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setIndex(0);
            setSelectedOption(null);
          }}
          className="px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A] text-xs outline-none"
        >
          <option value="all">Barcha bo‘limlar</option>
          <option value="quran">Qur’on</option>
          <option value="prophets">Payg‘ambarlar</option>
          <option value="sahaba">Sahobalar</option>
          <option value="hadith">Hadis</option>
          <option value="namoz">Namoz</option>
          <option value="history">Islom tarixi</option>
          <option value="terminology">Islomiy atamalar</option>
        </select>

        <select
          value={difficulty}
          onChange={(e) => {
            setDifficulty(e.target.value);
            setIndex(0);
            setSelectedOption(null);
          }}
          className="px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A] text-xs outline-none"
        >
          <option value="all">Barcha darajalar</option>
          <option value="easy">Oson</option>
          <option value="medium">O‘rta</option>
          <option value="hard">Qiyin</option>
        </select>

        <button
          type="button"
          onClick={resetQuiz}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 text-xs"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Qaytadan boshlash
        </button>
      </div>

      {!current ? (
        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-8 text-center space-y-3">
          <Award className="w-10 h-10 mx-auto text-[#D4AF37]" />
          <p className="text-sm font-semibold">Bu filtr bo‘yicha savollar topilmadi.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setDifficulty('all');
              resetQuiz();
            }}
            className="px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
          >
            Barcha savollarni ko‘rsatish
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 space-y-5">
          <div className="flex items-center justify-between text-xs text-[#526B62] dark:text-[#9BB3A9]">
            <span>
              Savol {index + 1} / {questions.length} · Daraja: {current.difficulty}
            </span>
            <span>Manba: {current.source}</span>
          </div>

          <h2 className="font-display text-xl md:text-2xl font-bold leading-snug">{current.question}</h2>

          <div className="grid grid-cols-1 gap-2.5">
            {current.options.map((opt, i) => {
              const isChosen = selectedOption === i;
              const isCorrect = i === current.correctIndex;
              let cls =
                'border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] hover:border-[#0F4C3A]/50 dark:hover:border-[#D4AF37]/50';
              if (selectedOption !== null) {
                if (isCorrect) {
                  cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                } else if (isChosen) {
                  cls = 'border-red-500 bg-red-500/15 text-red-600 dark:text-red-300';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChoose(i)}
                  disabled={selectedOption !== null}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium flex items-center justify-between gap-3 transition-colors ${cls}`}
                >
                  <span>{opt}</span>
                  {selectedOption !== null && isCorrect && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  {selectedOption !== null && isChosen && !isCorrect && (
                    <XCircle className="w-4 h-4 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="p-4 rounded-xl bg-[#0F4C3A]/10 dark:bg-[#D4AF37]/10 border border-[#0F4C3A]/20 dark:border-[#D4AF37]/25 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0F4C3A] dark:text-[#D4AF37]">
                Izoh ({current.source})
              </p>
              <p className="text-sm">{current.explanation}</p>
              <div className="pt-2">
                {index + 1 < questions.length ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIndex((i) => i + 1);
                      setSelectedOption(null);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
                  >
                    Keyingi savol
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={resetQuiz}
                    className="px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
                  >
                    Viktorinani qayta o‘ynash ({score}/{questions.length})
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   QURAN MEMORIZATION (HIFZ) PAGE
   ============================================================================ */
export const MemorizationPage: React.FC = () => {
  const { memorizationMap, updateMemorization, arabicFontSize } = useApp();
  const { playTrack, repeatOne, toggleRepeat } = useAudio();

  const [selectedSurahNum, setSelectedSurahNum] = useState<number>(114);
  const [selectedQari, setSelectedQari] = useState<string>(QARI_OPTIONS[0].id);
  const [ayahs, setAyahs] = useState<AyahData[]>([]);
  const [loading, setLoading] = useState(false);

  const surahMeta = ALL_114_SURAHS.find((s) => s.number === selectedSurahNum) || ALL_114_SURAHS[0];
  const progress = memorizationMap[String(selectedSurahNum)];
  const memorizedCount = progress?.memorizedCount || 0;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchSurahDetail(selectedSurahNum)
      .then((res) => {
        if (!cancelled) setAyahs(res);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSurahNum]);

  const totalMemorizedAyahs = useMemo(
    () => Object.values(memorizationMap).reduce((sum, m) => sum + (m.memorizedCount || 0), 0),
    [memorizationMap],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Qur’on Yodlash (Hifz) Rejasi
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Oyatma-oyat audio takrorlash, yodlangan oyatlarni belgilash va takror jadvali
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3.5 py-2 rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] text-xs font-semibold">
            Jami yodlangan oyatlar: {totalMemorizedAyahs}
          </div>
          <button
            type="button"
            onClick={toggleRepeat}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold ${
              repeatOne
                ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#07100D]'
                : 'border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A]'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            Takror rejimi: {repeatOne ? 'Yoqilgan' : 'O‘chirilgan'}
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
            Surani tanlang
          </label>
          <select
            value={selectedSurahNum}
            onChange={(e) => setSelectedSurahNum(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
          >
            {ALL_114_SURAHS.map((s) => (
              <option key={s.number} value={s.number}>
                {s.number}. {s.nameUz} ({s.ayahs} oyat)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
            Qori (Takrorlash uchun)
          </label>
          <select
            value={selectedQari}
            onChange={(e) => setSelectedQari(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
          >
            {QARI_OPTIONS.map((q) => (
              <option key={q.id} value={q.id}>
                {q.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span>Yodlash jarayoni: {memorizedCount} / {surahMeta.ayahs} oyat</span>
            {progress?.nextRevisionDate && (
              <span className="text-[#0F4C3A] dark:text-[#D4AF37]">
                Takror: {progress.nextRevisionDate}
              </span>
            )}
          </div>
          <div className="h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full bg-[#0F4C3A] dark:bg-[#D4AF37]"
              style={{ width: `${Math.min(100, Math.round((memorizedCount / surahMeta.ayahs) * 100))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Ayahs for memorization */}
      {loading ? (
        <div className="py-12 text-center text-sm text-[#526B62] dark:text-[#9BB3A9]">
          <RefreshCw className="w-5 h-5 mx-auto animate-spin mb-2" />
          Sura oyatlari yuklanmoqda...
        </div>
      ) : (
        <div className="space-y-3">
          {ayahs.map((ayah) => {
            const isMemorized = ayah.numberInSurah <= memorizedCount;
            return (
              <div
                key={ayah.number}
                className={`rounded-xl border p-4 space-y-2 transition-colors ${
                  isMemorized
                    ? 'border-emerald-500/40 bg-emerald-500/[0.06]'
                    : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-mono-num font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
                    {surahMeta.nameUz} · {ayah.numberInSurah}-oyat
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        playTrack({
                          id: `hifz-${selectedSurahNum}-${ayah.numberInSurah}`,
                          title: `${surahMeta.nameUz} ${ayah.numberInSurah}-oyat`,
                          subtitle: QARI_OPTIONS.find((q) => q.id === selectedQari)?.name || '',
                          audioUrl: getAyahAudioUrl(selectedQari, ayah.number),
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F4C3A]/10 dark:bg-[#D4AF37]/15 text-[#0F4C3A] dark:text-[#D4AF37] text-xs font-medium"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Tinglash
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        updateMemorization(
                          selectedSurahNum,
                          isMemorized ? ayah.numberInSurah - 1 : ayah.numberInSurah,
                          surahMeta.ayahs,
                        )
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                        isMemorized
                          ? 'bg-emerald-500 text-white'
                          : 'border border-black/15 dark:border-white/15'
                      }`}
                    >
                      <BookOpenCheck className="w-3.5 h-3.5" />
                      {isMemorized ? 'Yodlangan ✓' : 'Yodladim'}
                    </button>
                  </div>
                </div>

                <p
                  dir="rtl"
                  style={{ fontSize: `${arabicFontSize}px` }}
                  className="font-arabic text-right leading-[2.0]"
                >
                  {ayah.arabic}
                </p>
                <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">{ayah.uzbek}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
