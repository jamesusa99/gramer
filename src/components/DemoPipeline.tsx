"use client";

import { useMemo, useState } from "react";
import { FACE_MODELS } from "@/lib/models";
import type {
  FaceEmotionResponse,
  MultimodalResponse,
  TranslateResponse,
} from "@/lib/types";
import { EmotionBars } from "./EmotionBars";
import { VideoUploader } from "./VideoUploader";

type StepId = "translate" | "face" | "multimodal";

const STEPS: { id: StepId; title: string; blurb: string }[] = [
  {
    id: "translate",
    title: "1 · Translate",
    blurb: "ASL video → text (your translation API, mocked for now).",
  },
  {
    id: "face",
    title: "2 · Face emotion",
    blurb: "Facial expression only · 4 models · base vs fine-tuned.",
  },
  {
    id: "multimodal",
    title: "3 · Face + hands",
    blurb: "Fuse facial cues with hand motion into one emotion label.",
  },
];

async function postVideo<T>(endpoint: string, file: File): Promise<T> {
  const form = new FormData();
  form.append("video", file);
  const res = await fetch(endpoint, { method: "POST", body: form });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export function DemoPipeline() {
  const [file, setFile] = useState<File | null>(null);
  const [step, setStep] = useState<StepId>("translate");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [translate, setTranslate] = useState<TranslateResponse | null>(null);
  const [face, setFace] = useState<FaceEmotionResponse | null>(null);
  const [multimodal, setMultimodal] = useState<MultimodalResponse | null>(null);

  const faceByModel = useMemo(() => {
    if (!face) return [];
    return FACE_MODELS.map((model) => {
      const base = face.results.find(
        (r) => r.modelId === model.id && r.variant === "base",
      );
      const finetuned = face.results.find(
        (r) => r.modelId === model.id && r.variant === "finetuned",
      );
      return { model, base, finetuned };
    });
  }, [face]);

  const resetResults = () => {
    setTranslate(null);
    setFace(null);
    setMultimodal(null);
    setError(null);
  };

  const runStep = async (target: StepId) => {
    if (!file) {
      setError("Upload a video first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (target === "translate") {
        setTranslate(await postVideo<TranslateResponse>("/api/translate", file));
      } else if (target === "face") {
        setFace(await postVideo<FaceEmotionResponse>("/api/face-emotion", file));
      } else {
        setMultimodal(
          await postVideo<MultimodalResponse>("/api/multimodal", file),
        );
      }
      setStep(target);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const runAll = async () => {
    if (!file) {
      setError("Upload a video first.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const [t, f, m] = await Promise.all([
        postVideo<TranslateResponse>("/api/translate", file),
        postVideo<FaceEmotionResponse>("/api/face-emotion", file),
        postVideo<MultimodalResponse>("/api/multimodal", file),
      ]);
      setTranslate(t);
      setFace(f);
      setMultimodal(m);
      setStep("face");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-10">
      <section className="border border-line bg-white/70 p-5 sm:p-7">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-teal">
              Live demo
            </p>
            <h1 className="mt-2 font-display text-3xl tracking-tight text-ink sm:text-4xl">
              Analyze one signing video
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
              Upload once, then run translation, facial emotion (four models with
              fine-tune comparison), and multimodal face+hand recognition. All
              endpoints are mockable and ready to swap for real weights.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!file || busy}
              onClick={() => void runAll()}
              className="rounded-md bg-teal px-4 py-2.5 text-sm font-medium text-white transition enabled:hover:bg-teal-deep disabled:cursor-not-allowed disabled:opacity-45"
            >
              {busy ? "Running…" : "Run full pipeline"}
            </button>
          </div>
        </div>

        <VideoUploader
          file={file}
          onFile={(next) => {
            setFile(next);
            resetResults();
          }}
        />

        {error ? (
          <p className="mt-4 border border-[#a34b45]/30 bg-[#a34b45]/8 px-3 py-2 text-sm text-[#7a322e]">
            {error}
          </p>
        ) : null}
      </section>

      <div className="flex flex-wrap gap-2">
        {STEPS.map((item) => {
          const active = step === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setStep(item.id)}
              className={`rounded-md border px-3.5 py-2 text-left text-sm transition ${
                active
                  ? "border-teal bg-teal text-white"
                  : "border-line bg-white/70 text-ink-soft hover:border-teal/50 hover:text-ink"
              }`}
            >
              <span className="block font-medium">{item.title}</span>
              <span className={`mt-0.5 block text-xs ${active ? "text-white/80" : ""}`}>
                {item.blurb}
              </span>
            </button>
          );
        })}
      </div>

      {step === "translate" ? (
        <section className="animate-rise border border-line bg-white/70 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-ink">Sign → text</h2>
              <p className="mt-1 text-sm text-ink-soft">
                Hook: <code className="font-mono text-xs">POST /api/translate</code>
              </p>
            </div>
            <button
              type="button"
              disabled={!file || busy}
              onClick={() => void runStep("translate")}
              className="rounded-md border border-line bg-mist px-4 py-2 text-sm font-medium text-ink transition enabled:hover:border-teal enabled:hover:text-teal disabled:opacity-45"
            >
              Run translation
            </button>
          </div>

          {translate ? (
            <div className="mt-6 space-y-4">
              <p className="text-lg leading-relaxed text-ink">{translate.text}</p>
              <div className="flex flex-wrap gap-4 font-mono text-xs text-ink-soft">
                <span>confidence {Math.round(translate.confidence * 100)}%</span>
                <span>~{translate.durationSec}s clip</span>
                <span className="text-amber">mock output</span>
              </div>
            </div>
          ) : (
            <EmptyHint text="Run translation to see ASL gloss / sentence output." />
          )}
        </section>
      ) : null}

      {step === "face" ? (
        <section className="animate-rise space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-white/70 p-5 sm:p-7">
            <div>
              <h2 className="font-display text-2xl text-ink">
                Facial expression emotion
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                Image models sample frames · video models consume the clip · compare
                base vs fine-tuned. Hook:{" "}
                <code className="font-mono text-xs">POST /api/face-emotion</code>
              </p>
              {face ? (
                <p className="mt-2 font-mono text-xs text-teal">
                  sampled / processed frames ≈ {face.frameCount} · mock
                </p>
              ) : null}
            </div>
            <button
              type="button"
              disabled={!file || busy}
              onClick={() => void runStep("face")}
              className="rounded-md border border-line bg-mist px-4 py-2 text-sm font-medium text-ink transition enabled:hover:border-teal enabled:hover:text-teal disabled:opacity-45"
            >
              Run face models
            </button>
          </div>

          {face ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {faceByModel.map(({ model, base, finetuned }) => (
                <article
                  key={model.id}
                  className="animate-rise border border-line bg-white/80 p-4 sm:p-5"
                >
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl text-ink">{model.name}</h3>
                      <p className="mt-1 text-xs uppercase tracking-[0.14em] text-teal">
                        {model.modalityLabel}
                      </p>
                      <p className="mt-2 text-sm text-ink-soft">{model.description}</p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {base ? (
                      <div className="border border-line/80 bg-mist/50 p-3">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-ink">Base</p>
                          <p className="font-mono text-[11px] text-ink-soft">
                            {base.latencyMs} ms · {base.label}
                          </p>
                        </div>
                        <EmotionBars scores={base.scores} emphasize={base.label} />
                      </div>
                    ) : null}
                    {finetuned ? (
                      <div className="border border-teal/30 bg-[var(--glow)] p-3">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-teal-deep">
                            Fine-tuned
                          </p>
                          <p className="font-mono text-[11px] text-ink-soft">
                            {finetuned.latencyMs} ms · {finetuned.label}
                          </p>
                        </div>
                        <EmotionBars
                          scores={finetuned.scores}
                          emphasize={finetuned.label}
                        />
                      </div>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="border border-line bg-white/70 p-5">
              <EmptyHint text="Run face models to compare base and fine-tuned predictions." />
            </div>
          )}
        </section>
      ) : null}

      {step === "multimodal" ? (
        <section className="animate-rise border border-line bg-white/70 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-ink">
                Face + hand emotion
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                Combines facial expression with hand motion cues. Hook:{" "}
                <code className="font-mono text-xs">POST /api/multimodal</code>
              </p>
            </div>
            <button
              type="button"
              disabled={!file || busy}
              onClick={() => void runStep("multimodal")}
              className="rounded-md border border-line bg-mist px-4 py-2 text-sm font-medium text-ink transition enabled:hover:border-teal enabled:hover:text-teal disabled:opacity-45"
            >
              Run multimodal
            </button>
          </div>

          {multimodal ? (
            <div className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-teal">
                  Predicted emotion
                </p>
                <p className="mt-2 font-display text-4xl text-ink">
                  {multimodal.label}
                </p>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft">
                  {multimodal.rationale}
                </p>
                <div className="mt-5 flex flex-wrap gap-3 font-mono text-xs text-ink-soft">
                  <span>{multimodal.latencyMs} ms</span>
                  <span className="text-amber">mock output</span>
                </div>
              </div>
              <div className="space-y-5">
                <EmotionBars
                  scores={multimodal.scores}
                  emphasize={multimodal.label}
                />
                <div className="grid grid-cols-2 gap-3">
                  <Contribution
                    label="Face"
                    value={multimodal.contributions.face}
                  />
                  <Contribution
                    label="Hands"
                    value={multimodal.contributions.hand}
                  />
                </div>
              </div>
            </div>
          ) : (
            <EmptyHint text="Run multimodal fusion to see the combined emotion label." />
          )}
        </section>
      ) : null}
    </div>
  );
}

function EmptyHint({ text }: { text: string }) {
  return (
    <p className="mt-6 border border-dashed border-line px-4 py-8 text-center text-sm text-ink-soft">
      {text}
    </p>
  );
}

function Contribution({ label, value }: { label: string; value: number }) {
  return (
    <div className="border border-line bg-mist/60 p-3">
      <p className="text-xs uppercase tracking-[0.14em] text-ink-soft">{label}</p>
      <p className="mt-1 font-display text-2xl text-ink">
        {Math.round(value * 100)}%
      </p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-sm bg-white">
        <div
          className="animate-bar h-full bg-teal"
          style={{ width: `${value * 100}%` }}
        />
      </div>
    </div>
  );
}
