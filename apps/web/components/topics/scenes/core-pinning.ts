import { CREAM, INK, RED, TAU, YEL, back, createKit, io, mix, out, prog, torn, twos, type Pt, type SceneFactory } from "@/components/vox/kit";
import type { TopicScene } from "../types";

const W = 1080;
const H = 960;
const D = 8;
const CAM = { x: W / 2, y: H / 2, z: 1 };

const C0: Pt = [290, 500];
const C1: Pt = [790, 500];
const TOP = -40;
const LOW = 80;
const P1: Pt = [C1[0], C1[1] + TOP];
const P0: Pt = [C0[0], C0[1] + LOW];
const HOPS: [number, Pt, Pt][] = [
  [0.9, P1, P0],
  [1.8, P0, P1],
  [2.7, P1, P0],
  [3.6, P0, P1],
];
const HOP = 0.4;
const PIN = 4.4;

const create: SceneFactory = (g, fonts, tile) => {
  const kit = createKit(g, fonts, tile);
  const { SERIF, MONO, txt, wid, paper, sticker, at, halftone, tag } = kit;

  function core(c: Pt, label: string) {
    at(c[0], c[1], 0, 1, () => {
      sticker(() => {
        g.beginPath();
        g.roundRect(-190, -200, 380, 400, 16);
      }, INK, 9);
      txt(label, 0, -130, 44, { fam: MONO, weight: 700, align: "center", fill: CREAM });
    });
  }

  function token(label: string, fill: string, seed: number) {
    paper(torn(310, 86, seed, 4), fill, 0.8);
    txt(label, 0, 14, 40, { align: "center" });
  }

  function loopPos(q: number): Pt {
    let pos = P1;
    HOPS.forEach(([a, from, to]) => {
      if (q < a) return;
      const k = io(prog(q, a, a + HOP));
      pos = [mix(from[0], to[0], k), mix(from[1], to[1], k) - 120 * Math.sin(Math.PI * k)];
    });
    return pos;
  }

  function pin(t: number) {
    const q = twos(t);
    const p = prog(q, PIN, PIN + 0.3);
    if (p <= 0) return;
    const y = P1[1] - 40 - (1 - back(p)) * 220;
    at(P1[0] + 120, y, 0.35, 1, () => {
      g.strokeStyle = "#77736a";
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, 46);
      g.stroke();
      g.beginPath();
      g.arc(0, -10, 28, 0, TAU);
      g.fillStyle = RED;
      g.fill();
      g.beginPath();
      g.arc(-9, -19, 8, 0, TAU);
      g.fillStyle = "rgba(251,248,239,.5)";
      g.fill();
    });
  }

  function note(s: string, p: number) {
    if (p <= 0) return;
    const w = wid(s, 44, { fam: SERIF, weight: 600, style: "italic" });
    at(540, 840, -0.015, back(p), () => {
      paper(torn(w + 70, 96, 41, 4), CREAM, 0.8);
      txt(s, 0, 15, 44, { fam: SERIF, weight: 600, style: "italic", align: "center" });
    });
  }

  return {
    scene(t: number) {
      kit.frame(W, H, CAM, () => {
        g.fillStyle = YEL;
        g.beginPath();
        g.arc(160, 820, 200, 0, TAU);
        g.fill();
        halftone(960, 180, 140, "rgba(22,22,22,.3)");
        const q = twos(t);
        if (q < PIN + 0.1) tag(null, "UNPINNED", 60, 120, prog(t, 0.2, 0.5));
        else tag(null, "PINNED TO CORE 1", 60, 120, prog(t, PIN + 0.1, PIN + 0.4));
        core(C0, "CORE 0");
        core(C1, "CORE 1");
        at(C0[0], C0[1] + TOP, -0.02, 1, () => token("system tasks", CREAM, 11));
        const pos = loopPos(q);
        const shared = Math.abs(pos[0] - P0[0]) < 4 && Math.abs(pos[1] - P0[1]) < 4;
        const jx = shared ? Math.sin(q * 60) * 5 : 0;
        at(pos[0] + jx, pos[1], 0.02, 1, () => token("decision loop", YEL, 12));
        pin(t);
        if (q < PIN + 0.1) note("it moves between cores", out(prog(t, 0.6, 0.9)));
        else note("it stays on core 1", out(prog(t, PIN + 0.3, PIN + 0.6)));
      });
    },
    setScale: kit.setScale,
  };
};

const scene: TopicScene = {
  id: "core-pinning",
  duration: D,
  size: [W, H],
  still: 6.5,
  label:
    "Animation: two boxes labelled core 0 and core 1. System tasks sit on core 0. The decision loop hops between the two cores and shares core 0 with the system tasks. Then a red pin fixes the decision loop to core 1, and it stays there.",
  create,
};

export default scene;
