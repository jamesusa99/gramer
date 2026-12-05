"use client";

import { EMOTIONS, type Emotion } from "@/lib/types";

const accentByEmotion: Record<Emotion, string> = {
  Neutral: "#6b7c86",
  Happiness: "#c9853a",
  Sadness: "#3d6f8c",
  Surprise: "#0f7c7c",
  Fear: "#6a5a8a",
  Disgust: "#5f7a4a",
  Anger: "#a34b45",
};

export function EmotionBars({
  scores,
  emphasize,
}: {
  scores: Record<Emotion, number>;
  emphasize?: Emotion;
}) {
  const max = Math.max(...EMOTIONS.map((e) => scores[e]));

  return (
    <ul className="space-y-2.5">
      {EMOTIONS.map((emotion, index) => {
        const value = scores[emotion];
        const pct = Math.round(value * 1000) / 10;
        const isTop = emotion === emphasize || value === max;
        return (
          <li key={emotion} className="grid grid-cols-[7.5rem_1fr_2.6rem] items-center gap-3">
            <span
              className={`text-sm ${isTop ? "font-semibold text-ink" : "text-ink-soft"}`}
            >
              {emotion}
            </span>
            <div className="h-2 overflow-hidden rounded-sm bg-mist">
              <div
                className="animate-bar h-full rounded-sm"
                style={{
                  width: `${Math.max(pct, 1.5)}%`,
                  background: accentByEmotion[emotion],
                  animationDelay: `${index * 40}ms`,
                  opacity: isTop ? 1 : 0.72,
                }}
              />
            </div>
            <span className="text-right font-mono text-xs text-ink-soft">
              {pct.toFixed(1)}%
            </span>
          </li>
        );
      })}
    </ul>
  );
}
