import { useEffect, useRef } from "react";

/* Bilan annuel : « Une rue de France » en diorama voxel (pixel art 320 x 180, dessiné par le code).
   La même rue change selon les indicateurs de fin d'année :
   chômage (rideaux baissés, file devant France Travail), croissance (chantier, grue, camions),
   environnement (ciel, arbres, vélos ou voitures qui fument), inégalités (sans-abri),
   popularité (affiche présidentielle intacte, taguée ou arrachée). */
const W = 320, H = 180;

function makeRue(g) {
  const R = (x, y, w, h, c, ctx = g) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const disk = (cx, cy, r, c, ctx = g) => { ctx.fillStyle = c; for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy)); ctx.fillRect(Math.round(cx) - w, Math.round(cy) + dy, w * 2 + 1, 1); } };
  const line = (ctx, [[x0, y0], [x1, y1]], c) => { ctx.fillStyle = c; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = 0; k <= n; k++) ctx.fillRect(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), 1, 1); };
  const shade = (c, f) => { const n = parseInt(c.slice(1), 16), r = Math.min(255, Math.round((n >> 16) * f)), gg = Math.min(255, Math.round((n >> 8 & 255) * f)), b = Math.min(255, Math.round((n & 255) * f)); return "#" + ((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1); };
  const mix = (a, b, f) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = (s) => Math.round((A >> s & 255) * (1 - f) + (B >> s & 255) * f); return "#" + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1); };
  const off = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return [c, c.getContext("2d")]; };
  // police 3 x 5, seulement les lettres de « FRANCE TRAVAIL »
  const F = { A: "010101111101101", C: "011100100100011", E: "111100110100111", F: "111100110100100", I: "111010010010111", L: "100100100100111", N: "110101101101101", R: "110101110101101", T: "111010010010010", V: "101101101101010" };
  const text = (str, x, y, c, ctx) => { ctx.fillStyle = c; [...str].forEach((ch, i) => { const gl = F[ch]; if (gl) for (let j = 0; j < 15; j++) if (gl[j] === "1") ctx.fillRect(x + i * 4 + j % 3, y + Math.floor(j / 3), 1, 1); }); };
  const golds = ["#f6c45a", "#ffd978", "#eab04a", "#f8e1a0"];
  const shirts = ["#d9534f", "#4f7fc4", "#f0c04a", "#5aa36b", "#e9e6dd", "#8a5ac4", "#e07a3a"], skins = ["#f1c9a5", "#d9a06b", "#a8714a", "#7a4a2c"], hairs = ["#2a1c14", "#5b3a22", "#c9a25a", "#1a1a1a", "#8a8a8a"], pants = ["#2b2840", "#3a4a6a", "#4a3a30", "#30303a"];
  const someone = () => ({ shirt: pick(shirts), skin: pick(skins), hair: pick(hairs), pants: pick(pants) });

  // voxels vus de face en léger trois-quarts : [dessus, face, côté]
  const M = (c) => [c, shade(c, 0.85), shade(c, 0.62)];
  const OX = 93, OY = 118, P = (x, y, z) => [Math.round(OX + x * 4 - y), Math.round(OY + y - z * 4)];
  const drawV = (o, v, sx, sy) => {
    const [t, f, sdc] = v.c;
    if (v.rail) { o.fillStyle = f; o.fillRect(sx, sy + 3, 4, 1); o.fillRect(sx, sy + 3, 1, 2); o.fillRect(sx + 2, sy + 3, 1, 2); return; }
    o.fillStyle = t; o.fillRect(sx + 1, sy, 4, 1); o.fillStyle = sdc; o.fillRect(sx + 4, sy + 1, 1, 4); o.fillStyle = f; o.fillRect(sx, sy + 1, 4, 4);
    if (v.face) { o.fillStyle = v.face; o.fillRect(sx, sy + 1, 4, 4); }
    if (v.shutter) { o.fillStyle = "#8f8b9c"; o.fillRect(sx, sy + 1, 4, 4); o.fillStyle = "#6f6b7c"; o.fillRect(sx, sy + 2, 4, 1); o.fillRect(sx, sy + 4, 4, 1); }
    else if (v.w) { o.fillStyle = v.w.lit ? v.w.c : "#5d7d9c"; v.w.small ? o.fillRect(sx + 1, sy + 2, 2, 3) : o.fillRect(sx, sy + 1, 4, 4); }
  };
  const actor = (o, x, y, m, f = 0, bob = 0) => {
    let [sx, sy] = P(x, y, 0); sy -= Math.round(bob);
    o.fillStyle = m.pants; if (f) { o.fillRect(sx, sy + 1, 2, 4); o.fillRect(sx + 3, sy + 1, 1, 4); } else o.fillRect(sx + 1, sy + 1, 2, 4);
    drawV(o, { c: M(m.shirt) }, sx, sy - 4); drawV(o, { c: [m.hair, m.skin, shade(m.skin, 0.7)] }, sx, sy - 8);
    o.fillStyle = m.skin; o.fillRect(sx - 1, sy - 3, 1, 3); o.fillRect(sx + 5, sy - 3, 1, 3);
    return [sx, sy];
  };
  const car = (x, y, c, len = 4, ht = 1) => {
    for (let j = 0; j < 2; j++) for (let z = 0; z <= ht; z++) for (let i = 0; i < len; i++) { const [sx, sy] = P(x + i, y + j, z); drawV(g, { c: M(c) }, sx, sy); }
    for (let i = len > 4 ? len - 2 : 1; i < (len > 4 ? len : 3); i++) { const [sx, sy] = P(x + i, y, ht + 1); drawV(g, { c: M(len > 4 ? "#d9534f" : "#34446a") }, sx, sy); }
    for (const i of [0, len - 1]) { const [sx, sy] = P(x + i, y + 1, 0); R(sx, sy + 3, 4, 2, "#111"); }
  };

  const [os, o] = off(), [sky, s] = off();
  let crane = false, veh = [], ppl = [], homeless = 0, smog = [], last = 0, env = 50;

  const build = (st) => {
    sd = 11; env = st.en;
    const V = new Map(), K = (x, y, z) => x + "," + y + "," + z;
    const box = (x0, y0, z0, x1, y1, z1, m, ex) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) V.set(K(x, y, z), { x, y, z, c: m, ...ex }); };
    const get = (x, y, z) => V.get(K(x, y, z));
    const solid = (x, y, z) => { const v = get(x, y, z); return v && !v.rail; };
    // rue
    box(-13, 0, -2, 52, 30, -2, M("#262434")); box(-13, 20, -1, 52, 22, -1, M("#b4b0c4"));
    for (let x = -13; x <= 52; x++) box(x, 23, -1, x, 23, -1, Math.floor((x + 13) / 2) % 2 ? M("#ece8dc") : M("#e8973a"));
    box(-13, 24, -1, 52, 30, -1, M("#3a3850")); for (let x = -12; x <= 52; x += 4) box(x, 27, -1, x + 1, 27, -1, M("#e9e6dd"));
    const hauss = (x0, x1, op = {}) => {
      const fl = op.floors || 5, top = 4 + fl * 3;
      box(x0, 6, 0, x1, 19, top - 1, M(op.stone || "#d6c8ae")); box(x0, 19, 0, x1, 19, 3, M(op.shop || "#4a2a34"));
      for (let x = x0; x <= x1; x++) {
        const k = (x - x0) % 4, sh = op.shut && op.shut(x);
        if (k === 1 || k === 2) for (const z of [1, 2]) { const v = get(x, 19, z); if (sh) v.shutter = 1; else v.face = op.glow || "#f2c46a"; }
        if (op.awn && !sh) box(x, 20, 3, x, 20, 3, (x - x0) % 2 ? M("#f2efe6") : M(op.awn));
      }
      for (let f = 0; f < fl; f++) for (let x = x0 + 1; x <= x1; x += 3) { const w = { c: pick(golds), lit: false }; for (const z of [5 + f * 3, 6 + f * 3]) get(x, 19, z).w = w; }
      box(x0, 20, 8, x1, 20, 8, M("#26232f"), { rail: 1 }); box(x0, 20, top - 2, x1, 20, top - 2, M("#26232f"), { rail: 1 });
      box(x0, 6, top, x1, 20, top, M("#e6dccb"));
      for (let i = 0; i < 4; i++) box(x0, 6, top + 1 + i, x1, 18 - i, top + 1 + i, M("#6f7fa8"));
      for (let x = x0 + 1; x <= x1; x += 4) { box(x, 17, top + 2, x, 17, top + 2, M("#ece8f2")); get(x, 17, top + 2).w = { lit: false, small: 1 }; }
      box(x0 + 2, 9, top + 5, x0 + 3, 9, top + 6, M("#9a6a58")); box(x1 - 3, 9, top + 5, x1 - 2, 9, top + 6, M("#9a6a58"));
    };
    // chômage : de 0 à 3 rangées de rideaux baissés
    const shut = st.ch > 12 ? 3 : st.ch > 9.5 ? 2 : st.ch > 7.5 ? 1 : 0;
    hauss(-13, -2, { shop: "#2f4f9a", glow: "#bcd4f0" });
    hauss(-1, 12, { awn: "#a8323e", floors: 6, stone: "#e3d7c0", shut: (x) => shut >= 2 && x < 6 });
    hauss(13, 26, { awn: "#2f3f7a", stone: "#eadfca", shut: () => shut >= 3 });
    for (let x = 18; x <= 20; x++) for (let z = 0; z <= 3; z++) { const v = get(x, 19, z); v.face = "#2a2430"; delete v.shutter; }
    // croissance : chantier plus ou moins haut, grue si la croissance dépasse 0,5 %
    const h = Math.max(1, Math.round((st.cr + 2) / 6 * 16));
    for (let x = 27; x <= 40; x++) box(x, 19, 0, x, 19, 1, M(x % 2 ? "#c9a25a" : "#b88a42"));
    if (st.cr > -1) { box(28, 8, 0, 39, 17, h - 1, M("#a8a3a0")); for (let z = 1; z < h; z += 3) for (let x = 29; x <= 38; x += 3) get(x, 17, z).face = "#3a3a46"; }
    crane = st.cr > 0.5;
    if (crane) { box(34, 12, 0, 34, 12, 30, M("#e8b23a")); box(20, 12, 31, 46, 12, 31, M("#e8b23a")); box(44, 12, 29, 46, 12, 30, M("#7a7a8a")); box(33, 12, 28, 35, 12, 29, M("#d9534f")); }
    hauss(41, 52, { awn: "#2f6e55", shut: (x) => shut >= 1 && x > 44 });
    // environnement : arbres plus nombreux et plus verts
    const nt = st.en > 66 ? 5 : st.en > 33 ? 3 : 1, leaf = st.en > 50 ? "#3f8f4f" : st.en > 25 ? "#7a8a3a" : "#8a6a3a";
    [-7, 20, 46, 6, 33].slice(0, nt).forEach((x) => { box(x, 21, 0, x, 21, 1, M("#6a4a30")); box(x - 1, 20, 2, x + 1, 22, 4, M(leaf)); box(x, 21, 5, x, 21, 5, M(leaf)); });
    for (const x of [1, 5, 9]) box(x, 21, 0, x, 21, 0, M("#c9a25a"));
    const list = [...V.values()].filter((v) => v.rail || !(solid(v.x, v.y + 1, v.z) && solid(v.x, v.y, v.z + 1) && solid(v.x + 1, v.y, v.z))).sort((a, b) => a.y - b.y || a.z - b.z || a.x - b.x);
    o.clearRect(0, 0, W, H); for (const v of list) { const [sx, sy] = P(v.x, v.y, v.z); drawV(o, v, sx, sy); }
    const [tx, ty] = P(-13, 19, 4); R(tx + 3, ty - 1, 44, 13, "#2f4f9a", o); text("FRANCE", tx + 6, ty + 1, "#ffffff", o); text("TRAVAIL", tx + 6, ty + 7, "#ffffff", o);
    // popularité : l'affiche présidentielle se dégrade
    const [px, py] = P(14, 19, 9); R(px, py, 14, 18, "#2f4f9a", o); R(px, py + 13, 14, 5, "#f2efe6", o); disk(px + 7, py + 6, 3, "#e9c4a0", o); R(px + 3, py + 10, 8, 4, "#1f2a55", o);
    if (st.po < 45) { R(px + 2, py + 3, 10, 1, "#d0454f", o); R(px + 3, py + 8, 9, 1, "#111", o); for (let i = 0; i < 10; i++) R(px + Math.floor(rnd() * 14), py + Math.floor(rnd() * 18), 2, 1, pick(["#111", "#d0454f", "#5aa36b"]), o); }
    if (st.po < 30) { R(px + 8, py, 6, 7, "#6a6458", o); R(px, py + 12, 5, 6, "#6a6458", o); }
    // ciel : bleu si l'environnement va bien, gris sinon
    const good = ["#3f8fd0", "#6fb2e6", "#a8d4f2", "#cfe6f6"], bad = ["#5b5a52", "#77746a", "#97927f", "#b3ab92"], f = Math.min(1, Math.max(0, 1 - st.en / 100)), cols = good.map((c, i) => mix(c, bad[i], f));
    for (let y = 0; y < H; y++) { const ff = Math.min(1, y / 120) * (cols.length - 1), i = Math.floor(ff), fr = ff - i; for (let x = 0; x < W; x++) { s.fillStyle = (fr > 0.5 && (x + y) % 2 === 0 && cols[i + 1]) ? cols[i + 1] : cols[i]; s.fillRect(x, y, 1, 1); } }
    if (st.en > 40) { disk(276, 24, 10, "#fff3b0", s); disk(276, 24, 7, "#ffe066", s); }
    // passants : file devant France Travail, clients en terrasse, sans-abri
    ppl = [];
    const nq = Math.max(0, Math.round((st.ch - 5) / 10 * 8)); for (let i = 0; i < nq; i++) ppl.push({ x: -12 + i * 1.4, y: 21, ...someone() });
    const nc = Math.max(0, Math.round((st.cr + 2) / 6 * 4)); for (let i = 0; i < nc; i++) ppl.push({ x: [0, 2, 4, 6][i], y: 22, ...someone() });
    homeless = st.in > 52 ? 2 : st.in > 46 ? 1 : 0;
    // circulation : voitures si l'environnement va mal, vélos s'il va bien, camions si l'activité est forte
    veh = [];
    const ncar = 1 + Math.round((100 - st.en) / 100 * 4), nbike = Math.round(st.en / 100 * 4), ntr = st.cr > 2 ? 2 : st.cr > 0 ? 1 : 0;
    for (let i = 0; i < ncar; i++) veh.push({ k: "car", lane: i % 2 ? 28 : 25, x0: i * 17, sp: i % 2 ? -5 : 6, c: pick(["#d9534f", "#4f7fc4", "#e9e6dd", "#5a5a6a", "#f0c04a"]) });
    for (let i = 0; i < ntr; i++) veh.push({ k: "truck", lane: 25, x0: 30 + i * 35, sp: 4.5, c: "#e9e6dd" });
    for (let i = 0; i < nbike; i++) veh.push({ k: "bike", lane: i % 2 ? 29 : 24, x0: 8 + i * 19, sp: i % 2 ? -3 : 3, ...someone() });
  };

  const draw = (t) => {
    let dt = t - last; last = t; if (dt < 0 || dt > 0.1) dt = 0.016;
    g.drawImage(sky, 0, 0); g.drawImage(os, 0, 0);
    if (crane) { const cx0 = 26 + 18 * (0.5 + 0.5 * Math.sin(t * 0.4)), [cx, cy] = P(cx0, 12, 31), sw = Math.sin(t * 1.7) * 3; line(g, [[cx + 2, cy + 4], [cx + 2 + sw, cy + 30]], "#2a2a36"); R(cx - 3 + sw, cy + 30, 10, 6, "#8a8a96"); R(cx - 3 + sw, cy + 30, 10, 1, "#aaaab6"); }
    for (let i = 0; i < homeless; i++) { const [sx, sy] = P(18 + i * 1.6, 20, 0); R(sx, sy + 2, 9, 3, "#6a4a6a"); R(sx + 7, sy, 3, 3, "#d9a06b"); R(sx + 7, sy - 1, 3, 1, "#5b3a22"); R(sx - 2, sy + 3, 3, 2, "#c9a25a"); }
    for (const p of ppl) actor(g, p.x, p.y, p);
    for (const v of veh.slice().sort((a, b) => a.lane - b.lane)) {
      const x = (((v.x0 + t * v.sp) % 78) + 78) % 78 - 16;
      if (v.k === "car") { car(x, v.lane, v.c); if (env < 40 && Math.random() < dt * 6) { const [sx, sy] = P(v.sp > 0 ? x : x + 4, v.lane + 1, 0); smog.push({ x: sx, y: sy, l: 1 }); } }
      else if (v.k === "truck") car(x, v.lane, v.c, 6, 2);
      else { const [sx, sy] = actor(g, x, v.lane, v); disk(sx - 1, sy + 4, 2, "#222"); disk(sx + 6, sy + 4, 2, "#222"); }
    }
    smog = smog.filter((p) => (p.l -= dt / 2) > 0);
    for (const p of smog) { p.y -= 6 * dt; p.x -= 3 * dt; g.globalAlpha = p.l * 0.5; disk(p.x, p.y, 2 + Math.round((1 - p.l) * 3), "#7a776e"); }
    g.globalAlpha = 1;
    if (env < 30) { g.globalAlpha = 0.18; R(0, 0, W, H, "#8a8470"); g.globalAlpha = 1; }
  };
  return { build, draw };
}

export default function RueFrance({ ind, style }) {
  const ref = useRef(null), scene = useRef(null);
  const st = { ch: ind.chomage, cr: ind.croissance, en: ind.environnement, in: ind.inegalites, po: ind.popularite };
  const key = Object.values(st).join("|");
  useEffect(() => {
    scene.current = makeRue(ref.current.getContext("2d"));
    scene.current.build(st);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scene.current.draw(5); return; }
    let raf = 0, visible = true;
    const t0 = performance.now();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(ref.current);
    const loop = (now) => { if (visible) scene.current.draw((now - t0) / 1000); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} width={W} height={H} aria-hidden="true" style={{ imageRendering: "pixelated", display: "block", width: "100%", aspectRatio: "16 / 9", ...style }} />;
}
