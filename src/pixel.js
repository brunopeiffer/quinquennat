import { useEffect } from "react";

/* Moteur commun des scènes en pixel art (diorama voxel 320 x 180, vue de face en léger trois-quarts).
   Utilisé par ElyseePixel, RueFrance et SoireeElectorale ; chargé avec elles, à part du reste du jeu. */
export const W = 320, H = 180;
export const GOLDS = ["#f6c45a", "#ffd978", "#eab04a", "#f8e1a0"];

export function kit(g, seed = 7) {
  let sd = seed;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const reseed = (s) => { sd = s; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const R = (x, y, w, h, c, ctx = g) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const disk = (cx, cy, r, c, ctx = g) => { ctx.fillStyle = c; for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy)); ctx.fillRect(Math.round(cx) - w, Math.round(cy) + dy, w * 2 + 1, 1); } };
  const line = (ctx, pts, c, w = 1) => { ctx.fillStyle = c; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = 0; k <= n; k++) ctx.fillRect(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), w, w); } };
  const shade = (c, f) => { const n = parseInt(c.slice(1), 16), r = Math.min(255, Math.round((n >> 16) * f)), gg = Math.min(255, Math.round((n >> 8 & 255) * f)), b = Math.min(255, Math.round((n & 255) * f)); return "#" + ((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1); };
  const mix = (a, b, f) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = (s) => Math.round((A >> s & 255) * (1 - f) + (B >> s & 255) * f); return "#" + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1); };
  const off = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return [c, c.getContext("2d")]; };
  // dégradé vertical tramé (ciel)
  const grad = (ctx, cols, y1 = 150) => { for (let y = 0; y < H; y++) { const f = Math.min(1, y / y1) * (cols.length - 1), i = Math.floor(f), fr = f - i; for (let x = 0; x < W; x++) { ctx.fillStyle = (fr > 0.5 && (x + y) % 2 === 0 && cols[i + 1]) ? cols[i + 1] : cols[i]; ctx.fillRect(x, y, 1, 1); } } };

  // voxel : [dessus, face, côté]
  const M = (c) => [c, shade(c, 0.85), shade(c, 0.62)];
  const OX = 93, OY = 118, P = (x, y, z) => [Math.round(OX + x * 4 - y), Math.round(OY + y - z * 4)];
  const drawV = (o, v, sx, sy) => {
    const [t, f, sdc] = v.c;
    if (v.rail === "g") { o.fillStyle = f; o.fillRect(sx, sy + 1, 1, 4); o.fillRect(sx + 2, sy + 1, 1, 4); if (v.z === 1) o.fillRect(sx, sy + 2, 4, 1); if (v.top) { o.fillStyle = "#d4a73c"; o.fillRect(sx, sy + 1, 1, 1); o.fillRect(sx + 2, sy + 1, 1, 1); } return; }
    if (v.rail) { o.fillStyle = f; o.fillRect(sx, sy + 3, 4, 1); o.fillRect(sx, sy + 3, 1, 2); o.fillRect(sx + 2, sy + 3, 1, 2); return; }
    o.fillStyle = t; o.fillRect(sx + 1, sy, 4, 1); o.fillStyle = sdc; o.fillRect(sx + 4, sy + 1, 1, 4); o.fillStyle = f; o.fillRect(sx, sy + 1, 4, 4);
    if (v.face) { o.fillStyle = v.face; o.fillRect(sx, sy + 1, 4, 4); }
    if (v.shutter) { o.fillStyle = "#8f8b9c"; o.fillRect(sx, sy + 1, 4, 4); o.fillStyle = "#6f6b7c"; o.fillRect(sx, sy + 2, 4, 1); o.fillRect(sx, sy + 4, 4, 1); }
    else if (v.w && !v.face) { o.fillStyle = v.w.lit ? v.w.c : (v.w.off || "#1c2647"); v.w.small ? o.fillRect(sx + 1, sy + 2, 2, 3) : o.fillRect(sx, sy + 1, 4, 4); }
  };
  // un monde de voxels : box() remplit un pavé, render() dessine du fond vers l'avant
  const voxels = () => {
    const V = new Map(), K = (x, y, z) => x + "," + y + "," + z;
    const box = (x0, y0, z0, x1, y1, z1, m, ex) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) V.set(K(x, y, z), { x, y, z, c: m, ...ex }); };
    const get = (x, y, z) => V.get(K(x, y, z));
    const solid = (x, y, z) => { const v = get(x, y, z); return v && !v.rail; };
    const render = (o) => {
      const list = [...V.values()].filter((v) => v.rail || !(solid(v.x, v.y + 1, v.z) && solid(v.x, v.y, v.z + 1) && solid(v.x + 1, v.y, v.z))).sort((a, b) => a.y - b.y || a.z - b.z || a.x - b.x);
      return (oo = o) => { for (const v of list) { const [sx, sy] = P(v.x, v.y, v.z); drawV(oo, v, sx, sy); } };
    };
    return { box, get, render };
  };
  // dalle, trottoir à bordure rayée, chaussée
  const street = ({ box }) => {
    box(-13, 0, -2, 52, 30, -2, M("#262434")); box(-13, 20, -1, 52, 22, -1, M("#b4b0c4"));
    for (let x = -13; x <= 52; x++) box(x, 23, -1, x, 23, -1, Math.floor((x + 13) / 2) % 2 ? M("#ece8dc") : M("#e8973a"));
    box(-13, 24, -1, 52, 30, -1, M("#3a3850")); for (let x = -12; x <= 52; x += 4) box(x, 27, -1, x + 1, 27, -1, M("#e9e6dd"));
  };
  // immeuble haussmannien : boutiques (store rayé, vitrine ou rideau baissé), balcons filants, corniche, toit en zinc, lucarnes
  const hauss = ({ box, get }, x0, x1, op = {}) => {
    const fl = op.floors || 5, top = 4 + fl * 3;
    const win = op.win || ((small) => ({ c: pick(GOLDS), lit: rnd() < (op.lit ?? 0.4), small, off: op.off }));
    box(x0, 6, 0, x1, 19, top - 1, M(op.stone || "#d6c8ae")); box(x0, 19, 0, x1, 19, 3, M(op.shop || "#4a2a34"));
    for (let x = x0; x <= x1; x++) {
      const k = (x - x0) % 4, sh = op.shut && op.shut(x);
      if (k === 1 || k === 2) for (const z of [1, 2]) { const v = get(x, 19, z); if (sh) v.shutter = 1; else v.face = op.glow || "#f2c46a"; }
      if (op.awn && !sh) box(x, 20, 3, x, 20, 3, (x - x0) % 2 ? M("#f2efe6") : M(op.awn));
    }
    for (let f = 0; f < fl; f++) for (let x = x0 + 1; x <= x1; x += 3) { const w = win(0); for (const z of [5 + f * 3, 6 + f * 3]) get(x, 19, z).w = w; }
    box(x0, 20, 8, x1, 20, 8, M("#26232f"), { rail: "b" }); box(x0, 20, top - 2, x1, 20, top - 2, M("#26232f"), { rail: "b" });
    box(x0, 6, top, x1, 20, top, M("#e6dccb"));
    for (let i = 0; i < 4; i++) box(x0, 6, top + 1 + i, x1, 18 - i, top + 1 + i, M("#6f7fa8"));
    for (let x = x0 + 1; x <= x1; x += 4) { box(x, 17, top + 2, x, 17, top + 2, M("#ece8f2")); get(x, 17, top + 2).w = win(1); }
    box(x0 + 2, 9, top + 5, x0 + 3, 9, top + 6, M("#9a6a58")); box(x1 - 3, 9, top + 5, x1 - 2, 9, top + 6, M("#9a6a58"));
  };
  const halo = (o, x, y, z, r, c = "#ffd36b") => { const [cx, cy] = P(x, y, z); o.globalAlpha = 0.16; disk(cx + 2, cy + 2, r, c, o); o.globalAlpha = 0.09; disk(cx + 2, cy + 2, r + 5, c, o); o.globalAlpha = 1; };

  // personnages
  const shirts = ["#d9534f", "#4f7fc4", "#f0c04a", "#5aa36b", "#e9e6dd", "#8a5ac4", "#e07a3a"], skins = ["#f1c9a5", "#d9a06b", "#a8714a", "#7a4a2c"], hairs = ["#2a1c14", "#5b3a22", "#c9a25a", "#1a1a1a", "#8a8a8a"], pants = ["#2b2840", "#3a4a6a", "#4a3a30", "#30303a"];
  const someone = () => ({ shirt: pick(shirts), skin: pick(skins), hair: pick(hairs), pants: pick(pants) });
  // f : jambes écartées (marche) ; bob : saut ; back : vu de dos (sans bras)
  const actor = (o, x, y, m, f = 0, bob = 0, back = 0) => {
    let [sx, sy] = P(x, y, 0); sy -= Math.round(bob);
    o.fillStyle = m.pants; if (f) { o.fillRect(sx, sy + 1, 2, 4); o.fillRect(sx + 3, sy + 1, 1, 4); } else o.fillRect(sx + 1, sy + 1, 2, 4);
    drawV(o, { c: M(m.shirt) }, sx, sy - 4);
    drawV(o, { c: back ? M(m.hair) : [m.hair, m.skin, shade(m.skin, 0.7)] }, sx, sy - 8);
    if (!back) { o.fillStyle = m.skin; o.fillRect(sx - 1, sy - 3, 1, 3); o.fillRect(sx + 5, sy - 3, 1, 3); }
    return [sx, sy];
  };

  return { rnd, reseed, pick, R, disk, line, shade, mix, off, grad, M, P, drawV, voxels, street, hauss, halo, someone, actor };
}

// Fait tourner une scène : make(ctx) renvoie draw(t) ; pause hors écran ; image fixe (au temps staticT) si mouvement réduit.
export function useScene(ref, make, deps, staticT = 5) {
  useEffect(() => {
    const cv = ref.current, draw = make(cv.getContext("2d"));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { draw(staticT); return; }
    let raf = 0, visible = true;
    const t0 = performance.now();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(cv);
    const loop = (now) => { if (visible) draw((now - t0) / 1000); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}
