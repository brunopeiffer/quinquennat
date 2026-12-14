import { useRef } from "react";
import { W, H, GOLDS, kit, useScene } from "./pixel.js";

/* Bandeau d'accueil : l'Élysée la nuit en diorama voxel (pixel art 320 x 180, dessiné par le code).
   Les fenêtres s'éteignent une à une sauf celle du président ; la tour Eiffel scintille au loin.
   Pas de texte dans le dessin : le titre et la phrase restent en HTML (traduits). */

function makeElysee(g) {
  const { rnd, pick, R, disk, shade, off, M, P, voxels, street, hauss, halo } = kit(g, 7);
  const golds = GOLDS;
  const vx = voxels(), { box, get } = vx;

  // rue : dalle, trottoir à bordure rayée, chaussée
  street(vx);
  box(-13, 0, -1, 52, 19, -1, M("#8d8aa0")); box(8, 9, -1, 14, 16, -1, M("#2f6a50")); box(25, 9, -1, 31, 16, -1, M("#2f6a50"));
  // palais
  const WALL = M("#e4e0ee"), WALL2 = M("#eeeaf6"), ROOF = M("#5d6a96"), POST = M("#2c2c38"), LAMP = M("#ffd36b");
  box(0, 0, 0, 39, 5, 7, WALL); box(0, 0, 8, 39, 4, 8, ROOF); box(0, 0, 9, 39, 3, 9, ROOF); box(0, 0, 10, 39, 2, 10, ROOF);
  for (const x of [3, 12, 26, 36]) box(x, 1, 11, x, 1, 12, M("#9a6a58"));
  box(15, 0, 0, 23, 7, 8, WALL2); box(16, 6, 9, 22, 7, 9, WALL2); box(17, 6, 10, 21, 7, 10, WALL2); box(18, 6, 11, 20, 7, 11, WALL2); box(19, 6, 12, 19, 7, 12, WALL2);
  box(0, 6, 0, 5, 15, 6, WALL); box(0, 6, 7, 5, 15, 7, ROOF); box(34, 6, 0, 39, 15, 6, WALL); box(34, 6, 7, 39, 15, 7, ROOF);
  box(0, 19, 0, 15, 19, 0, M("#a8a3b8")); box(23, 19, 0, 39, 19, 0, M("#a8a3b8"));
  for (const x of [16, 22]) { box(x, 19, 0, x, 19, 3, POST); box(x, 19, 4, x, 19, 4, LAMP); }
  box(17, 19, 0, 21, 19, 2, M("#26232f"), { rail: "g" }); for (let x = 17; x <= 21; x++) get(x, 19, 2).top = 1;
  for (const x of [15, 23]) { box(x, 20, 0, x, 20, 0, M("#e9e6dd")); box(x, 20, 1, x, 20, 1, M("#1f2a55")); box(x, 20, 2, x, 20, 2, M("#d4a73c")); }
  for (const x of [7, 32, -7, 46]) { box(x, 21, 0, x, 21, 5, POST); box(x, 21, 6, x, 21, 6, LAMP); }
  box(25, 25, 0, 32, 27, 1, M("#1d1d26")); box(26, 25, 2, 30, 27, 2, M("#34446a")); box(25, 27, 1, 25, 27, 1, LAMP);
  // immeubles haussmanniens de part et d'autre (leurs fenêtres s'éteignent aussi)
  const wins = [];
  const hw = (small) => { const w = { c: pick(golds), lit0: rnd() < 0.6, lit: true, small }; wins.push(w); return w; };
  hauss(vx, -13, -2, { awn: "#2f6e55", win: hw }); hauss(vx, 41, 52, { awn: "#a8323e", win: hw });
  // fenêtres du palais (celle du président reste allumée)
  let pres;
  const win = (cells, small) => { const w = { c: pick(golds), lit0: rnd() < 0.8, lit: true, small }; cells.forEach(([x, y, z]) => { const v = get(x, y, z); if (v) v.w = w; }); wins.push(w); return w; };
  for (const x of [7, 10, 13, 25, 28, 31]) { win([[x, 5, 2], [x, 5, 3]]); win([[x, 5, 5], [x, 5, 6]]); win([[x, 3, 9]], 1); }
  for (const x of [16, 19, 22]) { if (x !== 19) win([[x, 7, 2], [x, 7, 3]]); const w = win([[x, 7, 5], [x, 7, 6]]); if (x === 19) pres = w; }
  for (const x of [2, 4, 35, 37]) { win([[x, 15, 2], [x, 15, 3]]); win([[x, 15, 4], [x, 15, 5]]); }
  for (let z = 0; z <= 2; z++) get(19, 7, z).face = "#e0a040";
  pres.lit0 = true; pres.c = "#ffd978";
  const order = wins.filter((w) => w.lit0 && w !== pres).sort(() => rnd() - 0.5);
  const [os, o] = off(), paint = vx.render(o);

  // fond : nuit, lune, tour Eiffel, Invalides, toits lointains
  const [sky, s] = off(); const sc = ["#06121e", "#081a2a", "#0b2236", "#0e2b42", "#12344d", "#163d57", "#1a4660"];
  for (let y = 0; y < H; y++) { const f = Math.min(1, y / 150) * (sc.length - 1), i = Math.floor(f), fr = f - i; for (let x = 0; x < W; x++) { s.fillStyle = (fr > 0.5 && (x + y) % 2 === 0 && sc[i + 1]) ? sc[i + 1] : sc[i]; s.fillRect(x, y, 1, 1); } }
  disk(228, 24, 13, "#123049", s); disk(228, 24, 10, "#173a55", s); disk(228, 24, 7, "#f1ecd2", s); disk(226, 22, 1, "#d9d2b4", s);
  const EX = 124, EB = 124, EH = 104, ET = EB - EH, epx = [];
  for (let y = 0; y < EH; y++) {
    const yy = ET + y;
    if (y < 5) { R(EX, yy, 1, 1, "#ffe08a", s); continue; }
    const w = Math.round(1 + Math.pow((y - 5) / (EH - 5), 2.2) * 24);
    const gap = y > EH * 0.8 ? Math.round((w - 6) * Math.sqrt(Math.max(0, 1 - Math.pow((EH - y) / (EH * 0.2), 2)))) : y > EH * 0.62 ? Math.round(Math.max(0, w - 7) * 0.45) : 0;
    for (let x = -w; x <= w; x++) { const ax = Math.abs(x); if (ax < gap) continue; const edge = ax >= w - 1 || (gap > 0 && ax <= gap); if (!edge && (x + y) % 3 && (x - y) % 3) continue; R(EX + x, yy, 1, 1, edge ? "#ffcf6e" : "#d89a3c", s); if (yy < 74) epx.push([EX + x, yy]); }
    if (y === 8 || y === Math.round(EH * 0.62) || y === Math.round(EH * 0.81)) R(EX - w - 1, yy, 2 * w + 3, 2, "#ffe08a", s);
  }
  disk(200, 66, 7, "#c99a3a", s); R(191, 66, 19, 24, "#10283a", s); R(199, 55, 3, 5, "#c99a3a", s); R(200, 51, 1, 5, "#ffe08a", s);
  for (let x = 70; x < 260;) {
    const w = 14 + Math.floor(rnd() * 12), top = 64 + Math.floor(rnd() * 12);
    for (let r = 0; r < 6; r++) R(x + Math.floor(r / 2), top + r, w - Math.floor(r / 2) * 2, 1, r ? "#163449" : "#1d4058", s);
    R(x, top + 6, w, H, "#0f2638", s); if (rnd() < 0.7) R(x + 2 + Math.floor(rnd() * (w - 6)), top - 3, 3, 3, "#3a2e3a", s);
    for (let lx = x + 3; lx < x + w - 3; lx += 5) if (rnd() < 0.35) R(lx, top + 2, 1, 2, "#f6c45a", s);
    x += w;
  }
  // lumières des réverbères et des vitrines
  const [fg, q] = off();
  for (const x of [7, 32, -7, 46]) { halo(q, x, 21, 6, 6); const [px, py] = P(x, 22, -1); q.globalAlpha = 0.14; R(px - 8, py, 22, 4, "#ffd36b", q); q.globalAlpha = 1; }
  for (const x of [16, 22]) halo(q, x, 19, 4, 4);
  for (const [x0, x1] of [[-13, -2], [41, 52]]) for (let x = x0; x <= x1; x++) if ((x - x0) % 4 === 1) { const [px, py] = P(x, 21, -1); q.globalAlpha = 0.16; R(px - 2, py, 10, 3, "#f2c46a", q); q.globalAlpha = 1; }
  const stars = Array.from({ length: 70 }, () => ({ x: Math.floor(rnd() * W), y: Math.floor(rnd() * 70), p: rnd() * 6, s: 1 + rnd() * 3 }))
    .filter((st) => Math.abs(st.x - EX) > 14 && (st.x > 88 && st.x < 246 || st.y < 20) && Math.hypot(st.x - 228, st.y - 24) > 15);
  const [px0, py0] = P(19, 7, 6), [fx, fy] = P(19, 6, 12); let shown = -1;

  return (t) => {
    const ph = t % 17, n = order.length, k = ph < 1.5 ? 0 : Math.min(n, Math.floor((ph - 1.5) / 9 * n));
    if (k !== shown) { wins.forEach((w) => (w.lit = w.lit0)); for (let i = 0; i < k; i++) order[i].lit = false; o.clearRect(0, 0, W, H); paint(); shown = k; }
    g.drawImage(sky, 0, 0);
    for (const st of stars) { const b = (Math.sin(t * st.s + st.p) + 1) / 2; R(st.x, st.y, 1, 1, b > 0.8 ? "#ffffff" : b > 0.4 ? "#aac6e6" : "#4a6688"); }
    const bl = Math.cos(t * 1.3) * 80;
    for (const d of [1, -1]) for (let i = 1; i < Math.abs(bl); i++) { g.globalAlpha = (1 - i / Math.abs(bl)) * 0.35; R(EX + Math.sign(bl) * d * i, ET + 2 + Math.floor(i / 40), 1, 1, "#fff2b0"); }
    g.globalAlpha = 1; R(EX - 1, ET + 1, 3, 2, "#fff8d6");
    if (t % 14 < 7) for (let i = 0; i < 30; i++) { const [x, y] = epx[Math.floor(Math.random() * epx.length)]; R(x, y, 1, 1, Math.random() < 0.5 ? "#ffffff" : "#fff3c4"); }
    g.drawImage(os, 0, 0); g.drawImage(fg, 0, 0);
    g.globalAlpha = 0.22 + 0.08 * Math.sin(t * 3); R(px0 - 3, py0 - 2, 10, 14, "#f4c64a"); g.globalAlpha = 1;
    R(fx + 2, fy - 18, 1, 18, "#b8bccc");
    for (let i = 0; i < 10; i++) { const dy = Math.round(Math.sin(t * 4 - i * 0.7)), c = i < 3 ? "#2f5bb8" : i < 6 ? "#e2e5f0" : "#d0454f"; R(fx + 3 + i, fy - 18 + dy, 1, 6, dy < 0 ? shade(c, 0.82) : c); }
  };
}

export default function ElyseePixel({ style }) {
  const ref = useRef(null);
  useScene(ref, makeElysee, [], 12);
  return <canvas ref={ref} width={W} height={H} aria-hidden="true" style={{ imageRendering: "pixelated", ...style }} />;
}
