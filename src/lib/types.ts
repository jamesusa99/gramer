export const EMOTIONS = [
  "Neutral",
  "Happiness",
  "Sadness",
  "Surprise",
  "Fear",
  "Disgust",
  "Anger",
] as const;

export type Emotion = (typeof EMOTIONS)[number];

export type ModelModality = "image" | "video";

export type ModelVariant = "base" | "finetuned";

export type FaceModelId =
  | "emo-affectnet"
  | "qwen25-vl-3b"
  | "vit-b-16"
  | "swin-fer";

export interface FaceModelDef {
  id: FaceModelId;
  name: string;
  modality: ModelModality;
  modalityLabel: string;
  description: string;
}

export interface EmotionScores {
  label: Emotion;
  scores: Record<Emotion, number>;
}

export interface ModelRunResult extends EmotionScores {
  modelId: FaceModelId;
  variant: ModelVariant;
  latencyMs: number;
}

export interface FaceEmotionResponse {
  mock: true;
  frameCount: number;
  results: ModelRunResult[];
}

export interface TranslateResponse {
  mock: true;
  text: string;
  confidence: number;
  durationSec: number;
}

export interface MultimodalResponse {
  mock: true;
  label: Emotion;
  scores: Record<Emotion, number>;
  contributions: {
    face: number;
    hand: number;
  };
  rationale: string;
  latencyMs: number;
}
