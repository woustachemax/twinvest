import { build } from "@/content";
import sample from "@/data/brand-detection.sample.json";
import {
  CREAM,
  GREY,
  INK,
  RED,
  TAU,
  YEL,
  back,
  bez,
  createKit,
  loopPts,
  mix,
  out,
  prog,
  sine,
  torn,
  travel,
  twos,
  type Pt,
  type SceneFactory,
  type TextOpts,
} from "@/components/vox/kit";
import type { TopicScene } from "../types";

type Counts = { tp: number; fp: number; fn: number };
type Bench = {
  sentences: number;
  brands: number;
  example: { said: string; brand: string; company: string; ticker: string; wordlist: boolean; prism: number };
  wordlist: Counts;
  prism: Counts & { threshold: number };
};

const found = import.meta.glob<Bench>("/data/brand-detection.json", { eager: true, import: "default" });
const live = Object.values(found)[0];
const data: Bench = live ?? sample;

const W = 1080;
const H = 960;
const D = 15;

const A: Pt = [540, 480];
const B: Pt = [1620, 480];
const C: Pt = [1620, 1440];
const Dd: Pt = [540, 1440];
const cam = (t: number) =>
  travel(t, A, [
    [2.6, 3.4, B],
    [6.1, 6.9, C],
    [8.4, 9.2, Dd],
    [14.0, 14.9, A],
  ]);

const ratio = (n: number, d: number) => (d > 0 ? n / d : null);
const pct = (v: number | null) => (v === null ? "n/a" : `${Math.round(v * 100)}%`);
const unique = (xs: string[]) => xs.filter((x, i) => x && xs.indexOf(x) === i);

function split(said: string, brand: string) {
  const i = said.toLowerCase().indexOf(brand.toLowerCase());
  if (i < 0) return { before: said.trim(), word: brand, after: "" };
  return { before: said.slice(0, i).trim(), word: said.slice(i, i + brand.length), after: said.slice(i + brand.length).trim() };
}

const create: SceneFactory = (g, fonts, tile) => {
  const kit = createKit(g, fonts, tile);
  const { SERIF, MONO, txt, wid, path, paper, at, halftone, highlight, marker, tag, device, arcs } = kit;
  const ex = data.example;
  const QUOTE: TextOpts = { fam: SERIF, weight: 600, style: "italic" };
  const LABEL: TextOpts = { fam: MONO, weight: 500, fill: "#6b665c" };

  function sentence(t: number) {
    g.fillStyle = YEL;
    g.beginPath();
    g.arc(150, 850, 150, 0, TAU);
    g.fill();
    halftone(960, 840, 170, "rgba(22,22,22,.3)");
    tag(null, "SENTENCE", 60, 120, 1);
    const listen = t < 2.4 ? 3 : 0;
    at(150, 840, -0.08, 0.7, () => device(t, [listen * 2, -listen * 2]));
    arcs(225, 780, t, [0.2, 0.8, 1.4], 26);
    if (t >= 13.9) return;
    const { before, word, after } = split(ex.said, ex.brand);
    const size = kit.fit(word, 132, 800, 56, { spacing: -0.03 });
    const pre = kit.wrap(before ? "“" + before : "", 64, 820, QUOTE).filter(Boolean);
    const post = kit.wrap(after ? after + "”" : "", 64, 820, QUOTE).filter(Boolean);
    const rows: { kind: "q" | "b"; s: string; h: number }[] = [
      ...pre.map((s) => ({ kind: "q" as const, s, h: 84 })),
      { kind: "b", s: word, h: size * 1.15 },
      ...post.map((s) => ({ kind: "q" as const, s, h: 84 })),
    ];
    const total = rows.reduce((a, r) => a + r.h, 0);
    const tokens = rows.reduce((a, r) => a + (r.kind === "b" ? 1 : r.s.split(" ").length), 0);
    const step = 1.2 / Math.max(tokens, 1);
    const q = twos(t);
    const cp = prog(q, 0.0, 0.2);
    if (cp <= 0) return;
    at(540, 470, -0.012, mix(0.7, 1, back(cp)), () => {
      paper(torn(940, total + 130, 91, 4), CREAM, 1.1);
      let y = -total / 2;
      let k = 0;
      rows.forEach((r) => {
        const base = y + r.h * 0.78;
        if (r.kind === "b") {
          const w = wid(r.s, size, { spacing: -0.03 });
          const hp = out(prog(t, 1.5, 1.85));
          highlight(-w / 2 - 14, base - size * 0.66, w + 28, size * 0.74, hp, 9);
          const p = prog(q, 0.15 + k * step, 0.15 + k * step + 0.25);
          if (p > 0) at(0, base - size * 0.3, 0, back(p), () => txt(r.s, 0, size * 0.3, size, { align: "center", spacing: -0.03 }));
          if (t >= 1.75) marker(loopPts(0, base - size * 0.33, w / 2 + 46, size * 0.62), sine(prog(t, 1.8, 2.3)), t, { width: 8, color: RED, seed: 3 });
          k += 1;
        } else {
          const words = r.s.split(" ");
          const lw = wid(r.s, 64, QUOTE);
          let x = -lw / 2;
          words.forEach((w) => {
            const p = prog(q, 0.15 + k * step, 0.15 + k * step + 0.25);
            const ww = wid(w + " ", 64, QUOTE);
            if (p > 0) at(x + ww / 2, base - 22, 0, back(p), () => txt(w, -ww / 2, 22, 64, QUOTE));
            x += ww;
            k += 1;
          });
        }
        y += r.h;
      });
    });
  }

  function card(w: number, h: number, seed: number, title: string, sub: string) {
    paper(torn(w, h, seed, 4), CREAM, 1);
    const ts = kit.fit(title, 50, w - 60, 40);
    txt(title, -w / 2 + 30, -h / 2 + 74, ts);
    txt(sub, -w / 2 + 30, -h / 2 + 124, 34, LABEL);
  }

  function result(yes: boolean, p: number, y: number) {
    if (p <= 0) return;
    at(0, y, -0.04, back(p), () => {
      const s = yes ? "yes" : "no";
      const w = wid(s, 96, { spacing: -0.02 });
      if (yes) highlight(-w / 2 - 14, -56, w + 28, 62, 1, 33);
      txt(s, 0, 0, 96, { align: "center", spacing: -0.02, fill: yes ? INK : RED });
    });
  }

  function detect(t: number) {
    halftone(980, 120, 120, "rgba(22,22,22,.3)");
    tag(null, "DETECT", 60, 120, 1);
    const q = twos(t);
    const pop = prog(q, 3.3, 3.6);
    if (pop <= 0) return;
    const said = ex.said.toLowerCase();
    const plain = ex.brand.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, "");
    const chips = unique([plain, ex.brand.toLowerCase(), ex.brand]);
    const hit = ex.wordlist ? chips.findIndex((c) => said.includes(c.toLowerCase())) : -1;
    const visits = hit >= 0 ? hit + 1 : chips.length;
    at(285, 570, -0.01, mix(0.6, 1, back(pop)), () => {
      card(470, 640, 101, "Word list", `${data.brands} brands`);
      let x = -205;
      let y = -130;
      chips.forEach((c, i) => {
        const cw = wid(c, 34, { fam: MONO, weight: 700 }) + 36 + (i === hit ? 44 : 0);
        if (x + cw > 205) {
          x = -205;
          y += 76;
        }
        const seen = q >= 3.7 + i * 0.4;
        const on = i === hit && seen;
        const miss = seen && i !== hit && i < visits;
        paper([[x, y - 30], [x + cw, y - 30], [x + cw, y + 26], [x, y + 26]], on ? YEL : "#fffdf6", 0.4);
        g.strokeStyle = INK;
        g.lineWidth = 3;
        g.strokeRect(x, y - 30, cw, 56);
        txt(c, x + 18, y + 10, 34, { fam: MONO, weight: 700, fill: miss ? "#9a958a" : INK });
        if (miss) marker([[x + 10, y - 2], [x + cw - 10, y - 6]], 1, t, { width: 4, color: "#9a958a", seed: 40 + i });
        if (on) marker([[x + cw - 40, y - 6], [x + cw - 28, y + 10], [x + cw - 4, y - 22]], prog(q, 3.7 + i * 0.4, 3.95 + i * 0.4), t, { width: 7, color: RED, seed: 44 });
        const cur = q >= 3.7 + i * 0.4 && q < 3.7 + (i + 1) * 0.4 && i < visits;
        if (cur) marker([[x, y + 40], [x + cw, y + 38]], 1, t, { width: 6, color: RED, seed: 47 });
        x += cw + 16;
      });
      result(ex.wordlist, prog(q, 3.7 + visits * 0.4 + 0.1, 4.0 + visits * 0.4 + 0.1), 230);
    });
    at(795, 570, 0.012, mix(0.6, 1, back(prog(q, 3.45, 3.75))), () => {
      card(470, 640, 102, "Sarvam Prism", "probability");
      const bx = -190;
      const bw = 380;
      const by = -60;
      const fill = sine(prog(t, 3.8, 4.8)) * Math.max(0, Math.min(1, ex.prism));
      g.fillStyle = "#fffdf6";
      g.fillRect(bx, by, bw, 64);
      g.fillStyle = YEL;
      g.fillRect(bx, by, bw * fill, 64);
      g.strokeStyle = INK;
      g.lineWidth = 4;
      g.strokeRect(bx, by, bw, 64);
      const th = Math.max(0, Math.min(1, data.prism.threshold));
      const tx = bx + bw * th;
      g.strokeStyle = RED;
      g.lineWidth = 4;
      path([[tx, by - 22], [tx, by + 86]], false);
      g.stroke();
      const tl = `threshold ${data.prism.threshold}`;
      const tlw = wid(tl, 34, { fam: MONO, weight: 500 });
      const lx = Math.max(-205 + tlw / 2, Math.min(205 - tlw / 2, tx));
      txt(tl, lx, by + 128, 34, { fam: MONO, weight: 500, align: "center", fill: RED });
      const vp = prog(q, 4.8, 5.05);
      if (vp > 0) {
        const vx = Math.max(-170, Math.min(150, bx + bw * fill));
        at(vx, by - 40, 0, back(vp), () => txt(ex.prism.toFixed(2), 0, 0, 56, { fam: MONO, weight: 700, align: "center" }));
      }
      result(ex.prism >= data.prism.threshold, prog(q, 5.0, 5.3), 230);
    });
  }

  function map(t: number) {
    g.fillStyle = YEL;
    at(900, 790, 0.12, 1, () => g.fillRect(-170, -150, 300, 280));
    halftone(110, 830, 160, "rgba(22,22,22,.3)");
    tag(null, "MAP", 60, 120, 1);
    const q = twos(t);
    const slide = prog(q, 6.8, 7.25);
    if (slide <= 0) return;
    at(540 + (1 - back(slide)) * 900, 520, -0.01, 1, () => {
      paper(torn(980, 560, 111, 4), CREAM, 1.1);
      g.strokeStyle = "rgba(60,110,150,.25)";
      g.lineWidth = 2;
      [-70, 80].forEach((y) => {
        path([[-450, y], [450, y]], false);
        g.stroke();
      });
      const rows: [string, string, number][] = [
        ["brand", ex.brand, -150],
        ["company", ex.company, 0],
        ["ticker", ex.ticker, 160],
      ];
      rows.forEach(([label, value, y], i) => {
        const p = prog(q, 7.15 + i * 0.25, 7.45 + i * 0.25);
        if (p <= 0) return;
        at((1 - out(p)) * 120, 0, 0, 1, () => {
          g.globalAlpha = Math.min(1, p * 2);
          txt(label, -430, y + 8, 34, LABEL);
          if (label === "ticker") {
            const s = kit.fit(value, 64, 560, 40, { fam: MONO, weight: 700 });
            const vw = wid(value, s, { fam: MONO, weight: 700 });
            paper([[-200, y - s * 0.85], [-200 + vw + 44, y - s * 0.85], [-200 + vw + 44, y + s * 0.35], [-200, y + s * 0.35]], INK, 0.5);
            txt(value, -178, y + 8, s, { fam: MONO, weight: 700, fill: CREAM });
          } else {
            const s = kit.fit(value, 72, 600, 40, { spacing: -0.02 });
            if (label === "company") highlight(-212, y - s * 0.55, wid(value, s, { spacing: -0.02 }) + 24, s * 0.6, out(prog(t, 7.75, 8.1)), 13);
            txt(value, -200, y + 12, s, { spacing: -0.02 });
          }
          g.globalAlpha = 1;
        });
      });
      const a1 = prog(t, 7.4, 7.65);
      const a2 = prog(t, 7.65, 7.9);
      marker(bez([-240, -170], [-290, -130], [-290, -40], [-240, -10]), a1, t, { width: 6, color: RED, seed: 61 });
      if (a1 >= 1) marker([[-262, -30], [-240, -10], [-232, -38]], 1, t, { width: 6, color: RED, seed: 62 });
      marker(bez([-240, 20], [-290, 60], [-290, 120], [-240, 150]), a2, t, { width: 6, color: RED, seed: 63 });
      if (a2 >= 1) marker([[-262, 130], [-240, 150], [-232, 122]], 1, t, { width: 6, color: RED, seed: 64 });
    });
  }

  const PILES: [keyof Counts, string, string][] = [
    ["tp", "right", INK],
    ["fp", "wrong", RED],
    ["fn", "missed", GREY],
  ];
  const DEAL = [9.4, 11.0];

  function board(t: number, title: string, c: Counts, seed: number) {
    const q = twos(t);
    const dp = sine(prog(q, DEAL[0], DEAL[1]));
    paper(torn(480, 520, seed, 4), "#fffdf6", 1);
    txt(title, -210, -200, kit.fit(title, 44, 420, 36));
    const per = data.sentences > 0 ? 8 / data.sentences : 0;
    PILES.forEach(([key, label, color], i) => {
      const x = -150 + i * 150;
      txt(label, x, -148, 34, { fam: MONO, weight: 500, align: "center", fill: "#6b665c" });
      const n = Math.max(0, c[key] || 0);
      const shown = dp > 0 && n > 0 ? Math.min(8, Math.ceil(n * per * dp)) : 0;
      for (let j = 0; j < shown; j++) {
        at(x + ((j * 7) % 5) - 2, -12 - j * 14, ((j * 13) % 7 - 3) * 0.012, 1, () => {
          kit.sticker(() => {
            g.beginPath();
            g.rect(-46, -5, 92, 10);
          }, color, 2, 0.25);
        });
      }
      txt(String(Math.round(n * dp)), x, 54, 56, { align: "center" });
    });
    const pr = ratio(c.tp, c.tp + c.fp);
    const rc = ratio(c.tp, c.tp + c.fn);
    const rows: [string, number | null, number][] = [
      ["precision", pr, 116],
      ["recall", rc, 200],
    ];
    rows.forEach(([label, v, y], i) => {
      const p = prog(q, 11.1 + i * 0.2, 11.4 + i * 0.2);
      if (p <= 0) return;
      at(0, y, 0, mix(0.6, 1, back(p)), () => {
        txt(label, -210, 0, 34, { fam: MONO, weight: 500 });
        txt(pct(v), 210, 4, 56, { align: "right", fill: v === null ? "#6b665c" : INK });
        const bw = 420 * (v ?? 0) * sine(prog(t, 11.3 + i * 0.2, 11.9 + i * 0.2));
        g.fillStyle = YEL;
        g.fillRect(-210, 14, bw, 16);
        g.strokeStyle = INK;
        g.lineWidth = 3;
        g.strokeRect(-210, 14, 420, 16);
      });
    });
  }

  function flying(t: number) {
    const q = twos(t);
    const lanes: [number, number, string][] = [];
    [data.wordlist, data.prism].forEach((c, b) =>
      PILES.forEach(([key, , color], i) => {
        if ((c[key] || 0) > 0) lanes.push([135 + b * 510 + i * 150, 650, color]);
      }),
    );
    if (!lanes.length) return;
    for (let k = 0; k < 8; k++) {
      const s = DEAL[0] + k * 0.18;
      const p = prog(q, s, s + 0.4);
      if (p <= 0 || p >= 1) continue;
      const [tx, ty, color] = lanes[k % lanes.length];
      const x = mix(200, tx, out(p));
      const y = mix(300, ty, sine(p)) - 160 * Math.sin(Math.PI * p);
      at(x, y, p * 3 + k, 1, () => paper([[-48, -6], [48, -6], [48, 6], [-48, 6]], color, 0.4));
    }
  }

  function note(s: string, x: number, y: number, seed: number, p: number) {
    if (p <= 0) return;
    const lines = kit.wrap(s, 34, 560, QUOTE);
    const h = lines.length * 42 + 30;
    at(x, y, seed % 2 ? 0.015 : -0.02, back(p), () => {
      paper(torn(620, h, seed, 3), CREAM, 0.8);
      lines.forEach((l, i) => txt(l, -290, -h / 2 + 50 + i * 42, 34, QUOTE));
    });
  }

  function score(t: number) {
    tag(null, "SCORE", 60, 110, 1);
    const q = twos(t);
    const dp = prog(q, 9.0, 9.3);
    at(200, 300, -0.04, mix(0.6, 1, back(dp)), () => {
      for (let i = 4; i >= 0; i--) paper(torn(290, 170, 120 + i, 3), i ? "#f3eee2" : CREAM, 0.5);
      const n = String(data.sentences);
      txt(n, 0, -2, 64, { align: "center" });
      txt("test sentences", 0, 48, 34, { align: "center", weight: 700 });
    });
    note("Precision is how much of what it caught was right.", 735, 232, 131, prog(q, 11.9, 12.2));
    note("Recall is how much of what was said it caught.", 735, 352, 132, prog(q, 12.3, 12.6));
    at(285, 690, -0.008, 1, () => board(t, "Word list", data.wordlist, 141));
    at(795, 690, 0.008, 1, () => board(t, "Sarvam Prism", data.prism, 142));
    flying(t);
  }

  return {
    scene(t: number) {
      const c = cam(t);
      kit.frame(W, H, c, () => {
        const station = (ox: number, oy: number, fn: (t: number) => void) => {
          if (kit.seen(c, ox, oy, W, H)) at(ox, oy, 0, 1, () => fn(t));
        };
        station(0, 0, sentence);
        station(W, 0, detect);
        station(W, H, map);
        station(0, H, score);
      });
    },
    setScale: kit.setScale,
  };
};

const scene: TopicScene = {
  id: "brand-detection",
  duration: D,
  size: [W, H],
  still: 13.5,
  label: `Animation: the sentence ${data.example.said} builds word by word and ${data.example.brand} is circled. A word list and Sarvam Prism each decide yes or no. ${data.example.brand} maps to ${data.example.company}, ticker ${data.example.ticker}. A deck of ${data.sentences} test sentences is scored for both detectors as right catches, wrong catches and misses, then as precision and recall.`,
  badge: live ? { text: build.latest, tone: "ink" } : { text: build.demo, tone: "red" },
  create,
};

export default scene;
