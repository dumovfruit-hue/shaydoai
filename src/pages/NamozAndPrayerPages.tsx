import React, { useEffect, useState } from 'react';
import {
  Bell,
  Compass,
  MapPin,
  Plus,
  RefreshCw,
  RotateCcw,
  Vibrate,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NAMOZ_GUIDES, ZIKR_PRESETS } from '../data/islamicContent';
import {
  CALCULATION_METHODS,
  calculateQiblaBearing,
  fetchPrayerTimesByCoords,
  POPULAR_CITIES,
} from '../services/api';

export const NamozPage: React.FC = () => {
  const { askShaydo } = useApp();
  const [selectedId, setSelectedId] = useState(NAMOZ_GUIDES[0].id);
  const [beginnerMode, setBeginnerMode] = useState(true);

  const guide = NAMOZ_GUIDES.find((g) => g.id === selectedId) || NAMOZ_GUIDES[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Namoz O‘rganish Markazi
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Bomdod, Peshin, Asr, Shom, Xufton, Vitr, Juma, Tahajjud va Nafl namozlari qo‘llanmasi
          </p>
        </div>

        <button
          type="button"
          onClick={() => setBeginnerMode((b) => !b)}
          className={`px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${
            beginnerMode
              ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#07100D]'
              : 'border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A]'
          }`}
        >
          Boshlovchilar rejimi: {beginnerMode ? 'Yoqilgan' : 'O‘chirilgan'}
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {NAMOZ_GUIDES.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setSelectedId(g.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
              selectedId === g.id
                ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#07100D]'
                : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A]'
            }`}
          >
            {g.nameUz}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-xl border border-[#D4AF37]/25 bg-white dark:bg-[#0E1F1A] p-6 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold">{guide.nameUz}</h2>
                <div className="text-xs font-medium text-[#B38B2D] dark:text-[#D4AF37] mt-0.5">
                  {guide.rakatsSummary}
                </div>
              </div>
              <div className="font-arabic text-2xl text-[#0F4C3A] dark:text-[#D4AF37]">
                {guide.arabic}
              </div>
            </div>

            <div className="pt-3 border-t border-black/10 dark:border-white/10 space-y-1.5">
              <div className="text-xs font-semibold">Tayyorgarlik shartlari:</div>
              <ul className="list-disc list-inside text-xs text-[#526B62] dark:text-[#9BB3A9] space-y-1">
                {guide.preparation.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          </div>

          {guide.steps.map((st) => (
            <div
              key={st.title}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-3"
            >
              <h3 className="text-base font-semibold">{st.title}</h3>
              <p className="text-sm leading-relaxed text-[#263C34] dark:text-[#D9E2DE]">
                {st.instruction}
              </p>
              {st.arabic && (
                <div className="p-3.5 rounded-lg bg-[#FAF7F0] dark:bg-[#07100D] space-y-1.5">
                  <p className="font-arabic text-xl text-right text-[#0F4C3A] dark:text-[#D4AF37]">
                    {st.arabic}
                  </p>
                  {beginnerMode && st.transliteration && (
                    <p className="text-xs italic text-[#526B62] dark:text-[#9BB3A9]">
                      O‘qilishi: {st.transliteration}
                    </p>
                  )}
                  {st.translation && (
                    <p className="text-xs">Ma’nosi: {st.translation}</p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4 space-y-4">
          {/* Clean SVG Posture Illustration */}
          <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-3">
            <h3 className="text-sm font-semibold">Asosiy ruknlar ko‘rinishi</h3>
            <svg viewBox="0 0 320 110" className="w-full h-28" role="img" aria-label="Qiyom, Ruku va Sajda holatlari">
              {/* Qiyom */}
              <g stroke="currentColor" strokeWidth="2.5" fill="none" className="text-[#D4AF37]">
                <circle cx="55" cy="24" r="7" />
                <path d="M55 31 L55 64 M55 40 L44 50 L55 50 M55 64 L49 92 M55 64 L61 92" />
              </g>
              <text x="55" y="106" textAnchor="middle" className="fill-current text-[10px]">Qiyom</text>

              {/* Ruku */}
              <g stroke="currentColor" strokeWidth="2.5" fill="none" className="text-[#D4AF37]">
                <circle cx="170" cy="48" r="7" />
                <path d="M163 48 L138 48 L138 92 M146 48 L142 68" />
              </g>
              <text x="155" y="106" textAnchor="middle" className="fill-current text-[10px]">Ruku</text>

              {/* Sajda */}
              <g stroke="currentColor" strokeWidth="2.5" fill="none" className="text-[#D4AF37]">
                <circle cx="275" cy="83" r="6" />
                <path d="M269 83 C258 72, 245 72, 238 88 L224 88" />
              </g>
              <text x="255" y="106" textAnchor="middle" className="fill-current text-[10px]">Sajda</text>
            </svg>
          </div>

          <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-3">
            <h3 className="text-sm font-semibold">Mazhablararo tafsilot</h3>
            <p className="text-xs text-[#526B62] dark:text-[#9BB3A9] leading-relaxed">
              {guide.schoolNotes}
            </p>
            <button
              type="button"
              onClick={() =>
                askShaydo(`${guide.nameUz} o‘qilish tartibi va duolari haqida batafsil tushuntirib bering.`)
              }
              className="text-xs font-semibold text-[#0F4C3A] dark:text-[#D4AF37] hover:underline"
            >
              Shaydo AI dan so‘rash →
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const PrayerTimesPage: React.FC = () => {
  const {
    profile,
    updateUserPrefs,
    prayerTimes,
    prayerLoading,
    prayerError,
    refreshPrayerTimes,
  } = useApp();

  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [liveGeoTimes, setLiveGeoTimes] = useState<typeof prayerTimes>(null);

  const activeData = liveGeoTimes || prayerTimes;

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Brauzer joylashuvni aniqlashni qo‘llab-quvvatlamaydi.');
      return;
    }
    setGeoStatus('Joylashuv aniqlanmoqda...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const data = await fetchPrayerTimesByCoords(
            pos.coords.latitude,
            pos.coords.longitude,
            profile.calculationMethod,
            profile.school,
          );
          setLiveGeoTimes(data);
          setGeoStatus(
            `GPS aniqlandi (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`,
          );
        } catch (err) {
          setGeoStatus(err instanceof Error ? err.message : 'Xato yuz berdi.');
        }
      },
      () => {
        setGeoStatus('Joylashuvga ruxsat berilmadi. Shaharni qo‘lda tanlang.');
      },
    );
  };

  const rows = activeData
    ? [
        { name: 'Bomdod (Fajr)', time: activeData.timings.Fajr.split(' ')[0] },
        { name: 'Quyosh chiqishi (Sunrise)', time: activeData.timings.Sunrise.split(' ')[0] },
        { name: 'Peshin (Dhuhr)', time: activeData.timings.Dhuhr.split(' ')[0] },
        { name: 'Asr (Asr)', time: activeData.timings.Asr.split(' ')[0] },
        { name: 'Shom (Maghrib)', time: activeData.timings.Maghrib.split(' ')[0] },
        { name: 'Xufton (Isha)', time: activeData.timings.Isha.split(' ')[0] },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Namoz Vaqtlari
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            AlAdhan rasmiy hisoblash tizimi · {activeData?.hijriDate || ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={detectLocation}
            className="px-3.5 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A] text-xs font-medium flex items-center gap-1.5 hover:border-[#D4AF37]"
          >
            <MapPin className="w-4 h-4 text-[#D4AF37]" />
            <span>Joylashuvni aniqlash</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setLiveGeoTimes(null);
              refreshPrayerTimes();
            }}
            className="px-3.5 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Yangilash</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#526B62] dark:text-[#9BB3A9]">Shahar</label>
          <select
            value={`${profile.city}|${profile.country}`}
            onChange={(e) => {
              const [city, country] = e.target.value.split('|');
              setLiveGeoTimes(null);
              updateUserPrefs({ city, country });
            }}
            className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-[#FAF7F0] dark:bg-[#07100D] text-xs"
          >
            {POPULAR_CITIES.map((c) => (
              <option key={c.city} value={`${c.city}|${c.country}`}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#526B62] dark:text-[#9BB3A9]">
            Hisoblash usuli
          </label>
          <select
            value={profile.calculationMethod}
            onChange={(e) => updateUserPrefs({ calculationMethod: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-[#FAF7F0] dark:bg-[#07100D] text-xs"
          >
            {CALCULATION_METHODS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#526B62] dark:text-[#9BB3A9]">
            Asr hisobi (Mazhab)
          </label>
          <select
            value={profile.school}
            onChange={(e) => updateUserPrefs({ school: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-[#FAF7F0] dark:bg-[#07100D] text-xs"
          >
            <option value={1}>Hanafiy (Asr kechroq)</option>
            <option value={0}>Shofi’iy / Jumhur</option>
          </select>
        </div>
      </div>

      {geoStatus && (
        <div className="text-xs text-[#B38B2D] dark:text-[#D4AF37]">{geoStatus}</div>
      )}

      {prayerLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-white dark:bg-[#0E1F1A] animate-pulse" />
          ))}
        </div>
      ) : prayerError ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-500">
          {prayerError}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rows.map((r) => (
            <div
              key={r.name}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 flex items-center justify-between"
            >
              <div>
                <div className="text-xs text-[#526B62] dark:text-[#9BB3A9]">{r.name}</div>
                <div className="font-mono-num text-2xl font-bold text-[#0F4C3A] dark:text-[#D4AF37] mt-1">
                  {r.time}
                </div>
              </div>
              <Bell className="w-4 h-4 text-[#D4AF37]/60" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const QiblaPage: React.FC = () => {
  const { profile } = useApp();
  const initialCity =
    POPULAR_CITIES.find((c) => c.city === profile.city) || POPULAR_CITIES[0];

  const [coords, setCoords] = useState({ lat: initialCity.lat, lng: initialCity.lng, label: initialCity.label });
  const [heading, setHeading] = useState<number | null>(null);
  const [sensorMsg, setSensorMsg] = useState<string>('Kompas datchigini yoqish uchun tugmani bosing yoki xarita yo‘nalishidan foydalaning.');

  const qiblaBearing = calculateQiblaBearing(coords.lat, coords.lng);
  const needleRotation = heading !== null ? (qiblaBearing - heading + 360) % 360 : qiblaBearing;

  const enableCompass = async () => {
    try {
      const DeviceOrient = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (DeviceOrient && typeof DeviceOrient.requestPermission === 'function') {
        const perm = await DeviceOrient.requestPermission();
        if (perm !== 'granted') {
          setSensorMsg('Kompas sensoriga ruxsat berilmadi.');
          return;
        }
      }
      setSensorMsg('Sensor faol. Aniqroq ishlashi uchun telefonni «8» shaklida harakatlantirib kalibrlang.');
    } catch {
      setSensorMsg('Qurilmada magnit kompas sensori topilmadi; geografik Qibla burchagi ko‘rsatilmoqda.');
    }
  };

  useEffect(() => {
    const onOrient = (e: DeviceOrientationEvent) => {
      const webkitHeading = (e as unknown as { webkitCompassHeading?: number }).webkitCompassHeading;
      if (typeof webkitHeading === 'number') {
        setHeading(Math.round(webkitHeading));
      } else if (typeof e.alpha === 'number') {
        setHeading(Math.round((360 - e.alpha) % 360));
      }
    };
    window.addEventListener('deviceorientation', onOrient);
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, []);

  const detectGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setCoords({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        label: `GPS (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
      });
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Qibla Kompasi
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Ka’batulloh (21.4225° N, 39.8262° E) tomon aniq geografik yo‘nalish
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={detectGps}
            className="px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-white dark:bg-[#0E1F1A] text-xs font-medium flex items-center gap-1.5"
          >
            <MapPin className="w-4 h-4 text-[#D4AF37]" />
            <span>GPS Joylashuv</span>
          </button>
          <button
            type="button"
            onClick={enableCompass}
            className="px-3 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold flex items-center gap-1.5"
          >
            <Compass className="w-4 h-4" />
            <span>Sensorni yoqish</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 flex flex-col items-center justify-center space-y-5">
          <div className="relative w-64 h-64 rounded-full border-2 border-[#D4AF37]/40 bg-[#FAF7F0] dark:bg-[#07100D] flex items-center justify-center">
            <span className="absolute top-2 text-xs font-bold">N</span>
            <span className="absolute right-3 text-xs font-bold">E</span>
            <span className="absolute bottom-2 text-xs font-bold">S</span>
            <span className="absolute left-3 text-xs font-bold">W</span>
            <div
              className="w-1 h-44 transition-transform duration-200 flex flex-col items-center"
              style={{ transform: `rotate(${needleRotation}deg)` }}
            >
              <div className="w-4 h-4 bg-[#D4AF37] rotate-45 -mt-1" />
              <div className="w-1 flex-1 bg-gradient-to-b from-[#D4AF37] to-transparent" />
            </div>
            <div className="absolute w-10 h-10 rounded-lg bg-[#07100D] border border-[#D4AF37] flex items-center justify-center text-[10px] font-bold text-[#D4AF37]">
              KA’BA
            </div>
          </div>

          <div className="text-center space-y-1">
            <div className="font-mono-num text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
              {qiblaBearing}°
            </div>
            <div className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
              Shimoldan soat yo‘nalishi bo‘yicha · {coords.label}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-xl overflow-hidden border border-[#D4AF37]/25 bg-[#0E1F1A] relative h-48 flex items-end p-5">
            <img
              src="/src/assets/images/kaaba_sacred_night_1797137867716.jpg"
              alt="Masjidul Harom va Ka’batulloh"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="relative z-10 text-[#F5F2EB]">
              <div className="text-xs text-[#D4AF37]">Baytulloh</div>
              <div className="font-display text-xl font-bold">Qibla tomon yuzlaning</div>
            </div>
          </div>

          <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-3">
            <label className="block text-xs font-semibold">Shahar tanlash</label>
            <select
              value={coords.label}
              onChange={(e) => {
                const found = POPULAR_CITIES.find((c) => c.label === e.target.value);
                if (found) setCoords({ lat: found.lat, lng: found.lng, label: found.label });
              }}
              className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-[#FAF7F0] dark:bg-[#07100D] text-xs"
            >
              {POPULAR_CITIES.map((c) => (
                <option key={c.label} value={c.label}>
                  {c.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-[#526B62] dark:text-[#9BB3A9] leading-relaxed">
              {sensorMsg}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const TasbeehPage: React.FC = () => {
  const { todayLog, addTasbeehCount, profile, logActivity, history } = useApp();
  const [selectedZikrId, setSelectedZikrId] = useState(ZIKR_PRESETS[0].id);
  const [customZikr, setCustomZikr] = useState('');
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(33);
  const [vibrate, setVibrate] = useState(true);

  const preset = ZIKR_PRESETS.find((z) => z.id === selectedZikrId) || ZIKR_PRESETS[0];
  const activeTitle = customZikr.trim() || preset.title;
  const pct = Math.min(100, Math.round((count / Math.max(1, target)) * 100));

  const handleTap = () => {
    setCount((c) => c + 1);
    addTasbeehCount(1);
    if (vibrate && navigator.vibrate) {
      navigator.vibrate(15);
    }
  };

  const handleSaveSession = () => {
    if (count === 0) return;
    logActivity('tasbeeh', `tasbeeh-${Date.now()}`, `${activeTitle} (${count} marta)`, `Kunlik jami: ${todayLog.tasbeehCount}`);
    setCount(0);
  };

  const tasbeehHistory = history.filter((h) => h.kind === 'tasbeeh').slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Elektron Tasbeh
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Bugungi jami zikrlar: <span className="font-mono-num font-semibold">{todayLog.tasbeehCount}</span> / Maqsad: {profile.dailyZikrTarget}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setVibrate((v) => !v)}
          className={`px-3 py-2 rounded-lg border text-xs font-medium flex items-center gap-1.5 ${
            vibrate
              ? 'border-[#D4AF37] text-[#B38B2D] dark:text-[#D4AF37]'
              : 'border-black/15 dark:border-white/15'
          }`}
        >
          <Vibrate className="w-4 h-4" />
          <span>Tebranish: {vibrate ? 'Yoqilgan' : 'O‘chirilgan'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 md:p-8 flex flex-col items-center space-y-6">
          <div className="text-center space-y-2">
            {!customZikr.trim() && (
              <div className="font-arabic text-3xl text-[#0F4C3A] dark:text-[#D4AF37]">
                {preset.arabic}
              </div>
            )}
            <div className="text-lg font-bold">{activeTitle}</div>
          </div>

          <button
            type="button"
            onClick={handleTap}
            className="w-56 h-56 rounded-full border-4 border-[#D4AF37]/50 bg-[#FAF7F0] dark:bg-[#07100D] hover:border-[#D4AF37] active:scale-95 transition-transform flex flex-col items-center justify-center shadow-lg"
          >
            <span className="font-mono-num text-5xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
              {count}
            </span>
            <span className="text-xs text-[#526B62] dark:text-[#9BB3A9] mt-2">
              Sanash uchun bosing
            </span>
          </button>

          <div className="w-full max-w-sm space-y-2">
            <div className="flex justify-between text-xs">
              <span>Maqsad: {target}</span>
              <span className="font-mono-num">{pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#0F4C3A] dark:bg-[#D4AF37] transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCount(0)}
              className="px-4 py-2 rounded-lg border border-black/15 dark:border-white/15 text-xs font-medium flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Nolga tushirish</span>
            </button>
            <button
              type="button"
              onClick={handleSaveSession}
              className="px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tarixga saqlash</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-4">
            <h2 className="text-sm font-semibold">Zikr va maqsadni tanlash</h2>
            <div className="grid grid-cols-2 gap-2">
              {ZIKR_PRESETS.slice(0, 6).map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => {
                    setCustomZikr('');
                    setSelectedZikrId(z.id);
                    setTarget(z.recommendedCount);
                  }}
                  className={`p-2.5 rounded-lg border text-left text-xs transition-colors ${
                    !customZikr && selectedZikrId === z.id
                      ? 'border-[#D4AF37] bg-[#D4AF37]/15 font-semibold'
                      : 'border-black/10 dark:border-white/10'
                  }`}
                >
                  {z.title}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[#526B62] dark:text-[#9BB3A9]">Maxsus zikr yozish</label>
              <input
                type="text"
                value={customZikr}
                onChange={(e) => setCustomZikr(e.target.value)}
                placeholder="O‘z zikringizni kiriting..."
                className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-[#FAF7F0] dark:bg-[#07100D] text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[#526B62] dark:text-[#9BB3A9]">Maqsad soni</label>
              <div className="flex gap-2">
                {[33, 99, 100, 1000].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setTarget(num)}
                    className={`px-3 py-1.5 rounded-lg border font-mono-num text-xs ${
                      target === num
                        ? 'border-[#D4AF37] bg-[#D4AF37]/15 font-semibold'
                        : 'border-black/10 dark:border-white/10'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-3">
            <h2 className="text-sm font-semibold">So‘nggi zikr tarixi</h2>
            {tasbeehHistory.length === 0 ? (
              <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
                Saqlangan zikr sessiyalari shu yerda ko‘rinadi.
              </p>
            ) : (
              <div className="space-y-2 divide-y divide-black/5 dark:divide-white/5">
                {tasbeehHistory.map((h) => (
                  <div key={h.id} className="pt-2 first:pt-0 flex justify-between text-xs">
                    <span className="font-medium">{h.title}</span>
                    <span className="text-[#526B62] dark:text-[#9BB3A9]">{h.meta}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
