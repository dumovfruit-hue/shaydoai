import React, { useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  CheckCircle2,
  Download,
  Heart,
  Image as ImageIcon,
  Plus,
  Sparkles,
  Trash2,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp, type ReminderItem } from '../context/AppContext';
import { DUAS_LIST } from '../data/duas';
import { ARABIC_ALPHABET, WALLPAPERS_DATA, type WallpaperItem } from '../data/islamicContent';

/* ============================================================================
   DAILY ISLAMIC REMINDERS PAGE
   ============================================================================ */
export const RemindersPage: React.FC = () => {
  const { reminders, setReminders, profile, updateUserPrefs } = useApp();
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('07:00');
  const [category, setCategory] = useState<ReminderItem['category']>('custom');
  const [notifStatus, setNotifStatus] = useState<string>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported',
  );

  const requestNotif = async () => {
    if (typeof Notification === 'undefined') {
      setNotifStatus('unsupported');
      return;
    }
    const res = await Notification.requestPermission();
    setNotifStatus(res);
    if (res === 'granted') {
      await updateUserPrefs({ notificationsEnabled: true });
      new Notification('SHAYDO ISLAM AI', {
        body: 'Kunlik eslatmalar muvaffaqiyatli faollashtirildi!',
      });
    }
  };

  const addReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: ReminderItem = {
      id: `rem_${Date.now().toString(36)}`,
      title: title.trim(),
      time,
      enabled: true,
      category,
    };
    setReminders((prev) => [item, ...prev]);
    setTitle('');
  };

  const toggleReminder = (id: string) => {
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const deleteReminder = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 dark:border-white/10 pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
            Kunlik Islomiy Eslatmalar
          </h1>
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Namoz vaqtlari, zikr, Qur’on o‘qish, duo va Ramazon eslatmalarini boshqaring
          </p>
        </div>

        <button
          type="button"
          onClick={requestNotif}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
        >
          <Bell className="w-3.5 h-3.5" />
          {notifStatus === 'granted' && profile.notificationsEnabled
            ? 'Brauzer bildirishnomasi yoqilgan'
            : 'Brauzer eslatmasini yoqish'}
        </button>
      </div>

      {/* Add new reminder */}
      <form
        onSubmit={addReminder}
        className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
      >
        <div className="sm:col-span-6">
          <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">
            Yangi eslatma matni
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Masalan: Mulk surasini o‘qish"
            className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">Vaqt</label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-[#526B62] dark:text-[#9BB3A9] mb-1">Tur</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ReminderItem['category'])}
            className="w-full px-3 py-2 rounded-lg border border-black/15 dark:border-white/15 bg-black/5 dark:bg-white/5 text-sm outline-none"
          >
            <option value="custom">Shaxsiy</option>
            <option value="prayer">Namoz</option>
            <option value="zikr">Zikr</option>
            <option value="quran">Qur’on</option>
            <option value="dua">Duo</option>
            <option value="ramadan">Ramazon</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            Qo‘shish
          </button>
        </div>
      </form>

      {/* Reminders list */}
      <div className="space-y-2.5">
        {reminders.map((r) => (
          <div
            key={r.id}
            className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] px-5 py-4 flex items-center justify-between gap-4"
          >
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#526B62] dark:text-[#9BB3A9]">
                {r.category} · <span className="font-mono-num font-bold text-[#0F4C3A] dark:text-[#D4AF37]">{r.time}</span>
              </p>
              <p className="text-sm font-semibold mt-0.5">{r.title}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleReminder(r.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  r.enabled
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                    : 'border border-black/15 dark:border-white/15 text-[#526B62]'
                }`}
              >
                {r.enabled ? 'Faol' : 'O‘chiq'}
              </button>
              <button
                type="button"
                onClick={() => deleteReminder(r.id)}
                className="p-2 rounded-lg border border-black/10 dark:border-white/10 text-red-500 hover:bg-red-500/10"
                title="O‘chirish"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
   ISLAMIC WALLPAPERS PAGE
   ============================================================================ */
const WALLPAPER_CATEGORIES = [
  { id: 'all', label: 'Barchasi' },
  { id: 'mosques', label: 'Masjidlar' },
  { id: 'kaaba', label: 'Ka’ba va Madina' },
  { id: 'ramadan', label: 'Ramazon' },
  { id: 'geometric', label: 'Geometrik naqshlar' },
  { id: 'names99', label: 'Allohning ismlari' },
  { id: 'quran', label: 'Qur’on oyatlari' },
  { id: 'calligraphy', label: 'Arab xattotligi' },
  { id: 'eid', label: 'Hayit tabriklari' },
] as const;

export const WallpapersPage: React.FC = () => {
  const { isBookmarked, toggleBookmark } = useApp();
  const [cat, setCat] = useState<string>('all');

  const items = useMemo(
    () => (cat === 'all' ? WALLPAPERS_DATA : WALLPAPERS_DATA.filter((w) => w.category === cat)),
    [cat],
  );

  const downloadWallpaper = (wp: WallpaperItem) => {
    if (wp.imageUrl) {
      const a = document.createElement('a');
      a.href = wp.imageUrl;
      a.download = `${wp.id}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    // Generate crisp high-resolution PNG on Canvas for calligraphic cards
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, wp.palette[0]);
    grad.addColorStop(1, '#040B09');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);

    // Subtle geometric border
    ctx.strokeStyle = wp.palette[1];
    ctx.lineWidth = 4;
    ctx.strokeRect(56, 56, 968, 1808);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(76, 76, 928, 1768);

    ctx.fillStyle = wp.palette[1];
    ctx.textAlign = 'center';
    ctx.font = 'bold 84px Amiri, serif';
    ctx.fillText(wp.arabicOverlay || wp.title, 540, 880);

    ctx.fillStyle = '#F5F2EB';
    ctx.font = '38px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(wp.uzbekOverlay || wp.subtitle, 540, 1020);

    ctx.fillStyle = wp.palette[1];
    ctx.font = '24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SHAYDO ISLAM AI', 540, 1740);

    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `${wp.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-black/10 dark:border-white/10 pb-4">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
          Islomiy Fon Rasmlari (HD)
        </h1>
        <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
          Masjidlar, Ka’batulloh, Ramazon, Qur’on oyatlari va arab xattotligi fon rasmlarini yuklab oling
        </p>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {WALLPAPER_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap border ${
              cat === c.id
                ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#07100D]'
                : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((wp) => {
          const fav = isBookmarked(wp.id);
          return (
            <div
              key={wp.id}
              className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] overflow-hidden flex flex-col"
            >
              <div
                className="relative aspect-[3/4] flex items-center justify-center p-5 text-center overflow-hidden"
                style={
                  !wp.imageUrl
                    ? { background: `linear-gradient(155deg, ${wp.palette[0]}, #040B09)` }
                    : undefined
                }
              >
                {wp.imageUrl ? (
                  <img
                    src={wp.imageUrl}
                    alt={wp.title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="relative z-10 border border-[#D4AF37]/40 rounded-xl p-5 w-full h-full flex flex-col items-center justify-center gap-3">
                    <ImageIcon className="w-5 h-5 text-[#D4AF37]/70" />
                    <p
                      dir="rtl"
                      className="font-arabic text-2xl md:text-3xl leading-relaxed"
                      style={{ color: wp.palette[1] }}
                    >
                      {wp.arabicOverlay}
                    </p>
                    <p className="text-xs text-[#F5F2EB]/85">{wp.uzbekOverlay}</p>
                  </div>
                )}
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <p className="font-semibold text-sm">{wp.title}</p>
                  <p className="text-[11px] text-[#526B62] dark:text-[#9BB3A9]">{wp.subtitle}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => downloadWallpaper(wp)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Yuklab olish
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      toggleBookmark({
                        itemType: 'wallpaper',
                        refId: wp.id,
                        title: wp.title,
                        subtitle: wp.subtitle,
                        arabicText: wp.arabicOverlay || '',
                      })
                    }
                    className={`p-2 rounded-lg border ${
                      fav
                        ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#B8902E] dark:text-[#D4AF37]'
                        : 'border-black/10 dark:border-white/10'
                    }`}
                    title="Sevimli"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
   KIDS ISLAMIC LEARNING PAGE
   ============================================================================ */
const KIDS_TABS = [
  { id: 'alphabet', label: 'Arab alifbosi (28 harf)' },
  { id: 'basics', label: 'Asosiy bilimlar' },
  { id: 'duas', label: 'Oson duolar' },
  { id: 'surahs', label: 'Qisqa suralar' },
  { id: 'manners', label: 'Go‘zal odoblar' },
  { id: 'quiz', label: 'Bolalar viktorinasi' },
] as const;

const KIDS_MINI_QUIZ = [
  {
    q: 'Musulmonlar ovqatdan oldin nima deyishadi?',
    options: ['Bismillah', 'Xayrli tun', 'Rahmat'],
    correct: 0,
  },
  {
    q: 'Bir kunda necha vaqt namoz o‘qiladi?',
    options: ['3 vaqt', '5 vaqt', '7 vaqt'],
    correct: 1,
  },
  {
    q: 'Qur’oni Karimdagi birinchi sura qaysi?',
    options: ['Nos surasi', 'Fotiha surasi', 'Ixlos surasi'],
    correct: 1,
  },
];

export const KidsPage: React.FC = () => {
  const { askShaydo } = useApp();
  const [tab, setTab] = useState<(typeof KIDS_TABS)[number]['id']>('alphabet');
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAns, setQuizAns] = useState<number | null>(null);

  const speakArabicLetter = (letter: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(letter);
      utter.lang = 'ar-SA';
      utter.rate = 0.8;
      window.speechSynthesis.speak(utter);
    }
  };

  const kidsDuas = DUAS_LIST.filter((d) =>
    ['ovqatlanish', 'uyqudan-oldingi', 'ota-ona', 'ilm'].includes(d.categoryId),
  ).slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 min-h-[190px] flex items-end p-6">
        <img
          src="/src/assets/images/kids_islamic_garden_1797137868235.jpg"
          alt="Bolalar uchun Islom bog‘i"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07100D]/90 via-[#07100D]/55 to-transparent" />
        <div className="relative z-10 text-[#F5F2EB] max-w-2xl">
          <p className="text-[11px] uppercase tracking-widest text-[#D4AF37]">
            Bolalar uchun Islomiy Akademiya
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-bold mt-1">
            Quvnoq va Tushunarli Islom Saboqlari
          </h1>
          <p className="text-xs text-[#F5F2EB]/85 mt-1">
            Arab alifbosini ovozli o‘rganing, qisqa duolar, odob-axloq va kichik viktorinalar bilan bilimingizni oshiring
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {KIDS_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap border ${
              tab === t.id
                ? 'bg-[#0F4C3A] border-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#07100D]'
                : 'border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'alphabet' && (
        <div className="space-y-3">
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Har bir harfni bosib talaffuzini tinglang (28 ta arab harfi):
          </p>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
            {ARABIC_ALPHABET.map((item) => (
              <button
                key={`${item.letter}-${item.name}`}
                type="button"
                onClick={() => speakArabicLetter(item.letter)}
                className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-4 text-center hover:border-[#D4AF37] transition-colors space-y-1 group"
              >
                <p className="font-arabic text-3xl text-[#0F4C3A] dark:text-[#D4AF37]">{item.letter}</p>
                <p className="text-xs font-bold">{item.name}</p>
                <p className="text-[10px] text-[#526B62] dark:text-[#9BB3A9] flex items-center justify-center gap-1">
                  <Volume2 className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                  {item.sound}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'basics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-2.5">
            <h2 className="font-display text-lg font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
              Islomning 5 ta asosiy ustuni
            </h2>
            <ul className="space-y-1.5 text-sm list-decimal list-inside">
              <li>Shahodat keltirish: Alloh yagona va Muhammad ﷺ Uning rasuli.</li>
              <li>Har kuni 5 vaqt namoz o‘qish.</li>
              <li>Muhtojlarga zakot va sadaqa berish.</li>
              <li>Ramazon oyida ro‘za tutish.</li>
              <li>Imkoni bo‘lganda Haj ziyoratiga borish.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-2.5">
            <h2 className="font-display text-lg font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
              Payg‘ambarlar haqida shirin qissalar
            </h2>
            <p className="text-sm leading-relaxed">
              Odam alayhissalom, Nuh alayhissalom kemasi, Ibrohim alayhissalomning tavakkullari, Yusuf alayhissalomning sabrlari va Muhammad sollallohu alayhi vasallamning mehribonliklari haqida Shaydo AI bilan suhbatlashing.
            </p>
            <button
              type="button"
              onClick={() =>
                askShaydo('Bolalar uchun juda chiroyli va tushunarli tilda Nuh alayhissalom kemasi qissasini aytib bering.')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ertak-qissa eshitish
            </button>
          </div>
        </div>
      )}

      {tab === 'duas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {kidsDuas.map((d) => (
            <div
              key={d.id}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-2"
            >
              <p className="text-xs font-bold text-[#0F4C3A] dark:text-[#D4AF37]">{d.title}</p>
              <p dir="rtl" className="font-arabic text-2xl text-right leading-loose">
                {d.arabic}
              </p>
              <p className="text-xs italic text-[#526B62] dark:text-[#9BB3A9]">{d.transliteration}</p>
              <p className="text-sm">{d.translation}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'surahs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              name: 'Ixlos surasi (112)',
              ar: 'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
              uz: 'Ayting: «U Alloh yagonadir. Alloh behojatdir. U tug‘magan va tug‘ilmagandir. Hamda Unga hech kim teng emasdir».',
            },
            {
              name: 'Kavsar surasi (108)',
              ar: 'إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ ۝ فَصَلِّ لِرَبِّكَ وَانْحَرْ ۝ إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ',
              uz: 'Albatta, Biz sizga Kavsarni ato etdik. Bas, Robbingiz uchun namoz o‘qing va qurbonlik qiling!',
            },
          ].map((s) => (
            <div
              key={s.name}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-2.5"
            >
              <h3 className="font-display text-lg font-bold text-[#0F4C3A] dark:text-[#D4AF37]">{s.name}</h3>
              <p dir="rtl" className="font-arabic text-2xl text-right leading-[2.0]">
                {s.ar}
              </p>
              <p className="text-sm">{s.uz}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'manners' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { title: 'Ota-onaga hurmat', text: 'Ularning so‘zini bo‘lmasdan tinglash, tabassum bilan xizmat qilish va haqlariga duo qilish.' },
            { title: 'Salom berish', text: 'Uyga kirganda va do‘stlarni ko‘rganda «Assalomu alaykum» deb quvnoq salomlashish.' },
            { title: 'Rostgo‘ylik va poklik', text: 'Har doim rost gapirish, xonani toza tutish va hayvonlarga mehribon bo‘lish.' },
          ].map((m) => (
            <div
              key={m.title}
              className="rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-5 space-y-2"
            >
              <Heart className="w-5 h-5 text-[#D4AF37]" />
              <h3 className="font-semibold text-base">{m.title}</h3>
              <p className="text-xs leading-relaxed text-[#526B62] dark:text-[#9BB3A9]">{m.text}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'quiz' && (
        <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] p-6 max-w-xl space-y-4">
          <p className="text-xs text-[#526B62] dark:text-[#9BB3A9]">
            Savol {quizIdx + 1} / {KIDS_MINI_QUIZ.length}
          </p>
          <h2 className="font-display text-xl font-bold">{KIDS_MINI_QUIZ[quizIdx].q}</h2>
          <div className="space-y-2">
            {KIDS_MINI_QUIZ[quizIdx].options.map((opt, idx) => {
              const chosen = quizAns === idx;
              const right = idx === KIDS_MINI_QUIZ[quizIdx].correct;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setQuizAns(idx)}
                  disabled={quizAns !== null}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between ${
                    quizAns !== null
                      ? right
                        ? 'border-emerald-500 bg-emerald-500/15'
                        : chosen
                          ? 'border-red-500 bg-red-500/15'
                          : 'border-black/10 dark:border-white/10'
                      : 'border-black/10 dark:border-white/10 hover:border-[#D4AF37]'
                  }`}
                >
                  <span>{opt}</span>
                  {quizAns !== null && right && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  {quizAns !== null && chosen && !right && <XCircle className="w-4 h-4 text-red-500" />}
                </button>
              );
            })}
          </div>
          {quizAns !== null && (
            <button
              type="button"
              onClick={() => {
                setQuizAns(null);
                setQuizIdx((i) => (i + 1) % KIDS_MINI_QUIZ.length);
              }}
              className="px-4 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold"
            >
              Keyingi savol
            </button>
          )}
        </div>
      )}
    </div>
  );
};
