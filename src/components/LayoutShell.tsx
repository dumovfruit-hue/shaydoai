import React, { useState } from 'react';
import {
  Baby,
  Bell,
  BookMarked,
  BookOpen,
  Bot,
  Calendar,
  Compass,
  Download,
  FolderHeart,
  Globe,
  Headphones,
  Heart,
  History,
  Home,
  Image as ImageIcon,
  Landmark,
  Languages,
  Layers,
  LayoutDashboard,
  Library,
  Menu,
  Moon,
  Music,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Search,
  Settings,
  SkipBack,
  SkipForward,
  Sparkles,
  Sun,
  Trophy,
  User as UserIcon,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAudio } from '../context/AudioContext';
import { LANGUAGE_LABELS, NAV_GROUPS, NAV_ITEMS } from '../data/i18n';
import type { Language, PageId } from '../types';

const PAGE_ICONS: Record<PageId, React.ComponentType<{ className?: string }>> = {
  home: Home,
  'shaydo-ai': Bot,
  quran: BookOpen,
  duas: ScrollText,
  'names-99': Sparkles,
  nasheeds: Music,
  zikr: Layers,
  namoz: Landmark,
  hadith: BookMarked,
  prophets: History,
  library: Library,
  'prayer-times': Calendar,
  qibla: Compass,
  tasbeeh: RotateCcw,
  'hijri-calendar': Calendar,
  ramadan: Moon,
  quiz: Trophy,
  dictionary: Languages,
  memorization: BookOpen,
  reminders: Bell,
  wallpapers: ImageIcon,
  kids: Baby,
  'my-life': LayoutDashboard,
  'my-categories': FolderHeart,
  favorites: Heart,
  downloads: Download,
  'listening-history': Headphones,
  'reading-history': BookOpen,
  profile: UserIcon,
  settings: Settings,
};

export const LayoutShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    setActivePage,
    theme,
    toggleTheme,
    language,
    setLanguage,
    user,
    setSearchModalOpen,
  } = useApp();
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    volume,
    repeatOne,
    error: audioError,
    togglePlayPause,
    playNext,
    playPrev,
    seekTo,
    setVolume,
    toggleRepeat,
    stopAudio,
  } = useAudio();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  const groupedNav = (['main', 'quran_dua', 'worship', 'learning', 'personal'] as const).map(
    (groupKey) => ({
      groupKey,
      groupLabel: NAV_GROUPS[groupKey][language],
      items: NAV_ITEMS.filter((item) => item.group === groupKey),
    }),
  );

  const handleSelectPage = (id: PageId) => {
    setActivePage(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec <= 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-black/10 dark:border-white/10 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleSelectPage('home')}
          className="text-left focus:outline-none"
        >
          <div className="font-display text-xl font-bold tracking-wide text-[#0F4C3A] dark:text-[#D4AF37]">
            SHAYDO ISLAM AI
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
          aria-label="Menyuni yopish"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groupedNav.map((group) => (
          <div key={group.groupKey} className="space-y-1">
            <div className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-[#526B62] dark:text-[#9BB3A9]">
              {group.groupLabel}
            </div>
            {group.items.map((item) => {
              const Icon = PAGE_ICONS[item.id] || Home;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPage(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors text-left ${
                    isActive
                      ? 'bg-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:text-[#07100D] font-semibold'
                      : 'text-[#263C34] dark:text-[#D9E2DE] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.labels[language]}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <div
      className={`min-h-screen flex ${
        theme === 'dark' ? 'islamic-lattice-dark' : 'islamic-lattice-light'
      }`}
    >
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 border-r border-black/10 dark:border-white/10 bg-white/90 dark:bg-[#0B1713]/95 backdrop-blur-md sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full bg-white dark:bg-[#0B1713] border-r border-black/10 dark:border-white/10">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Clean 3-Zone Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 lg:px-6 border-b border-black/10 dark:border-white/10 bg-[#FAF7F0]/90 dark:bg-[#07100D]/90 backdrop-blur-md flex items-center justify-between gap-4 lg:gap-8">
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5"
              aria-label="Menyu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleSelectPage('home')}
              className="lg:hidden font-display text-lg font-bold text-[#0F4C3A] dark:text-[#D4AF37] whitespace-nowrap shrink-0"
            >
              SHAYDO ISLAM AI
            </button>
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-lg border border-black/10 dark:border-white/10 bg-white/80 dark:bg-[#0E1F1A] text-xs md:text-sm text-[#526B62] dark:text-[#9BB3A9] hover:border-[#D4AF37]/50 transition-colors w-64 md:w-80"
            >
              <Search className="w-4 h-4 text-[#D4AF37] shrink-0" />
              <span className="truncate">Qidiruv (Qur’on, duo, hadis...)</span>
              <span className="ml-auto text-[11px] font-mono-num opacity-70">⌘K</span>
            </button>
          </div>

          <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-[#263C34] dark:text-[#C7D3CE]">
            <button
              type="button"
              onClick={() => handleSelectPage('shaydo-ai')}
              className="hover:text-[#0F4C3A] dark:hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
            >
              Shaydo AI
            </button>
            <button
              type="button"
              onClick={() => handleSelectPage('quran')}
              className="hover:text-[#0F4C3A] dark:hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
            >
              Qur’on
            </button>
            <button
              type="button"
              onClick={() => handleSelectPage('duas')}
              className="hover:text-[#0F4C3A] dark:hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
            >
              Duolar
            </button>
            <button
              type="button"
              onClick={() => handleSelectPage('my-categories')}
              className="hover:text-[#0F4C3A] dark:hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
            >
              Kategoriyalarim
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="sm:hidden p-2 rounded-lg border border-black/10 dark:border-white/10"
              aria-label="Qidirish"
            >
              <Search className="w-4 h-4" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((o) => !o)}
                className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-black/10 dark:border-white/10 text-xs font-medium hover:border-[#D4AF37]/50 whitespace-nowrap shrink-0"
                aria-label="Tilni tanlash"
              >
                <Globe className="w-4 h-4 text-[#D4AF37]" />
                <span>{LANGUAGE_LABELS[language]}</span>
              </button>
              {langMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-36 rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] shadow-xl py-1 z-40">
                  {(['uz', 'ar', 'en', 'ru'] as Language[]).map((langCode) => (
                    <button
                      key={langCode}
                      type="button"
                      onClick={() => {
                        setLanguage(langCode);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs hover:bg-black/5 dark:hover:bg-white/5 ${
                        language === langCode ? 'font-bold text-[#D4AF37]' : ''
                      }`}
                    >
                      {LANGUAGE_LABELS[langCode]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-black/10 dark:border-white/10 hover:border-[#D4AF37]/50 transition-colors"
              aria-label="Mavzuni almashtirish"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#D4AF37]" />
              ) : (
                <Moon className="w-4 h-4 text-[#0F4C3A]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSelectPage('profile')}
              className="px-3.5 py-2 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
            >
              {user ? (user.displayName?.split(' ')[0] || 'Profil') : 'Kirish'}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 pb-28 lg:pb-24 max-w-[1400px] w-full mx-auto">
          {children}
        </main>

        {/* Persistent Audio Player Bar (renders when track is loaded) */}
        {currentTrack && (
          <div className="fixed bottom-14 lg:bottom-0 left-0 lg:left-[264px] right-0 z-30 border-t border-[#D4AF37]/25 bg-white/95 dark:bg-[#0B1713]/95 backdrop-blur-md px-4 py-2.5">
            <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold truncate">{currentTrack.title}</div>
                <div className="text-[11px] text-[#526B62] dark:text-[#9BB3A9] truncate">
                  {audioError ? audioError : currentTrack.subtitle}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={playPrev}
                  className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
                  aria-label="Oldingi"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={togglePlayPause}
                  className="p-2.5 rounded-lg bg-[#D4AF37] text-[#07100D] hover:bg-[#E2C05B]"
                  aria-label={isPlaying ? 'To‘xtatish' : 'Ijro etish'}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={playNext}
                  className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
                  aria-label="Keyingi"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={toggleRepeat}
                  className={`px-2 py-1 rounded text-[11px] font-medium border ${
                    repeatOne
                      ? 'border-[#D4AF37] text-[#D4AF37]'
                      : 'border-black/10 dark:border-white/10 text-[#526B62] dark:text-[#9BB3A9]'
                  }`}
                >
                  Takror
                </button>
              </div>

              <div className="hidden md:flex items-center gap-2 w-64">
                <span className="text-[11px] font-mono-num w-9 text-right">
                  {formatTime(progress)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  value={progress}
                  onChange={(e) => seekTo(Number(e.target.value))}
                  className="flex-1 accent-[#D4AF37]"
                />
                <span className="text-[11px] font-mono-num w-9">{formatTime(duration)}</span>
              </div>

              <div className="hidden sm:flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#D4AF37]" />
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="w-20 accent-[#D4AF37]"
                />
                <button
                  type="button"
                  onClick={stopAudio}
                  className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
                  aria-label="Pleyerni yopish"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Bottom Navigation (<= 15% viewport height) */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-14 border-t border-black/10 dark:border-white/10 bg-white/95 dark:bg-[#0B1713]/95 backdrop-blur-md grid grid-cols-5">
          {[
            { id: 'home' as PageId, label: 'Asosiy', Icon: Home },
            { id: 'shaydo-ai' as PageId, label: 'Shaydo AI', Icon: Bot },
            { id: 'quran' as PageId, label: 'Qur’on', Icon: BookOpen },
            { id: 'duas' as PageId, label: 'Duolar', Icon: ScrollText },
            { id: 'my-categories' as PageId, label: 'To‘plam', Icon: FolderHeart },
          ].map((tab) => {
            const active = activePage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectPage(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] ${
                  active ? 'text-[#0F4C3A] dark:text-[#D4AF37] font-semibold' : 'text-[#526B62] dark:text-[#9BB3A9]'
                }`}
              >
                <tab.Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
