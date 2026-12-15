import { useRef } from "react";
import { kit, useScene } from "./pixel.js";

/* Vignette animée (pixel art 64 x 64) d'un imprévu, selon son type (TYPES dans App.jsx). */
const S = 64;
// police 3 x 5 des pancartes (le « ! » sert à toutes les causes : grève, pauvreté, salaires…)
const F = { "!": "010010010000010", N: "110101101101101", O: "010101101101010", S: "011100010001110", M: "101111111101101", I: "111010010010111", C: "011100100100011" };

function makeVignette(g, type) {
  const { R, disk, line } = kit(g);
  const text = (str, x, y, c) => { g.fillStyle = c; [...str].forEach((ch, i) => { const gl = F[ch]; for (let j = 0; j < 15; j++) if (gl[j] === "1") g.fillRect(x + i * 4 + j % 3, y + Math.floor(j / 3), 1, 1); }); };
  const person = (x, y, f, m) => { const lg = "#2b2840"; if (f) { R(x + 1, y - 3, 1, 3, lg); R(x + 3, y - 3, 1, 3, lg); } else R(x + 2, y - 3, 2, 3, lg); R(x, y - 8, 5, 5, m.shirt); R(x + 1, y - 11, 3, 3, m.skin); R(x + 1, y - 12, 3, 1, m.hair); R(x + 5, y - 12, 1, 5, m.skin); };
  const D = {
    crise: (t) => {
      R(0, 0, 64, 64, "#1a1030"); for (const [x, y, r] of [[12, 9, 8], [25, 7, 9], [39, 10, 8], [53, 8, 7]]) disk(x, y, r, "#3a3450");
      R(6, 22, 1, 36, "#5a5470"); R(6, 57, 52, 1, "#5a5470"); line(g, [[8, 28], [16, 25], [22, 33], [30, 30], [36, 41], [44, 39], [50, 50], [57, 54]], "#e0524f", 2);
      const fl = t % 2.2; if (fl < 0.35) { if (fl < 0.1) { g.globalAlpha = 0.3; R(0, 0, 64, 64, "#ffffff"); g.globalAlpha = 1; } line(g, [[36, 12], [30, 26], [37, 26], [29, 42]], "#ffe066", 2); }
    },
    climat: (t) => {
      R(0, 0, 64, 32, "#e8803a"); R(0, 32, 64, 32, "#f2b34e");
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 0.6, l = 14 + 2 * Math.sin(t * 4 + i); line(g, [[22 + Math.cos(a) * 11, 22 + Math.sin(a) * 11], [22 + Math.cos(a) * l, 22 + Math.sin(a) * l]], "#ffe066"); }
      disk(22, 22, 9, "#fff3b0"); disk(22, 22, 7, "#ffe066");
      R(46, 8, 6, 38, "#f2efe6"); const h = 12 + 14 * (0.5 + 0.5 * Math.sin(t * 1.2)); R(48, 44 - h, 2, h, "#d0454f"); disk(49, 48, 5, "#d0454f"); for (let y = 12; y < 42; y += 6) R(52, y, 2, 1, "#8a6a44");
      for (let x = 0; x < 64; x++) R(x, 58 + Math.round(Math.sin(x * 0.4 + t * 5)), 1, 1, "#ffd28a");
    },
    sante: (t) => {
      R(0, 0, 64, 64, "#13223f"); R(0, 50, 64, 14, "#2a2a3a"); for (let x = -((t * 30) % 12); x < 64; x += 12) R(x, 57, 6, 1, "#8d89a6");
      const on = Math.floor(t * 6) % 2; if (on) { g.globalAlpha = 0.25; disk(27, 27, 11, "#3a7bff"); g.globalAlpha = 1; }
      R(8, 30, 38, 18, "#f2efe6"); R(46, 36, 10, 12, "#f2efe6"); R(48, 38, 6, 5, "#7fb0d8"); R(8, 42, 48, 2, "#d0454f"); R(24, 31, 3, 9, "#d0454f"); R(21, 34, 9, 3, "#d0454f");
      R(24, 26, 6, 4, on ? "#3a7bff" : "#1a2a6a"); disk(18, 49, 4, "#111"); disk(46, 49, 4, "#111"); disk(18, 49, 1, "#8d89a6"); disk(46, 49, 1, "#8d89a6");
    },
    international: (t) => {
      R(0, 0, 64, 38, "#7ec3e8"); R(0, 38, 64, 26, "#1f5f8a"); disk(52, 10, 5, "#fff3b0");
      for (let x = 0; x < 64; x += 6) R((x + t * 8) % 64, 42 + ((x / 6) % 2) * 7, 3, 1, "#9fd3ef");
      const b = Math.round(Math.sin(t * 2) * 1.2), cols = ["#d0454f", "#2f5bb8", "#f0c04a", "#5aa36b", "#e07a3a"];
      R(46, 20 + b, 8, 16, "#e9e6dd"); R(48, 23 + b, 4, 2, "#7fb0d8"); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) R(12 + i * 8, 30 + b - j * 6, 7, 5, cols[(i + j * 3) % 5]);
      R(8, 36 + b, 48, 7, "#8a2f3a"); R(10, 43 + b, 44, 2, "#5a1f2a"); const gx = (t * 12) % 80 - 8; R(gx, 12, 2, 1, "#2a2a36"); R(gx + 2, 11, 1, 1, "#2a2a36"); R(gx + 3, 12, 2, 1, "#2a2a36");
    },
    social: (t) => {
      R(0, 0, 64, 64, "#3a2f5a"); R(0, 50, 64, 14, "#2a2440");
      const ms = [{ shirt: "#d9534f", skin: "#f1c9a5", hair: "#2a1c14" }, { shirt: "#4f7fc4", skin: "#d9a06b", hair: "#5b3a22" }, { shirt: "#f0c04a", skin: "#a8714a", hair: "#c9a25a" }];
      [[8, "!"], [28, "!!"], [48, ""]].forEach(([x, s], i) => {
        const f = Math.floor(t * 5 + i) % 2; person(x, 52 - (f ? 0 : 1), f, ms[i]);
        if (s) { R(x + 5, 30, 1, 12, "#8a6a44"); const bw = s.length * 4 + 3; R(x + 5 - bw / 2, 22, bw, 9, "#f2efe6"); text(s, Math.round(x + 7 - bw / 2), 24, "#c0392b"); }
      });
    },
    opportunite: (t) => {
      R(0, 0, 64, 64, "#14324a"); const a = 0.5 + 0.5 * Math.sin(t * 3);
      g.globalAlpha = 0.15 + 0.2 * a; disk(32, 26, 18, "#ffe58a"); g.globalAlpha = 1; disk(32, 26, 11, "#ffe58a"); disk(32, 24, 5, "#fff6c8"); R(27, 36, 10, 9, "#9aa0b8"); R(27, 39, 10, 1, "#6a7090"); R(27, 42, 10, 1, "#6a7090");
      for (let i = 0; i < 6; i++) { const b = (Math.sin(t * 4 + i * 1.7) + 1) / 2; if (b < 0.5) continue; const x = [8, 56, 12, 52, 20, 46][i], y = [14, 12, 44, 46, 6, 6][i]; R(x, y - 1, 1, 3, "#ffffff"); R(x - 1, y, 3, 1, "#ffffff"); }
    },
    lobby: (t) => {
      R(0, 0, 64, 64, "#2a2430"); const a = Math.round(Math.max(0, Math.sin(t * 1.5)) * 10);
      if (a > 4) for (let i = 0; i < 4; i++) R(16 + i * 8, 30 - a + 2 + (i % 2) * 2, 8, 5, "#4fa36b");
      R(12, 26 - a, 40, 4, "#8a5a32"); R(12, 30, 40, 22, "#7a4a2a"); R(12, 30, 40, 2, "#9a6a3a"); R(26, 22 - a, 12, 2, "#3a2418"); R(26, 22 - a, 2, 4, "#3a2418"); R(36, 22 - a, 2, 4, "#3a2418"); R(30, 34, 4, 3, "#d4a73c");
    },
    ethique: (t) => {
      R(0, 0, 64, 64, "#2f3d5a"); R(31, 16, 2, 40, "#d4a73c"); R(22, 54, 20, 4, "#d4a73c");
      const a = Math.sin(t * 1.4) * 0.35, ends = [-1, 1].map((d) => [32 + d * 18 * Math.cos(a), 18 + d * 18 * Math.sin(a)]); line(g, ends, "#d4a73c", 2);
      ends.forEach(([x, y], i) => {
        line(g, [[x, y], [x - 5, y + 12]], "#c9cfe0"); line(g, [[x, y], [x + 5, y + 12]], "#c9cfe0"); R(x - 7, y + 12, 14, 3, "#d4a73c");
        if (i) { disk(x, y + 9, 2, "#d0454f"); disk(x + 3, y + 9, 2, "#d0454f"); R(x - 1, y + 10, 5, 1, "#d0454f"); } else for (let k = 0; k < 3; k++) R(x - 3, y + 10 - k * 2, 6, 2, "#f4c64a");
      });
    },
  };
  return D[type] || D.crise;
}

export default function Vignette({ type, size = 76, style }) {
  const ref = useRef(null);
  useScene(ref, (g) => makeVignette(g, type), [type], 0.2);
  return <canvas ref={ref} width={S} height={S} aria-hidden="true" style={{ imageRendering: "pixelated", width: size, height: size, borderRadius: 12, display: "block", ...style }} />;
}
