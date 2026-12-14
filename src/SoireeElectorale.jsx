import { useRef } from "react";
import { W, H, kit, useScene } from "./pixel.js";

/* Soirée électorale en diorama voxel : une foule devant l'écran géant du QG de campagne.
   mode : "wait" (urne, avant 20 h) · "est" (estimation : barres vous / adversaire, share = votre score en %)
          "win" (drapeau, confettis, foule qui saute) · "lose" (écran éteint, pluie, la foule s'en va).
   Pas de texte dans le dessin : chiffres et phrases restent en HTML (traduits). */
const MINT = "#8FD1B0", CORAL = "#C97B7B";

function makeSoiree(g, mode, share) {
  const { rnd, pick, R, off, grad, M, P, voxels, hauss, someone, actor } = kit(g, 55);
  const vx = voxels(), { box } = vx;
  box(-13, 0, -2, 52, 30, -2, M("#262434")); box(-13, 0, -1, 52, 30, -1, M("#6e6a7e"));
  hauss(vx, -13, -2, { awn: "#2f6e55" }); hauss(vx, 41, 52, { awn: "#a8323e" });
  // scène, portique, écran géant, enceintes, pupitre
  box(2, 2, 0, 37, 8, 0, M("#2a2838"));
  box(5, 4, 1, 6, 5, 24, M("#3a3848")); box(33, 4, 1, 34, 5, 24, M("#3a3848")); box(5, 4, 25, 34, 5, 25, M("#3a3848"));
  box(7, 4, 5, 32, 4, 22, M("#111111"), { face: "#0b1020" });
  box(0, 6, 0, 2, 7, 6, M("#1d1d26")); box(37, 6, 0, 39, 7, 6, M("#1d1d26"));
  box(17, 7, 1, 22, 8, 3, M("#2f4f9a"));
  const [os, o] = off(); vx.render(o)();
  for (const [x, c] of [[3, "#2f5bb8"], [4, "#e2e5f0"], [35, "#e2e5f0"], [36, "#d0454f"]]) { const [sx, sy] = P(x, 3, 22); R(sx, sy, 4, 40, c, o); }
  const [sky, s] = off(); grad(s, ["#06121e", "#0a1a30", "#0e2440", "#13304f"]);
  const stars = Array.from({ length: 60 }, () => ({ x: Math.floor(rnd() * W), y: Math.floor(rnd() * 40), p: rnd() * 6, s: 1 + rnd() * 3 }));
  const [s0x, s0y0] = P(7, 4, 22), s0y = s0y0 + 1, sw = 104, sh = 72;
  const crowd = [];
  for (let y = 11; y <= 29; y += 2) for (let i = 0; i < 14; i++) crowd.push({ x: -10 + i * 4.5 + (y % 4) * 1.5 + rnd() * 2, y, ...someone(), ph: rnd() * 6, flag: rnd() < 0.25, dir: rnd() < 0.5 ? -1 : 1, d: rnd() * 3 });
  let parts = [], last = 0;

  return (t) => {
    let dt = t - last; last = t; if (dt < 0 || dt > 0.1) dt = 0.016;
    const win = mode === "win", lose = mode === "lose";
    g.drawImage(sky, 0, 0);
    for (const st of stars) { const b = (Math.sin(t * st.s + st.p) + 1) / 2; R(st.x, st.y, 1, 1, b > 0.8 ? "#ffffff" : b > 0.4 ? "#aac6e6" : "#4a6688"); }
    // projecteurs
    if (!lose) for (const d of [-1, 1]) { const a = Math.sin(t * 0.8 + d) * 0.6; g.globalAlpha = 0.08; for (let i = 0; i < 120; i++) R(160 + d * 90 + Math.sin(a) * i * d, 170 - i * 1.3, 6, 1, "#cfe0ff"); g.globalAlpha = 1; }
    g.drawImage(os, 0, 0);
    // l'écran
    R(s0x, s0y, sw, sh, "#0b1020");
    if (mode === "wait") {
      // urne transparente, enveloppes qui tombent
      const bx = s0x + 34, by = s0y + 26;
      R(bx, by, 36, 34, "#2a3a5a"); R(bx + 2, by + 2, 32, 30, "#1a2440"); R(bx + 12, by - 2, 12, 3, "#c9cfe0");
      for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1, y = s0y + 4 + k * 26; if (y < by) { R(bx + 13, y, 10, 7, "#e9e6dd"); R(bx + 13, y, 10, 1, "#bdb6a5"); } }
      for (let i = 0; i < 9; i++) R(bx + 4 + (i % 3) * 10, by + 22 - Math.floor(i / 3) * 5, 8, 4, i % 2 ? "#e9e6dd" : "#d4cfc0");
    } else if (mode === "est") {
      const f = Math.min(1, t / 2), a = share / 100, bw = sw - 16;
      R(s0x + 8, s0y + 18, bw, 12, "#1d2a55"); R(s0x + 8, s0y + 18, Math.round(bw * a * f), 12, MINT);
      R(s0x + 8, s0y + 42, bw, 12, "#1d2a55"); R(s0x + 8, s0y + 42, Math.round(bw * (1 - a) * f), 12, CORAL);
      if (f >= 1 && Math.floor(t * 2) % 2) R(s0x + 8 + bw / 2, s0y + 14, 1, 44, "#e9edf7");
    } else if (win) {
      // drapeau qui flotte
      for (let x = 0; x < 60; x++) { const dy = Math.round(Math.sin(t * 4 - x * 0.15) * 3), c = x < 20 ? "#2f5bb8" : x < 40 ? "#e2e5f0" : "#d0454f"; R(s0x + 22 + x, s0y + 14 + dy, 1, 40, c); }
    } else {
      // écran qui grésille puis s'éteint
      const k = Math.max(0, 1 - t / 4);
      for (let i = 0; i < 160 * k; i++) R(s0x + Math.random() * sw, s0y + Math.random() * sh, 2, 1, "#5a6078");
    }
    // la foule, de dos
    for (const p of crowd) {
      let x = p.x; if (lose) x += p.dir * Math.max(0, t - 1 - p.d) * 6;
      if (x < -16 || x > 56) continue;
      const bob = win ? Math.max(0, Math.sin(t * 9 + p.ph)) * 3 : 0, flag = p.flag && !lose;
      const [sx, sy] = actor(g, x, p.y, p, lose ? Math.floor(t * 5 + p.ph) % 2 : 0, bob, 1);
      if (flag) { R(sx + 5, sy - 18, 1, 8, "#8a6a44"); const wv = win ? Math.round(Math.sin(t * 6 + p.ph)) : 0; R(sx + 6, sy - 18 + wv, 2, 4, "#2f5bb8"); R(sx + 8, sy - 18 + wv, 2, 4, "#e2e5f0"); R(sx + 10, sy - 18 + wv, 2, 4, "#d0454f"); }
    }
    // confettis ou pluie
    if (win) for (let i = 0; i < 3; i++) parts.push({ x: Math.random() * W, y: -2, vx: (Math.random() - 0.5) * 20, vy: 20 + Math.random() * 30, c: pick(["#f4c64a", "#d0454f", "#2f5bb8", "#e2e5f0", MINT]), k: "c" });
    if (lose) for (let i = 0; i < 6; i++) parts.push({ x: Math.random() * (W + 60), y: -4, vx: -20, vy: 160 + Math.random() * 60, k: "r" });
    parts = parts.filter((p) => p.y < H);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === "c") R(p.x + Math.sin(t * 6 + p.x) * 2, p.y, 2, 1, p.c); else { g.globalAlpha = 0.5; R(p.x, p.y, 1, 4, "#7fa6d8"); g.globalAlpha = 1; } }
    if (lose) { g.globalAlpha = Math.min(0.4, t * 0.1); R(0, 0, W, H, "#050a18"); g.globalAlpha = 1; }
  };
}

export default function SoireeElectorale({ mode, share = 50, style }) {
  const ref = useRef(null);
  useScene(ref, (g) => makeSoiree(g, mode, share), [mode, share], mode === "lose" ? 6 : 3);
  return <canvas ref={ref} width={W} height={H} aria-hidden="true" style={{ imageRendering: "pixelated", display: "block", width: "100%", aspectRatio: "16 / 9", ...style }} />;
}
