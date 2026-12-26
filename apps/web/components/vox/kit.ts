export const TAU = Math.PI * 2;
export const PAPER = "#ebe5d8";
export const INK = "#161616";
export const YEL = "#ffe500";
export const RED = "#e2432f";
export const CREAM = "#fbf8ef";
export const SHIRT = "#647f8c";
export const SHIRT2 = "#85a0ab";
export const GREY = "#b9b4a8";

export type Pt = [number, number];
export type TextOpts = {
  fam?: string;
  weight?: number;
  style?: string;
  spacing?: number;
  align?: CanvasTextAlign;
  fill?: string;
};
export type MarkerOpts = { seed?: number; boil?: number; dash?: number[]; width?: number; color?: string };
export type Fonts = { sans: string; serif: string; mono: string };
export type Scene = { scene: (t: number) => void; setScale: (k: number) => void };
export type SceneFactory = (g: CanvasRenderingContext2D, fonts: Fonts, tile: HTMLCanvasElement) => Scene;

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const io = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const out = (p: number) => 1 - Math.pow(1 - p, 3);
export const back = (p: number) => {
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2);
};
export const twos = (t: number) => Math.floor(t * 15 + 1e-6) / 15;
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export function rng(seed: number) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

export function torn(w: number, h: number, seed: number, amp = 5, step = 26): Pt[] {
  const r = rng(seed);
  const pts: Pt[] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number) => {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
    for (let i = 0; i < n; i++) {
      const k = i ? (r() - 0.5) * 2 * amp : 0;
      pts.push([mix(x0, x1, i / n) + nx * k, mix(y0, y1, i / n) + ny * k]);
    }
  };
  edge(-w / 2, -h / 2, w / 2, -h / 2, 0, 1);
  edge(w / 2, -h / 2, w / 2, h / 2, 1, 0);
  edge(w / 2, h / 2, -w / 2, h / 2, 0, 1);
  edge(-w / 2, h / 2, -w / 2, -h / 2, 1, 0);
  return pts;
}

export function bez(a: Pt, b: Pt, c: Pt, d: Pt, n = 60): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    const at = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
    return [at(0), at(1)] as Pt;
  });
}

export function loopPts(cx: number, cy: number, rx: number, ry: number): Pt[] {
  return Array.from({ length: 80 }, (_, i) => {
    const a = -2.7 + (i / 79) * TAU * 1.08;
    const k = 1 + (0.05 * i) / 79;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k - (6 * i) / 79] as Pt;
  });
}

export type Cam = { x: number; y: number; z: number };
export type Move = [number, number, Pt];

export const sine = (p: number) => 0.5 - 0.5 * Math.cos(Math.PI * p);

export function travel(t: number, start: Pt, moves: Move[], bump = 0.025): Cam {
  let from = start;
  let pos = start;
  let z = 1;
  moves.forEach(([a, b, to]) => {
    if (t >= a) {
      const p = prog(t, a, b);
      const k = io(p);
      pos = [mix(from[0], to[0], k), mix(from[1], to[1], k)];
      if (t < b) z = 1 + bump * Math.sin(Math.PI * p);
    }
    from = to;
  });
  return { x: pos[0], y: pos[1], z };
}

export function makeTile(W = 1080, H = 960) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d")!;
  const r = rng(99);
  x.fillStyle = PAPER;
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < 26000; i++) {
    x.fillStyle = r() < 0.5 ? "rgba(90,70,40,.09)" : "rgba(255,255,255,.35)";
    x.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2);
  }
  x.lineWidth = 1;
  for (let i = 0; i < 700; i++) {
    const px = r() * W;
    const py = r() * H;
    x.strokeStyle = "rgba(110,90,55,.10)";
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo(px + r() * 14 - 7, py + r() * 14 - 7, px + r() * 30 - 15, py + r() * 30 - 15);
    x.stroke();
  }
  x.strokeStyle = "rgba(22,22,22,.055)";
  x.lineWidth = 2;
  for (let px = 60; px < W; px += 120) {
    x.beginPath();
    x.moveTo(px, 0);
    x.lineTo(px, H);
    x.stroke();
  }
  for (let py = 60; py < H; py += 120) {
    x.beginPath();
    x.moveTo(0, py);
    x.lineTo(W, py);
    x.stroke();
  }
  return c;
}

export function createKit(g: CanvasRenderingContext2D, fonts: Fonts, tile: HTMLCanvasElement) {
  const SANS = fonts.sans;
  const SERIF = fonts.serif;
  const MONO = fonts.mono;
  let scale = 1;

  function font(size: number, fam = SANS, weight = 900, style = "normal") {
    g.font = `${style} ${weight} ${size}px ${fam}`;
  }

  function txt(s: string, x: number, y: number, size: number, o: TextOpts = {}) {
    font(size, o.fam, o.weight, o.style);
    g.letterSpacing = (o.spacing || 0) * size + "px";
    g.textAlign = o.align || "left";
    g.textBaseline = "alphabetic";
    g.fillStyle = o.fill || INK;
    g.fillText(s, x, y);
    const w = g.measureText(s).width;
    g.letterSpacing = "0px";
    return w;
  }

  function wid(s: string, size: number, o: TextOpts = {}) {
    font(size, o.fam, o.weight, o.style);
    g.letterSpacing = (o.spacing || 0) * size + "px";
    const w = g.measureText(s).width;
    g.letterSpacing = "0px";
    return w;
  }

  function path(pts: Pt[], close = true) {
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (close) g.closePath();
  }

  function shadowOn(k = 1) {
    g.shadowColor = "rgba(30,24,12,.32)";
    g.shadowBlur = 18 * k * scale;
    g.shadowOffsetX = 9 * k * scale;
    g.shadowOffsetY = 14 * k * scale;
  }

  function shadowOff() {
    g.shadowColor = "transparent";
    g.shadowBlur = g.shadowOffsetX = g.shadowOffsetY = 0;
  }

  function paper(pts: Pt[], fill: string, lift = 1) {
    shadowOn(lift);
    path(pts);
    g.fillStyle = fill;
    g.fill();
    shadowOff();
  }

  function sticker(shape: () => void, fill: string, border = 9, lift = 1) {
    g.lineJoin = "round";
    shadowOn(lift);
    shape();
    g.lineWidth = border * 2;
    g.strokeStyle = CREAM;
    g.stroke();
    g.fillStyle = CREAM;
    g.fill();
    shadowOff();
    shape();
    g.fillStyle = fill;
    g.fill();
  }

  function at(x: number, y: number, rot: number, s: number | undefined, fn: () => void) {
    g.save();
    g.translate(x, y);
    g.rotate(rot || 0);
    const k = s === undefined ? 1 : s;
    g.scale(k, k);
    fn();
    g.restore();
  }

  function halftone(cx: number, cy: number, r: number, color: string, gap = 17) {
    g.fillStyle = color;
    for (let y = -r; y <= r; y += gap) {
      for (let x = -r; x <= r; x += gap) {
        const ox = ((Math.round((y + r) / gap) % 2) * gap) / 2;
        const d = Math.hypot(x + ox, y) / r;
        if (d > 1) continue;
        g.beginPath();
        g.arc(cx + x + ox, cy + y, gap * 0.42 * (0.25 + 0.75 * d), 0, TAU);
        g.fill();
      }
    }
  }

  function highlight(x: number, y: number, w: number, h: number, p: number, seed: number, color = YEL) {
    if (p <= 0) return;
    const r = rng(seed);
    const top: Pt[] = [];
    const bot: Pt[] = [];
    const n = 14;
    const end = w * p;
    for (let i = 0; i <= n; i++) {
      const px = x + (end * i) / n;
      top.push([px, y + (r() - 0.5) * 8 - (i / n) * 6]);
      bot.unshift([px + 6, y + h + (r() - 0.5) * 8 - (i / n) * 6]);
    }
    g.save();
    g.globalCompositeOperation = "multiply";
    path(top.concat(bot));
    g.fillStyle = color;
    g.fill();
    g.restore();
  }

  function marker(pts: Pt[], p: number, t: number, o: MarkerOpts = {}) {
    if (p <= 0) return;
    const r = rng((o.seed || 7) + Math.floor(t * 8) * 31);
    const boil = o.boil === undefined ? 1.6 : o.boil;
    const q: Pt[] = pts.map(([x, y]) => [x + (r() - 0.5) * 2 * boil, y + (r() - 0.5) * 2 * boil]);
    const lens = [0];
    for (let i = 1; i < q.length; i++) lens.push(lens[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const total = lens[lens.length - 1] * p;
    const cut: Pt[] = [q[0]];
    for (let i = 1; i < q.length; i++) {
      if (lens[i] <= total) {
        cut.push(q[i]);
        continue;
      }
      const k = (total - lens[i - 1]) / (lens[i] - lens[i - 1] || 1);
      if (k > 0) cut.push([mix(q[i - 1][0], q[i][0], k), mix(q[i - 1][1], q[i][1], k)]);
      break;
    }
    g.save();
    g.setLineDash(o.dash || []);
    g.lineCap = "round";
    g.lineJoin = "round";
    g.lineWidth = o.width || 6;
    g.strokeStyle = o.color || INK;
    path(cut, false);
    g.stroke();
    g.restore();
  }

  function tag(n: string | null, label: string, x: number, y: number, p: number) {
    if (p <= 0) return;
    const s = back(p);
    at(x, y, -0.025, 1, () => {
      g.scale(s, s);
      const lw = wid(label, 40, { spacing: 0.04 });
      const x0 = n ? 78 : 0;
      if (n) paper([[0, -40], [78, -40], [78, 22], [0, 22]], YEL, 0.6);
      paper([[x0, -40], [x0 + lw + 44, -40], [x0 + lw + 44, 22], [x0, 22]], INK, 0.6);
      if (n) txt(n, 39, 7, 40, { align: "center" });
      txt(label, x0 + 22, 6, 40, { fill: CREAM, spacing: 0.04 });
    });
  }

  function shirt(cx: number, cy: number, s: number, alpha: number) {
    g.save();
    g.globalAlpha = alpha;
    at(cx, cy, 0, s, () => {
      const outline = () => {
        g.beginPath();
        g.moveTo(-100, -150);
        g.bezierCurveTo(-150, -128, -250, -112, -306, -78);
        g.quadraticCurveTo(-340, -56, -346, -18);
        g.lineTo(-362, 196);
        g.lineTo(362, 196);
        g.lineTo(346, -18);
        g.quadraticCurveTo(340, -56, 306, -78);
        g.bezierCurveTo(250, -112, 150, -128, 100, -150);
        g.quadraticCurveTo(0, -178, -100, -150);
        g.closePath();
      };
      sticker(outline, SHIRT, 11);
      path([[-100, -150], [0, -52], [100, -150], [0, -168]]);
      g.fillStyle = "#3f545e";
      g.fill();
      g.setLineDash([12, 10]);
      g.lineWidth = 3;
      g.strokeStyle = "rgba(251,248,239,.55)";
      const seams: Pt[][] = [
        [[-270, 196], [-258, 24]],
        [[270, 196], [258, 24]],
        [[-22, -20], [-22, 196]],
        [[22, -20], [22, 196]],
      ];
      seams.forEach((l) => {
        path(l, false);
        g.stroke();
      });
      g.setLineDash([]);
      [-1, 1].forEach((m) => {
        paper([[m * 100, -152], [0, -52], [m * 52, 50], [m * 66, 52], [m * 176, -40], [m * 170, -54]], SHIRT2, 0.5);
        g.setLineDash([9, 8]);
        path([[m * 98, -134], [m * 18, -50], [m * 59, 32], [m * 154, -46]], false);
        g.stroke();
        g.setLineDash([]);
      });
      [-10, 70, 150].forEach((y) => {
        g.beginPath();
        g.arc(0, y, 12, 0, TAU);
        g.fillStyle = CREAM;
        g.fill();
        g.fillStyle = INK;
        g.fillRect(-6, y - 2, 4, 4);
        g.fillRect(2, y - 2, 4, 4);
      });
    });
    g.restore();
  }

  function casing(fill: string) {
    sticker(() => {
      g.beginPath();
      g.roundRect(-92, -124, 184, 248, 30);
    }, fill, 10);
  }

  function device(t: number, look: Pt) {
    casing("#1d1d20");
    g.beginPath();
    g.roundRect(-76, -108, 152, 110, 18);
    g.fillStyle = "#f4f1e6";
    g.fill();
    const blink = [2.9, 6.3, 9.9, 13.2].some((b) => t >= b && t < b + 0.14) ? 0.12 : 1;
    const wide = 1 + 0.16 * out(prog(t, 4, 4.25)) * (1 - prog(t, 4.9, 5.15));
    [-36, 36].forEach((x) => {
      g.save();
      g.translate(x + look[0], -53 + look[1]);
      g.scale(wide, wide * blink);
      g.beginPath();
      g.roundRect(-13, -26, 26, 52, 13);
      g.fillStyle = INK;
      g.fill();
      g.restore();
    });
    const on = t % 1.5 < 0.85;
    g.beginPath();
    g.arc(0, 66, 11, 0, TAU);
    g.fillStyle = on ? RED : "#5a2b25";
    g.fill();
    g.fillStyle = "#5b5b60";
    [-18, 0, 18].forEach((x) => {
      g.beginPath();
      g.arc(x, 96, 4, 0, TAU);
      g.fill();
    });
  }

  function deviceBack() {
    casing("#1d1d20");
    g.beginPath();
    g.roundRect(-34, -48, 100, 142, 14);
    g.fillStyle = "#000";
    g.fill();
    paper([[-46, -60], [50, -60], [50, 80], [-46, 80]], GREY, 0.5);
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.strokeRect(-46, -60, 96, 140);
    g.fillStyle = INK;
    g.fillRect(-62, -56, 22, 30);
    g.fillStyle = "#77736a";
    g.fillRect(-24, -34, 52, 8);
    g.fillRect(-24, 46, 52, 8);
  }

  function arcs(x: number, y: number, t: number, times: number[], r0: number) {
    times.forEach((start) => {
      const p = prog(t, start, start + 0.8);
      if (p <= 0 || p >= 1) return;
      g.save();
      g.globalAlpha = 1 - p;
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.arc(x, y, r0 + i * 28 + p * 40, -0.75, 0.35);
        g.lineWidth = 8;
        g.lineCap = "round";
        g.strokeStyle = INK;
        g.stroke();
      }
      g.restore();
    });
  }

  function ground(i0: number, i1: number, j0: number, j1: number) {
    for (let i = i0; i < i1; i++) for (let j = j0; j < j1; j++) g.drawImage(tile, i * tile.width, j * tile.height);
  }

  function frame(W: number, H: number, cam: Cam, draw: () => void) {
    g.save();
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.clearRect(0, 0, W, H);
    g.translate(W / 2, H / 2);
    g.scale(cam.z, cam.z);
    g.translate(-cam.x, -cam.y);
    const tw = tile.width;
    const th = tile.height;
    ground(Math.floor((cam.x - W) / tw), Math.ceil((cam.x + W) / tw), Math.floor((cam.y - H) / th), Math.ceil((cam.y + H) / th));
    draw();
    g.restore();
  }

  function seen(cam: Cam, ox: number, oy: number, W: number, H: number) {
    return Math.abs(cam.x - ox - W / 2) < W * 1.06 && Math.abs(cam.y - oy - H / 2) < H * 1.09;
  }

  function wrap(s: string, size: number, max: number, o: TextOpts = {}) {
    const lines: string[] = [];
    let cur = "";
    s.split(" ").forEach((w) => {
      const next = cur ? cur + " " + w : w;
      if (cur && wid(next, size, o) > max) {
        lines.push(cur);
        cur = w;
      } else cur = next;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function fit(s: string, size: number, max: number, min: number, o: TextOpts = {}) {
    let k = size;
    while (k > min && wid(s, k, o) > max) k -= 1;
    return k;
  }

  return {
    frame,
    seen,
    wrap,
    fit,
    SANS,
    SERIF,
    MONO,
    font,
    txt,
    wid,
    path,
    shadowOn,
    shadowOff,
    paper,
    sticker,
    at,
    halftone,
    highlight,
    marker,
    tag,
    shirt,
    casing,
    device,
    deviceBack,
    arcs,
    ground,
    scale: () => scale,
    setScale(k: number) {
      scale = k;
    },
  };
}

export type Kit = ReturnType<typeof createKit>;
