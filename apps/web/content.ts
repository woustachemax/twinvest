export const site = {
  name: "Twinvest",
  title: "Twinvest",
  description: "A clip-on device that hears a brand and places a paper trade in the company that runs it.",
  event: "Sarvam Year-End Hackathon, online, Dec 25 to 30, 2026",
};

export const hero = {
  kicker: "Built for the Sarvam Year-End Hackathon",
  line: "Say a brand out loud. Twinvest finds the listed company that runs it and places a paper trade.",
  highlight: "paper trade",
  note: "Pretend money only. Your bank account is safe!",
  loopLabel:
    "Animation: a collar-button device clips onto a shirt, hears someone say Domino's, finds Jubilant FoodWorks on the NSE and adds a paper trade to a ledger.",
  vision: "Vision",
  demo: "Demo data",
  visionNote: "This loop shows the finished device. The trades and P&L in it are demo data. The hackathon build is a breadboard.",
};

export const sarvam = {
  speechModel: "saaras:v4",
  speechMode: "codemix",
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
  line: "Twinvest is built in parts. The following cards show how I've pieced it together.",
  done: "Done",
  notDone: "Not done",
  demo: "Demo data",
  latest: "Latest run",
};

export const topics: Topic[] = [
  {
    id: "audio-ingest",
    title: "Audio ingest",
    line: "A script sends audio in chunks over HTTP and a small receiver saves them as WAV files. The board will use the same interface later.",
    checklist: [
      { item: "Sender script on the Mac.", done: false },
      { item: "Receiver saves WAV files.", done: false },
      { item: "Same interface from the ESP32-S3.", done: false },
    ],
    scene: "audio-ingest",
  },
  {
    id: "brand-detection",
    title: "Brand detection",
    line: "Two detectors read a sentence and find the brand. One is a plain word list. The other is Sarvam Prism.",
    checklist: [
      { item: "Brand list with 25 brands.", done: false },
      { item: "30 labelled test sentences.", done: false },
      { item: "Word list detector.", done: false },
      { item: "Sarvam Prism detector.", done: false },
      { item: "Precision and recall for both.", done: false },
    ],
    scene: "brand-detection",
  },
];

export const footer = {
  credit: "Built with love by",
  name: "woustachemax",
  href: "https://www.siddharththakkar.xyz/",
};
