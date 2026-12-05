"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

export function VideoUploader({
  file,
  onFile,
}: {
  file: File | null;
  onFile: (file: File | null) => void;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const accept = useCallback(
    (next: File | null) => {
      if (!next) {
        onFile(null);
        return;
      }
      if (!next.type.startsWith("video/")) {
        alert("Please upload a video file.");
        return;
      }
      onFile(next);
    },
    [onFile],
  );

  return (
    <div className="space-y-4">
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          accept(e.dataTransfer.files?.[0] ?? null);
        }}
        className={`block cursor-pointer border border-dashed px-6 py-10 transition-colors ${
          dragging
            ? "border-teal bg-[var(--glow)]"
            : "border-line bg-white/60 hover:border-teal/60"
        }`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="video/*"
          className="sr-only"
          onChange={(e) => accept(e.target.files?.[0] ?? null)}
        />
        <div className="text-center">
          <p className="font-display text-lg text-ink">Upload a sign language video</p>
          <p className="mt-2 text-sm text-ink-soft">
            Drag and drop, or click to browse. MP4 / WebM / MOV.
          </p>
          {file ? (
            <p className="mt-4 font-mono text-xs text-teal">
              {file.name} · {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          ) : null}
        </div>
      </label>

      {previewUrl ? (
        <div className="overflow-hidden border border-line bg-ink">
          <video
            key={previewUrl}
            src={previewUrl}
            controls
            className="aspect-video max-h-[360px] w-full object-contain"
          />
        </div>
      ) : null}

      {file ? (
        <button
          type="button"
          onClick={() => {
            if (inputRef.current) inputRef.current.value = "";
            onFile(null);
          }}
          className="text-sm text-ink-soft underline-offset-2 hover:text-teal hover:underline"
        >
          Clear video
        </button>
      ) : null}
    </div>
  );
}
