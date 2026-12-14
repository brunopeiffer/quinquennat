import { useRef } from "react";
import { kit, useScene } from "./pixel.js";

/* Écran du budget : la balance des comptes publics devant le ministère, en pixel art (320 x 110), qui réagit en direct.
   solde : solde total prévu (% du PIB) ; la balance est à l'équilibre à -3 % (règle européenne) et penche côté dépenses au-delà.
   rec / dep : crans ajoutés (+) ou retirés (−) sur les recettes / les dépenses → piles de pièces / de caisses.
   mood : variation prévue de l'opinion (> 0 la foule applaudit, < 0 elle proteste). Aucun texte dans le dessin. */
const BW = 320, BH = 110;
const tilt = (solde) => Math.max(-1, Math.min(1, (-3 - solde) / 2)) * 0.34;   // pleine inclinaison à 2 points de l'équilibre

function makeBalance(g, st, anim) {
  const { R, disk, line, mix } = kit(g, 11);
  const people = Array.from({ length: 16 }, (_, i) => ({
    x: i < 8 ? 14 + i * 14 + (i % 2) * 3 : 196 + (i - 8) * 14 + (i % 2) * 3, y: 101 + (i % 3) * 2,
    shirt: ["#d9534f", "#4f7fc4", "#f0c04a", "#5aa36b", "#e9e6dd", "#8a5ac4", "#e07a3a"][i % 7],
    skin: ["#f1c9a5", "#d9a06b", "#a8714a", "#7a4a2c"][(i * 3) % 4], hair: ["#2a1c14", "#5b3a22", "#c9a25a", "#1a1a1a"][(i * 5) % 4], ph: i * 0.7,
  }));
  const coin = (x, y) => { R(x, y + 1, 13, 3, "#b8862e"); R(x, y, 13, 1, "#ffd978"); R(x + 1, y + 1, 11, 1, "#f6c45a"); };
  const crate = (x, y) => { R(x, y, 12, 8, "#3a5f9a"); R(x, y, 12, 1, "#7fa6d8"); R(x + 1, y + 3, 10, 1, "#2c4a7a"); R(x + 11, y + 1, 1, 7, "#2c4a7a"); };
  const person = (p, t, mood) => {
    let { x, y } = p;
    if (mood > 0) y -= Math.max(0, Math.round(Math.sin(t * 7 + p.ph) * 3));   // on saute de joie
    if (mood < 0) x += Math.round(Math.sin(t * 9 + p.ph));                    // on agite sa pancarte
    R(x + 1, y - 3, 1, 3, "#2b2840"); R(x + 3, y - 3, 1, 3, "#2b2840");
    R(x, y - 8, 5, 5, p.shirt); R(x + 1, y - 11, 3, 3, p.skin); R(x + 1, y - 12, 3, 1, p.hair);
    if (mood > 0) { R(x - 1, y - 12, 1, 4, p.skin); R(x + 5, y - 12, 1, 4, p.skin); }
    else if (mood < 0) { R(x + 5, y - 17, 1, 11, "#6a4a30"); R(x + 1, y - 21, 9, 6, "#f2efe6"); R(x + 2, y - 19, 7, 1, "#d0454f"); R(x + 2, y - 17, 5, 1, "#d0454f"); R(x + 5, y - 9, 1, 2, p.skin); }
    else { R(x - 1, y - 7, 1, 3, p.skin); R(x + 5, y - 7, 1, 3, p.skin); }
  };
  return (t) => {
    const { solde, rec, dep, mood } = st.current;
    // ciel tramé et ministère (façade longue, fenêtres régulières, drapeau)
    for (let y = 0; y < 60; y++) R(0, y, BW, 1, mix("#7fb3e0", "#cfe4f2", y / 60));
    R(0, 22, BW, 66, "#cfc6b0"); R(0, 22, BW, 2, "#e7dfca"); R(0, 86, BW, 2, "#a89f8a");
    for (let x = 6; x < BW; x += 12) for (let y = 30; y < 82; y += 10) { R(x, y, 6, 6, "#4a5a7a"); R(x, y, 6, 1, "#2e3a55"); }
    R(150, 6, 1, 17, "#6a6a7a"); const wv = Math.round(Math.sin(t * 3));
    R(151, 7 + wv, 4, 6, "#2a4aa8"); R(155, 7, 4, 6, "#f2efe6"); R(159, 7 - wv, 4, 6, "#d0454f");
    // pavés
    R(0, 88, BW, 22, "#8d89a6"); for (let x = 0; x < BW; x += 16) R(x, 88, 1, 22, "#7d7996"); R(0, 88, BW, 1, "#a6a2bd");
    // balance : l'angle rejoint doucement celui du solde, avec une petite oscillation
    const target = tilt(solde);
    anim.a += (target - anim.a) * 0.06;
    const a = anim.a + Math.sin(t * 2.4) * Math.min(0.03, Math.abs(target - anim.a) * 0.6 + 0.006);
    const cx = 160, cy = 30, L = 92;
    R(cx - 14, 92, 28, 4, "#9a7a2a"); R(cx - 10, 89, 20, 3, "#c79a3a"); R(cx - 2, cy, 4, 56, "#c79a3a"); R(cx - 2, cy, 1, 56, "#e8c25a");
    const ex = Math.round(Math.cos(a) * L), ey = Math.round(Math.sin(a) * L);
    const lx = cx - ex, ly = cy - ey, rx = cx + ex, ry = cy + ey;
    line(g, [[lx, ly], [rx, ry]], "#8a6a20", 3); line(g, [[lx, ly - 1], [rx, ry - 1]], "#e8c25a", 1);
    disk(cx, cy, 4, "#f6c45a"); disk(cx, cy, 2, "#9a7a2a");
    const pan = (px, py, items, draw, col) => {
      line(g, [[px, py], [px - 22, py + 26]], "#6a6a7a"); line(g, [[px, py], [px + 22, py + 26]], "#6a6a7a");
      for (let i = 0; i < items; i++) draw(px - 21 + (i % 3) * 14, py + 22 - Math.floor(i / 3) * (draw === coin ? 4 : 8));
      R(px - 26, py + 26, 52, 3, col); R(px - 23, py + 29, 46, 2, mix(col, "#000000", 0.3));
    };
    const n = (k) => Math.max(1, Math.min(12, 6 + k));
    pan(lx, ly, n(rec), coin, "#8FD1B0");     // à gauche : recettes (vert)
    pan(rx, ry, n(dep), crate, "#C97B7B");    // à droite : dépenses (corail)
    const m = mood > 1.5 ? 1 : mood < -1.5 ? -1 : 0;
    for (const p of people) person(p, t, m);
  };
}

export default function BalancePixel({ solde, rec, dep, mood, style }) {
  const ref = useRef(null), st = useRef({}), anim = useRef({ a: tilt(solde) });
  st.current = { solde, rec, dep, mood };
  // L'animation relit st à chaque image ; en mouvement réduit, une image fixe redessinée à chaque changement.
  const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) anim.current.a = tilt(solde);
  useScene(ref, (g) => makeBalance(g, st, anim.current), reduce ? [solde, rec, dep, mood] : [], 0);
  return <canvas ref={ref} width={BW} height={BH} style={{ width: "100%", height: "auto", aspectRatio: `${BW} / ${BH}`, imageRendering: "pixelated", display: "block", ...style }} />;
}
