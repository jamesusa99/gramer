"use client";

import { useState } from "react";
import { handsResults, results, type HandsSet, type ResultSet, type Score } from "@/data/results";
import s from "./Results.module.css";

const METRICS = ["Accuracy", "Macro-F1", "Weighted F1"] as const;
const SERIES = [
  { label: "Original model", cls: s.base },
  { label: "Fine-tuned", cls: s.tuned },
];
const TICKS = [0, 25, 50, 75, 100];

const fmt = (v: number | null) => (v === null ? "n/a" : `${v.toFixed(1)}%`);

function Bar({ score, metric, series, model }: { score: Score; metric: number; series: number; model: string }) {
  const v = score[metric];
  const name = `${model}, ${SERIES[series].label}, ${METRICS[metric]}: ${fmt(v)}`;
  return (
    <div className={s.slot} role="img" aria-label={name} tabIndex={0}>
      {v === null ? (
        <span className={s.pending}>n/a</span>
      ) : (
        <>
          <span className={s.value}>{v.toFixed(1)}</span>
          <div className={`${s.bar} ${SERIES[series].cls}`} style={{ height: `${v}%` }} />
        </>
      )}
      <span className={s.tip} aria-hidden="true">
        <b>{fmt(v)}</b>
        {model}
        {model !== SERIES[series].label && <><br />{SERIES[series].label}</>}
      </span>
    </div>
  );
}

function Chart({ set, metric }: { set: ResultSet; metric: number }) {
  return (
    <figure className={s.card}>
      <figcaption className={s.title}>
        {set.dataset} <span>{set.classes}-class, {METRICS[metric]} (%)</span>
      </figcaption>
      <div className={s.scroll}>
        <div className={s.plot}>
          {TICKS.map((t) => (
            <div key={t} className={s.grid} style={{ bottom: `${t}%` }}>
              <span>{t}</span>
            </div>
          ))}
          <div className={s.groups}>
            {set.models.map((m) => (
              <div key={m.name} className={s.group}>
                <Bar score={m.base} metric={metric} series={0} model={m.name} />
                <Bar score={m.fineTuned} metric={metric} series={1} model={m.name} />
                <span className={s.label}>{m.name.replace(/([a-z])([A-Z])/g, "$1\u200b$2")}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className={s.note}>{set.note}</p>
    </figure>
  );
}

function HandsChart({ set }: { set: HandsSet }) {
  return (
    <figure className={s.card}>
      <figcaption className={s.title}>
        {set.dataset} <span>{set.classes}-class, Accuracy (%)</span>
      </figcaption>
      <div className={s.plot}>
        {TICKS.map((t) => (
          <div key={t} className={s.grid} style={{ bottom: `${t}%` }}>
            <span>{t}</span>
          </div>
        ))}
        <div className={s.groups}>
          {set.bars.map((b) => (
            <div key={b.name} className={s.group}>
              <div className={s.slot} role="img" aria-label={`${b.name}: ${fmt(b.value)}`}>
                <span className={s.value}>{b.value.toFixed(1)}</span>
                <div className={`${s.bar} ${b.main ? s.ours : s.part}`} style={{ height: `${b.value}%` }} />
              </div>
              <span className={s.label}>{b.name}</span>
            </div>
          ))}
        </div>
      </div>
      <p className={s.note}>{set.note}</p>
    </figure>
  );
}

export default function Results() {
  const [metric, setMetric] = useState(0);
  return (
    <section id="results" className={s.section}>
      <div className={s.inner}>
        <p className={s.eyebrow}>Results</p>
        <h2 className={`font-display ${s.heading}`}>How well each model reads emotion</h2>
        <p className={s.intro}>
          Four models before and after fine-tuning, then our face + hands model.
        </p>

        <div className={s.controls}>
          <div className={s.toggle} role="group" aria-label="Metric">
            {METRICS.map((m, i) => (
              <button key={m} type="button" aria-pressed={metric === i} onClick={() => setMetric(i)}>
                {m}
              </button>
            ))}
          </div>
          <ul className={s.legend}>
            {SERIES.map((x) => (
              <li key={x.label}>
                <i className={x.cls} />
                {x.label}
              </li>
            ))}
          </ul>
        </div>

        <div className={s.charts}>
          {results.map((r) => (
            <Chart key={`${r.dataset}-${r.classes}`} set={r} metric={metric} />
          ))}
        </div>

        <p className={s.footnote}>
          n/a: no result available. Models were tested on different splits, so small gaps are not meaningful. Signers appear in both training and test clips.
        </p>

        <details className={s.details}>
          <summary>View model results as table</summary>
          <div className={s.scroll}>
            <table>
              <thead>
                <tr>
                  <th>Dataset</th><th>Classes</th><th>Model</th><th>Version</th><th>Accuracy</th><th>Macro-F1</th><th>Weighted F1</th>
                </tr>
              </thead>
              <tbody>
                {results.flatMap((r) =>
                  [
                    ...r.models.flatMap((m) => [
                      [m.name, "Original", m.base] as const,
                      [m.name, "Fine-tuned", m.fineTuned] as const,
                    ]),
                  ].map(([n, ver, sc]) => (
                    <tr key={`${r.dataset}${r.classes}${n}${ver}`}>
                      <td>{r.dataset}</td><td>{r.classes}</td><td>{n}</td><td>{ver}</td>
                      <td>{fmt(sc[0])}</td><td>{fmt(sc[1])}</td><td>{fmt(sc[2])}</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        </details>

        <h3 className={`font-display ${s.subheading}`}>Face + hands model</h3>
        <p className={s.intro}>Does adding hand motion to the face help?</p>
        <div className={s.charts}>
          {handsResults.map((r) => (
            <HandsChart key={r.dataset} set={r} />
          ))}
        </div>
      </div>
    </section>
  );
}
