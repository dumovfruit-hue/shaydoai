import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getTtsGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SHAYDO_SYSTEM_PROMPT = `You are SHAYDO AI, the intelligent assistant of SHAYDO ISLAM AI ("Your Intelligent Islamic Companion").
Language & Communication:
- Respond fluently in the user's language (Uzbek primary, as well as English, Russian, and Arabic).
- Understand spelling mistakes and informal transliterations gracefully.
- Format responses cleanly with clear headings, bullet points, and accurate Arabic script when quoting Quran or Dua texts (without breaking RTL formatting).

Islamic Scholarly Standards (CRITICAL):
- Explain Quran verses, authentic Hadith, Islamic terminology, Namoz, fasting, zakat, Hajj, and Islamic history accurately and clearly.
- Provide recognized sources and references (e.g., Surah name & ayah number, Sahih al-Bukhari, Sahih Muslim, Sunan at-Tirmidhi, Hanafi/Shafi'i fiqh manuals) whenever discussing religious subjects.
- Clearly distinguish authentic (Sahih/Hasan) vs weak (Da'if) narrations when relevant, and explain recognized scholarly differences (e.g., Hanafi vs Shafi'i practices) respectfully without bias.
- NEVER fabricate Quran verses, Hadith texts, Hadith numbers, or fatwas/rulings. If uncertain or if a matter requires a personal mufti/fatwa ruling, clearly state the uncertainty and advise consulting a qualified Islamic scholar.
- Maintain a calm, dignified, warm, and educational tone. Also answer general knowledge and educational questions accurately.`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
    res.json({ ok: true, aiConfigured: hasKey });
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.',
      });
      return;
    }

    try {
      const { messages, mode, language, deepMode, stream } = req.body as {
        messages?: Array<{ role: 'user' | 'model'; text: string }>;
        mode?: 'islamic' | 'general';
        language?: 'uz' | 'en' | 'ru' | 'ar';
        deepMode?: boolean;
        stream?: boolean;
      };

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: 'Messages array is required.' });
        return;
      }

      const trimmedMessages = messages.slice(-24).map((m) => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(m.text || '').slice(0, 12000) }],
      }));

      const langLabel =
        language === 'ar' ? 'Arabic' : language === 'en' ? 'English' : language === 'ru' ? 'Russian' : 'Uzbek (Latin script)';

      const modeDirective =
        mode === 'general'
          ? `Mode: General & Educational Knowledge. Default language if ambiguous: ${langLabel}.`
          : `Mode: Islamic Knowledge & Companion. Default language if ambiguous: ${langLabel}. Always include reliable Quran/Hadith references when applicable and note scholarly differences where relevant.`;

      const modelName = deepMode ? 'gemini-4-neon' : 'gemini-4-hydrogen';
      const systemInstruction = `${SHAYDO_SYSTEM_PROMPT}\n\n${modeDirective}`;

      if (stream) {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');

        const responseStream = await ai.models.generateContentStream({
          model: modelName,
          contents: trimmedMessages,
          config: {
            systemInstruction,
            thinkingConfig: {
              thinkingLevel: deepMode ? ThinkingLevel.HIGH : ThinkingLevel.LOW,
            },
          },
        });

        for await (const chunk of responseStream) {
          const text = chunk.text;
          if (text) {
            res.write(`data: ${JSON.stringify({ text })}\n\n`);
          }
        }
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
        return;
      }

      const response = await ai.models.generateContent({
        model: modelName,
        contents: trimmedMessages,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: deepMode ? ThinkingLevel.HIGH : ThinkingLevel.LOW,
          },
        },
      });

      res.json({ text: response.text ?? '' });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'AI request failed.';
      console.error('Gemini chat error:', msg);
      if (!res.headersSent) {
        res.status(500).json({ error: msg });
      } else {
        res.write(`data: ${JSON.stringify({ error: msg })}\n\n`);
        res.end();
      }
    }
  });

  app.post('/api/ai/tts', async (req: Request, res: Response) => {
    const ttsAi = getTtsGeminiClient();
    if (!ttsAi) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured for server speech synthesis.',
      });
      return;
    }

    try {
      const { text, language } = req.body as { text?: string; language?: string };
      const cleanText = String(text || '').trim().slice(0, 2500);
      if (!cleanText) {
        res.status(400).json({ error: 'Text is required for speech generation.' });
        return;
      }

      const styleHint =
        language === 'ar'
          ? 'Warm, respectful, clear Classical Arabic narrator'
          : language === 'en'
            ? 'Warm, calm, articulate Islamic educator'
            : language === 'ru'
              ? 'Warm, calm, clear Russian narrator'
              : 'Warm, calm, clear Uzbek narrator';

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: styleHint,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(500).json({ error: 'No audio returned from speech synthesizer.' });
        return;
      }

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'TTS failed.';
      console.error('Gemini TTS error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  app.post('/api/ai/transcribe', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured.' });
      return;
    }

    try {
      const { audioBase64, mimeType, language } = req.body as {
        audioBase64?: string;
        mimeType?: string;
        language?: string;
      };

      if (!audioBase64 || typeof audioBase64 !== 'string') {
        res.status(400).json({ error: 'audioBase64 is required.' });
        return;
      }

      const safeMime = mimeType && mimeType.startsWith('audio/') ? mimeType : 'audio/webm';
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMime,
                data: audioBase64,
              },
            },
            {
              text: `Transcribe the spoken audio accurately. Expected primary language hint: ${language || 'uz'} (could also be Uzbek, Arabic, English, or Russian). Return only the transcribed text.`,
            },
          ],
        },
      });

      res.json({ text: (response.text ?? '').trim() });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Audio transcription failed.';
      console.error('Gemini transcribe error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SHAYDO ISLAM AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
