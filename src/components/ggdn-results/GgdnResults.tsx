"use client";

import { useState } from "react";
import { v4, v41, type Protocol, type Row } from "@/data/ggdn";
import s from "./GgdnResults.module.css";

const METRICS = [
  { key: "macroF1", label: "Macro-F1", hint: "higher is better" },
  { key: "gfer", label: "Grammar-induced false emotions", hint: "lower is better" },
] as const;
type MetricKey = (typeof METRICS)[number]["key"];

const pct = (x: number) => (x * 100).toFixed(1);
// Axis max = 4 equal steps of a round size, so tick labels stay readable.
const STEPS = [0.01, 0.02, 0.025, 0.03, 0.04, 0.05, 0.06, 0.08, 0.1, 0.15, 0.2, 0.25];
const niceMax = (x: number) => (STEPS.find((st) => st * 4 >= x) ?? 0.25) * 4;

function Chart({ p, metric }: { p: Protocol; metric: MetricKey }) {
  const top = Math.max(...p.rows.map((r) => r[metric][0] + r[metric][1]));
  const max = niceMax(metric === "macroF1" ? Math.max(top, 1 / p.classes) : top);
  const ticks = Array.from({ length: 5 }, (_, i) => (max * i) / 4);
  const x = (v: number) => `${(Math.min(v, max) / max) * 100}%`;
  return (
    <figure className={s.card}>
      <figcaption className={s.title}>
        {p.dataset} <span>{p.detail}</span>
      </figcaption>
      <div className={s.chart}>
        {p.rows.map((r: Row) => {
          const [m, sd] = r[metric];
          return (
            <div key={r.id} className={s.row} tabIndex={0} aria-label={`${r.name} (${r.id}): ${pct(m)}% ± ${pct(sd)}`}>
              <span className={s.name}>
                {r.name} <code>{r.id}</code>
              </span>
              <span className={s.track}>
                {ticks.map((t) => (
                  <i key={t} className={s.grid} style={{ left: x(t) }} />
                ))}
                {metric === "macroF1" && <i className={s.chance} style={{ left: x(1 / p.classes) }} />}
                <b className={`${s.bar} ${s[r.kind]}`} style={{ width: x(m) }} />
                <i className={s.err} style={{ left: x(Math.max(0, m - sd)), width: `calc(${x(m + sd)} - ${x(Math.max(0, m - sd))})` }} />
              </span>
              <span className={s.val}>
                {pct(m)} <small>± {pct(sd)}</small>
              </span>
            </div>
          );
        })}
        <div className={s.axis}>
          <span />
          <span className={s.ticks}>
            {ticks.map((t) => (
              <em key={t} style={{ left: x(t) }}>
                {Number((t * 100).toFixed(1))}
              </em>
            ))}
          </span>
          <span />
        </div>
      </div>
      {metric === "macroF1" && <p className={s.note}>Dashed line: chance ({pct(1 / p.classes)}%, {p.classes} emotions).</p>}
    </figure>
  );
}

function Block({
  id, tag, title, intro, figures, data, legend, findings,
}: {
  id: string;
  tag: string;
  title: string;
  intro: string;
  figures: { src: string; alt: string; caption: string }[];
  data: Protocol[];
  legend: { kind: Row["kind"]; label: string }[];
  findings: string[];
}) {
  const [metric, setMetric] = useState<MetricKey>("macroF1");
  const info = METRICS.find((m) => m.key === metric)!;
  return (
    <article className={s.block} aria-labelledby={id}>
      <p className={s.tag}>{tag}</p>
      <h3 id={id} className={`font-display ${s.h3}`}>{title}</h3>
      <p className={s.intro}>{intro}</p>

      <div className={figures.length > 1 ? s.figs2 : s.figs1}>
        {figures.map((f) => (
          <figure key={f.src} className={s.fig}>
            <a href={f.src} target="_blank" rel="noreferrer" title="Open full size">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.src} alt={f.alt} loading="lazy" />
            </a>
            <figcaption>{f.caption}</figcaption>
          </figure>
        ))}
      </div>

      <div className={s.controls}>
        <div className={s.toggle} role="group" aria-label="Metric">
          {METRICS.map((m) => (
            <button key={m.key} type="button" aria-pressed={metric === m.key} onClick={() => setMetric(m.key)}>
              {m.label}
            </button>
          ))}
        </div>
        <span className={s.hint}>{info.hint} · % · mean ± std over 3 seeds</span>
        <ul className={s.legend}>
          {legend.map((l) => (
            <li key={l.kind}>
              <i className={s[l.kind]} />
              {l.label}
            </li>
          ))}
        </ul>
      </div>

      <div className={s.charts}>
        {data.map((p) => (
          <Chart key={p.key} p={p} metric={metric} />
        ))}
      </div>

      <h4 className={s.h4}>What we found</h4>
      <ul className={s.findings}>
        {findings.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>

      <details className={s.details}>
        <summary>View as table</summary>
        <div className={s.scroll}>
          <table>
            <thead>
              <tr>
                <th>Dataset</th><th>Method</th><th>Code</th><th>Macro-F1 (%)</th><th>Grammar-induced false emotions (%)</th>
              </tr>
            </thead>
            <tbody>
              {data.flatMap((p) =>
                p.rows.map((r) => (
                  <tr key={p.key + r.id}>
                    <td>{p.dataset}</td><td>{r.name}</td><td>{r.id}</td>
                    <td>{pct(r.macroF1[0])} ± {pct(r.macroF1[1])}</td>
                    <td>{pct(r.gfer[0])} ± {pct(r.gfer[1])}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      </details>
    </article>
  );
}

export default function GgdnResults() {
  return (
    <section id="ggdn" className={s.section}>
      <div className={s.inner}>
        <p className={s.eyebrow}>Our method</p>
        <h2 className={`font-display ${s.h2}`}>GGDN: telling grammar apart from emotion</h2>
        <p className={s.lead}>
          In sign language, a raised or furrowed brow is often grammar, such as a question, not a feeling. The
          grammar-gated decoupling network (GGDN) tries to find those grammar frames and give them less weight when it
          decides the emotion. Below are the results of version 4 and version 4.1.
        </p>

        <Block
          id="ggdn-v4"
          tag="GGDN-v4"
          title="Face only, with a grammar gate"
          intro="The model reads 93 face numbers per frame from MediaPipe. A grammar branch estimates, frame by frame, how likely the face is showing a grammar marker. The emotion branch then gives those frames less weight, and a decorrelation loss keeps the two branches apart. About 50,000 parameters."
          figures={[
            { src: "/ggdn/flowchart_v4_en.png", alt: "GGDN-v4 algorithm flow from data preparation to evaluation", caption: "Algorithm flow" },
            {
              src: "/ggdn/network_v4_en.png",
              alt: "GGDN-v4 network: shared encoder, grammar branch, emotion branch with grammar-gated average",
              caption: "Network. The experiments used 0.25 · L_gram (chosen on validation data), not the 0.5 shown.",
            },
          ]}
          data={v4}
          legend={[
            { kind: "ours", label: "Full GGDN (A3)" },
            { kind: "other", label: "Baseline and ablations" },
          ]}
          findings={[
            "The grammar branch works: it finds grammar frames with an AUC of 0.78, and the gate gives them about 18% less weight.",
            "But the plain model did not make measurably more grammar-induced mistakes to begin with, and the full model did not reduce them. On eJSL they even rose, from 7.0% to 8.4% (significant).",
            "Training on the target dataset only (T) cut grammar-induced mistakes on EmoSign by more than half (9.5% vs 21.9%) and gave the best eJSL score. The other datasets seem to teach the model that a raised brow means surprise.",
            "For a signer the model has never seen, EmoSign macro-F1 falls to about chance (17.7%).",
          ]}
        />

        <Block
          id="ggdn-v41"
          tag="GGDN-v4.1"
          title="Adding hand movement"
          intro="Version 4.1 adds 13 hand-movement numbers per clip (speed, rhythm, pauses, signing space and more) from body and hand landmarks. They join the face just before the emotion head and are not gated, because hands do not follow the brow. EmoSign hands come from the front camera view."
          figures={[
            {
              src: "/ggdn/fusion_v41_en.svg",
              alt: "GGDN-v4.1: the v4 face network and a hand-movement branch joined before the emotion head",
              caption: "Late fusion of the grammar-gated face network and hand movement",
            },
          ]}
          data={v41}
          legend={[
            { kind: "face", label: "Without hands" },
            { kind: "hands", label: "With hands (or hands only)" },
          ]}
          findings={[
            "Hand movement alone carries emotion on eJSL (25.7% macro-F1 vs 14.3% chance), but not on EmoSign.",
            "Adding hands did not clearly raise macro-F1 in any model pair: no 95% interval was above zero.",
            "On eJSL, hands helped anger (F1 65.1% → 68.8%) and lowered grammar-induced mistakes for the full model (9.0% → 7.2%), while joy F1 dropped slightly.",
            "On EmoSign, adding hands to the emotion-only model raised grammar-induced mistakes (15.7% → 21.7%).",
          ]}
        />
      </div>
    </section>
  );
}
