import {
  CREAM,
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
  rng,
  sine,
  torn,
  travel,
  twos,
  type Pt,
  type SceneFactory,
} from "@/components/vox/kit";
import type { TopicScene } from "../types";

const W = 1080;
const H = 960;
const D = 10;

const SEND: Pt = [540, 480];
const RECV: Pt = [1620, 480];
const EMIT = [0.7, 1.3, 1.9, 2.5];
const POP = 0.3;
const SLIDE = 2.5;
const LINE_Y = 700;
const X0 = 450;
const BOX = { x: 1410, top: 530, w: 300, h: 260 };
const STACK = { x: 1880, y: 800, gap: 92 };
const arrive = (i: number) => EMIT[i] + POP + SLIDE;
const cam = (t: number) => travel(t, SEND, [[2.2, 3.3, RECV], [8.3, 9.4, SEND]]);

const create: SceneFactory = (g, fonts, tile) => {
  const kit = createKit(g, fonts, tile);
  const { MONO, txt, wid, path, paper, sticker, at, halftone, highlight, marker, tag, device, arcs } = kit;

  function ghost() {
    g.save();
    g.setLineDash([14, 10]);
    g.lineWidth = 5;
    g.strokeStyle = "rgba(22,22,22,.6)";
    g.beginPath();
    g.roundRect(-92, -124, 184, 248, 30);
    g.stroke();
    g.beginPath();
    g.roundRect(-76, -108, 152, 110, 18);
    g.stroke();
    [-36, 36].forEach((x) => {
      g.beginPath();
      g.roundRect(x - 13, -79, 26, 52, 13);
      g.stroke();
    });
    g.beginPath();
    g.arc(0, 66, 11, 0, TAU);
    g.stroke();
    g.restore();
  }

  function send(t: number) {
    g.fillStyle = YEL;
    g.beginPath();
    g.arc(220, 640, 210, 0, TAU);
    g.fill();
    halftone(640, 900, 130, "rgba(22,22,22,.3)");
    tag(null, "SEND", 60, 120, 1);
    const note = "Mac script now";
    const nw = wid(note, 56);
    at(330, 300, -0.03, 1, () => {
      paper(torn(nw + 70, 104, 51, 4), CREAM);
      highlight(-nw / 2 - 8, -4, wid("Mac script", 56) + 16, 34, 1, 52);
      txt(note, 0, 20, 56, { align: "center" });
    });
    marker(bez([200, 360], [150, 390], [140, 420], [168, 452]), 1, t, { width: 7, color: RED, seed: 4 });
    marker([[146, 432], [168, 452], [190, 434]], 1, t, { width: 7, color: RED, seed: 5 });
    at(860, 250, 0.04, 0.62, ghost);
    const gw = wid("ESP32-S3 later", 40);
    at(850, 420, 0.02, 1, () => {
      paper(torn(gw + 50, 78, 53, 3), CREAM, 0.7);
      txt("ESP32-S3 later", 0, 14, 40, { align: "center" });
    });
    const sent = EMIT.filter((e) => twos(t) >= e && twos(t) < e + 0.6).length;
    const look = sent ? 6 : 0;
    at(220, 620, -0.05, 1, () => device(t, [look, -look / 2]));
    arcs(300, 540, t, EMIT, 22);
  }

  function receive(t: number) {
    g.fillStyle = YEL;
    at(800, 640, 0.1, 1, () => g.fillRect(-210, -230, 380, 420));
    halftone(960, 220, 140, "rgba(22,22,22,.3)");
    tag(null, "RECEIVE", 60, 120, 1);
  }

  function line() {
    g.fillStyle = INK;
    for (let x = 330; x < BOX.x - BOX.w / 2; x += 26) {
      g.beginPath();
      g.arc(x, LINE_Y, 5, 0, TAU);
      g.fill();
    }
  }

  function wave(seed: number) {
    const r = rng(seed);
    g.save();
    g.lineCap = "round";
    g.lineWidth = 7;
    g.strokeStyle = INK;
    for (let i = 0; i < 18; i++) {
      const x = -93 + i * 11;
      const h = 8 + r() * 46 * Math.sin(Math.PI * ((i + 0.5) / 18));
      path([[x, -22 - h], [x, -22 + h]], false);
      g.stroke();
    }
    g.restore();
  }

  function strip(i: number) {
    paper(torn(250, 150, 60 + i, 4), CREAM, 0.8);
    wave(70 + i);
    txt(`chunk ${i + 1}`, 0, 56, 36, { fam: MONO, weight: 700, align: "center" });
  }

  function strips(t: number) {
    const q = twos(t);
    EMIT.forEach((e, i) => {
      if (q < e || q >= arrive(i)) return;
      const pop = prog(q, e, e + POP);
      const k = sine(prog(q, e + POP, arrive(i)));
      const x = mix(X0, BOX.x, k);
      const y = LINE_Y - 85 - 14 * Math.sin(Math.PI * k);
      const rot = 0.035 * Math.sin(i * 1.7 + q * 4);
      at(x, y, rot, mix(0.3, 0.92, back(pop)), () => strip(i));
    });
  }

  function box(t: number) {
    const q = twos(t);
    let squash = 0;
    EMIT.forEach((_, i) => {
      squash += Math.sin(Math.PI * prog(q, arrive(i), arrive(i) + 0.27));
    });
    const sy = 1 - 0.05 * squash;
    const sx = 1 + 0.04 * squash;
    at(BOX.x, BOX.top + BOX.h, 0, 1, () => {
      g.scale(sx, sy);
      const w = BOX.w;
      const h = BOX.h;
      paper([[-w / 2, -h], [-w / 2 - 46, -h - 44], [-w / 2 + 84, -h - 52], [-w / 2 + 120, -h]], "#3a3a3e", 0.5);
      paper([[w / 2, -h], [w / 2 + 46, -h - 44], [w / 2 - 84, -h - 52], [w / 2 - 120, -h]], "#3a3a3e", 0.5);
      sticker(() => {
        g.beginPath();
        g.rect(-w / 2, -h, w, h);
      }, INK, 9);
      const size = kit.fit("receiver", 60, w - 30, 56);
      txt("receiver", 0, -h / 2 + size * 0.36, size, { align: "center", fill: CREAM });
    });
  }

  function card(i: number) {
    paper(torn(380, 120, 80 + i, 3), "#fffdf6", 0.9);
    paper([[-176, -38], [-76, -38], [-76, 34], [-176, 34]], INK, 0.3);
    txt("WAV", -126, 12, 34, { fam: MONO, weight: 700, align: "center", fill: CREAM });
    txt(`chunk_${i + 1}.wav`, -56, 12, 36, { fam: MONO, weight: 700 });
  }

  function cards(t: number) {
    const q = twos(t);
    EMIT.forEach((_, i) => {
      const a = arrive(i) + 0.1;
      const p = prog(q, a, a + 0.45);
      if (p <= 0) return;
      const ty = STACK.y - i * STACK.gap;
      const x = mix(BOX.x + 90, STACK.x + (i % 2 ? 8 : -6), out(p));
      const y = mix(BOX.top + 40, ty, io(p)) - 130 * Math.sin(Math.PI * p);
      at(x, y, mix(0.15, i % 2 ? 0.02 : -0.025, out(p)), mix(0.4, 1, back(p)), () => card(i));
    });
  }

  return {
    scene(t: number) {
      const c = cam(t);
      kit.frame(W, H, c, () => {
        if (kit.seen(c, 0, 0, W, H)) send(t);
        if (kit.seen(c, W, 0, W, H)) at(W, 0, 0, 1, () => receive(t));
        line();
        strips(t);
        box(t);
        cards(t);
      });
    },
    setScale: kit.setScale,
  };
};

const scene: TopicScene = {
  id: "audio-ingest",
  duration: D,
  size: [W, H],
  still: 7.5,
  label:
    "Animation: the device with a note saying Mac script now sends four audio chunks along a dotted line. A dashed outline of the board carries a note saying ESP32-S3 later. A box labelled receiver catches each chunk and turns it into a WAV file card, until four cards are stacked.",
  create,
};

export default scene;
