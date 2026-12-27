export const site = {
  name: "Twinvest",
  title: "Twinvest",
  description:
    "A latency study on an ESP32-S3. A Mac replays recorded order book ticks over a wired link and the board decides up, down or wait. No money, no real trades.",
};

export const hero = {
  kicker: "ESP32-S3 latency study",
  line: "How fast can a tiny chip make a trading decision?",
  highlight: "tiny chip",
  note: "Replayed market data. No money, no real trades.",
  loopLabel:
    "Animation: a Mac replays recorded order book ticks. Each tick travels down a cable into an ESP32-S3 board. The board updates a small order book, works out the imbalance and runs a tiny int8 model that picks up, down or wait. The decision comes out on a slip next to a ticking stopwatch that times it from tick to decision.",
};

export type Topic = {
  id: string;
  title: string;
  line: string;
  checklist: { item: string; done: boolean }[];
  scene: string;
};

export const build = {
  heading: "Under the hood",
  line: "Three experiments, all run on the same replayed ticks. Each one changes one thing and measures p50, p99 and p99.9 from tick to decision.",
  done: "Done",
  notDone: "Not done",
};

export const topics: Topic[] = [
  {
    id: "core-pinning",
    title: "Core pinning",
    line: "The chip has two cores. I pin the decision loop to one core so system tasks stay off it, then compare with the loop left unpinned.",
    checklist: [
      { item: "Decision loop runs unpinned.", done: false },
      { item: "Decision loop pinned to one core.", done: false },
      { item: "p50, p99 and p99.9 for both.", done: false },
    ],
    scene: "core-pinning",
  },
  {
    id: "simd",
    title: "SIMD",
    line: "The chip has vector instructions that work on 16 int8 values at once. I run the model with plain loops, then with vector instructions.",
    checklist: [
      { item: "Model runs with plain loops.", done: false },
      { item: "Model runs with vector instructions.", done: false },
      { item: "Both give the same output.", done: false },
      { item: "p50, p99 and p99.9 for both.", done: false },
    ],
    scene: "simd",
  },
  {
    id: "sram-psram",
    title: "SRAM vs PSRAM",
    line: "The chip has 512 KB of SRAM inside it and 8 MB of PSRAM outside it. I keep the model weights in each one and measure both.",
    checklist: [
      { item: "Weights in SRAM.", done: false },
      { item: "Weights in PSRAM.", done: false },
      { item: "p50, p99 and p99.9 for both.", done: false },
    ],
    scene: "sram-psram",
  },
];

export type Day = {
  date: string;
  title: string;
  text: string;
  done: string[];
};

export const log = {
  heading: "Build log",
  line: "What's new, newest first.",
};

export const days: Day[] = [];

export const footer = {
  credit: "Built with love by",
  name: "woustachemax",
  href: "https://www.siddharththakkar.xyz/",
};
