"use client";

// GGDN-v4 live demo. Plays a training clip and shows, frame by frame, how likely the face is showing a grammar
// marker, next to the model's emotion result. Results are precomputed (public/demo/ggdn_*.json).
// Videos are opened from the presenter's own computer and are never uploaded or hosted.

import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import s from "./GgdnDemo.module.css";

type Clip = {
  id: string;
  video: string;
  truth: string | null;
  pred: string;
  probs: number[];
  markers: string[];
  markerSource: "text" | "gold";
  gram: number[];
  weight: number[];
  gold?: number[];
};

const EMOTIONS = ["anger", "disgust", "fear", "joy", "sadness", "surprise", "neutral"];
const DATASETS = [
  { key: "ejsl", label: "eJSL", sub: "Japanese Sign Language" },
  { key: "emosign", label: "EmoSign", sub: "American Sign Language" },
] as const;
type DatasetKey = (typeof DATASETS)[number]["key"];

const MARKER_LABEL: Record<string, string> = {
  yn_question: "Yes/no question",
  wh_question: "Wh- question",
  negation: "Negation",
  conditional: "Conditional",
  topic: "Topic",
  relative: "Relative clause",
  affirmative: "Affirmative",
  emphasis: "Emphasis",
  doubt_question: "Doubt question",
  rhetorical_question: "Rhetorical question",
  role_shift: "Role shift",
};
const FPS = 25;
const cap = (x: string) => (x === "joy" ? "Happiness" : x[0].toUpperCase() + x.slice(1)); // same labels as the rest of the site
const signer = (c: Clip) => (c.id.startsWith("ejsl_s1") ? "Signer 1" : c.id.startsWith("ejsl_s2") ? "Signer 2" : "");

export default function GgdnDemo() {
  const [ds, setDs] = useState<DatasetKey>("ejsl");
  const [data, setData] = useState<Partial<Record<DatasetKey, Clip[]>>>({});
  const [error, setError] = useState("");
  const [emotion, setEmotion] = useState("all");
  const [result, setResult] = useState("all");
  const [query, setQuery] = useState("");
  const [clipId, setClipId] = useState<string | null>(null);
  const [files, setFiles] = useState<Map<string, File>>(new Map());
  const [frac, setFrac] = useState(0); // playback position, 0..1
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  // load the results of one dataset
  useEffect(() => {
    if (data[ds]) return;
    fetch(`/demo/ggdn_${ds}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j) => setData((d) => ({ ...d, [ds]: j.clips as Clip[] })))
      .catch(() => setError("Could not load the demo results."));
  }, [ds, data]);

  const clips = data[ds] ?? [];
  const shown = useMemo(
    () =>
      clips.filter(
        (c) =>
          (emotion === "all" || c.truth === emotion) &&
          (result === "all" || (result === "right") === (c.truth === c.pred)) &&
          (!query || c.video.toLowerCase().includes(query.toLowerCase())),
      ),
    [clips, emotion, result, query],
  );
  const clip = clips.find((c) => c.id === clipId) ?? shown[0] ?? null;

  // local video for the selected clip
  const file = clip ? files.get(clip.video.toLowerCase()) : undefined;
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
  useEffect(() => {
    setFrac(0);
    setPlaying(false);
  }, [clip?.id]);

  // follow the video (or a simulated clock when no video is loaded)
  useEffect(() => {
    if (!playing || !clip) return;
    let raf = 0;
    const start = performance.now() - frac * (clip.gram.length / FPS) * 1000;
    const tick = (now: number) => {
      const v = videoRef.current;
      let f: number;
      if (v && url) {
        f = v.duration ? v.currentTime / v.duration : 0;
        if (v.ended) setPlaying(false);
      } else {
        f = (now - start) / ((clip.gram.length / FPS) * 1000);
        if (f >= 1) {
          f = 1;
          setPlaying(false);
        }
      }
      setFrac(f);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, clip, url]);

  const seek = (f: number) => {
    const v = videoRef.current;
    if (v && url && v.duration) v.currentTime = f * v.duration;
    setFrac(f);
  };
  const togglePlay = () => {
    const v = videoRef.current;
    if (v && url) {
      if (v.paused) {
        if (v.ended) v.currentTime = 0;
        void v.play();
      } else v.pause();
      return;
    }
    if (!playing && frac >= 1) setFrac(0);
    setPlaying((p) => !p);
  };

  // Add the chosen videos, matched to clips by file name. With `forClip`, a single file is used for that clip whatever its name.
  const onFiles = (e: ChangeEvent<HTMLInputElement>, forClip?: Clip) => {
    const m = new Map(files);
    const picked = Array.from(e.target.files ?? []);
    if (forClip && picked[0]) m.set(forClip.video.toLowerCase(), picked[0]);
    else for (const f of picked) m.set(f.name.toLowerCase(), f);
    setFiles(m);
    e.target.value = "";
  };

  const n = clip?.gram.length ?? 1;
  const k = Math.min(n - 1, Math.max(0, Math.round(frac * (n - 1))));
  const g = clip ? clip.gram[k] : 0;
  const w = clip ? clip.weight[k] / 100 : 1;
  const isGram = g >= 50;
  const matched = clips.filter((c) => files.has(c.video.toLowerCase())).length;

  return (
    <section className={s.wrap} aria-labelledby="ggdn-title">
      <p className={s.eyebrow}>GGDN-v4 · grammar-gated emotion model</p>
      <h2 id="ggdn-title" className={`font-display ${s.h2}`}>
        Is the face speaking or feeling?
      </h2>
      <p className={s.lead}>
        Pick a clip and press play. Frame by frame, the model estimates whether the face is showing a grammar marker,
        and gives those frames less weight when it decides the emotion.
      </p>

      <div className={s.bar}>
        <div className={s.seg} role="group" aria-label="Dataset">
          {DATASETS.map((d) => (
            <button key={d.key} type="button" aria-pressed={ds === d.key} onClick={() => { setDs(d.key); setClipId(null); }}>
              {d.label}
              <small>{d.sub}</small>
            </button>
          ))}
        </div>
        <label className={s.load}>
          Choose video files
          <input type="file" multiple accept="video/*,.mp4,.mov,.webm" onChange={(e) => onFiles(e)} />
        </label>
        <span className={s.hint}>
          {files.size
            ? `${matched} of ${clips.length} clips have a video`
            : "Pick only the clips you want to show. Videos play in your browser and are never uploaded."}
        </span>
      </div>

      {error && <p className={s.error}>{error}</p>}

      <div className={s.grid}>
        <aside className={s.picker}>
          <div className={s.filters}>
            <select value={emotion} onChange={(e) => setEmotion(e.target.value)} aria-label="True emotion">
              <option value="all">All emotions</option>
              {EMOTIONS.map((x) => (
                <option key={x} value={x}>{cap(x)}</option>
              ))}
            </select>
            <select value={result} onChange={(e) => setResult(e.target.value)} aria-label="Result">
              <option value="all">All results</option>
              <option value="right">Correct</option>
              <option value="wrong">Wrong</option>
            </select>
            <input type="search" placeholder="Search file name" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search file name" />
          </div>
          <p className={s.count}>
            {shown.length} clips · {shown.length ? Math.round((100 * shown.filter((c) => c.truth === c.pred).length) / shown.length) : 0}% correct
          </p>
          <ul className={s.list}>
            {shown.slice(0, 300).map((c) => (
              <li key={c.id}>
                <button type="button" aria-current={c.id === clip?.id} onClick={() => setClipId(c.id)}>
                  <span className={s.file}>
                    {c.video}
                    {files.has(c.video.toLowerCase()) && <i title="Video loaded"> ●</i>}
                  </span>
                  <span className={s.meta}>
                    {c.truth ? cap(c.truth) : "?"} → {cap(c.pred)}
                    <b className={c.truth === c.pred ? s.ok : s.no}>{c.truth === c.pred ? "✓" : "✗"}</b>
                  </span>
                </button>
              </li>
            ))}
            {shown.length > 300 && <li className={s.more}>Showing 300 of {shown.length}. Use the filters to narrow down.</li>}
          </ul>
        </aside>

        {clip ? (
          <div className={s.main}>
            <div className={s.stage}>
              <div className={s.video}>
                {url ? (
                  <video
                    ref={videoRef}
                    src={url}
                    muted
                    playsInline
                    onPlay={() => setPlaying(true)}
                    onPause={() => setPlaying(false)}
                    onClick={togglePlay}
                  />
                ) : (
                  <div className={s.novideo}>
                    <strong>{clip.video}</strong>
                    <span>Video not loaded. Results still play on the timeline.</span>
                    <label className={s.load}>
                      Choose this clip&apos;s video
                      <input type="file" accept="video/*,.mp4,.mov,.webm" onChange={(e) => onFiles(e, clip)} />
                    </label>
                  </div>
                )}
                <div className={`${s.badge} ${isGram ? s.badgeGram : s.badgeEmo}`} aria-live="polite">
                  {isGram ? "Grammar marker" : "Emotion"} · {g}%
                </div>
              </div>

              <div className={s.live}>
                <h3>This frame</h3>
                <p className={s.big}>
                  {g}%<span>chance of a grammar marker</span>
                </p>
                <div className={s.meter} aria-hidden="true">
                  <i style={{ width: `${g}%` }} />
                </div>
                <p className={s.small}>
                  Counts <b>{w.toFixed(2)}×</b> an average frame toward the emotion.
                </p>

                <h3>Emotion for the clip</h3>
                <ul className={s.emos}>
                  {EMOTIONS.map((e, i) => (
                    <li key={e} className={e === clip.pred ? s.top : undefined}>
                      <span>
                        {cap(e)}
                        {e === clip.truth && <em>true</em>}
                      </span>
                      <i style={{ width: `${clip.probs[i] * 100}%` }} />
                      <b>{Math.round(clip.probs[i] * 100)}%</b>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className={s.controls}>
              <button type="button" className={s.play} onClick={togglePlay}>
                {playing ? "Pause" : "Play"}
              </button>
              <span className={s.time}>
                frame {k + 1} / {n}
              </span>
              <span className={s.signer}>{signer(clip)}</span>
            </div>

            <Timeline clip={clip} frac={frac} onSeek={seek} />

            <div className={s.markers}>
              <span>{clip.markerSource === "gold" ? "Grammar markers (Deaf annotators):" : "Grammar markers in the sentence (from its text):"}</span>
              {clip.markers.length ? clip.markers.map((m) => <b key={m}>{MARKER_LABEL[m] ?? m}</b>) : <em>none</em>}
            </div>
          </div>
        ) : (
          <div className={s.main}>
            <p className={s.hint}>{clips.length ? "No clip matches the filters." : "Loading…"}</p>
          </div>
        )}
      </div>

      <p className={s.foot}>
        Every clip is scored by a model that never saw that sentence (eJSL) or that clip (EmoSign) during training
        (5-fold cross-validation, seed 0). Overall accuracy: eJSL 69.4%, EmoSign 37.3%. The emotion is one result for the
        whole clip; the grammar chance changes frame by frame.
      </p>
    </section>
  );
}

function Timeline({ clip, frac, onSeek }: { clip: Clip; frac: number; onSeek: (f: number) => void }) {
  const W = 600, H = 120, n = clip.gram.length;
  const x = (i: number) => (n > 1 ? (i / (n - 1)) * W : 0);
  const y = (v: number) => H - (v / 100) * H;
  const line = clip.gram.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const gold: [number, number][] = [];
  clip.gold?.forEach((v, i) => {
    if (v && (!i || !clip.gold![i - 1])) gold.push([i, i]);
    if (v) gold[gold.length - 1][1] = i;
  });
  const click = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    onSeek(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
  };
  return (
    <figure className={s.timeline}>
      <figcaption>
        Chance of a grammar marker, per frame
        <span className={s.key}>
          <i className={s.keyLine} /> model
          {clip.gold && (
            <>
              <i className={s.keyGold} /> marked by annotators
            </>
          )}
          <i className={s.keyDash} /> 50%
        </span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" onClick={click} role="slider" aria-label="Timeline" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(frac * 100)}>
        {gold.map(([a, b]) => (
          <rect key={a} x={x(a)} width={Math.max(2, x(b) - x(a))} y={0} height={H} className={s.gold} />
        ))}
        <line x1={0} x2={W} y1={y(50)} y2={y(50)} className={s.half} />
        <path d={`${line}L${W},${H}L0,${H}Z`} className={s.area} />
        <path d={line} className={s.line} />
        <line x1={frac * W} x2={frac * W} y1={0} y2={H} className={s.head} />
      </svg>
      <div className={s.axis}>
        <span>start</span>
        <span>end</span>
      </div>
    </figure>
  );
}
