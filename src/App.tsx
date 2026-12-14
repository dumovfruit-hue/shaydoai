/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppProvider, useApp } from './context/AppContext';
import { AudioProvider } from './context/AudioContext';
import { LayoutShell } from './components/LayoutShell';
import { CategoryPickerModal } from './components/CategoryPickerModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';

import { HomePage } from './pages/HomePage';
import { ShaydoAiPage } from './pages/ShaydoAiPage';
import { QuranPage } from './pages/QuranPage';
import { DuasPage } from './pages/DuasPage';
import { Names99Page } from './pages/Names99Page';
import { NasheedsPage, ZikrPage } from './pages/NasheedsAndZikrPages';
import {
  NamozPage,
  PrayerTimesPage,
  QiblaPage,
  TasbeehPage,
} from './pages/NamozAndPrayerPages';
import {
  DictionaryPage,
  HadithPage,
  LibraryPage,
  ProphetsPage,
} from './pages/KnowledgePages';
import {
  HijriCalendarPage,
  MemorizationPage,
  QuizPage,
  RamadanPage,
} from './pages/CalendarRamadanQuizPages';
import {
  KidsPage,
  RemindersPage,
  WallpapersPage,
} from './pages/ExtrasAndKidsPages';
import {
  ActivityHistoryPage,
  DownloadsPage,
  FavoritesPage,
  MyCategoriesPage,
  MyLifePage,
  ProfilePage,
  SettingsPage,
} from './pages/PersonalPages';

const ActivePageRouter: React.FC = () => {
  const { activePage } = useApp();

  switch (activePage) {
    case 'home':
      return <HomePage />;
    case 'shaydo-ai':
      return <ShaydoAiPage />;
    case 'quran':
      return <QuranPage />;
    case 'duas':
      return <DuasPage />;
    case 'names-99':
      return <Names99Page />;
    case 'nasheeds':
      return <NasheedsPage />;
    case 'zikr':
      return <ZikrPage />;
    case 'namoz':
      return <NamozPage />;
    case 'hadith':
      return <HadithPage />;
    case 'prophets':
      return <ProphetsPage />;
    case 'library':
      return <LibraryPage />;
    case 'prayer-times':
      return <PrayerTimesPage />;
    case 'qibla':
      return <QiblaPage />;
    case 'tasbeeh':
      return <TasbeehPage />;
    case 'hijri-calendar':
      return <HijriCalendarPage />;
    case 'ramadan':
      return <RamadanPage />;
    case 'quiz':
      return <QuizPage />;
    case 'dictionary':
      return <DictionaryPage />;
    case 'memorization':
      return <MemorizationPage />;
    case 'reminders':
      return <RemindersPage />;
    case 'wallpapers':
      return <WallpapersPage />;
    case 'kids':
      return <KidsPage />;
    case 'my-life':
      return <MyLifePage />;
    case 'my-categories':
      return <MyCategoriesPage />;
    case 'favorites':
      return <FavoritesPage />;
    case 'downloads':
      return <DownloadsPage />;
    case 'listening-history':
      return <ActivityHistoryPage mode="listen" />;
    case 'reading-history':
      return <ActivityHistoryPage mode="read" />;
    case 'profile':
      return <ProfilePage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <HomePage />;
  }
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AudioProvider>
          <LayoutShell>
            <ActivePageRouter />
          </LayoutShell>
          <CategoryPickerModal />
          <GlobalSearchModal />
        </AudioProvider>
      </AppProvider>
    </ErrorBoundary>
  );
}
