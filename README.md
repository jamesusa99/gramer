# GRAMER

Grammar-aware multimodal emotion recognition demo for American Sign Language.

## Pipeline

1. **Translate** — upload a signing video → text (`POST /api/translate`)
2. **Face emotion** — facial expression only across four models, each with base vs fine-tuned comparison (`POST /api/face-emotion`)
3. **Face + hands** — fuse facial cues with hand motion (`POST /api/multimodal`)

### Face models

| Model | Modality |
| --- | --- |
| ViT-B-16 | Image (frame sampling) |
| Swin-FER | Image (frame sampling) |
| EmoAffectNet | Video |
| Qwen2.5-VL-3B | Video (vision-language) |

Emotion labels: Neutral, Happiness, Sadness, Surprise, Fear, Disgust, Anger.

All inference routes currently return **deterministic mock** results so the UI and API contract can ship before weights / your translation API are available. Replace the `TODO` stubs in `src/app/api/*/route.ts`.

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) · demo at [/demo](http://localhost:3000/demo).
