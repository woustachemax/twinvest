import {
  CREAM,
  INK,
  PAPER,
  RED,
  TAU,
  YEL,
  back,
  bez,
  createKit,
  io,
  loopPts,
  mix,
  out,
  prog,
  torn,
  twos,
  type Fonts,
  type Pt,
  type TextOpts,
} from "../vox/kit";

export const W = 1080;
export const H = 960;
export const D = 15;

function view(t: number) {
  const A: Pt = [540, 480];
  const B: Pt = [1620, 480];
  const C: Pt = [1620, 1440];
  const Dd: Pt = [540, 1440];
  const moves: [number, number, Pt, Pt][] = [
    [1.95, 2.75, A, B],
    [5.15, 6.0, B, C],
    [9.4, 10.35, C, Dd],
    [13.9, 14.9, Dd, A],
  ];
  let pos = A;
  moves.forEach(([a, b, from, to]) => {
    if (t >= a) {
      const k = io(prog(t, a, b));
      pos = [mix(from[0], to[0], k), mix(from[1], to[1], k)];
    }
  });
  const keys: Pt[] = [[0, 1], [1.9, 1.025], [2.75, 1], [5.15, 1.03], [6, 1], [9.4, 1.03], [10.35, 1], [13.9, 1.025], [15, 1]];
  let z = 1;
  for (let i = 1; i < keys.length; i++) {
    const [a, za] = keys[i - 1];
    const [b, zb] = keys[i];
    if (t >= a && t <= b) z = mix(za, zb, io(prog(t, a, b)));
  }
  return { x: pos[0], y: pos[1], z };
}

export function createScene(g: CanvasRenderingContext2D, fonts: Fonts, tile: HTMLCanvasElement) {
  const kit = createKit(g, fonts, tile);
  const { SERIF, MONO, txt, wid, path, paper, at, halftone, highlight, marker, tag, shirt, device, deviceBack, arcs } = kit;

  function wordmark() {
    const w = wid("TWINVEST", 128, { spacing: -0.025 });
    at(540, 215, -0.018, 1, () => {
      paper(torn(w + 90, 168, 11, 4), CREAM);
      highlight(-w / 2 - 12, -2, w + 24, 52, 1, 5);
      txt("TWINVEST", 0, 44, 128, { align: "center", spacing: -0.025 });
    });
  }

  function stationA(t: number) {
    g.fillStyle = YEL;
    g.beginPath();
    g.arc(540, 610, 250, 0, TAU);
    g.fill();
    halftone(790, 700, 170, "rgba(22,22,22,.55)");
    wordmark();
    const lift = io(prog(t, 0.3, 0.8)) * (1 - io(prog(t, 1.75, 2.25)));
    shirt(540, 660, 1.06, 1);
    g.save();
    g.globalAlpha = 0.55 * lift;
    g.fillStyle = PAPER;
    g.fillRect(-60, 340, 1200, 640);
    g.restore();
    const q = twos(t);
    const x = mix(672, 480, lift);
    const y = mix(640, 600, lift);
    const s = mix(1, 1.62, lift);
    const rot = mix(-0.06, 0, lift);
    const f1 = prog(q, 0.82, 1.0);
    const f2 = prog(q, 1.0, 1.18);
    const f3 = prog(q, 1.52, 1.68);
    const f4 = prog(q, 1.68, 1.84);
    const backSide = q >= 1.0 && q < 1.68;
    const sx = Math.max(0.04, backSide ? (q < 1.3 ? f2 : 1 - f3) : q < 1.0 ? 1 - f1 : f4);
    at(x, y, rot, s, () => {
      g.scale(sx, 1);
      if (backSide) deviceBack();
      else device(t, [0, 0]);
    });
    const c = prog(t, 1.08, 1.35) * (1 - prog(t, 1.5, 1.62));
    if (c > 0) {
      marker(bez([800, 470], [740, 420], [660, 470], [590, 550]), out(c), t, { width: 7, color: RED });
      marker([[612, 514], [590, 550], [632, 552]], prog(c, 0.7, 1), t, { width: 7, color: RED });
      at(850, 455, 0.03, back(c), () => {
        paper(torn(300, 108, 4, 3), INK);
        txt("clips on", 0, -6, 40, { align: "center", fill: CREAM });
        txt("your collar", 0, 36, 40, { align: "center", fill: CREAM });
      });
    }
  }

  function strip(t: number, start: number, x: number, y: number, rot: number, w: number, h: number, seed: number, fn: () => void) {
    const p = out(prog(twos(t), start, start + 0.55));
    if (p <= 0) return;
    at(x + (1 - p) * 1150, y, rot, 1, () => {
      paper(torn(w, h, seed, 5), CREAM);
      fn();
    });
  }

  function stationB(t: number) {
    halftone(1000, 860, 220, "rgba(22,22,22,.18)");
    g.fillStyle = YEL;
    g.beginPath();
    g.arc(150, 838, 135, 0, TAU);
    g.fill();
    tag("01", "IT HEARS", 60, 185, prog(t, 2.45, 2.85));
    const q: TextOpts = { fam: SERIF, weight: 600, style: "italic", align: "center" };
    strip(t, 2.2, 470, 310, -0.02, 660, 110, 21, () => txt("“so what’s for dinner?”", 0, 19, 56, q));
    strip(t, 2.7, 620, 450, 0.025, 560, 110, 22, () => txt("“match starts at 8”", 0, 19, 56, q));
    strip(t, 3.05, 610, 645, -0.012, 860, 240, 23, () => {
      txt("“let’s just get", -376, -56, 54, { fam: SERIF, weight: 600, style: "italic" });
      const w = wid("Domino’s", 112, { spacing: -0.03 });
      highlight(-w / 2 + 62, 4, w + 40, 88, out(prog(t, 4, 4.4)), 9);
      const pop = 1 + 0.07 * Math.sin(Math.PI * prog(t, 4.35, 4.75));
      at(82, 86, 0, pop, () => txt("Domino’s", 0, 0, 112, { align: "center", spacing: -0.03 }));
    });
    if (t >= 3.6) marker(loopPts(692, 694, 290, 84), io(prog(t, 4.45, 5.0)), t, { width: 8, color: RED, seed: 3 });
    const lx = Math.round(3 * prog(t, 2.3, 2.6));
    at(150, 828, -0.08, 0.76, () => device(t, [lx * 2, -lx * 2]));
    arcs(225, 772, t, [2.3, 2.85, 3.3, 4.0, 4.45], 26);
  }

  function stationC(t: number) {
    g.fillStyle = YEL;
    at(880, 640, 0.12, 1, () => {
      g.fillRect(-200, -200, 330, 360);
    });
    halftone(110, 730, 180, "rgba(22,22,22,.35)");
    tag("02", "IT FINDS THE STOCK", 60, 135, prog(t, 5.6, 6.0));
    const p = prog(twos(t), 5.85, 6.3);
    if (p <= 0) return;
    at(540, 430, -0.012, mix(0.7, 1, back(p)), () => {
      paper(torn(900, 420, 31, 4), CREAM, 1.2);
      g.strokeStyle = "rgba(60,110,150,.2)";
      g.lineWidth = 2;
      for (let y = -140; y < 200; y += 56) {
        path([[-430, y], [430, y]], false);
        g.stroke();
      }
      txt("who runs Domino’s in India?", -390, -112, 46, { fam: SERIF, weight: 600, style: "italic" });
      const name = "Jubilant FoodWorks";
      let size = 90;
      while (wid(name, size, { spacing: -0.035 }) > 780) size -= 2;
      const w = wid(name, size, { spacing: -0.035 });
      highlight(-396, -2, w + 20, 50, out(prog(t, 6.75, 7.2)), 13);
      g.save();
      g.beginPath();
      g.rect(-400, -100, (w + 20) * out(prog(t, 6.55, 7.05)), 190);
      g.clip();
      txt(name, -390, 28, size, { spacing: -0.035 });
      g.restore();
      const k = prog(twos(t), 7.25, 7.6);
      if (k > 0)
        at(-390, 122, 0, back(k), () => {
          const tw = wid("NSE · JUBLFOOD", 46, { fam: MONO, weight: 700 });
          paper([[0, -44], [tw + 44, -44], [tw + 44, 30], [0, 30]], INK, 0.5);
          txt("NSE · JUBLFOOD", 22, 10, 46, { fam: MONO, weight: 700, fill: CREAM });
        });
    });
  }

  const SLIP = { w: 540, h: 290 };

  function slip(t: number) {
    const h = SLIP.h;
    const w = SLIP.w;
    const pts: Pt[] = [[-w / 2, 0], [w / 2, 0], [w / 2, h]];
    for (let i = 1; i <= 20; i++) pts.push([w / 2 - (w * i) / 20, h - (i % 2) * 14]);
    paper(pts, "#fffdf6", 1.1);
    const q = twos(t);
    txt("BUY", -w / 2 + 36, 156, 54, { fill: RED });
    txt("JUBLFOOD", w / 2 - 36, 156, 54, { align: "right", spacing: -0.02 });
    g.setLineDash([10, 8]);
    g.lineWidth = 3;
    g.strokeStyle = INK;
    path([[-w / 2 + 30, 185], [w / 2 - 30, 185]], false);
    g.stroke();
    g.setLineDash([]);
    txt("qty 2 · no real money", 0, 236, 30, { fam: MONO, weight: 500, align: "center" });
    const s = prog(q, 9.0, 9.2);
    if (s > 0)
      at(0, 62, -0.06, mix(1.8, 1, out(s)), () => {
        g.lineWidth = 6;
        g.strokeStyle = RED;
        g.strokeRect(-182, -38, 364, 76);
        txt("PAPER TRADE", 0, 16, 44, { align: "center", fill: RED, spacing: 0.03 });
      });
  }

  const ROWY = 960 + 560;

  function movingSlip(t: number) {
    if (t < 7.9 || t >= 10.85) return;
    const slot = 960 + 636;
    const push = (io(prog(t, 7.9, 8.25)) + io(prog(t, 8.35, 8.7)) + io(prog(t, 8.8, 9.15))) / 3;
    const fly = io(prog(t, 9.4, 10.35));
    const drop = io(prog(t, 10.45, 10.85));
    const x = mix(1620, 540, fly);
    let y = mix(slot - SLIP.h * (1 - push), 960 + 300, fly);
    y = mix(y, ROWY - 30, drop);
    g.save();
    if (t < 9.4) {
      g.beginPath();
      g.rect(x - 400, slot, 800, 500);
      g.clip();
    }
    at(x, y, -0.05 * Math.sin(Math.PI * fly) - 0.02 * drop, 1, () => {
      g.scale(mix(1, 0.9, drop), mix(1, 0.16, drop));
      g.globalAlpha = 1 - prog(t, 10.7, 10.85);
      slip(t);
    });
    g.restore();
    if (t < 9.4) {
      g.fillStyle = INK;
      g.beginPath();
      g.roundRect(x - 300, slot - 9, 600, 18, 9);
      g.fill();
    }
  }

  const VALS = [0, 6.2, -3.4, 9.1, 5.3, 12.8];
  const STEPS = [12.05, 12.4, 12.75, 13.1, 13.45];

  function money(v: number) {
    return (v > 0.001 ? "+" : v < -0.001 ? "-" : "") + "₹" + Math.abs(v).toFixed(2);
  }

  function stationD(t: number) {
    g.fillStyle = YEL;
    g.beginPath();
    g.arc(960, 210, 190, 0, TAU);
    g.fill();
    halftone(80, 860, 200, "rgba(22,22,22,.3)");
    at(540, 405, 0.006, 1, () => {
      paper(torn(920, 430, 41, 4), CREAM, 1);
      g.strokeStyle = "rgba(226,67,47,.55)";
      g.lineWidth = 3;
      path([[-372, -205], [-372, 205]], false);
      g.stroke();
      txt("PAPER LEDGER", -346, -135, 50, { spacing: 0.02 });
      txt(t >= 10.75 ? "3 trades" : "2 trades", 410, -137, 36, {
        fam: MONO,
        weight: 500,
        align: "right",
        fill: t >= 10.75 ? RED : "#6b665c",
      });
      g.strokeStyle = INK;
      g.lineWidth = 5;
      path([[-346, -102], [410, -102]], false);
      g.stroke();
      g.strokeStyle = "rgba(60,110,150,.3)";
      g.lineWidth = 2;
      [-22, 66, 154].forEach((y) => {
        path([[-346, y], [410, y]], false);
        g.stroke();
      });
      const row = (y: number, tk: string, q: number, hi?: number) => {
        if (hi !== undefined && hi > 0) highlight(-354, y - 46, 772, 62, hi, 17);
        g.save();
        if (hi !== undefined) {
          g.beginPath();
          g.rect(-360, y - 60, 800 * hi, 90);
          g.clip();
        }
        txt("BUY", -346, y, 46, { fam: MONO, weight: 700 });
        txt(tk, -200, y, 46, { fam: MONO, weight: 500 });
        txt("x" + q, 410, y, 46, { fam: MONO, weight: 700, align: "right" });
        g.restore();
      };
      row(-40, "COLPAL", 1);
      row(48, "NESTLEIND", 1);
      if (t >= 10.75) row(136, "JUBLFOOD", 2, out(prog(t, 10.75, 11.25)));
    });
    tag("03", "IT PAPER TRADES", 60, 180, prog(t, 9.9, 10.3));
    const p = prog(twos(t), 11.45, 11.9);
    if (p <= 0) return;
    at(540, 785 + (1 - back(p)) * 300, -0.008, 1, () => {
      paper(torn(920, 270, 43, 4), "#fffdf6", 1);
      g.strokeStyle = "rgba(60,110,150,.17)";
      g.lineWidth = 2;
      for (let x = -440; x <= 440; x += 44) {
        path([[x, -125], [x, 125]], false);
        g.stroke();
      }
      for (let y = -110; y <= 120; y += 44) {
        path([[-450, y], [450, y]], false);
        g.stroke();
      }
      let v = 0;
      const pt = (i: number): Pt => [-30 + i * 90, 60 - ((VALS[i] + 4) / 17) * 140];
      const pts: Pt[] = [pt(0)];
      STEPS.forEach((s, i) => {
        const k = io(prog(t, s, s + 0.3));
        if (k <= 0) return;
        v = mix(VALS[i], VALS[i + 1], k);
        pts.push([mix(pt(i)[0], pt(i + 1)[0], k), mix(pt(i)[1], pt(i + 1)[1], k)]);
      });
      txt("PAPER P&L", -415, -52, 40, { spacing: 0.02 });
      highlight(-422, 20, wid(money(v), 76, { spacing: -0.01 }) + 20, 44, 1, 19);
      txt(money(v), -415, 48, 76, { spacing: -0.01, fill: v < -0.001 ? RED : INK });
      path([[-30, 60 - (4 / 17) * 140], [425, 60 - (4 / 17) * 140]], false);
      g.setLineDash([8, 8]);
      g.strokeStyle = INK;
      g.lineWidth = 2;
      g.stroke();
      g.setLineDash([]);
      if (pts.length > 1) marker(pts, 1, t, { width: 8, color: RED, boil: 1 });
      const last = pts[pts.length - 1];
      g.beginPath();
      g.arc(last[0], last[1], 14, 0, TAU);
      g.fillStyle = RED;
      g.fill();
    });
  }

  function scene(t: number) {
    g.save();
    const scale = kit.scale();
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.clearRect(0, 0, W, H);
    const cam = view(t);
    g.translate(W / 2, H / 2);
    g.scale(cam.z, cam.z);
    g.translate(-cam.x, -cam.y);
    kit.ground(-1, 3, -1, 3);
    const seen = (ox: number, oy: number) => Math.abs(cam.x - ox - 540) < 1150 && Math.abs(cam.y - oy - 480) < 1050;
    const station = (ox: number, oy: number, fn: (t: number) => void) => {
      if (seen(ox, oy)) at(ox, oy, 0, 1, () => fn(t));
    };
    station(0, 0, stationA);
    station(1080, 0, stationB);
    station(1080, 960, stationC);
    station(0, 960, stationD);
    if (t >= 5.15 && t < 9.6) {
      marker(bez([1772, 782], [1810, 950], [1800, 1060], [1750, 1186]), io(prog(t, 5.15, 6.0)), t, {
        width: 8,
        color: RED,
        dash: [22, 18],
        boil: 1,
      });
    }
    movingSlip(t);
    g.restore();
  }

  return {
    scene,
    setScale: kit.setScale,
  };
}