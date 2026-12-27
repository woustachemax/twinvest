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
  io,
  mix,
  out,
  prog,
  sine,
  torn,
  travel,
  twos,
  type Fonts,
  type Pt,
} from "../vox/kit";

export const W = 1080;
export const H = 960;
export const D = 12;

const A: Pt = [540, 480];
const B: Pt = [540, 1440];
const C: Pt = [1620, 1440];
const cam = (t: number) => travel(t, A, [[3.0, 4.0, B], [6.9, 7.9, C], [11.0, 12.0, A]]);

const EMIT = [1.0, 1.7, 2.4, 3.1];
const POP = 0.3;
const TRAVEL = 2.7;
const arrive = (i: number) => EMIT[i] + POP + TRAVEL;

const ROWS = ["BID 101.20 x4", "ASK 101.25 x2", "BID 101.15 x7", "ASK 101.25 x6"];
const IMB = [0, 0.15, -0.1, -0.5, 0.55];
const DEC = ["", "WAIT", "WAIT", "DOWN", "UP"];
const BIDS = [70, 110, 140, 90];
const ASKS = [80, 120, 100, 130];

const LAPTOP: Pt = [540, 450];
const CABLE = bez([540, 676], [540, 930], [380, 1010], [380, 1296], 80);
const BOARD: Pt = [380, 1540];
const SLIP_FROM: Pt = [810, 1720];
const SLIP_TO: Pt = [1080 + 800, 960 + 420];

function along(pts: Pt[], p: number): Pt {
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const want = lens[lens.length - 1] * p;
  for (let i = 1; i < pts.length; i++) {
    if (lens[i] >= want) {
      const k = (want - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
      return [mix(pts[i - 1][0], pts[i][0], k), mix(pts[i - 1][1], pts[i][1], k)];
    }
  }
  return pts[pts.length - 1];
}

function arrived(t: number) {
  return EMIT.filter((_, i) => twos(t) >= arrive(i)).length;
}

export function createScene(g: CanvasRenderingContext2D, fonts: Fonts, tile: HTMLCanvasElement) {
  const kit = createKit(g, fonts, tile);
  const { MONO, txt, wid, path, paper, sticker, at, halftone, highlight, marker, tag } = kit;

  function stationA(t: number) {
    g.fillStyle = YEL;
    g.beginPath();
    g.arc(250, 700, 230, 0, TAU);
    g.fill();
    halftone(900, 260, 150, "rgba(22,22,22,.3)");
    tag("01", "A MAC REPLAYS TICKS", 60, 120, prog(t, 0.2, 0.6));
    at(LAPTOP[0], LAPTOP[1], 0, 1, () => {
      sticker(() => {
        g.beginPath();
        g.roundRect(-300, -230, 600, 390, 26);
      }, "#1d1d20", 10);
      g.beginPath();
      g.roundRect(-272, -202, 544, 334, 10);
      g.fillStyle = CREAM;
      g.fill();
      txt("REPLAY", -246, -150, 36, { fam: MONO, weight: 700 });
      if (t % 1 < 0.6) {
        g.beginPath();
        g.arc(-80, -162, 11, 0, TAU);
        g.fillStyle = RED;
        g.fill();
      }
      txt("recorded ticks", 246, -152, 28, { fam: MONO, weight: 500, align: "right", fill: "#6b665c" });
      g.strokeStyle = INK;
      g.lineWidth = 4;
      path([[-246, -128], [246, -128]], false);
      g.stroke();
      ROWS.forEach((r, i) => {
        const y = -78 + i * 56;
        const hi = out(prog(twos(t), EMIT[i] - 0.25, EMIT[i]));
        highlight(-252, y - 34, 504, 46, hi, 60 + i);
        txt(r, -238, y, 36, { fam: MONO, weight: 500 });
      });
      paper([[-340, 160], [340, 160], [384, 214], [-384, 214]], "#2b2b2e", 0.8);
      g.fillStyle = "#4a4a4f";
      g.fillRect(-60, 172, 120, 10);
    });
    const nw = wid("wired link", 46);
    at(790, 830, 0.03, 1, () => {
      paper(torn(nw + 60, 92, 71, 4), CREAM, 0.8);
      txt("wired link", 0, 15, 46, { align: "center" });
    });
    marker(bez([640, 830], [600, 840], [575, 860], [560, 900]), 1, t, { width: 7, color: RED, seed: 4 });
    marker([[538, 878], [560, 900], [584, 882]], 1, t, { width: 7, color: RED, seed: 5 });
  }

  function cable(t: number) {
    marker(CABLE, 1, t, { width: 26, color: "#2b2b2e", boil: 0.5, seed: 9 });
    marker(CABLE, 1, t, { width: 6, color: "rgba(251,248,239,.18)", boil: 0.5, seed: 10 });
    g.fillStyle = INK;
    g.beginPath();
    g.roundRect(518, 650, 44, 40, 6);
    g.fill();
  }

  function chip(i: number) {
    paper(torn(170, 70, 80 + i, 3), CREAM, 0.8);
    txt("tick " + (i + 1), 0, 12, 34, { fam: MONO, weight: 700, align: "center" });
  }

  function chips(t: number) {
    const q = twos(t);
    EMIT.forEach((e, i) => {
      if (q < e || q >= arrive(i)) return;
      const start: Pt = [LAPTOP[0] - 120 + i * 40, LAPTOP[1] - 78 + i * 56];
      let pos: Pt;
      let s = 0.85;
      if (q < e + POP) {
        const k = prog(q, e, e + POP);
        pos = [mix(start[0], CABLE[0][0], io(k)), mix(start[1], CABLE[0][1] + 40, io(k)) - 60 * Math.sin(Math.PI * k)];
        s = mix(0.3, 0.85, back(k));
      } else {
        const k = sine(prog(q, e + POP, arrive(i)));
        pos = along(CABLE, Math.min(1, 0.04 + k));
        if (k > 0.9) s = mix(0.85, 0.3, prog(k, 0.9, 1));
      }
      at(pos[0], pos[1], 0.04 * Math.sin(i * 1.9 + q * 3), s, () => chip(i));
    });
  }

  function board(t: number) {
    const q = twos(t);
    const flash = EMIT.some((_, i) => q >= arrive(i) && q < arrive(i) + 0.25);
    const squash = EMIT.reduce((a, _, i) => a + Math.sin(Math.PI * prog(q, arrive(i), arrive(i) + 0.2)), 0);
    at(BOARD[0], BOARD[1], 0, 1, () => {
      g.scale(1 + 0.02 * squash, 1 - 0.02 * squash);
      sticker(() => {
        g.beginPath();
        g.roundRect(-150, -230, 300, 460, 18);
      }, "#1d1d20", 10);
      g.fillStyle = GREY;
      for (let i = 0; i < 16; i++) {
        const y = -200 + i * 26;
        g.fillRect(-134, y, 14, 14);
        g.fillRect(120, y, 14, 14);
      }
      paper([[-92, -200], [92, -200], [92, 40], [-92, 40]], "#d6d1c4", 0.4);
      g.strokeStyle = INK;
      g.lineWidth = 4;
      g.strokeRect(-92, -200, 184, 240);
      marker([[-70, -178], [-50, -160], [-30, -178], [-10, -160], [10, -178], [30, -160], [50, -178], [70, -160]], 1, t, { width: 5, boil: 0.4 });
      txt("ESP32-S3", 0, -80, 36, { fam: MONO, weight: 700, align: "center" });
      txt("N16R8", 0, -36, 30, { fam: MONO, weight: 500, align: "center", fill: "#55524b" });
      g.fillStyle = "#77736a";
      g.fillRect(-30, -244, 60, 26);
      [-56, 56].forEach((x) => {
        g.beginPath();
        g.roundRect(x - 22, 140, 44, 34, 6);
        g.fillStyle = "#3a3a3e";
        g.fill();
      });
      g.beginPath();
      g.arc(0, 96, 13, 0, TAU);
      g.fillStyle = flash ? RED : "#5a2b25";
      g.fill();
    });
  }

  function insides(t: number) {
    const q = twos(t);
    const k = arrived(t);
    const tw = k > 0 ? io(prog(q, arrive(k - 1), arrive(k - 1) + 0.3)) : 1;
    const imb = k > 0 ? mix(IMB[k - 1], IMB[k], tw) : 0;
    at(810, 520, 0.012, 1, () => {
      paper(torn(430, 640, 91, 4), CREAM, 1.1);
      txt("order book", -180, -240, 40);
      for (let i = 0; i < 4; i++) {
        const y = -200 + i * 30;
        const bw = BIDS[i] * (1 + imb * 0.6);
        const aw = ASKS[i] * (1 - imb * 0.6);
        g.fillStyle = INK;
        g.fillRect(-6 - bw * 0.95, y, bw * 0.95, 20);
        g.fillStyle = RED;
        g.fillRect(6, y, aw * 0.95, 20);
      }
      txt("bids", -180, -60, 26, { fam: MONO, weight: 500, fill: "#6b665c" });
      txt("asks", 180, -60, 26, { fam: MONO, weight: 500, align: "right", fill: "#6b665c" });
      txt("imbalance", -180, 20, 40);
      g.strokeStyle = INK;
      g.lineWidth = 4;
      path([[-170, 70], [170, 70]], false);
      g.stroke();
      [-170, -85, 0, 85, 170].forEach((x) => {
        path([[x, 58], [x, 82]], false);
        g.stroke();
      });
      const nx = imb * 170;
      path([[nx, 66], [nx - 16, 40], [nx + 16, 40]]);
      g.fillStyle = RED;
      g.fill();
      txt("fixed point", 180, 114, 26, { fam: MONO, weight: 500, align: "right", fill: "#6b665c" });
      txt("int8 model", -180, 186, 40);
      const pick = k > 0 ? DEC[k] : "";
      ["UP", "DOWN", "WAIT"].forEach((d, i) => {
        const x = -180 + i * 124;
        const on = d === pick;
        if (on) highlight(x - 4, 214, 116, 62, out(prog(q, arrive(k - 1), arrive(k - 1) + 0.25)), 95 + i);
        g.strokeStyle = INK;
        g.lineWidth = 4;
        g.strokeRect(x, 214, 108, 60);
        txt(d, x + 54, 256, 32, { fam: MONO, weight: 700, align: "center", fill: on ? INK : "#6b665c" });
      });
    });
    marker(bez([548, 520], [570, 500], [585, 500], [600, 510]), 1, t, { width: 7, color: RED, seed: 12 });
    marker([[584, 492], [600, 510], [580, 524]], 1, t, { width: 7, color: RED, seed: 13 });
  }

  function stationB(t: number) {
    halftone(980, 860, 160, "rgba(22,22,22,.25)");
    g.fillStyle = YEL;
    at(820, 520, -0.06, 1, () => g.fillRect(-250, -340, 470, 700));
    tag("02", "THE BOARD DECIDES", 60, 905, prog(t, 3.6, 4.0));
    insides(t);
  }

  function slip(t: number) {
    paper(torn(480, 330, 101, 4), "#fffdf6", 1.1);
    txt("DECISION", -200, -104, 32, { fam: MONO, weight: 700 });
    const w = wid("UP", 150, { spacing: -0.02 });
    highlight(-204, -32, w + 30, 70, 1, 103);
    txt("UP", -200, 40, 150, { spacing: -0.02 });
    txt("after tick 4", -200, 110, 30, { fam: MONO, weight: 500, fill: "#6b665c" });
    const s = prog(twos(t), 8.3, 8.5);
    if (s > 0)
      at(50, -10, -0.12, mix(1.8, 1, out(s)), () => {
        g.lineWidth = 6;
        g.strokeStyle = RED;
        g.strokeRect(-10, -40, 180, 120);
        txt("NO REAL", 80, 0, 36, { align: "center", fill: RED, spacing: 0.03 });
        txt("TRADE", 80, 52, 36, { align: "center", fill: RED, spacing: 0.03 });
      });
  }

  function movingSlip(t: number) {
    const q = twos(t);
    if (q < 6.5) return;
    const pop = back(prog(q, 6.5, 6.8));
    const k = io(prog(q, 6.9, 7.9));
    const x = mix(SLIP_FROM[0], SLIP_TO[0], k);
    const y = mix(SLIP_FROM[1], SLIP_TO[1], k) - 160 * Math.sin(Math.PI * k);
    at(x, y, mix(0.04, -0.02, k) - 0.05 * Math.sin(Math.PI * k), mix(0.4, 1, pop), () => slip(t));
  }

  function stopwatch(t: number) {
    const press = Math.sin(Math.PI * prog(twos(t), 7.95, 8.15));
    at(300, 440, -0.03, 1, () => {
      g.fillStyle = INK;
      g.fillRect(-26, -262 + press * 14, 52, 40);
      g.fillRect(-46, -274 + press * 14, 92, 22);
      at(150, -150, 0.8, 1, () => {
        g.fillRect(-16, -26, 32, 30);
      });
      sticker(() => {
        g.beginPath();
        g.arc(0, 0, 210, 0, TAU);
      }, CREAM, 10);
      g.lineWidth = 16;
      g.strokeStyle = INK;
      g.beginPath();
      g.arc(0, 0, 200, 0, TAU);
      g.stroke();
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * TAU;
        const r0 = i % 5 ? 172 : 156;
        g.lineWidth = i % 5 ? 3 : 6;
        path([[Math.cos(a) * r0, Math.sin(a) * r0], [Math.cos(a) * 186, Math.sin(a) * 186]], false);
        g.stroke();
      }
      const a = (Math.floor(t * 4) / 4) * (TAU / 6) - Math.PI / 2;
      g.lineCap = "round";
      g.lineWidth = 9;
      g.strokeStyle = RED;
      path([[-Math.cos(a) * 30, -Math.sin(a) * 30], [Math.cos(a) * 160, Math.sin(a) * 160]], false);
      g.stroke();
      g.lineCap = "butt";
      g.beginPath();
      g.arc(0, 0, 16, 0, TAU);
      g.fillStyle = INK;
      g.fill();
    });
    at(300, 800, 0.015, 1, () => {
      paper(torn(540, 150, 111, 4), INK, 0.8);
      txt("tick to decision", 0, -8, 44, { align: "center", fill: CREAM });
      txt("p50  p99  p99.9", 0, 42, 32, { fam: MONO, weight: 500, align: "center", fill: YEL });
    });
  }

  function stationC(t: number) {
    g.fillStyle = YEL;
    g.beginPath();
    g.arc(300, 440, 290, 0, TAU);
    g.fill();
    halftone(900, 820, 170, "rgba(22,22,22,.3)");
    tag("03", "TIMED IN CPU CYCLES", 60, 110, prog(t, 7.5, 7.9));
    stopwatch(t);
  }

  return {
    scene(t: number) {
      const c = cam(t);
      kit.frame(W, H, c, () => {
        if (kit.seen(c, 0, 0, W, H)) stationA(t);
        if (kit.seen(c, 0, H, W, H)) at(0, H, 0, 1, () => stationB(t));
        if (kit.seen(c, W, H, W, H)) at(W, H, 0, 1, () => stationC(t));
        cable(t);
        board(t);
        chips(t);
        movingSlip(t);
      });
    },
    setScale: kit.setScale,
  };
}
