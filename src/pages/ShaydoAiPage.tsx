import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  Mic,
  MicOff,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { AiChatMessage, AiChatThread } from '../types';

const LOCAL_CHATS_KEY = 'shaydo_ai_threads_v1';
const LOCAL_MSGS_KEY = 'shaydo_ai_messages_v1';

const SUGGESTED_PROMPTS = [
  'Tahoratning farzlari va sunnatlarini sodda tushuntirib bering.',
  'Fotiha surasining ma’nosi va fazilati haqida manbalar bilan yozing.',
  'Hanafiy va Shofi’iy mazhablarida namozdagi asosiy farqlar nimalardan iborat?',
  'Imon va Ehson tushunchalarini Jibril hadisi asosida izohlang.',
];

export const ShaydoAiPage: React.FC = () => {
  const { user, language, askShaydoPrompt, setAskShaydoPrompt } = useApp();
  const isCloudVerified = Boolean(user && user.emailVerified);

  const [threads, setThreads] = useState<AiChatThread[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_CHATS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [messagesByChat, setMessagesByChat] = useState<Record<string, AiChatMessage[]>>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_MSGS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [mode, setMode] = useState<'islamic' | 'general'>('islamic');
  const [deepMode, setDeepMode] = useState(false);
  const [inputText, setInputText] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameTitle, setRenameTitle] = useState('');

  // Voice states
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceConvMode, setVoiceConvMode] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const ttsAudioRef = useRef<HTMLAudioElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    localStorage.setItem(LOCAL_CHATS_KEY, JSON.stringify(threads));
  }, [threads]);

  useEffect(() => {
    localStorage.setItem(LOCAL_MSGS_KEY, JSON.stringify(messagesByChat));
  }, [messagesByChat]);

  // Load Firestore chat threads when signed in & verified
  useEffect(() => {
    if (!isCloudVerified || !user) return;
    const loadThreads = async () => {
      try {
        const snap = await getDocs(
          query(
            collection(db, `users/${user.uid}/chats`),
            where('userId', '==', user.uid),
            orderBy('updatedAt', 'desc'),
            limit(30),
          ),
        );
        if (!snap.empty) {
          const loaded = snap.docs.map((d) => d.data() as AiChatThread);
          setThreads(loaded);
          if (!activeChatId && loaded[0]) {
            setActiveChatId(loaded[0].id);
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, `users/${user.uid}/chats`);
      }
    };
    loadThreads();
  }, [isCloudVerified, user]);

  // Load messages for selected thread
  useEffect(() => {
    if (!isCloudVerified || !user || !activeChatId) return;
    if (messagesByChat[activeChatId]?.length) return;
    const loadMessages = async () => {
      try {
        const snap = await getDocs(
          query(
            collection(db, `users/${user.uid}/chats/${activeChatId}/messages`),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'asc'),
            limit(100),
          ),
        );
        if (!snap.empty) {
          const msgs = snap.docs.map((d) => d.data() as AiChatMessage);
          setMessagesByChat((prev) => ({ ...prev, [activeChatId]: msgs }));
        }
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.LIST,
          `users/${user.uid}/chats/${activeChatId}/messages`,
        );
      }
    };
    loadMessages();
  }, [activeChatId, isCloudVerified, user]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messagesByChat, activeChatId, streaming]);

  // Handle cross-page "Ask Shaydo AI" handoff
  useEffect(() => {
    if (askShaydoPrompt) {
      const prompt = askShaydoPrompt;
      setAskShaydoPrompt(null);
      setInputText(prompt);
    }
  }, [askShaydoPrompt, setAskShaydoPrompt]);

  const currentMessages = activeChatId ? messagesByChat[activeChatId] || [] : [];

  const createNewChat = async (initialTitle?: string): Promise<string> => {
    const id = `chat_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const uid = isCloudVerified && user ? user.uid : 'guest';
    const newThread: AiChatThread = {
      id,
      userId: uid,
      title: (initialTitle || 'Yangi suhbat').slice(0, 120),
      mode,
      language,
      messagesCount: 0,
    };
    setThreads((prev) => [newThread, ...prev]);
    setMessagesByChat((prev) => ({ ...prev, [id]: [] }));
    setActiveChatId(id);

    if (isCloudVerified && user) {
      try {
        await setDoc(doc(db, `users/${user.uid}/chats`, id), {
          ...newThread,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/chats/${id}`);
      }
    }
    return id;
  };

  const handleRenameThread = async (id: string) => {
    const clean = renameTitle.trim().slice(0, 120);
    if (!clean) {
      setRenamingId(null);
      return;
    }
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, title: clean } : t)));
    setRenamingId(null);
    if (isCloudVerified && user) {
      try {
        await updateDoc(doc(db, `users/${user.uid}/chats`, id), {
          title: clean,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/chats/${id}`);
      }
    }
  };

  const handleDeleteThread = async (id: string) => {
    setThreads((prev) => prev.filter((t) => t.id !== id));
    setMessagesByChat((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (activeChatId === id) setActiveChatId(null);

    if (isCloudVerified && user) {
      try {
        await deleteDoc(doc(db, `users/${user.uid}/chats`, id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/chats/${id}`);
      }
    }
  };

  const persistMessage = async (chatId: string, msg: AiChatMessage, totalCount: number) => {
    if (!isCloudVerified || !user) return;
    try {
      await setDoc(doc(db, `users/${user.uid}/chats/${chatId}/messages`, msg.id), {
        ...msg,
        userId: user.uid,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, `users/${user.uid}/chats`, chatId), {
        messagesCount: totalCount,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/chats/${chatId}/messages/${msg.id}`);
    }
  };

  const speakText = async (msgId: string, text: string) => {
    if (speakingMsgId === msgId) {
      ttsAudioRef.current?.pause();
      window.speechSynthesis?.cancel();
      setSpeakingMsgId(null);
      return;
    }

    setSpeakingMsgId(msgId);
    try {
      const res = await fetch('/api/ai/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.slice(0, 2000), language }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.audioBase64) {
          const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
          ttsAudioRef.current = audio;
          audio.onended = () => setSpeakingMsgId(null);
          audio.onerror = () => setSpeakingMsgId(null);
          await audio.play();
          return;
        }
      }
    } catch {
      // Fall back to Web Speech Synthesis if server TTS unavailable
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text.slice(0, 1500));
      utter.lang =
        language === 'ar' ? 'ar-SA' : language === 'ru' ? 'ru-RU' : language === 'en' ? 'en-US' : 'uz-UZ';
      utter.onend = () => setSpeakingMsgId(null);
      utter.onerror = () => setSpeakingMsgId(null);
      window.speechSynthesis.speak(utter);
    } else {
      setSpeakingMsgId(null);
    }
  };

  const sendMessage = async (overrideText?: string, regenerateFromIndex?: number) => {
    const raw = (overrideText ?? inputText).trim();
    if (!raw || streaming) return;

    setErrorMsg(null);
    let chatId = activeChatId;
    if (!chatId) {
      chatId = await createNewChat(raw.slice(0, 48));
    }

    const uid = isCloudVerified && user ? user.uid : 'guest';
    const existingList = messagesByChat[chatId] || [];
    const baseList =
      typeof regenerateFromIndex === 'number'
        ? existingList.slice(0, regenerateFromIndex)
        : existingList;

    const userMsg: AiChatMessage = {
      id: `msg_${Date.now().toString(36)}_u`,
      userId: uid,
      chatId,
      role: 'user',
      text: raw,
    };

    const nextWithUser =
      typeof regenerateFromIndex === 'number' ? baseList : [...baseList, userMsg];

    const assistantMsgId = `msg_${Date.now().toString(36)}_m`;
    const placeholderModelMsg: AiChatMessage = {
      id: assistantMsgId,
      userId: uid,
      chatId,
      role: 'model',
      text: '',
    };

    setMessagesByChat((prev) => ({
      ...prev,
      [chatId!]: [...nextWithUser, placeholderModelMsg],
    }));

    if (typeof regenerateFromIndex !== 'number') {
      setInputText('');
      if (baseList.length === 0) {
        const autoTitle = raw.slice(0, 48);
        setThreads((prev) => prev.map((t) => (t.id === chatId ? { ...t, title: autoTitle } : t)));
      }
      persistMessage(chatId, userMsg, nextWithUser.length);
    }

    setStreaming(true);
    let fullResponse = '';

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextWithUser.map((m) => ({ role: m.role, text: m.text })),
          mode,
          language,
          deepMode,
          stream: true,
        }),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.error || `AI server xatosi (${response.status})`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Oqim o‘qib bo‘lmadi.');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const payload = JSON.parse(line.slice(6));
          if (payload.error) throw new Error(payload.error);
          if (payload.text) {
            fullResponse += payload.text;
            setMessagesByChat((prev) => ({
              ...prev,
              [chatId!]: (prev[chatId!] || []).map((m) =>
                m.id === assistantMsgId ? { ...m, text: fullResponse } : m,
              ),
            }));
          }
        }
      }

      const completedModelMsg: AiChatMessage = {
        ...placeholderModelMsg,
        text: fullResponse || 'Javob olinmadi.',
      };
      await persistMessage(chatId, completedModelMsg, nextWithUser.length + 1);

      if (voiceConvMode && fullResponse) {
        speakText(assistantMsgId, fullResponse);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI bilan bog‘lanishda xatolik.';
      setErrorMsg(msg);
      setMessagesByChat((prev) => ({
        ...prev,
        [chatId!]: (prev[chatId!] || []).filter((m) => m.id !== assistantMsgId || m.text.length > 0),
      }));
    } finally {
      setStreaming(false);
    }
  };

  const toggleMicrophone = async () => {
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }

    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        setTranscribing(true);
        try {
          const reader = new FileReader();
          const base64 = await new Promise<string>((resolve, reject) => {
            reader.onloadend = () => {
              const res = String(reader.result || '');
              resolve(res.split(',')[1] || '');
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          const res = await fetch('/api/ai/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64: base64, mimeType: blob.type, language }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Ovozni matnga aylantirib bo‘lmadi.');
          if (data.text) {
            if (voiceConvMode) {
              sendMessage(data.text);
            } else {
              setInputText((prev) => (prev ? `${prev} ${data.text}` : data.text));
            }
          }
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : 'Mikrofon transkripsiyasida xato.');
        } finally {
          setTranscribing(false);
        }
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setErrorMsg('Mikrofonga ruxsat berilmadi yoki qurilmada mikrofon topilmadi.');
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-11rem)] min-h-[580px]">
      {/* Chat History Sidebar */}
      <aside className="lg:col-span-3 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] flex flex-col overflow-hidden">
        <div className="p-3.5 border-b border-black/10 dark:border-white/10">
          <button
            type="button"
            onClick={() => createNewChat()}
            className="w-full py-2.5 px-3 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-sm font-semibold hover:opacity-90 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Yangi suhbat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {threads.length === 0 ? (
            <div className="p-4 text-xs text-center text-[#526B62] dark:text-[#9BB3A9]">
              Hozircha suhbatlar yo‘q. Savol bering yoki «Yangi suhbat» tugmasini bosing.
            </div>
          ) : (
            threads.map((t) => (
              <div
                key={t.id}
                className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-xs transition-colors ${
                  activeChatId === t.id
                    ? 'bg-[#D4AF37]/15 border border-[#D4AF37]/40 font-semibold'
                    : 'hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {renamingId === t.id ? (
                  <input
                    type="text"
                    autoFocus
                    value={renameTitle}
                    onChange={(e) => setRenameTitle(e.target.value)}
                    onBlur={() => handleRenameThread(t.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleRenameThread(t.id);
                    }}
                    className="flex-1 bg-transparent border-b border-[#D4AF37] focus:outline-none text-xs"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveChatId(t.id)}
                    className="flex-1 text-left truncate"
                  >
                    {t.title}
                  </button>
                )}
                <div className="flex items-center gap-1 opacity-75 group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(t.id);
                      setRenameTitle(t.title);
                    }}
                    className="p-1 hover:text-[#D4AF37]"
                    aria-label="Nomini o‘zgartirish"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteThread(t.id)}
                    className="p-1 hover:text-rose-400"
                    aria-label="O‘chirish"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main Conversation Stage */}
      <section className="lg:col-span-9 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0E1F1A] flex flex-col overflow-hidden">
        {/* Controls Toolbar */}
        <div className="px-4 py-3 border-b border-black/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#FAF7F0] dark:bg-[#07100D]">
            <button
              type="button"
              onClick={() => setMode('islamic')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                mode === 'islamic'
                  ? 'bg-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:text-[#07100D]'
                  : 'text-[#526B62] dark:text-[#9BB3A9]'
              }`}
            >
              Islomiy AI rejimi
            </button>
            <button
              type="button"
              onClick={() => setMode('general')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                mode === 'general'
                  ? 'bg-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:text-[#07100D]'
                  : 'text-[#526B62] dark:text-[#9BB3A9]'
              }`}
            >
              Umumiy bilimlar
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDeepMode((d) => !d)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                deepMode
                  ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#B38B2D] dark:text-[#D4AF37]'
                  : 'border-black/10 dark:border-white/10 text-[#526B62] dark:text-[#9BB3A9]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Chuqur tahlil</span>
            </button>
            <button
              type="button"
              onClick={() => setVoiceConvMode((v) => !v)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                voiceConvMode
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                  : 'border-black/10 dark:border-white/10 text-[#526B62] dark:text-[#9BB3A9]'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Ovozli suhbat</span>
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5">
          {currentMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto space-y-5">
              <div className="space-y-2">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-[#0F4C3A] dark:text-[#D4AF37]">
                  SHAYDO AI
                </h2>
                <p className="text-sm text-[#526B62] dark:text-[#9BB3A9]">
                  O‘zbek, arab, ingliz va rus tillarida Qur’on, hadis, namoz, fiqh, tarix hamda umumiy fanlar bo‘yicha aniq va manbali javoblar oling.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                {SUGGESTED_PROMPTS.map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => sendMessage(sp)}
                    className="p-3 rounded-lg border border-black/10 dark:border-white/10 bg-[#FAF7F0] dark:bg-[#07100D]/70 text-left text-xs hover:border-[#D4AF37] transition-colors"
                  >
                    {sp}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            currentMessages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] md:max-w-[78%] rounded-xl px-4 py-3 space-y-2 ${
                      isUser
                        ? 'bg-[#0F4C3A] text-white dark:bg-[#D4AF37] dark:text-[#07100D]'
                        : 'bg-[#FAF7F0] dark:bg-[#07100D] border border-black/10 dark:border-white/10'
                    }`}
                  >
                    <div
                      dir="auto"
                      className="text-sm leading-relaxed whitespace-pre-wrap break-words"
                    >
                      {msg.text || (streaming ? 'Javob yozilmoqda...' : '')}
                    </div>

                    {!isUser && msg.text && (
                      <div className="pt-2 border-t border-black/10 dark:border-white/10 flex items-center gap-3 text-xs text-[#526B62] dark:text-[#9BB3A9]">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="flex items-center gap-1 hover:text-[#D4AF37]"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === msg.id ? 'Nusxa olindi' : 'Nusxa olish'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => speakText(msg.id, msg.text)}
                          className="flex items-center gap-1 hover:text-[#D4AF37]"
                        >
                          {speakingMsgId === msg.id ? (
                            <VolumeX className="w-3.5 h-3.5 text-[#D4AF37]" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                          <span>{speakingMsgId === msg.id ? 'To‘xtatish' : 'Tinglash'}</span>
                        </button>
                        {idx > 0 && currentMessages[idx - 1]?.role === 'user' && (
                          <button
                            type="button"
                            disabled={streaming}
                            onClick={() => sendMessage(currentMessages[idx - 1].text, idx)}
                            className="flex items-center gap-1 hover:text-[#D4AF37] disabled:opacity-40"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Qayta javob</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        {errorMsg && (
          <div className="mx-4 mb-2 px-4 py-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-3.5 border-t border-black/10 dark:border-white/10 flex items-end gap-2"
        >
          <button
            type="button"
            onClick={toggleMicrophone}
            disabled={transcribing}
            className={`p-3 rounded-lg border transition-colors shrink-0 ${
              recording
                ? 'bg-rose-500 border-rose-500 text-white'
                : 'border-black/15 dark:border-white/15 hover:border-[#D4AF37]'
            }`}
            aria-label="Ovozli kiritish"
            title="Mikrofon orqali gapirish"
          >
            {recording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <textarea
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder={
              transcribing
                ? 'Ovoz matnga aylantirilmoqda...'
                : 'Savolingizni yozing (o‘zbek, arab, ingliz yoki rus tilida)...'
            }
            className="flex-1 resize-none px-3.5 py-2.5 rounded-lg bg-[#FAF7F0] dark:bg-[#07100D] border border-black/15 dark:border-white/15 text-sm focus:outline-none focus:border-[#D4AF37] max-h-36"
          />

          <button
            type="submit"
            disabled={streaming || !inputText.trim()}
            className="px-4 py-2.5 rounded-lg bg-[#0F4C3A] dark:bg-[#D4AF37] text-white dark:text-[#07100D] text-sm font-semibold hover:opacity-90 disabled:opacity-40 flex items-center gap-1.5 shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Yuborish</span>
          </button>
        </form>
      </section>
    </div>
  );
};
