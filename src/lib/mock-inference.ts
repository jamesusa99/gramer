import { FACE_MODELS } from "./models";
import {
  EMOTIONS,
  type Emotion,
  type FaceEmotionResponse,
  type MultimodalResponse,
  type TranslateResponse,
  type ModelRunResult,
} from "./types";

/** Deterministic hash so the same filename yields stable mock outputs. */
export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return function rand() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function softmax(logits: number[]): number[] {
  const max = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((v) => v / sum);
}

function scoresFromSeed(
  seed: number,
  peakIndex: number,
  sharpness: number,
): Record<Emotion, number> {
  const rand = mulberry32(seed);
  const logits = EMOTIONS.map((_, i) => {
    const base = rand() * 1.4 - 0.4;
    return i === peakIndex ? base + sharpness : base;
  });
  const probs = softmax(logits);
  return Object.fromEntries(
    EMOTIONS.map((e, i) => [e, Number(probs[i].toFixed(4))]),
  ) as Record<Emotion, number>;
}

function topLabel(scores: Record<Emotion, number>): Emotion {
  return EMOTIONS.reduce((best, e) =>
    scores[e] > scores[best] ? e : best,
  );
}

const SAMPLE_TRANSLATIONS = [
  "How are you feeling today? I hope everything is going well.",
  "I was surprised when I heard the news this morning.",
  "Thank you for meeting with me. I appreciate your time.",
  "I feel a little worried about tomorrow's appointment.",
  "That makes me really happy. Let's celebrate together!",
];

export function mockTranslate(fileName: string, sizeBytes: number): TranslateResponse {
  const seed = hashSeed(`${fileName}:${sizeBytes}:translate`);
  const rand = mulberry32(seed);
  const text = SAMPLE_TRANSLATIONS[Math.floor(rand() * SAMPLE_TRANSLATIONS.length)];
  return {
    mock: true,
    text,
    confidence: Number((0.72 + rand() * 0.24).toFixed(3)),
    durationSec: Number((4 + rand() * 18).toFixed(1)),
  };
}

export function mockFaceEmotion(
  fileName: string,
  sizeBytes: number,
): FaceEmotionResponse {
  const seed = hashSeed(`${fileName}:${sizeBytes}:face`);
  const rand = mulberry32(seed);
  const truePeak = Math.floor(rand() * EMOTIONS.length);
  const frameCount = 8 + Math.floor(rand() * 16);

  const results: ModelRunResult[] = [];

  for (const model of FACE_MODELS) {
    const modelSeed = hashSeed(`${seed}:${model.id}`);
    const modelRand = mulberry32(modelSeed);

    // Base models are noisier; fine-tuned peak closer to the "true" class.
    const basePeak =
      modelRand() > 0.55
        ? truePeak
        : Math.floor(modelRand() * EMOTIONS.length);
    const baseScores = scoresFromSeed(modelSeed, basePeak, 1.6 + modelRand());
    const ftScores = scoresFromSeed(
      modelSeed + 97,
      truePeak,
      2.8 + modelRand() * 1.4,
    );

    results.push({
      modelId: model.id,
      variant: "base",
      label: topLabel(baseScores),
      scores: baseScores,
      latencyMs: Math.round(180 + modelRand() * 420),
    });
    results.push({
      modelId: model.id,
      variant: "finetuned",
      label: topLabel(ftScores),
      scores: ftScores,
      latencyMs: Math.round(200 + modelRand() * 480),
    });
  }

  return { mock: true, frameCount, results };
}

export function mockMultimodal(
  fileName: string,
  sizeBytes: number,
): MultimodalResponse {
  const seed = hashSeed(`${fileName}:${sizeBytes}:mm`);
  const rand = mulberry32(seed);
  const peak = Math.floor(rand() * EMOTIONS.length);
  const scores = scoresFromSeed(seed, peak, 3.2 + rand());
  const face = Number((0.45 + rand() * 0.25).toFixed(2));
  const hand = Number((1 - face).toFixed(2));
  const label = topLabel(scores);

  return {
    mock: true,
    label,
    scores,
    contributions: { face, hand },
    rationale: `Facial cues leaned toward ${label.toLowerCase()}, while hand tempo and trajectory reinforced the same affective pattern (face ${Math.round(face * 100)}% · hands ${Math.round(hand * 100)}%).`,
    latencyMs: Math.round(420 + rand() * 560),
  };
}
