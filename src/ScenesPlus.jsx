import { useEffect, useRef, useState } from "react";
import { kit, useScene } from "./pixel.js";

/* Quatre petites scènes pixel art, chargées à part :
   Reaction (après un choix d'événement), PassageAnnee (transition entre deux années),
   EntreeFonction (écran « Votre mission ») et Portrait (profil de gouvernant du bilan final). */

const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const PANTS = ["#2b2840", "#3a3a5a", "#4a3a2a"], SKINS = ["#f1c9a5", "#d9a06b", "#a8714a", "#7a4a2c"], HAIRS = ["#2a1c14", "#5b3a22", "#c9a25a", "#1a1a1a"];
const SHIRTS = ["#d9534f", "#4f7fc4", "#f0c04a", "#5aa36b", "#e9e6dd", "#8a5ac4", "#e07a3a"];
const crowd = (n) => Array.from({ length: n }, (_, i) => ({ shirt: SHIRTS[(i * 3) % 7], skin: SKINS[(i * 5) % 4], hair: HAIRS[(i * 7) % 4], pants: PANTS[i % 3] }));
// chiffres 3 x 5 (année du calendrier)
const DIG = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001001001001", "111101111101111", "111101111001111"];

// petit personnage (3 px de large, 10 de haut) ; jump : saut, up : bras levés, walk : pas
function person(R, x, y, m, { jump = 0, up = false, walk = -1 } = {}) {
  const b = Math.round(y - jump);
  if (walk < 0) { R(x, b - 3, 1, 3, m.pants); R(x + 2, b - 3, 1, 3, m.pants); }
  else if (walk % 2) { R(x - 1, b - 3, 1, 3, m.pants); R(x + 3, b - 3, 1, 3, m.pants); R(x, b - 4, 3, 1, m.pants); }
  else R(x + 1, b - 3, 1, 3, m.pants);
  R(x, b - 7, 3, 4, m.shirt); R(x, b - 10, 3, 3, m.skin); R(x, b - 10, 3, 1, m.hair);
  if (up) { R(x - 1, b - 11, 1, 4, m.skin); R(x + 3, b - 11, 1, 4, m.skin); } else { R(x - 1, b - 7, 1, 3, m.shirt); R(x + 3, b - 7, 1, 3, m.shirt); }
}

/* ---------- 1. Réaction après un choix ---------- */
export function humeurReaction(fx = {}) {
  const pop = (fx.popularite || 0) + (fx.cohesion || 0), sol = (fx.solde || 0) + (fx.soldeDur || 0), integ = fx.integrite || 0;
  if (integ <= -3) return "scandale";
  if (integ >= 3) return "presse";
  if (pop >= 3) return "joie";
  if (pop <= -3) return "colere";
  if (sol >= 0.2) return "caisse+";
  if (sol <= -0.2) return "caisse-";
  return "calme";
}
const RW = 128, RH = 40;
function makeReaction(g, mood) {
  const { R, disk } = kit(g);
  const people = crowd(9);
  const decor = (sky) => {
    R(0, 0, RW, RH, sky); R(0, 6, RW, 22, "#d6c8ae");
    for (let x = 4; x < RW; x += 10) { R(x, 9, 4, 5, "#2a3456"); R(x, 18, 4, 5, "#2a3456"); }
    R(0, 28, RW, 12, "#3a3850"); R(0, 28, RW, 1, "#b4b0c4");
  };
  const safe = (x, y, open) => {
    R(x, y, 18, 14, "#5a6070"); R(x + 1, y + 1, 16, 12, "#7a8090");
    if (open) { R(x + 2, y + 2, 14, 10, "#1a1a26"); R(x - 6, y + 1, 7, 12, "#8a90a0"); } else { disk(x + 9, y + 7, 3, "#c9cfe0"); R(x + 9, y + 5, 1, 4, "#3a3f4c"); }
  };
  return (t) => {
    if (mood === "joie") {
      decor("#5a8fd0");
      people.forEach((m, i) => person(R, 8 + i * 13, 37, m, { jump: Math.max(0, Math.sin(t * 7 + i * 1.3)) * 4, up: true }));
      for (let i = 0; i < 24; i++) { const x = (i * 37 + t * 20 * (1 + (i % 3))) % RW, y = (i * 13 + t * 28) % 34; R(x, y, 2, 1, SHIRTS[i % 7]); }
    } else if (mood === "colere") {
      decor("#4a3a5a");
      people.forEach((m, i) => { const sh = Math.round(Math.sin(t * 9 + i) * 1.5), x = 8 + i * 13; person(R, x + sh, 37, m, { up: i % 2 === 0 });
        if (i % 2) { R(x + sh + 1, 16, 1, 12, "#8a6a44"); R(x + sh - 2, 11, 8, 6, "#f2efe6"); R(x + sh - 1, 12, 6, 1, "#c0392b"); R(x + sh - 1, 14, 4, 1, "#c0392b"); } });
      if (Math.floor(t * 2) % 2) R(0, 0, RW, 2, "#e0524f");
    } else if (mood === "scandale" || mood === "presse") {
      decor(mood === "scandale" ? "#3a2f4a" : "#3f6a9a");
      R(56, 14, 16, 14, "#4a2a34"); R(60, 17, 8, 11, "#f2c46a");   // porte du palais, le président au micro
      person(R, 62, 28, { shirt: "#26324a", skin: "#f1c9a5", hair: "#8a8a8a", pants: "#26324a" });
      [10, 24, 38, 86, 100, 114].forEach((x, i) => {
        person(R, x, 37, people[i]); R(x + (x < 64 ? 3 : -3), 28, 4, 3, "#2a2a36"); R(x + (x < 64 ? 6 : -4), 29, 1, 1, "#9ad0ff");
        const flash = (Math.floor(t * 5) + i * 3) % 7 === 0; if (flash) { g.globalAlpha = 0.85; disk(x + (x < 64 ? 7 : -3), 29, 3, "#ffffff"); g.globalAlpha = 1; }
      });
      if (mood === "presse") for (let i = 0; i < 3; i++) { const y = 6 + ((t * 6 + i * 4) % 8); R(48 + i * 12, y, 1, 3, "#ffe066"); R(47 + i * 12, y + 1, 3, 1, "#ffe066"); }
    } else if (mood === "caisse+" || mood === "caisse-") {
      decor("#2f4a6a");
      const plus = mood === "caisse+";
      safe(55, 22, true);
      for (let i = 0; i < 7; i++) {
        const p = ((t * 0.9 + i / 7) % 1);
        const x = plus ? 64 + Math.sin(i * 2.1) * (1 - p) * 40 : 64 + Math.sin(i * 2.1) * p * 50, y = plus ? 2 + p * 24 : 26 - Math.sin(p * Math.PI) * 22 + p * 6;
        disk(x, y, 2, "#f6c45a"); R(x - 1, y - 1, 1, 1, "#fff3b8");
      }
      person(R, 30, 37, { shirt: "#26324a", skin: "#f1c9a5", hair: "#2a1c14", pants: "#26324a" }, { up: plus });
      person(R, 96, 37, { shirt: "#3a3f4c", skin: "#d9a06b", hair: "#1a1a1a", pants: "#3a3f4c" }, { up: !plus });
    } else {
      decor("#5a8fd0");
      people.slice(0, 5).forEach((m, i) => { const x = ((i * 31 + t * (10 + i * 2)) % (RW + 10)) - 5; person(R, x, 37, m, { walk: Math.floor(t * 6 + i) }); });
    }
  };
}
export function Reaction({ fx, style }) {
  const ref = useRef(null), mood = humeurReaction(fx);
  useScene(ref, (g) => makeReaction(g, mood), [mood], 0.6);
  return <canvas ref={ref} width={RW} height={RH} data-scene-reaction={mood} aria-hidden="true" style={{ imageRendering: "pixelated", width: "100%", maxWidth: 512, aspectRatio: `${RW} / ${RH}`, borderRadius: 10, display: "block", ...style }} />;
}

/* ---------- 2. Passage d'une année à l'autre ---------- */
const PW = 96, PH = 64, DUREE = 1900;
function makePassage(g, from, to) {
  const { R, disk } = kit(g);
  const num = (n, x, y, c, s = 2) => String(n).split("").forEach((d, i) => { const gl = DIG[+d]; for (let j = 0; j < 15; j++) if (gl[j] === "1") R(x + i * 4 * s + (j % 3) * s, y + Math.floor(j / 3) * s, s, s, c); });
  const SAISONS = [["#7ac47a", "#b8e0a0"], ["#3f9a4f", "#6fc46a"], ["#e07a3a", "#f2b34e"], ["#e9e6dd", "#ffffff"]];
  return (t) => {
    const p = Math.min(1, t / (DUREE / 1000)), s = Math.min(3, Math.floor(p * 4));
    R(0, 0, PW, PH, s === 3 ? "#3a4a6a" : "#5a8fd0"); R(0, 52, PW, 12, s === 3 ? "#e9e6dd" : "#4a7a3a");
    // arbre qui traverse les saisons
    R(78, 34, 3, 18, "#6a4a2a"); disk(79, 30, 9, SAISONS[s][0]); disk(76, 27, 4, SAISONS[s][1]);
    if (s === 2) for (let i = 0; i < 5; i++) R(70 + i * 4, 36 + ((t * 20 + i * 7) % 16), 2, 1, "#e07a3a");
    if (s === 3) for (let i = 0; i < 14; i++) R((i * 13 + t * 6) % PW, (i * 9 + t * 22) % 52, 1, 1, "#ffffff");
    // calendrier : la page de l'an passé se soulève et découvre la nouvelle année
    R(10, 10, 52, 40, "#f2efe6"); R(10, 10, 52, 8, "#c0392b"); R(18, 7, 2, 5, "#5a5470"); R(52, 7, 2, 5, "#5a5470");
    num(to, 13, 25, "#26324a");
    const lift = Math.max(0, Math.min(1, (p - 0.35) / 0.4));
    if (lift < 1) { const h = Math.round(32 * (1 - lift)); R(10, 18, 52, h, "#fbf8f0"); R(10, 18 + h - 1, 52, 1, "#c9c2ae"); if (h > 12) num(from, 13, 25 - Math.round(lift * 10), "#8a8598"); }
  };
}
// Mouvement réduit : pas de transition du tout (on passe directement à l'année suivante)
export function PassageAnnee(props) {
  const [skip] = useState(reduced);
  useEffect(() => { if (skip) props.onDone(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return skip ? null : <PassageScene {...props} />;
}
function PassageScene({ from, to, label, onDone }) {
  const ref = useRef(null);
  useEffect(() => { const id = setTimeout(onDone, DUREE + 500); return () => clearTimeout(id); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useScene(ref, (g) => makePassage(g, from, to), [from, to], 3);
  return (
    <div data-passage-annee="1" onClick={onDone} role="status" aria-live="polite"
      style={{ position: "fixed", inset: 0, zIndex: 60, background: "rgba(8,14,28,.82)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, cursor: "pointer" }}>
      <canvas ref={ref} width={PW} height={PH} aria-hidden="true" style={{ imageRendering: "pixelated", width: "min(70vw, 288px)", aspectRatio: `${PW} / ${PH}`, borderRadius: 14, boxShadow: "0 10px 40px rgba(0,0,0,.5)" }} />
      <div style={{ color: "#f4c64a", fontFamily: "Fraunces,serif", fontSize: 22, fontWeight: 600 }}>{label}</div>
    </div>
  );
}

/* ---------- 3. Entrée en fonction ---------- */
const EW = 160, EH = 56, CYCLE = 9;
function makeEntree(g) {
  const { R, disk } = kit(g);
  const pres = { shirt: "#26324a", skin: "#f1c9a5", hair: "#5b3a22", pants: "#26324a" };
  const garde = { shirt: "#1f2a44", skin: "#d9a06b", hair: "#1a1a1a", pants: "#c0392b" };
  return (tt) => {
    const t = tt % CYCLE;
    R(0, 0, EW, EH, "#0f1a30"); for (let i = 0; i < 18; i++) R((i * 47) % EW, (i * 11) % 14, 1, 1, "#c9cfe0");
    // façade du palais
    R(20, 10, 120, 26, "#e9e2d0"); R(20, 10, 120, 2, "#cfc6b0"); R(62, 4, 36, 8, "#e9e2d0"); R(62, 4, 36, 1, "#cfc6b0");
    for (let x = 26; x < 136; x += 10) if (x < 70 || x > 88) { R(x, 15, 4, 6, "#f2c46a"); R(x, 25, 4, 6, "#f2c46a"); }
    R(79, 0, 1, 5, "#8a8a8a"); const wv = Math.round(Math.sin(tt * 4)); R(80, 0, 2, 3 + wv, "#2a4fa0"); R(82, 0, 2, 3 + wv, "#f2efe6"); R(84, 0, 2, 3 + wv, "#d0454f");
    const porte = t > 6.2 && t < 8 ? 1 : 0;
    R(74, 22, 12, 14, porte ? "#ffd978" : "#4a2a34"); if (!porte) R(79, 22, 1, 14, "#2a1a20");
    R(68, 36, 24, 2, "#b4b0c4");   // perron
    R(0, 38, EW, 18, "#cfc6b0"); for (let x = 0; x < EW; x += 6) R(x + ((x / 6) % 2) * 3, 44, 2, 1, "#b8ae98");   // cour gravillonnée
    R(76, 38, 8, 18, "#b0303a"); R(77, 38, 6, 18, "#c9404a");   // tapis rouge
    person(R, 64, 38, garde); person(R, 93, 38, garde);
    // voiture : arrive de la gauche en ralentissant, s'arrête au tapis
    const cx = t < 2.2 ? Math.round(52 - 82 * Math.pow(1 - t / 2.2, 2)) : 52;
    R(cx, 45, 26, 6, "#1a1f2e"); R(cx + 5, 41, 14, 5, "#1a1f2e"); R(cx + 7, 42, 4, 3, "#7fb0d8"); R(cx + 13, 42, 4, 3, "#7fb0d8");
    R(cx + 4, 50, 5, 3, "#0a0a12"); R(cx + 18, 50, 5, 3, "#0a0a12"); R(cx + 6, 51, 1, 1, "#8a8a9a"); R(cx + 20, 51, 1, 1, "#8a8a9a"); R(cx + 24, 46, 2, 1, "#ffe066"); R(cx + 3, 41, 1, 1, "#2a4fa0"); R(cx + 21, 41, 1, 1, "#d0454f");
    // le président descend et monte le tapis jusqu'à la porte
    if (t > 2.6 && t < 6.6) { const p = Math.min(1, (t - 2.8) / 3.4), y = Math.round(52 - p * 16); person(R, 79, Math.max(36, y), pres, { walk: p < 1 ? Math.floor(t * 6) : -1 }); }
    // éclats des photographes
    if (t > 3 && t < 6 && Math.floor(t * 6) % 5 === 0) { g.globalAlpha = 0.8; disk(12 + (Math.floor(t * 3) % 3) * 6, 46, 3, "#ffffff"); disk(146, 47, 2, "#ffffff"); g.globalAlpha = 1; }
    R(6, 46, 4, 3, "#2a2a36"); R(144, 47, 4, 3, "#2a2a36");
  };
}
export function EntreeFonction({ style }) {
  const ref = useRef(null);
  useScene(ref, makeEntree, [], 4.5);
  return <canvas ref={ref} width={EW} height={EH} data-scene-entree="1" aria-hidden="true" style={{ imageRendering: "pixelated", width: "100%", maxWidth: 520, marginLeft: "auto", marginRight: "auto", aspectRatio: `${EW} / ${EH}`, borderRadius: 14, display: "block", ...style }} />;
}

/* ---------- 4. Portrait du gouvernant ---------- */
const QW = 40, QH = 48;
const TENUES = {
  solidarite: { veste: "#3f8a4f", cravate: "#f2efe6", fond: "#1f3a2a" },
  rigueur: { veste: "#5a5f6e", cravate: "#c0392b", fond: "#2a2a36" },
  competitivite: { veste: "#26324a", cravate: "#f0c04a", fond: "#1a2440" },
  souverainete: { veste: "#1f2a44", cravate: "#2a4fa0", fond: "#2a1f30" },
  prudent: { veste: "#8a7a5a", cravate: "#4f7fc4", fond: "#2f2a24" },
};
function makePortrait(g, id) {
  const { R, disk } = kit(g);
  const T = TENUES[id] || TENUES.prudent;
  return (t) => {
    const br = Math.round(Math.sin(t * 2) * 0.6 + 0.4);   // respiration
    R(0, 0, QW, QH, T.fond); g.globalAlpha = 0.07; disk(20, 18, 14, "#ffffff"); g.globalAlpha = 1;
    // corps
    R(9, 30 - br, 22, 18 + br, T.veste); R(18, 30 - br, 4, 12, "#f2efe6"); R(19, 31 - br, 2, 10, T.cravate);
    g.globalAlpha = 0.2; R(14, 30 - br, 4, 6, "#000000"); R(22, 30 - br, 4, 6, "#000000"); g.globalAlpha = 1;
    // tête
    R(14, 12 - br, 12, 14, "#f1c9a5"); R(13, 11 - br, 14, 4, "#5b3a22"); R(13, 14 - br, 2, 5, "#5b3a22"); R(25, 14 - br, 2, 5, "#5b3a22");
    const cligne = t % 3.2 < 0.15;
    R(17, 18 - br, 2, cligne ? 1 : 2, "#1a1426"); R(22, 18 - br, 2, cligne ? 1 : 2, "#1a1426"); R(18, 23 - br, 5, 1, "#a8603a");
    // accessoire selon le profil
    if (id === "solidarite") { const h = 3 + Math.round((Math.sin(t * 1.5) + 1) * 1.5); R(31, 40, 6, 5, "#8a5a32"); R(33, 40 - h, 1, h, "#3f9a4f"); R(31, 38 - h, 2, 2, "#6fc46a"); R(34, 37 - h, 3, 2, "#6fc46a"); }
    else if (id === "rigueur") { R(29, 36, 9, 11, "#c9cfe0"); R(30, 37, 7, 3, Math.floor(t * 2) % 2 ? "#6fc46a" : "#3a6a3a"); for (let i = 0; i < 6; i++) R(30 + (i % 3) * 2, 41 + Math.floor(i / 3) * 3, 1, 2, "#5a5470"); }
    else if (id === "competitivite") { for (let i = 0; i < 4; i++) { const h = Math.round((i + 1) * 3 * Math.min(1, ((t * 0.8) % 2.5) / (0.4 + i * 0.3))); R(29 + i * 2, 47 - h, 1, h, "#f0c04a"); } R(36, 33, 2, 2, "#e0524f"); }
    else if (id === "souverainete") { R(9, 36 - br, 22, 2, "#2a4fa0"); R(9, 38 - br, 22, 2, "#f2efe6"); R(9, 40 - br, 22, 2, "#d0454f"); const wv = Math.round(Math.sin(t * 4)); R(33, 26, 1, 20, "#8a8a8a"); R(34, 26, 2, 5 + wv, "#2a4fa0"); R(36, 26, 2, 5 + wv, "#f2efe6"); R(38, 26, 2, 5 + wv, "#d0454f"); }
    else { R(29, 40, 9, 7, "#6a4a2a"); R(31, 38, 5, 2, "#6a4a2a"); }
  };
}
export function Portrait({ profil, style }) {
  const ref = useRef(null);
  useScene(ref, (g) => makePortrait(g, profil), [profil], 1);
  return <canvas ref={ref} width={QW} height={QH} data-portrait={profil} aria-hidden="true" style={{ imageRendering: "pixelated", width: 80, height: 96, borderRadius: 12, flexShrink: 0, ...style }} />;
}
