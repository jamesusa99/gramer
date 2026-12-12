"""Convert GGDN-v4 cross-validation results into JSON for the website's live demo.

  python export_demo_data.py <runs folder> <output folder>
  e.g. python export_demo_data.py V4/runs/runs public/demo

Uses A3_full, seed 0. Every clip is scored by the fold model that never saw it in training.
"""
import json, re, sys
from pathlib import Path
import numpy as np
import pandas as pd

EMOTIONS = ["anger", "disgust", "fear", "joy", "sadness", "surprise", "neutral"]
MARKERS = ["yn_question", "wh_question", "negation", "conditional", "topic", "relative", "affirmative",
           "emphasis", "doubt_question", "rhetorical_question", "role_shift"]
EJSL_LETTER = {"anger": "A", "disgust": "D", "fear": "F", "joy": "J", "neutral": "N", "sadness": "S", "surprise": "W"}

def video_file(ds, cid):
    if ds == "ejsl":   # ejsl_s1_U2_anger -> s1_02A.mp4
        s, u, e = re.match(r"ejsl_s(\d)_U(\d+)_(\w+)", cid).groups()
        return f"s{s}_{int(u):02d}{EJSL_LETTER[e]}.mp4"
    return cid.removeprefix("emosign_") + ".mp4"

def export(run_dir: Path, ds: str, out: Path):
    pred = pd.read_csv(run_dir / "predictions_seed0.csv").set_index("clip_id")
    clips = []
    for f in sorted((run_dir / "seed0").glob("fold*/test_frames.npz")):
        z = np.load(f)
        for i, cid in enumerate(z["clip_ids"]):
            sel = z["clip"] == i
            p, w, g, gm = z["p"][sel], z["w"][sel], z["g"][sel], z["gm"][sel]
            r = pred.loc[cid]
            probs = [round(float(r[f"p_{k}"]), 3) for k in range(7)]
            clip = {
                "id": cid,
                "video": video_file(ds, cid),
                "truth": EMOTIONS[int(r.y)] if int(r.y) >= 0 else None,
                "pred": EMOTIONS[int(np.argmax(probs))],
                "probs": probs,
                "markers": [m for k, m in enumerate(MARKERS) if r[f"m_{k}"] > 0.5],
                "markerSource": r.marker_src,                         # text rules (eJSL) or gold annotation (EmoSign)
                "gram": [int(round(x * 100)) for x in p],             # per-frame grammar probability, %
                "weight": [int(round(x * len(w) * 100)) for x in w],  # per-frame pooling weight, 100 = average frame
            }
            if gm.mean() > 0.5:
                clip["gold"] = [int(x > 0.5) for x in g]              # gold grammar frames (EmoSign)
            clips.append(clip)
    out.mkdir(parents=True, exist_ok=True)
    (out / f"ggdn_{ds}.json").write_text(json.dumps({"dataset": ds, "clips": clips}, separators=(",", ":")))
    acc = np.mean([c["truth"] == c["pred"] for c in clips if c["truth"]])
    print(f"{ds}: {len(clips)} clips, accuracy {acc:.3f}, {(out / f'ggdn_{ds}.json').stat().st_size / 1e3:.0f} kB")

if __name__ == "__main__":
    runs, out = Path(sys.argv[1]), Path(sys.argv[2])
    export(runs / "ejsl_ud" / "A3_full", "ejsl", out)
    export(runs / "emosign_cv" / "A3_full", "emosign", out)
