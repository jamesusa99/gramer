// 实验结果数据 / Experiment results: edit numbers here only.
// 来源 / Source: Progress 文件夹 10.30、11.19、12.04、12.09 的汇报
//
// 每组是 [Accuracy, Macro-F1, Weighted F1]，单位 %。没测的写 null，网页显示 "n/a"，不会画成 0。

type N = number | null;
export type Score = [accuracy: N, macroF1: N, weightedF1: N];

export type ResultSet = {
  dataset: string;
  classes: 7 | 3;
  models: { name: string; base: Score; fineTuned: Score }[]; // base = 直接测试, fineTuned = 微调后
  note: string; // 图下方的小字说明
};

export const results: ResultSet[] = [
  {
    dataset: "eJSL",
    classes: 7,
    models: [
      { name: "ViT-B-16", base: [26.3, 17.6, 17.6], fineTuned: [74.1, 73.7, 73.7] },
      { name: "Swin-FER", base: [22.6, 16.9, 16.9], fineTuned: [74.1, 73.6, 73.6] },
      { name: "EmoAffectNet", base: [32.0, 27.7, 27.7], fineTuned: [68.4, 68.7, 68.7] },
      { name: "Qwen2.5-VL-3B", base: [20.7, 13.7, 13.7], fineTuned: [46.2, 44.7, 44.7] },
    ],
    note: "ViT-B-16 and Swin-FER F1 before fine-tuning is per frame; all other scores are per clip.",
  },
  {
    dataset: "eJSL",
    classes: 3,
    models: [
      { name: "ViT-B-16", base: [52.7, 48.5, 54.8], fineTuned: [55.4, 50.3, 58.0] },
      { name: "Swin-FER", base: [44.6, 42.4, 47.5], fineTuned: [60.7, 57.7, 61.2] },
      { name: "EmoAffectNet", base: [44.7, 43.5, 49.2], fineTuned: [81.6, 72.9, 80.7] },
      { name: "Qwen2.5-VL-3B", base: [21.8, 22.8, 16.7], fineTuned: [75.1, 62.9, 73.8] },
    ],
    note: "ViT-B-16 and Swin-FER were fine-tuned on FePh (German Sign Language) instead of eJSL, and count surprise as neutral. The EmoAffectNet original score merges its 7-class predictions into 3.",
  },
  {
    dataset: "EmoSign",
    classes: 7,
    models: [
      { name: "ViT-B-16", base: [13.7, 11.5, 14.5], fineTuned: [12.4, 9.9, 8.3] },
      { name: "Swin-FER", base: [13.9, 11.6, 14.6], fineTuned: [19.6, 16.9, 15.7] },
      { name: "EmoAffectNet", base: [22.3, null, null], fineTuned: [46.6, null, null] },
      { name: "Qwen2.5-VL-3B", base: [18.7, null, null], fineTuned: [44.6, null, null] },
    ],
    note: "ViT-B-16 and Swin-FER are scored per frame. EmoAffectNet and Qwen accuracy counts a hit when the first choice matches the emotion Deaf annotators rated highest.",
  },
  {
    dataset: "EmoSign",
    classes: 3,
    models: [
      { name: "ViT-B-16", base: [38.5, 27.3, 35.0], fineTuned: [46.2, 44.1, 46.7] },
      { name: "Swin-FER", base: [30.8, 28.7, 17.3], fineTuned: [23.1, 22.2, 23.1] },
      { name: "EmoAffectNet", base: [null, null, null], fineTuned: [39.4, 39.0, 40.1] },
      { name: "Qwen2.5-VL-3B", base: [40.9, 40.0, 39.5], fineTuned: [43.0, 39.5, 41.6] },
    ],
    note: "ViT-B-16 and Swin-FER were fine-tuned on FePh (German Sign Language) and tested on only 13 clips, so their scores are very uncertain.",
  },
];

// 面部 + 手部：只有准确率 (%)
export type HandsSet = { dataset: string; classes: number; bars: { name: string; value: number; main?: boolean }[]; note: string };

export const handsResults: HandsSet[] = [
  {
    dataset: "eJSL",
    classes: 7,
    bars: [
      { name: "Hands only", value: 19.7 },
      { name: "Face only", value: 65.0 },
      { name: "Face + hands", value: 66.1, main: true },
    ],
    note: "The gain over face only is not statistically significant. For a signer the model had never seen, face + hands accuracy fell to 25.2%.",
  },
  {
    dataset: "DGS-Fabeln",
    classes: 2,
    bars: [
      { name: "Hands only", value: 63.2 },
      { name: "Face only", value: 78.8 },
      { name: "Face + hands", value: 78.9, main: true },
    ],
    note: "German Sign Language stories, negative vs. positive. Always guessing the more common class gives 60.0%.",
  },
];
