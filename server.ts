import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Create Gemini clients lazily so the serverless app can start even before a key is configured.
function getAi(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
    httpOptions: { headers: { 'User-Agent': 'autoreel-studio' } },
  });
}

function getAudioAi(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
    apiVersion: 'v1beta',
    httpOptions: { headers: { 'User-Agent': 'autoreel-studio' } },
  });
}

const ALLOWED_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);

const LANGUAGE_TO_BCP47: Record<string, string> = {
  English: 'en-US',
  Hindi: 'hi-IN',
  Hinglish: 'en-IN',
  Spanish: 'es-ES',
  French: 'fr-FR',
  German: 'de-DE',
  Japanese: 'ja-JP',
};

function sanitizeVoiceName(name?: string): string {
  if (name && ALLOWED_VOICES.has(name)) return name;
  return 'Kore';
}

function mapErrorStatus(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('api key')) {
    return {
      status: 403,
      message: 'API key issue detected. Please verify GEMINI_API_KEY in Vercel Project Settings > Environment Variables.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached. Please wait a moment or check your Gemini API quota and billing tier.',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      message: `Requested Gemini model was not found: ${msg}`,
    };
  }
  return {
    status: 500,
    message: msg || 'An unexpected server error occurred.',
  };
}

function buildVoiceStyleDirection(params: {
  gender?: string;
  ageRange?: string;
  accent?: string;
  speakingStyle?: string;
  emotion?: string;
  speed?: number;
  pitch?: number;
  language?: string;
  customPersona?: string;
}): string {
  const parts: string[] = [];
  if (params.customPersona && params.customPersona.trim()) {
    parts.push(params.customPersona.trim());
  }
  if (params.ageRange) parts.push(`${params.ageRange.toLowerCase()} voice`);
  if (params.gender && params.gender !== 'Neutral') parts.push(`${params.gender.toLowerCase()}`);
  if (params.accent) parts.push(`${params.accent} accent`);
  if (params.speakingStyle) parts.push(`${params.speakingStyle.toLowerCase()} delivery`);
  if (params.emotion) parts.push(`${params.emotion.toLowerCase()} emotional tone`);
  if (typeof params.speed === 'number' && params.speed !== 1) {
    parts.push(params.speed > 1 ? `slightly brisk pace (${params.speed.toFixed(2)}x)` : `measured slower pace (${params.speed.toFixed(2)}x)`);
  }
  if (typeof params.pitch === 'number' && params.pitch !== 0) {
    parts.push(params.pitch > 0 ? 'slightly brighter higher pitch' : 'warmer deeper pitch');
  }
  if (params.language === 'Hinglish') {
    parts.push('natural code-switching between conversational Hindi and English');
  }
  parts.push('natural breathing pauses, human warmth, studio microphone clarity');
  return parts.join(', ');
}

function ensureApiKey(res: Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'AI features are not enabled yet. Add GEMINI_API_KEY in Vercel Project Settings > Environment Variables, then redeploy.',
      code: 'AI_KEY_MISSING',
    });
    return false;
  }
  return true;
}

const app = express();
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
});

app.get('/api/ping', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    ok: true,
    service: 'autoreel-express-api',
    adapter: 'vercel-serverless',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
  });
});

app.post('/api/generate-script', async (req: Request, res: Response) => {
  if (!ensureApiKey(res)) return;

  try {
    const body = req.body ?? {};
    const topic = String(body.topic ?? '').trim();
    if (!topic) {
      res.status(400).json({ error: 'Please provide a video topic or prompt.' });
      return;
    }

    const targetAudience = String(body.targetAudience || 'Curious YouTube & social viewers');
    const videoLengthSeconds = Math.max(20, Math.min(300, Number(body.videoLengthSeconds) || 60));
    const style = String(body.style || 'Cinematic');
    const language = String(body.language || 'Hinglish');
    const tone = String(body.tone || 'Engaging storytelling');
    const aspectRatio = String(body.aspectRatio || '16:9');
    const musicPreference = String(body.musicPreference || 'Subtle cinematic underscore');
    const speakerMode = body.speakerMode === 'multi' ? 'multi' : 'single';
    const speakers = Array.isArray(body.speakers) && body.speakers.length > 0
      ? body.speakers.slice(0, 3).map((s: { name?: string }) => String(s?.name || 'Narrator'))
      : ['Narrator'];
    const brandNotes = String(body.brandNotes || '').trim();
    const sceneCount = Math.max(3, Math.min(8, Math.round(videoLengthSeconds / 12)));

    const prompt = [
      `You are an elite AI Video Director, Scriptwriter, and Voiceover Producer for AutoReel Studio (Topic2Video).`,
      `Create a complete, production-ready, scene-by-scene video package for the following brief:`,
      `- Topic: ${topic}`,
      `- Target Audience: ${targetAudience}`,
      `- Total Duration Target: ~${videoLengthSeconds} seconds across ${sceneCount} tightly paced scenes`,
      `- Visual Style: ${style}`,
      `- Language: ${language} ${language === 'Hinglish' ? '(Write natural spoken Hindi mixed with English technical/modern words using Latin script so TTS reads it naturally.)' : language === 'Hindi' ? '(Write natural spoken Hindi in Devanagari script with crisp punctuation for natural pauses.)' : ''}`,
      `- Tone: ${tone}`,
      `- Aspect Ratio: ${aspectRatio}`,
      `- Background Music Direction: ${musicPreference}`,
      `- Speaker Mode: ${speakerMode === 'multi' ? `Multi-speaker dialogue alternating naturally between: ${speakers.join(', ')}` : `Single narrator: ${speakers[0]}`}`,
      brandNotes ? `- Brand / Character Consistency Notes: ${brandNotes}` : '',
      ``,
      `Requirements:`,
      `1. Scene 1 MUST open with an irresistible 3-second visual + spoken hook.`,
      `2. Include natural speaking pauses, emphasis words, and subtle emotional shifts in each scene's narration.`,
      `3. For voice cues, specify emotion tag (e.g., Confident, Curious, Serious, Excited, Empathetic, Calm, Soft) and pause hint.`,
      `4. Write vivid visual descriptions optimized for AI image/video generation, keeping a single cohesive character/world Bible across every scene.`,
      `5. Assign realistic camera motions strictly from: "zoom-in", "pan-right", "zoom-out".`,
      `6. Include SEO metadata (clickable YouTube title, description, 6-8 relevant hashtags) and a thumbnail design concept.`,
    ].filter(Boolean).join('\n');

    const interaction = await getAi().interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'Return only strictly valid JSON adhering to the provided schema. Write natural, human-sounding voiceover scripts—never robotic boilerplate.',
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            title: { type: 'string', description: 'Compelling video title' },
            hookLine: { type: 'string', description: 'Opening 3-second hook line' },
            summary: { type: 'string', description: '1-2 sentence production summary' },
            characterBible: { type: 'string', description: 'Visual consistency guide for recurring subjects, color grade, and lens style' },
            estimatedMusicBpm: { type: 'integer', description: 'Suggested background music BPM' },
            scenes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  index: { type: 'integer' },
                  headline: { type: 'string', description: 'Short 3-5 word scene title' },
                  speaker: { type: 'string', description: 'Speaker name matching provided cast' },
                  durationSec: { type: 'integer', description: 'Scene duration in seconds' },
                  emotion: { type: 'string', description: 'Emotion tag: Confident, Excited, Serious, Empathetic, Calm, Curious, Soft' },
                  pauseCue: { type: 'string', description: 'Delivery cue such as slight breath before key phrase' },
                  narration: { type: 'string', description: 'Natural spoken narration for this scene' },
                  visualPrompt: { type: 'string', description: 'Detailed frame visual prompt keeping style consistency' },
                  cameraMotion: { type: 'string', enum: ['zoom-in', 'pan-right', 'zoom-out'] },
                  transition: { type: 'string', description: 'Transition e.g. Crossfade, Match Cut, Hard Cut, Dip to Black' },
                  emphasisWords: {
                    type: 'array',
                    items: { type: 'string' },
                    description: '2-3 key words to emphasize in captions',
                  },
                },
                required: [
                  'index',
                  'headline',
                  'speaker',
                  'durationSec',
                  'emotion',
                  'pauseCue',
                  'narration',
                  'visualPrompt',
                  'cameraMotion',
                  'transition',
                  'emphasisWords',
                ],
              },
            },
            seo: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                hashtags: { type: 'array', items: { type: 'string' } },
                thumbnailHeadline: { type: 'string', description: 'Short 2-4 word high-contrast thumbnail text' },
                thumbnailConcept: { type: 'string' },
              },
              required: ['title', 'description', 'hashtags', 'thumbnailHeadline', 'thumbnailConcept'],
            },
          },
          required: ['title', 'hookLine', 'summary', 'characterBible', 'estimatedMusicBpm', 'scenes', 'seo'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Gemini returned an empty script response. Please retry.' });
      return;
    }

    const parsed = JSON.parse(raw);
    res.json({ script: parsed });
  } catch (err) {
    const mapped = mapErrorStatus(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/voice-preview', async (req: Request, res: Response) => {
  if (!ensureApiKey(res)) return;

  try {
    const body = req.body ?? {};
    const mode = body.mode === 'multi' ? 'multi' : 'single';
    const language = String(body.language || 'English');
    const bcp47 = LANGUAGE_TO_BCP47[language] || 'en-US';
    const styleDirection = buildVoiceStyleDirection({
      gender: body.gender,
      ageRange: body.ageRange,
      accent: body.accent,
      speakingStyle: body.speakingStyle,
      emotion: body.emotion,
      speed: Number(body.speed ?? 1),
      pitch: Number(body.pitch ?? 0),
      language,
      customPersona: body.customPersona,
    });

    if (mode === 'multi' && Array.isArray(body.lines) && body.lines.length >= 2) {
      const validLines = body.lines
        .slice(0, 6)
        .filter((l: { text?: string }) => typeof l?.text === 'string' && l.text.trim().length > 0);

      if (validLines.length === 0) {
        res.status(400).json({ error: 'Provide at least one dialogue line to preview.' });
        return;
      }

      const uniqueSpeakers = new Map<string, string>();
      const inputBlocks = validLines.map(
        (line: { speaker?: string; text: string; voice?: string; emotion?: string }) => {
          const speakerName = String(line.speaker || 'Host').trim() || 'Host';
          if (!uniqueSpeakers.has(speakerName)) {
            uniqueSpeakers.set(speakerName, sanitizeVoiceName(line.voice));
          }
          return {
            type: 'text' as const,
            text: `${speakerName}: ${line.text.trim().slice(0, 500)}`,
            annotations: [
              {
                type: 'speech_metadata' as const,
                speaker: speakerName,
                style: `${line.emotion ? `${line.emotion}, ` : ''}${styleDirection}`,
              },
            ],
          };
        }
      );

      const speakersConfig = Array.from(uniqueSpeakers.entries()).map(([speaker, voice]) => ({
        speaker,
        voice,
      }));

      const interaction = await getAudioAi().interactions.create({
        model: 'gemini-3.8-flash-tts',
        input: inputBlocks,
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: {
            speakers: speakersConfig,
          },
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: 'TTS model returned no audio data.' });
        return;
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
        modelUsed: 'gemini-3.8-flash-tts',
        styleApplied: styleDirection,
      });
      return;
    }

    const text = String(body.text || '').trim().slice(0, 900);
    if (!text) {
      res.status(400).json({ error: 'Please provide text for the voice preview.' });
      return;
    }

    const voice = sanitizeVoiceName(body.voice);
    const useExpressiveModel =
      Boolean(body.expressive) ||
      text.includes('<breath>') ||
      text.includes('<laugh>') ||
      text.includes('<gasp>') ||
      text.includes('|mhm|') ||
      text.includes('|yeah|');

    const modelName = useExpressiveModel ? 'gemini-3.8-flash-tts' : 'gemini-3.8-flash-lite-tts';

    const interaction = await getAudioAi().interactions.create({
      model: modelName,
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style: styleDirection,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: bcp47,
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'TTS model returned no audio data.' });
      return;
    }

    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
      modelUsed: modelName,
      styleApplied: styleDirection,
    });
  } catch (err) {
    const mapped = mapErrorStatus(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post('/api/enhance-scene', async (req: Request, res: Response) => {
  if (!ensureApiKey(res)) return;

  try {
    const { narration, visualPrompt, instruction, language, emotion } = req.body ?? {};
    if (!narration || !instruction) {
      res.status(400).json({ error: 'Narration and rewrite instruction are required.' });
      return;
    }

    const interaction = await getAi().interactions.create({
      model: 'gemini-helium',
      system_instruction: 'Return valid JSON only with updated narration, emotion, and visualPrompt for a single video scene.',
      input: [
        `Rewrite this single video scene according to the user's direction.`,
        `Language: ${language || 'Hinglish'}`,
        `Current Emotion: ${emotion || 'Confident'}`,
        `Current Narration: ${narration}`,
        `Current Visual Prompt: ${visualPrompt || ''}`,
        `User Direction: ${instruction}`,
      ].join('\n'),
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            narration: { type: 'string' },
            emotion: { type: 'string' },
            pauseCue: { type: 'string' },
            visualPrompt: { type: 'string' },
          },
          required: ['narration', 'emotion', 'pauseCue', 'visualPrompt'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Empty rewrite response.' });
      return;
    }

    res.json(JSON.parse(raw));
  } catch (err) {
    const mapped = mapErrorStatus(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const srcAssetsPath = path.resolve(__dirname, 'src/assets');
    if (fs.existsSync(srcAssetsPath)) {
      app.use('/src/assets', express.static(srcAssetsPath));
    }
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AutoReel Studio server listening on http://localhost:${PORT}`);
  });
}

// Export the Express app for Vercel's serverless function adapter.
export default app;

// Local development only. Vercel imports this module as a serverless function.
if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}
