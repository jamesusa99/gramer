// GGDN (gramgate) experiment results: edit numbers here only.
// Source: gramgateV4/runs/{emosign_cv,ejsl_ud}/results.md (report 2026-12-04)
//         gramgateV4.1/runs_front/{emosign_cv,ejsl_ud}/results.md (report 2026-12-14)
//
// Each value is [mean, std] over 3 seeds, as a fraction (0.310 = 31.0 %).
// GFER = grammar-induced false emotion rate (lower is better).

export type Stat = [mean: number, std: number];

export type Row = {
  id: string; // method code used in the reports
  name: string; // shown on the chart
  kind: "ours" | "other" | "face" | "hands"; // sets the bar colour
  macroF1: Stat;
  gfer: Stat;
};

export type Protocol = { key: string; dataset: string; detail: string; classes: number; rows: Row[] };

export const v4: Protocol[] = [
  {
    key: "emosign_cv",
    dataset: "EmoSign",
    detail: "193 clips, 5-fold",
    classes: 6, // only 6 emotions occur in EmoSign
    rows: [
      { id: "B0", name: "Logistic regression", kind: "other", macroF1: [0.248, 0.033], gfer: [0.143, 0.01] },
      { id: "A0", name: "Emotion only", kind: "other", macroF1: [0.288, 0.022], gfer: [0.217, 0.019] },
      { id: "A1", name: "+ grammar task", kind: "other", macroF1: [0.26, 0.019], gfer: [0.19, 0.045] },
      { id: "A2", name: "+ decorrelation", kind: "other", macroF1: [0.272, 0.013], gfer: [0.193, 0.051] },
      { id: "A3", name: "Full GGDN (gate)", kind: "ours", macroF1: [0.31, 0.022], gfer: [0.219, 0.058] },
      { id: "L", name: "Gate, no decorrelation", kind: "other", macroF1: [0.313, 0.017], gfer: [0.193, 0.047] },
      { id: "T", name: "Full, target data only", kind: "other", macroF1: [0.283, 0.04], gfer: [0.095, 0.029] },
    ],
  },
  {
    key: "ejsl_ud",
    dataset: "eJSL",
    detail: "1,092 clips, 5-fold, unseen sentences",
    classes: 7,
    rows: [
      { id: "B0", name: "Logistic regression", kind: "other", macroF1: [0.644, 0.006], gfer: [0.062, 0.003] },
      { id: "A0", name: "Emotion only", kind: "other", macroF1: [0.696, 0.012], gfer: [0.07, 0.007] },
      { id: "A1", name: "+ grammar task", kind: "other", macroF1: [0.694, 0.003], gfer: [0.074, 0.007] },
      { id: "A2", name: "+ decorrelation", kind: "other", macroF1: [0.694, 0.009], gfer: [0.071, 0.002] },
      { id: "A3", name: "Full GGDN (gate)", kind: "ours", macroF1: [0.685, 0.005], gfer: [0.084, 0.013] },
      { id: "L", name: "Gate, no decorrelation", kind: "other", macroF1: [0.69, 0.006], gfer: [0.076, 0.007] },
      { id: "T", name: "Full, target data only", kind: "other", macroF1: [0.736, 0.016], gfer: [0.062, 0.007] },
    ],
  },
];

export const v41: Protocol[] = [
  {
    key: "emosign_cv",
    dataset: "EmoSign",
    detail: "193 clips, 5-fold",
    classes: 6,
    rows: [
      { id: "A0", name: "Emotion only", kind: "face", macroF1: [0.296, 0.021], gfer: [0.157, 0.015] },
      { id: "A0H", name: "Emotion only + hands", kind: "hands", macroF1: [0.27, 0.044], gfer: [0.217, 0.015] },
      { id: "A3", name: "Full GGDN", kind: "face", macroF1: [0.291, 0.05], gfer: [0.188, 0.038] },
      { id: "A3H", name: "Full GGDN + hands", kind: "hands", macroF1: [0.265, 0.015], gfer: [0.188, 0.018] },
      { id: "T", name: "Target data only", kind: "face", macroF1: [0.285, 0.014], gfer: [0.112, 0.029] },
      { id: "TH", name: "Target data only + hands", kind: "hands", macroF1: [0.268, 0.016], gfer: [0.112, 0.044] },
      { id: "B0", name: "LogReg, face", kind: "face", macroF1: [0.248, 0.033], gfer: [0.143, 0.01] },
      { id: "B0FH", name: "LogReg, face + hands", kind: "hands", macroF1: [0.208, 0.015], gfer: [0.114, 0.006] },
      { id: "B0H", name: "LogReg, hands only", kind: "hands", macroF1: [0.117, 0.008], gfer: [0.105, 0.003] },
    ],
  },
  {
    key: "ejsl_ud",
    dataset: "eJSL",
    detail: "1,092 clips, 5-fold, unseen sentences",
    classes: 7,
    rows: [
      { id: "A0", name: "Emotion only", kind: "face", macroF1: [0.696, 0.004], gfer: [0.07, 0.009] },
      { id: "A0H", name: "Emotion only + hands", kind: "hands", macroF1: [0.708, 0.009], gfer: [0.064, 0.003] },
      { id: "A3", name: "Full GGDN", kind: "face", macroF1: [0.699, 0.006], gfer: [0.09, 0.002] },
      { id: "A3H", name: "Full GGDN + hands", kind: "hands", macroF1: [0.687, 0.006], gfer: [0.072, 0.009] },
      { id: "T", name: "Target data only", kind: "face", macroF1: [0.74, 0.008], gfer: [0.06, 0.009] },
      { id: "TH", name: "Target data only + hands", kind: "hands", macroF1: [0.741, 0.009], gfer: [0.058, 0.014] },
      { id: "B0", name: "LogReg, face", kind: "face", macroF1: [0.644, 0.006], gfer: [0.062, 0.003] },
      { id: "B0FH", name: "LogReg, face + hands", kind: "hands", macroF1: [0.658, 0.004], gfer: [0.05, 0.003] },
      { id: "B0H", name: "LogReg, hands only", kind: "hands", macroF1: [0.257, 0.003], gfer: [0.131, 0.002] },
    ],
  },
];
