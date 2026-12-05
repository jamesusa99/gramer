import type { FaceModelDef } from "./types";

/** Two frame-based image models + two video-native models. */
export const FACE_MODELS: FaceModelDef[] = [
  {
    id: "vit-b-16",
    name: "ViT-B-16",
    modality: "image",
    modalityLabel: "Image · frame sampling",
    description:
      "Vision Transformer (Base/16). Samples keyframes, classifies each face crop, then aggregates.",
  },
  {
    id: "swin-fer",
    name: "Swin-FER",
    modality: "image",
    modalityLabel: "Image · frame sampling",
    description:
      "Swin Transformer fine-tuned for facial expression recognition on sampled frames.",
  },
  {
    id: "emo-affectnet",
    name: "EmoAffectNet",
    modality: "video",
    modalityLabel: "Video · temporal",
    description:
      "AffectNet-oriented expression network run over short video clips with temporal pooling.",
  },
  {
    id: "qwen25-vl-3b",
    name: "Qwen2.5-VL-3B",
    modality: "video",
    modalityLabel: "Video · vision-language",
    description:
      "Multimodal VLM that consumes video frames directly and maps expressions to emotion labels.",
  },
];

export function getFaceModel(id: string): FaceModelDef | undefined {
  return FACE_MODELS.find((m) => m.id === id);
}
