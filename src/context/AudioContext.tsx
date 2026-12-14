import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useApp } from './AppContext';

export interface PlayableItem {
  id: string;
  title: string;
  subtitle: string;
  audioUrl: string;
}

interface AudioContextValue {
  currentTrack: PlayableItem | null;
  queue: PlayableItem[];
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  repeatOne: boolean;
  error: string | null;
  playTrack: (track: PlayableItem, queueList?: PlayableItem[]) => void;
  togglePlayPause: () => void;
  playNext: () => void;
  playPrev: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (vol: number) => void;
  toggleRepeat: () => void;
  stopAudio: () => void;
}

const AudioPlayerContext = createContext<AudioContextValue | null>(null);

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { logActivity } = useApp();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrack, setCurrentTrack] = useState<PlayableItem | null>(null);
  const [queue, setQueue] = useState<PlayableItem[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.85);
  const [repeatOne, setRepeatOne] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const repeatRef = useRef(repeatOne);
  repeatRef.current = repeatOne;

  const queueRef = useRef(queue);
  queueRef.current = queue;

  const currentRef = useRef(currentTrack);
  currentRef.current = currentTrack;

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = volume;
    audioRef.current = audio;

    const onTimeUpdate = () => setProgress(audio.currentTime || 0);
    const onDurationChange = () => setDuration(audio.duration || 0);
    const onPlay = () => {
      setIsPlaying(true);
      setError(null);
    };
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      setIsPlaying(false);
      setError('Audio manbani yuklashda xatolik yuz berdi. Internet ulanishini tekshiring.');
    };
    const onEnded = () => {
      if (repeatRef.current) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      const list = queueRef.current;
      const cur = currentRef.current;
      if (cur && list.length > 1) {
        const idx = list.findIndex((t) => t.id === cur.id);
        if (idx >= 0 && idx + 1 < list.length) {
          const next = list[idx + 1];
          setCurrentTrack(next);
          audio.src = next.audioUrl;
          audio.play().catch(() => {});
          return;
        }
      }
      setIsPlaying(false);
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('durationchange', onDurationChange);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('durationchange', onDurationChange);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const playTrack = (track: PlayableItem, queueList?: PlayableItem[]) => {
    const audio = audioRef.current;
    if (!audio) return;
    setError(null);
    if (queueList && queueList.length > 0) {
      setQueue(queueList);
    } else if (!queue.some((q) => q.id === track.id)) {
      setQueue([track]);
    }
    setCurrentTrack(track);
    if (audio.src !== track.audioUrl) {
      audio.src = track.audioUrl;
    }
    audio.play().catch(() => {
      setError('Brauzer audio ijroni blokladi yoki manba vaqtincha ishlamayapti.');
    });
    logActivity('listen', track.id, track.title, track.subtitle);
  };

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  const playNext = () => {
    if (!currentTrack || queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    const next = queue[(idx + 1) % queue.length];
    if (next) playTrack(next, queue);
  };

  const playPrev = () => {
    if (!currentTrack || queue.length === 0) return;
    const idx = queue.findIndex((t) => t.id === currentTrack.id);
    const prev = queue[(idx - 1 + queue.length) % queue.length];
    if (prev) playTrack(prev, queue);
  };

  const seekTo = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = seconds;
    setProgress(seconds);
  };

  const setVolume = (vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setVolumeState(clamped);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
  };

  const toggleRepeat = () => setRepeatOne((r) => !r);

  const stopAudio = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setCurrentTrack(null);
    setIsPlaying(false);
    setProgress(0);
  };

  return (
    <AudioPlayerContext.Provider
      value={{
        currentTrack,
        queue,
        isPlaying,
        progress,
        duration,
        volume,
        repeatOne,
        error,
        playTrack,
        togglePlayPause,
        playNext,
        playPrev,
        seekTo,
        setVolume,
        toggleRepeat,
        stopAudio,
      }}
    >
      {children}
    </AudioPlayerContext.Provider>
  );
};

export function useAudio() {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) throw new Error('useAudio must be used inside AudioProvider');
  return ctx;
}
