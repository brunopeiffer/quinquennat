import { useRef } from "react";
import { W, H, kit, useScene } from "./pixel.js";

/* « La dette s'envole » : des billets s'échappent d'un coffre-fort ouvert ;
   à gauche, une colonne par année du mandat, haute comme la dette (% du PIB).
   values : dette en % du PIB, du début du mandat à l'année en cours. Pas de texte dans le dessin. */
function makeDette(g, values) {
  const { pick, R, disk, off, grad, M, P, voxels } = kit(g, 33);
  const vx = voxels(), { box, get } = vx;
  box(-13, 0, -2, 52, 30, -2, M("#262434"));
  for (let x = -13; x <= 52; x++) for (let y = 0; y <= 30; y++) box(x, y, -1, x, y, -1, (Math.floor((x + 13) / 2) + y) % 2 ? M("#d8d2c4") : M("#b8b0a0"));
  const vals = values.slice(-10), n = vals.length, step = Math.min(4, Math.floor(40 / Math.max(1, n)));
  vals.forEach((v, i) => { const x = -12 + i * step, h = Math.max(1, Math.round(v / 8)), up = i > 0 && v > vals[i - 1]; box(x, 3, 0, x + step - 2, 5, h - 1, M(i === n - 1 ? (up ? "#d0454f" : "#5aa36b") : up ? "#e0823a" : "#d4a73c")); });
  // coffre-fort ouvert
  box(31, 10, 0, 46, 19, 10, M("#5c6585")); box(31, 10, 11, 46, 19, 11, M("#77809f"));
  for (let x = 33; x <= 44; x++) for (let z = 2; z <= 8; z++) get(x, 19, z).face = "#1a1f33";
  box(27, 21, 1, 30, 21, 9, M("#77809f"));
  const [os, o] = off(); vx.render(o)();
  const [wx, wy] = P(28.5, 21, 5); disk(wx + 2, wy + 2, 6, "#c9cfe0", o); disk(wx + 2, wy + 2, 4, "#77809f", o); R(wx + 1, wy - 4, 2, 13, "#c9cfe0", o); R(wx - 4, wy + 1, 13, 2, "#c9cfe0", o); disk(wx + 2, wy + 2, 1, "#e9edf7", o);
  const [gx0, gy0] = P(33, 19, 2), [gx1] = P(44, 19, 2);
  for (let i = 0; i < 46; i++) { const x = gx0 + 1 + Math.floor(Math.random() * (gx1 - gx0 + 2)), h = 2 + Math.floor(Math.random() * 9 - Math.abs(x - (gx0 + gx1) / 2) / 4); if (h > 0) R(x, gy0 + 4 - h, 2, h, pick(["#f4c64a", "#d9a83a", "#ffdc7a"]), o); }
  const [ox0, oy0] = P(33, 19, 8);
  const [sky, s] = off(); grad(s, ["#060c22", "#0a1230", "#0e1a40", "#13224d"]);
  const notes = ["#c8574d", "#4f7fc4", "#e08a3a", "#4fa36b"]; let ns = [], last = 0;
  return (t) => {
    let dt = t - last; last = t; if (dt < 0 || dt > 0.1) dt = 0.016;
    g.drawImage(sky, 0, 0); g.drawImage(os, 0, 0);
    if (ns.length < 90 && Math.random() < dt * 10) ns.push({ x: ox0 + 4 + Math.random() * 40, y: oy0 + 6, vx: (Math.random() - 0.6) * 30, vy: -22 - Math.random() * 22, ph: Math.random() * 6, c: notes[Math.floor(Math.random() * 4)] });
    ns = ns.filter((n) => n.y > -8);
    for (const n of ns) {
      n.x += (n.vx + Math.sin(t * 2 + n.ph) * 10) * dt; n.y += n.vy * dt; n.vy += 3 * dt;
      const w = Math.max(1, Math.round(Math.abs(Math.cos(t * 3 + n.ph)) * 9));
      R(n.x - w / 2, n.y, w, 5, n.c); if (w > 5) { R(n.x - w / 2 + 1, n.y + 1, w - 2, 3, n.c === notes[0] ? "#9c4038" : "#2a2a3a"); R(n.x, n.y + 2, 1, 1, "#f2efe6"); }
    }
  };
}

export default function DetteEnvol({ values, style }) {
  const ref = useRef(null);
  useScene(ref, (g) => makeDette(g, values), [values.join("|")], 3);
  return <canvas ref={ref} width={W} height={H} aria-hidden="true" style={{ imageRendering: "pixelated", display: "block", width: "100%", aspectRatio: "16 / 9", ...style }} />;
}
