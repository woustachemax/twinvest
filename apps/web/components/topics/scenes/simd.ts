import { CREAM, INK, RED, TAU, YEL, back, createKit, out, prog, twos, type SceneFactory } from "@/components/vox/kit";
import type { TopicScene } from "../types";

const W = 1080;
const H = 960;
const D = 8;
const CAM = { x: W / 2, y: H / 2, z: 1 };

const N = 16;
const LANE = 56;
const X0 = 120;
const ROW_A = 360;
const ROW_B = 500;
const ACT = [12, -3, 7, 0, 25, -8, 4, 9, -1, 15, 3, -6, 11, 2, -4, 8];
const WTS = [3, 1, -2, 5, 1, 4, -1, 2, 6, -3, 1, 2, -1, 3, 5, -2];
const SCALAR = 0.6;
const STEP = 0.2;
const VEC = 4.7;
const lx = (i: number) => X0 + i * LANE;

const create: SceneFactory = (g, fonts, tile) => {
  const kit = createKit(g, fonts, tile);
  const { SERIF, MONO, txt, wid, paper, sticker, at, halftone, highlight, marker, tag } = kit;

  function row(y: number, vals: number[], label: string, lit: (i: number) => number) {
    txt(label, X0 - 26, y - 46, 30, { fam: MONO, weight: 500, fill: "#55524b" });
    vals.forEach((v, i) => {
      const x = lx(i);
      paper([[x - 25, y - 28], [x + 25, y - 28], [x + 25, y + 28], [x - 25, y + 28]], CREAM, 0.4);
      const p = lit(i);
      if (p > 0) highlight(x - 25, y - 28, 50, 56, p, 30 + i);
      g.strokeStyle = INK;
      g.lineWidth = 3;
      g.strokeRect(x - 25, y - 28, 50, 56);
      txt(String(v), x, y + 10, 26, { fam: MONO, weight: 700, align: "center" });
    });
  }

  function bracket(a: number, b: number, t: number) {
    const x0 = lx(a) - 30;
    const x1 = lx(b) + 30;
    marker([[x0, ROW_B + 48], [x0, ROW_B + 64], [x1, ROW_B + 64], [x1, ROW_B + 48]], 1, t, { width: 7, color: RED, boil: 0.8 });
    marker([[(x0 + x1) / 2, ROW_B + 64], [540, 680]], 1, t, { width: 7, color: RED, boil: 0.8, dash: [16, 12] });
  }

  function sum(pulse: number) {
    at(540, 740, 0, 1 + 0.06 * pulse, () => {
      sticker(() => {
        g.beginPath();
        g.rect(-150, -56, 300, 112);
      }, INK, 9);
      txt("sum", 0, 18, 54, { align: "center", fill: CREAM });
    });
  }

  function note(s: string, p: number) {
    if (p <= 0) return;
    const w = wid(s, 40, { fam: SERIF, weight: 600, style: "italic" });
    at(540, 880, -0.012, back(p), () => {
      paper([[-w / 2 - 30, -40], [w / 2 + 30, -40], [w / 2 + 30, 32], [-w / 2 - 30, 32]], CREAM, 0.6);
      txt(s, 0, 8, 40, { fam: SERIF, weight: 600, style: "italic", align: "center" });
    });
  }

  return {
    scene(t: number) {
      kit.frame(W, H, CAM, () => {
        g.fillStyle = YEL;
        g.beginPath();
        g.arc(980, 820, 190, 0, TAU);
        g.fill();
        halftone(110, 840, 130, "rgba(22,22,22,.3)");
        const q = twos(t);
        const vec = q >= VEC - 0.3;
        const step = Math.floor((q - SCALAR) / STEP);
        const lit = (i: number) => {
          if (vec) return out(prog(q, VEC, VEC + 0.3));
          if (q < SCALAR) return 0;
          return i === step ? 1 : 0;
        };
        if (!vec) tag(null, "PLAIN LOOP", 60, 120, prog(t, 0.1, 0.4));
        else tag(null, "VECTOR INSTRUCTIONS", 60, 120, prog(t, VEC - 0.3, VEC));
        row(ROW_A, ACT, "inputs, int8", lit);
        row(ROW_B, WTS, "weights, int8", lit);
        let pulse = 0;
        if (vec) {
          if (q >= VEC) bracket(0, N - 1, t);
          pulse = Math.sin(Math.PI * prog(q, VEC + 0.2, VEC + 0.45));
        } else if (q >= SCALAR && step < N) {
          bracket(step, step, t);
          pulse = Math.sin(Math.PI * prog(q - SCALAR - step * STEP, 0, STEP));
        }
        sum(pulse);
        if (!vec) note("one value at a time", out(prog(t, 0.6, 0.9)));
        else note("16 values in one instruction", out(prog(t, VEC + 0.2, VEC + 0.5)));
      });
    },
    setScale: kit.setScale,
  };
};

const scene: TopicScene = {
  id: "simd",
  duration: D,
  size: [W, H],
  still: 6,
  label:
    "Animation: two rows of 16 int8 numbers, inputs and weights. First a plain loop lights one pair at a time and adds it to a sum. Then vector instructions light all 16 pairs at once and add them to the sum in one step.",
  create,
};

export default scene;
