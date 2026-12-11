import { SceneAnalysisResult } from '../types/goldenhour';

export const DEMO_SCENE_ANALYSIS: SceneAnalysisResult = {
  vehicles: ['motorcycle', 'sedan'],
  visible_hazards: ['fuel leak', 'traffic'],
  approximate_people_visible: 2,
  notes_for_operator: 'Two vehicles near road shoulder with visible fluid spill and active highway traffic nearby.',
};

function validateAnalysisShape(raw: unknown): SceneAnalysisResult | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.vehicles) || !Array.isArray(obj.visible_hazards)) return null;
  if (typeof obj.notes_for_operator !== 'string') return null;

  const people =
    typeof obj.approximate_people_visible === 'number' || obj.approximate_people_visible === 'unknown'
      ? obj.approximate_people_visible
      : 'unknown';

  return {
    vehicles: obj.vehicles.filter((v): v is string => typeof v === 'string'),
    visible_hazards: obj.visible_hazards.filter((h): h is string => typeof h === 'string'),
    approximate_people_visible: people,
    notes_for_operator: obj.notes_for_operator,
  };
}

export async function analyzeScenePhoto(
  imageDataUrl: string,
  demoMode: boolean
): Promise<SceneAnalysisResult> {
  if (demoMode) {
    await new Promise((resolve) => setTimeout(resolve, 650));
    return DEMO_SCENE_ANALYSIS;
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch('/api/scene', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageDataUrl }),
      signal: controller.signal,
    });
    window.clearTimeout(timeoutId);

    const payload = (await res.json()) as { result?: unknown; error?: string };
    if (!res.ok) {
      throw new Error(payload.error || 'Scene analysis unavailable');
    }

    const validated = validateAnalysisShape(payload.result);
    if (!validated) {
      throw new Error('Unexpected response format from scene analyzer');
    }
    return validated;
  } catch (err) {
    window.clearTimeout(timeoutId);
    throw err instanceof Error ? err : new Error('Scene analysis failed');
  }
}
