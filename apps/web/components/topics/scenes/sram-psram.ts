import { CREAM, INK, TAU, YEL, bez, createKit, io, mix, prog, torn, twos, type Pt, type SceneFactory } from "@/components/vox/kit";
import type { TopicScene } from "../types";

const W = 1080;
const H = 960;
const D = 8;
const CAM = { x: W / 2, y: H / 2, z: 1 };

const CPU: Pt = [330, 450];
const SRAM: Pt = [330, 690];
const PSRAM: Pt = [850, 590];
const SHORT: Pt[] = [[330, 625], [330, 525]];
const LONG = bez([710, 590], [620, 590], [560, 450], [460, 450], 50);
const SWITCH = 4.1;
const FAST = [0.6, 1.1, 1.6, 2.1, 2.6, 3.1];
const SLOW = [4.4, 5.3, 6.2, 7.1];
const FAST_GO = 0.3;
const SLOW_GO = 0.8;

function along(pts: Pt[], p: number): Pt {
  const i = Math.min(pts.length - 2, Math.floor(p * (pts.length - 1)));
  const k = p * (pts.length - 1) - i;
  return [mix(pts[i][0], pts[i + 1][0], k), mix(pts[i][1], pts[i + 1][1], k)];
}

const create: SceneFactory = (g, fonts, tile) => {
  const kit = createKit(g, fonts, tile);
  const { SERIF, MONO, txt, paper, sticker, at, halftone, marker, tag } = kit;

  function box(c: Pt, w: number, h: number, fill: string, title: string, sub: string | null, ink: string, pulse: number) {
    at(c[0], c[1], 0, 1 + 0.04 * pulse, () => {
      sticker(() => {
        g.beginPath();
        g.roundRect(-w / 2, -h / 2, w, h, 12);
      }, fill, 9);
      txt(title, 0, sub ? -2 : 18, 54, { align: "center", fill: ink });
      if (sub) txt(sub, 0, 40, 30, { fam: MONO, weight: 700, align: "center", fill: ink });
    });
  }

  function block(p: Pt) {
    at(p[0], p[1], 0.05, 1, () => {
      paper([[-24, -24], [24, -24], [24, 24], [-24, 24]], YEL, 0.5);
      g.strokeStyle = INK;
      g.lineWidth = 4;
      g.strokeRect(-24, -24, 48, 48);
      txt("w", 0, 10, 32, { fam: MONO, weight: 700, align: "center" });
    });
  }

  return {
    scene(t: number) {
      kit.frame(W, H, CAM, () => {
        const q = twos(t);
        const slow = q >= SWITCH;
        halftone(960, 200, 140, "rgba(22,22,22,.3)");
        g.fillStyle = YEL;
        g.beginPath();
        g.arc(900, 860, 170, 0, TAU);
        g.fill();
        if (!slow) tag(null, "WEIGHTS IN SRAM", 60, 120, prog(t, 0.1, 0.4));
        else tag(null, "WEIGHTS IN PSRAM", 60, 120, prog(t, SWITCH, SWITCH + 0.3));
        at(330, 545, -0.01, 1, () => paper(torn(500, 520, 21, 4), CREAM, 1));
        txt("ESP32-S3", 330, 340, 30, { fam: MONO, weight: 700, align: "center", fill: "#55524b" });
        marker(SHORT, 1, t, { width: 6, color: slow ? "rgba(22,22,22,.3)" : INK, dash: [12, 10], boil: 0.6 });
        marker(LONG, 1, t, { width: 6, color: slow ? INK : "rgba(22,22,22,.3)", dash: [12, 10], boil: 0.6 });
        let cpuPulse = 0;
        const go = slow ? SLOW_GO : FAST_GO;
        (slow ? SLOW : FAST).forEach((e) => {
          cpuPulse += Math.sin(Math.PI * prog(q, e + go, e + go + 0.2));
        });
        box(CPU, 260, 150, INK, "CPU", null, CREAM, cpuPulse);
        box(SRAM, 260, 130, slow ? CREAM : YEL, "SRAM", "512 KB", INK, 0);
        box(PSRAM, 280, 200, slow ? YEL : CREAM, "PSRAM", "8 MB", INK, 0);
        (slow ? SLOW : FAST).forEach((e) => {
          if (q < e || q >= e + go) return;
          const k = io(prog(q, e, e + go));
          const p = slow ? along(LONG, k) : along(SHORT, k);
          block(p);
        });
        const lbl = { fam: SERIF, weight: 600, style: "italic", align: "center" as CanvasTextAlign };
        txt("inside the chip", 330, 868, 40, lbl);
        txt("outside the chip", 850, 760, 40, lbl);
      });
    },
    setScale: kit.setScale,
  };
};

const scene: TopicScene = {
  id: "sram-psram",
  duration: D,
  size: [W, H],
  still: 5,
  label:
    "Animation: inside the ESP32-S3 chip sit the CPU and 512 KB of SRAM. Outside it sits 8 MB of PSRAM. First the model weights move from SRAM to the CPU along a short path. Then they move from PSRAM to the CPU along a longer path.",
  create,
};

export default scene;
