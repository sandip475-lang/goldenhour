import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const SCENE_SYSTEM_PROMPT =
  "You are an assistant for a bystander at a road accident. From the image, return JSON only: {vehicles: string[], visible_hazards: string[] (fire, smoke, fuel leak, traffic, water, none), approximate_people_visible: number|'unknown', notes_for_operator: string (max 25 words, factual description only)}. Never diagnose injuries. Never give medical advice. If unsure, say 'unknown'.";

function getGeminiClient(): GoogleGenAI | null {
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

function parseDataUrl(input: string): { mimeType: string; data: string } | null {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/i.exec(input.trim());
  if (!match) return null;
  const mimeType = match[1].toLowerCase();
  if (!ALLOWED_IMAGE_MIME_TYPES.has(mimeType)) return null;
  return { mimeType, data: match[2] };
}

function sanitizeSceneResult(raw: unknown): {
  vehicles: string[];
  visible_hazards: string[];
  approximate_people_visible: number | 'unknown';
  notes_for_operator: string;
} {
  const obj = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const vehicles = Array.isArray(obj.vehicles)
    ? obj.vehicles.filter((v): v is string => typeof v === 'string').slice(0, 8)
    : [];

  const allowedHazards = new Set(['fire', 'smoke', 'fuel leak', 'traffic', 'water', 'none']);
  const visible_hazards = Array.isArray(obj.visible_hazards)
    ? obj.visible_hazards
        .filter((h): h is string => typeof h === 'string')
        .map((h) => h.toLowerCase().trim())
        .filter((h) => allowedHazards.has(h))
        .slice(0, 6)
    : [];

  let approximate_people_visible: number | 'unknown' = 'unknown';
  if (typeof obj.approximate_people_visible === 'number' && Number.isFinite(obj.approximate_people_visible)) {
    approximate_people_visible = Math.max(0, Math.min(50, Math.round(obj.approximate_people_visible)));
  } else if (typeof obj.approximate_people_visible === 'string') {
    const parsedNum = Number(obj.approximate_people_visible);
    if (Number.isFinite(parsedNum) && obj.approximate_people_visible.trim() !== '') {
      approximate_people_visible = Math.max(0, Math.min(50, Math.round(parsedNum)));
    }
  }

  const rawNotes = typeof obj.notes_for_operator === 'string' ? obj.notes_for_operator.trim() : '';
  const words = rawNotes.split(/\s+/).filter(Boolean).slice(0, 25);
  const notes_for_operator = words.length > 0 ? words.join(' ') : 'Scene photo attached for operator review.';

  return {
    vehicles,
    visible_hazards: visible_hazards.length > 0 ? visible_hazards : ['none'],
    approximate_people_visible,
    notes_for_operator,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/scene', async (req, res) => {
    try {
      const { image } = req.body as { image?: unknown };
      if (typeof image !== 'string' || image.length === 0 || image.length > 8_000_000) {
        res.status(400).json({ error: 'Valid base64 image data URL is required (max ~6MB).' });
        return;
      }

      const parsed = parseDataUrl(image);
      if (!parsed) {
        res.status(400).json({ error: 'Unsupported image format. Please use JPEG, PNG, or WebP.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Scene AI is unavailable right now. You can still save the photo and pick hazards manually.',
        });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: parsed.mimeType,
                data: parsed.data,
              },
            },
            {
              text: 'Analyze this road scene photo and return the factual JSON object only.',
            },
          ],
        },
        config: {
          systemInstruction: SCENE_SYSTEM_PROMPT,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              vehicles: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              visible_hazards: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              approximate_people_visible: {
                type: Type.STRING,
              },
              notes_for_operator: {
                type: Type.STRING,
              },
            },
            required: ['vehicles', 'visible_hazards', 'approximate_people_visible', 'notes_for_operator'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Empty response from scene analysis model.' });
        return;
      }

      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(rawText);
      } catch {
        res.status(502).json({ error: 'Invalid JSON returned from scene analysis model.' });
        return;
      }

      const result = sanitizeSceneResult(parsedJson);
      res.json({ result });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Scene analysis failed';
      console.error('[/api/scene] Error:', message);
      res.status(500).json({ error: 'Unable to analyze photo right now. Please select hazards manually.' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GoldenHour server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
