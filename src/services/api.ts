import type { AyahData, OfflineRecord } from '../types';

export interface PrayerTimesResult {
  timings: {
    Fajr: string;
    Sunrise: string;
    Dhuhr: string;
    Asr: string;
    Maghrib: string;
    Isha: string;
    Imsak?: string;
  };
  hijriDate: string;
  hijriMonthEn: string;
  hijriDay: number;
  hijriMonthNum: number;
  hijriYear: number;
  gregorianDate: string;
  methodName: string;
  timezone: string;
}

export interface HijriMonthDay {
  gregorian: string;
  hijri: string;
  hijriDay: number;
  hijriMonth: number;
  hijriMonthName: string;
  hijriYear: number;
  fajr: string;
  maghrib: string;
  holidays: string[];
}

export const POPULAR_CITIES = [
  { city: 'Tashkent', country: 'Uzbekistan', label: 'Toshkent, O‘zbekiston', lat: 41.2995, lng: 69.2401 },
  { city: 'Samarkand', country: 'Uzbekistan', label: 'Samarqand, O‘zbekiston', lat: 39.6542, lng: 66.9597 },
  { city: 'Bukhara', country: 'Uzbekistan', label: 'Buxoro, O‘zbekiston', lat: 39.7747, lng: 64.4286 },
  { city: 'Namangan', country: 'Uzbekistan', label: 'Namangan, O‘zbekiston', lat: 40.9983, lng: 71.6726 },
  { city: 'Andijan', country: 'Uzbekistan', label: 'Andijon, O‘zbekiston', lat: 40.7821, lng: 72.3442 },
  { city: 'Fergana', country: 'Uzbekistan', label: 'Farg‘ona, O‘zbekiston', lat: 40.3864, lng: 71.7864 },
  { city: 'Nukus', country: 'Uzbekistan', label: 'Nukus, Qoraqalpog‘iston', lat: 42.4619, lng: 59.6166 },
  { city: 'Makkah', country: 'Saudi Arabia', label: 'Makka, Saudiya Arabistoni', lat: 21.4225, lng: 39.8262 },
  { city: 'Madinah', country: 'Saudi Arabia', label: 'Madina, Saudiya Arabistoni', lat: 24.4672, lng: 39.6111 },
  { city: 'Istanbul', country: 'Turkey', label: 'Istanbul, Turkiya', lat: 41.0082, lng: 28.9784 },
  { city: 'London', country: 'United Kingdom', label: 'London, Buyuk Britaniya', lat: 51.5074, lng: -0.1278 },
  { city: 'Moscow', country: 'Russia', label: 'Moskva, Rossiya', lat: 55.7558, lng: 37.6173 },
];

export const CALCULATION_METHODS = [
  { id: 3, name: 'Muslim World League (MWL)' },
  { id: 1, name: 'University of Islamic Sciences, Karachi' },
  { id: 2, name: 'Islamic Society of North America (ISNA)' },
  { id: 4, name: 'Umm Al-Qura University, Makkah' },
  { id: 5, name: 'Egyptian General Authority of Survey' },
  { id: 13, name: 'Diyanet İşleri Başkanlığı, Turkey' },
  { id: 14, name: 'Spiritual Administration of Muslims of Russia' },
];

export async function fetchPrayerTimesByCity(
  city: string,
  country: string,
  method = 3,
  school = 1,
): Promise<PrayerTimesResult> {
  const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}&school=${school}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`AlAdhan API xatosi (${res.status})`);
  }
  const json = await res.json();
  if (json.code !== 200 || !json.data) {
    throw new Error('Namoz vaqtlarini olishning imkoni bo‘lmadi.');
  }
  const d = json.data;
  const h = d.date.hijri;
  return {
    timings: d.timings,
    hijriDate: `${h.day} ${h.month.en} ${h.year}`,
    hijriMonthEn: h.month.en,
    hijriDay: Number(h.day),
    hijriMonthNum: Number(h.month.number),
    hijriYear: Number(h.year),
    gregorianDate: d.date.readable,
    methodName: d.meta?.method?.name || 'Standard',
    timezone: d.meta?.timezone || 'Asia/Tashkent',
  };
}

export async function fetchPrayerTimesByCoords(
  lat: number,
  lng: number,
  method = 3,
  school = 1,
): Promise<PrayerTimesResult> {
  const timestamp = Math.floor(Date.now() / 1000);
  const url = `https://api.aladhan.com/v1/timings/${timestamp}?latitude=${lat}&longitude=${lng}&method=${method}&school=${school}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`AlAdhan API xatosi (${res.status})`);
  }
  const json = await res.json();
  if (json.code !== 200 || !json.data) {
    throw new Error('Joylashuv bo‘yicha namoz vaqtlari topilmadi.');
  }
  const d = json.data;
  const h = d.date.hijri;
  return {
    timings: d.timings,
    hijriDate: `${h.day} ${h.month.en} ${h.year}`,
    hijriMonthEn: h.month.en,
    hijriDay: Number(h.day),
    hijriMonthNum: Number(h.month.number),
    hijriYear: Number(h.year),
    gregorianDate: d.date.readable,
    methodName: d.meta?.method?.name || 'Standard',
    timezone: d.meta?.timezone || 'Local',
  };
}

export async function fetchHijriCalendarMonth(
  city: string,
  country: string,
  hijriMonth: number,
  hijriYear: number,
  method = 3,
  school = 1,
): Promise<HijriMonthDay[]> {
  const url = `https://api.aladhan.com/v1/hijriCalendarByCity/${hijriYear}/${hijriMonth}?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=${method}&school=${school}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Hijriy taqvimni yuklab bo‘lmadi.');
  }
  const json = await res.json();
  if (json.code !== 200 || !Array.isArray(json.data)) {
    throw new Error('Hijriy taqvim ma’lumoti noto‘g‘ri.');
  }
  return json.data.map((entry: any) => ({
    gregorian: entry.date.gregorian.date,
    hijri: `${entry.date.hijri.day} ${entry.date.hijri.month.en} ${entry.date.hijri.year}`,
    hijriDay: Number(entry.date.hijri.day),
    hijriMonth: Number(entry.date.hijri.month.number),
    hijriMonthName: entry.date.hijri.month.en,
    hijriYear: Number(entry.date.hijri.year),
    fajr: String(entry.timings.Fajr).split(' ')[0],
    maghrib: String(entry.timings.Maghrib).split(' ')[0],
    holidays: Array.isArray(entry.date.hijri.holidays) ? entry.date.hijri.holidays : [],
  }));
}

export async function fetchSurahDetail(surahNumber: number): Promise<AyahData[]> {
  const offlineKey = `surah-${surahNumber}`;
  const cached = getOfflineRecord(offlineKey);
  if (cached && Array.isArray(cached.payload)) {
    return cached.payload as AyahData[];
  }

  const url = `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,en.transliteration,uz.sodik,en.sahih,ru.kuliev`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Qur’on API xatosi (${res.status})`);
  }
  const json = await res.json();
  if (json.code !== 200 || !Array.isArray(json.data) || json.data.length < 3) {
    throw new Error('Sura matnini yuklashda xatolik yuz berdi.');
  }

  const [arabicEd, translitEd, uzbekEd, englishEd, russianEd] = json.data;
  const ayahs: AyahData[] = arabicEd.ayahs.map((a: any, idx: number) => ({
    number: a.number,
    numberInSurah: a.numberInSurah,
    arabic: a.text,
    transliteration: translitEd?.ayahs?.[idx]?.text || '',
    uzbek: uzbekEd?.ayahs?.[idx]?.text || '',
    english: englishEd?.ayahs?.[idx]?.text || '',
    russian: russianEd?.ayahs?.[idx]?.text || '',
    juz: a.juz,
    page: a.page,
  }));

  return ayahs;
}

export function getAyahAudioUrl(qariId: string, globalAyahNumber: number): string {
  return `https://cdn.islamic.network/quran/audio/128/${qariId}/${globalAyahNumber}.mp3`;
}

export async function fetchExternalHadithSection(
  edition: 'ara-bukhari' | 'eng-bukhari' | 'rus-bukhari' | 'ara-muslim' | 'eng-muslim',
  sectionNumber: number,
): Promise<{ hadithnumber: number; text: string }[]> {
  const url = `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${edition}/sections/${sectionNumber}.json`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Hadis to‘plamini yuklab bo‘lmadi.');
  }
  const json = await res.json();
  return Array.isArray(json.hadiths) ? json.hadiths.slice(0, 20) : [];
}

export function calculateQiblaBearing(lat: number, lng: number): number {
  const kaabaLat = (21.4225 * Math.PI) / 180;
  const kaabaLng = (39.8262 * Math.PI) / 180;
  const userLat = (lat * Math.PI) / 180;
  const userLng = (lng * Math.PI) / 180;
  const dLng = kaabaLng - userLng;

  const y = Math.sin(dLng);
  const x = Math.cos(userLat) * Math.tan(kaabaLat) - Math.sin(userLat) * Math.cos(dLng);
  let bearing = (Math.atan2(y, x) * 180) / Math.PI;
  bearing = (bearing + 360) % 360;
  return Math.round(bearing * 10) / 10;
}

// Offline Vault (localStorage backed for instant reliable offline persistence)
const OFFLINE_STORAGE_KEY = 'shaydo_offline_vault_v1';

export function getOfflineVault(): OfflineRecord[] {
  try {
    const raw = localStorage.getItem(OFFLINE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getOfflineRecord(id: string): OfflineRecord | undefined {
  return getOfflineVault().find((r) => r.id === id);
}

export function saveOfflineRecord(record: OfflineRecord): OfflineRecord[] {
  const existing = getOfflineVault().filter((r) => r.id !== record.id);
  const next = [record, ...existing];
  localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function removeOfflineRecord(id: string): OfflineRecord[] {
  const next = getOfflineVault().filter((r) => r.id !== id);
  localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(next));
  return next;
}
