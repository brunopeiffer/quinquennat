import { useEffect, useRef } from "react";

/* Bandeau d'accueil : l'Élysée la nuit en diorama voxel (pixel art 320 x 180, dessiné par le code).
   Les fenêtres s'éteignent une à une sauf celle du président ; la tour Eiffel scintille au loin.
   Pas de texte dans le dessin : le titre et la phrase restent en HTML (traduits). */
const W = 320, H = 180;

function makeElysee(g) {
  const R = (x, y, w, h, c, ctx = g) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const disk = (cx, cy, r, c, ctx = g) => { ctx.fillStyle = c; for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy)); ctx.fillRect(Math.round(cx) - w, Math.round(cy) + dy, w * 2 + 1, 1); } };
  const shade = (c, f) => { const n = parseInt(c.slice(1), 16), r = Math.min(255, Math.round((n >> 16) * f)), gg = Math.min(255, Math.round((n >> 8 & 255) * f)), b = Math.min(255, Math.round((n & 255) * f)); return "#" + ((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1); };
  const off = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return [c, c.getContext("2d")]; };
  const golds = ["#f6c45a", "#ffd978", "#eab04a", "#f8e1a0"];

  // voxels vus de face en léger trois-quarts : [dessus, face, côté]
  const M = (c) => [c, shade(c, 0.85), shade(c, 0.62)];
  const OX = 93, OY = 118, P = (x, y, z) => [Math.round(OX + x * 4 - y), Math.round(OY + y - z * 4)];
  const V = new Map(), K = (x, y, z) => x + "," + y + "," + z;
  const box = (x0, y0, z0, x1, y1, z1, m, ex) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) V.set(K(x, y, z), { x, y, z, c: m, ...ex }); };
  const get = (x, y, z) => V.get(K(x, y, z));
  const solid = (x, y, z) => { const v = get(x, y, z); return v && !v.rail; };
  const drawV = (o, v, sx, sy) => {
    const [t, f, sdc] = v.c;
    if (v.rail === "b") { o.fillStyle = f; o.fillRect(sx, sy + 3, 4, 1); o.fillRect(sx, sy + 3, 1, 2); o.fillRect(sx + 2, sy + 3, 1, 2); return; }
    if (v.rail === "g") { o.fillStyle = f; o.fillRect(sx, sy + 1, 1, 4); o.fillRect(sx + 2, sy + 1, 1, 4); if (v.z === 1) o.fillRect(sx, sy + 2, 4, 1); if (v.top) { o.fillStyle = "#d4a73c"; o.fillRect(sx, sy + 1, 1, 1); o.fillRect(sx + 2, sy + 1, 1, 1); } return; }
    o.fillStyle = t; o.fillRect(sx + 1, sy, 4, 1); o.fillStyle = sdc; o.fillRect(sx + 4, sy + 1, 1, 4); o.fillStyle = f; o.fillRect(sx, sy + 1, 4, 4);
    if (v.face) { o.fillStyle = v.face; o.fillRect(sx, sy + 1, 4, 4); }
    else if (v.w) { o.fillStyle = v.w.lit ? v.w.c : "#1c2647"; v.w.small ? o.fillRect(sx + 1, sy + 2, 2, 3) : o.fillRect(sx, sy + 1, 4, 4); }
  };
  const halo = (o, x, y, z, r) => { const [cx, cy] = P(x, y, z); o.globalAlpha = 0.16; disk(cx + 2, cy + 2, r, "#ffd36b", o); o.globalAlpha = 0.09; disk(cx + 2, cy + 2, r + 5, "#ffd36b", o); o.globalAlpha = 1; };

  // rue : dalle, trottoir à bordure rayée, chaussée
  box(-13, 0, -2, 52, 30, -2, M("#262434")); box(-13, 20, -1, 52, 22, -1, M("#b4b0c4"));
  for (let x = -13; x <= 52; x++) box(x, 23, -1, x, 23, -1, Math.floor((x + 13) / 2) % 2 ? M("#ece8dc") : M("#e8973a"));
  box(-13, 24, -1, 52, 30, -1, M("#3a3850")); for (let x = -12; x <= 52; x += 4) box(x, 27, -1, x + 1, 27, -1, M("#e9e6dd"));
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
  const hauss = (x0, x1, awn) => {
    box(x0, 6, 0, x1, 19, 18, M("#d6c8ae")); box(x0, 19, 0, x1, 19, 3, M("#4a2a34"));
    for (let x = x0; x <= x1; x++) { const k = (x - x0) % 4; if (k === 1 || k === 2) for (const z of [1, 2]) get(x, 19, z).face = "#f2c46a"; box(x, 20, 3, x, 20, 3, (x - x0) % 2 ? M("#f2efe6") : M(awn)); }
    for (let f = 0; f < 5; f++) for (let x = x0 + 1; x <= x1; x += 3) { const w = hw(0); for (const z of [5 + f * 3, 6 + f * 3]) get(x, 19, z).w = w; }
    box(x0, 20, 8, x1, 20, 8, M("#26232f"), { rail: "b" }); box(x0, 20, 17, x1, 20, 17, M("#26232f"), { rail: "b" });
    box(x0, 6, 19, x1, 20, 19, M("#e6dccb"));
    for (let i = 0; i < 4; i++) box(x0, 6, 20 + i, x1, 18 - i, 20 + i, M("#6f7fa8"));
    for (let x = x0 + 1; x <= x1; x += 4) { box(x, 17, 21, x, 17, 21, M("#ece8f2")); get(x, 17, 21).w = hw(1); }
    box(x0 + 2, 9, 24, x0 + 3, 9, 25, M("#9a6a58")); box(x1 - 3, 9, 24, x1 - 2, 9, 25, M("#9a6a58"));
  };
  hauss(-13, -2, "#2f6e55"); hauss(41, 52, "#a8323e");
  // fenêtres du palais (celle du président reste allumée)
  let pres;
  const win = (cells, small) => { const w = { c: pick(golds), lit0: rnd() < 0.8, lit: true, small }; cells.forEach(([x, y, z]) => { const v = get(x, y, z); if (v) v.w = w; }); wins.push(w); return w; };
  for (const x of [7, 10, 13, 25, 28, 31]) { win([[x, 5, 2], [x, 5, 3]]); win([[x, 5, 5], [x, 5, 6]]); win([[x, 3, 9]], 1); }
  for (const x of [16, 19, 22]) { if (x !== 19) win([[x, 7, 2], [x, 7, 3]]); const w = win([[x, 7, 5], [x, 7, 6]]); if (x === 19) pres = w; }
  for (const x of [2, 4, 35, 37]) { win([[x, 15, 2], [x, 15, 3]]); win([[x, 15, 4], [x, 15, 5]]); }
  for (let z = 0; z <= 2; z++) get(19, 7, z).face = "#e0a040";
  pres.lit0 = true; pres.c = "#ffd978";
  const order = wins.filter((w) => w.lit0 && w !== pres).sort(() => rnd() - 0.5);
  const list = [...V.values()].filter((v) => v.rail || !(solid(v.x, v.y + 1, v.z) && solid(v.x, v.y, v.z + 1) && solid(v.x + 1, v.y, v.z))).sort((a, b) => a.y - b.y || a.z - b.z || a.x - b.x);
  const [os, o] = off();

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
    if (k !== shown) { wins.forEach((w) => (w.lit = w.lit0)); for (let i = 0; i < k; i++) order[i].lit = false; o.clearRect(0, 0, W, H); for (const v of list) { const [sx, sy] = P(v.x, v.y, v.z); drawV(o, v, sx, sy); } shown = k; }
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
  useEffect(() => {
    const cv = ref.current, g = cv.getContext("2d");
    const draw = makeElysee(g);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { draw(12); return; }
    let raf = 0, visible = true;
    const t0 = performance.now();
    // pause quand le bandeau sort de l'écran (le navigateur met déjà en pause les onglets cachés)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(cv);
    const loop = (now) => { if (visible) draw((now - t0) / 1000); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  return <canvas ref={ref} width={W} height={H} aria-hidden="true" style={{ imageRendering: "pixelated", ...style }} />;
}
