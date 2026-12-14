import { ajuste, borne, ease, entre } from '../outils';

// Grille mouvante : un aplat traverse l'écran, puis il est coupé, et recoupé.
// Chaque cloison arrive du bord de sa case et se clipse en place ; les cases
// ainsi nées portent des formes simples, animées. Pendant que le titre tient
// dans la plus grande, les autres cloisons glissent. À la fin chaque case se
// referme sur un de ses côtés et la page apparaît derrière.
const ENCRE = '#14213d';
const CREME = '#fbf3e4';
const COULEURS = ['#0a8f5a', '#1fc8c8', '#ff9a1f', '#ff5e5b', ENCRE, CREME];
const TITRE = (t) => `800 ${t}px "PP Neue Montreal", Helvetica, sans-serif`;
const FINE = (t) => `400 ${t}px "PP Neue Montreal", Helvetica, sans-serif`;

const COUVRE = 360; // l'aplat couvre l'écran
const COUPE = 330; // première coupe
const COUPE_DUREE = 380;
const TITRE_IN = 880;
const GLISSE = [1060, 1560]; // les cloisons glissent
const SORT = 1640; // première case qui se referme
const SORT_DUREE = 340;
const SORT_ECART = 300;
const FIN = SORT + SORT_ECART + SORT_DUREE;

// arrive vite, dépasse à peine, revient en place (comme dans le projet)
const clip = (x) => 1 + 2.25 * (x - 1) ** 3 + 1.25 * (x - 1) ** 2;
const melange = (a, b, t) => a + (b - a) * t;

// Une forme se répète nx × ny fois dans sa case ; chaque tuile est dessinée
// autour de (0, 0), de demi-côté s.
const FORMES = [
  // cibles, avec une bille qui tourne
  (c, s, k, t) => {
    [[0.86, k.fg], [0.6, k.bg], [0.34, k.ac]].forEach(([r, col]) => { c.fillStyle = col; c.beginPath(); c.arc(0, 0, s * r, 0, Math.PI * 2); c.fill(); });
    c.fillStyle = k.ac;
    c.beginPath(); c.arc(Math.cos(t * 2.4) * s * 0.73, Math.sin(t * 2.4) * s * 0.73, s * 0.13, 0, Math.PI * 2); c.fill();
  },
  // carrés emboîtés
  (c, s, k) => {
    [[0.82, k.fg], [0.58, k.bg], [0.34, k.ac]].forEach(([r, col]) => { c.fillStyle = col; c.fillRect(-s * r, -s * r, s * 2 * r, s * 2 * r); });
  },
  // arc-en-ciel
  (c, s, k, t) => {
    c.rotate(k.rot + (Math.sin(t * 1.6) * Math.PI) / 10);
    c.lineWidth = s * 0.2;
    [[0.82, k.fg], [0.54, k.ac], [0.26, k.fg]].forEach(([r, col]) => { c.strokeStyle = col; c.beginPath(); c.arc(0, s * 0.4, s * r, Math.PI, 0); c.stroke(); });
  },
  // deux demi-disques qui s'écartent
  (c, s, k, t) => {
    c.rotate(k.rot);
    const e = s * (0.1 + 0.1 * Math.sin(t * 3));
    c.fillStyle = k.fg; c.beginPath(); c.arc(0, -e, s * 0.7, Math.PI, 0); c.fill();
    c.fillStyle = k.ac; c.beginPath(); c.arc(0, e, s * 0.7, 0, Math.PI); c.fill();
  },
];

// Textures : elles remplissent toute la case
const TEXTURES = [
  // rayures en biais
  (c, w, h, k, t) => {
    const p = k.maille;
    const d = (t * p * 0.7) % (p * 2);
    c.fillStyle = k.fg;
    for (let x = -h - p * 2; x < w + p * 2; x += p * 2) {
      c.beginPath(); c.moveTo(x + d, 0); c.lineTo(x + d + p, 0); c.lineTo(x + d + p + h, h); c.lineTo(x + d + h, h); c.fill();
    }
  },
  // damier
  (c, w, h, k, t) => {
    const p = k.maille;
    c.fillStyle = k.fg;
    for (let j = 0; j * p < h; j += 1) {
      const d = Math.sin(t * 2 + j * 0.6) * p * 0.35;
      for (let i = -1; i * p < w + p; i += 1) if ((i + j) % 2 === 0) c.fillRect(i * p + d, j * p, p, p + 0.5);
    }
  },
  // zigzags
  (c, w, h, k, t) => {
    const p = k.maille;
    const d = (t * p * 0.8) % (p * 2);
    c.lineWidth = p * 0.55;
    c.lineJoin = 'miter';
    for (let y = -p, n = 0; y < h + p * 2; y += p * 1.5, n += 1) {
      c.strokeStyle = n % 3 === 2 ? k.ac : k.fg;
      c.beginPath();
      for (let x = -p * 4 + d, i = 0; x < w + p * 4; x += p, i += 1) c.lineTo(x, y + (i % 2 ? p : 0));
      c.stroke();
    }
  },
];

function dispose(n, x, y, w, h, ratio, feuilles) {
  n.x = x; n.y = y; n.w = w; n.h = h;
  if (!n.a) { feuilles.push(n); return; }
  const r = borne(ratio(n));
  if (n.dir === 'v') {
    dispose(n.a, x, y, w * r, h, ratio, feuilles);
    dispose(n.b, x + w * r, y, w * (1 - r), h, ratio, feuilles);
  } else {
    dispose(n.a, x, y, w, h * r, ratio, feuilles);
    dispose(n.b, x, y + h * r, w, h * (1 - r), ratio, feuilles);
  }
}

const touche = (a, b) => a.x < b.x + b.w + 2 && b.x < a.x + a.w + 2 && a.y < b.y + b.h + 2 && b.y < a.y + a.h + 2;

export default {
  couvre: COUVRE,
  duree: FIN + 20,
  lecture: [TITRE_IN + 160, SORT], // titre lisible : ralenti (voir TENUE)
  polices: ['800 64px "PP Neue Montreal"', '400 16px "PP Neue Montreal"'],
  prepare(W, H, r) {
    const aire = Math.max(150 * 150, (W * H) / 26);
    // coupe une case tant qu'elle est trop grande ou trop allongée
    const coupe = (w, h, prof) => {
      const n = { prof };
      const long = Math.max(w, h) / Math.min(w, h);
      if (prof > 7 || (w * h < aire * 1.5 && long < 2) || (w * h < aire * 0.6)) return n;
      n.dir = w > h ? 'v' : 'h';
      n.r = r.uniform(0.36, 0.64);
      n.r2 = borne(n.r + r.choice([-1, 1]) * r.uniform(0.1, 0.18), 0.28, 0.72);
      const [wa, ha, wb, hb] = n.dir === 'v' ? [w * n.r, h, w * (1 - n.r), h] : [w, h * n.r, w, h * (1 - n.r)];
      n.a = coupe(wa, ha, prof + 1);
      n.b = coupe(wb, hb, prof + 1);
      n.t0 = COUPE + prof * 75 + r.uniform(0, 50);
      return n;
    };
    // les trois bandes ; celle du milieu garde une grande case pour le titre
    const paysage = W > H;
    const ht = H * (paysage ? 0.36 : 0.26);
    const haut = (H - ht) / 2;
    const titre = { titre: true, prof: 3 };
    const fixe = (dir, ratio, prof, a, b) => ({ dir, r: ratio, r2: ratio, prof, t0: COUPE + prof * 75, a, b });
    const milieu = paysage
      ? fixe('v', 0.2, 2, coupe(W * 0.2, ht, 3), fixe('v', 0.75, 3, titre, coupe(W * 0.2, ht, 4)))
      : titre;
    const racine = fixe('h', haut / H, 0, coupe(W, haut, 1), fixe('h', ht / (H - haut), 1, milieu, coupe(W, haut, 2)));

    // couleurs et formes, sur la disposition d'arrivée : deux voisines
    // n'ont ni le même fond ni la même forme
    const feuilles = [];
    dispose(racine, 0, 0, W, H, (n) => n.r, feuilles);
    const faites = [];
    for (const f of [titre, ...feuilles.filter((k) => k !== titre)]) {
      const voisines = faites.filter((g) => touche(f, g));
      const libres = COULEURS.filter((k) => !voisines.some((g) => g.bg === k));
      f.bg = f === titre ? CREME : r.choice(libres.length ? libres : COULEURS);
      f.fg = r.choice(COULEURS.filter((k) => k !== f.bg));
      f.ac = r.choice(COULEURS.filter((k) => k !== f.bg && k !== f.fg));
      const genres = [0, 1, 2, 3, 4, 5, 6].filter((k) => !voisines.some((g) => g.genre === k));
      f.genre = r.choice(genres.length ? genres : [0, 1, 2, 3, 4, 5, 6]);
      f.rot = r.int(0, 3) * (Math.PI / 2);
      const cote = Math.min(f.w, f.h);
      f.maille = cote / r.int(4, 6);
      f.nx = Math.max(1, Math.round(f.w / cote));
      f.ny = Math.max(1, Math.round(f.h / cote));
      f.phase = r.uniform(0, 9);
      f.cote = r.int(0, 3); // côté sur lequel la case se referme
      const d = Math.hypot(f.x + f.w / 2 - W / 2, f.y + f.h / 2 - H / 2) / (Math.hypot(W, H) / 2);
      f.sort = SORT + (f === titre ? 0.75 : borne(1 - d) * 0.7 + r.random() * 0.3) * SORT_ECART;
      faites.push(f);
    }
    return { racine, titre };
  },
  dessine(ctx, W, H, ms, { racine, titre }, infos) {
    const t = ms / 1000;
    const trait = Math.max(1.5, Math.min(W, H) * 0.003);
    const glisse = ease.inOut(entre(ms, GLISSE[0], GLISSE[1]));
    const feuilles = [];
    const entree = ease.inOut(entre(ms, 0, COUVRE - 20));
    dispose(racine, 0, 0, W * entree, H, (n) => {
      const p = entre(ms, n.t0, n.t0 + COUPE_DUREE);
      return melange(1, melange(n.r, n.r2, glisse), p <= 0 ? 0 : clip(p));
    }, feuilles);

    // fond sous les cases : aucun jour entre elles tant que rien ne s'ouvre
    if (ms < SORT) {
      ctx.fillStyle = CREME;
      ctx.fillRect(0, 0, W * entree, H);
    }

    for (const f of feuilles) {
      if (f.w < 0.5 || f.h < 0.5) continue;
      const q = ease.in(entre(ms, f.sort, f.sort + SORT_DUREE));
      if (q >= 1) continue;
      // la case, réduite vers un de ses côtés pendant la sortie
      let { x, y, w, h } = f;
      if (f.cote < 2) { if (f.cote === 1) x += w * q; w *= 1 - q; } else { if (f.cote === 3) y += h * q; h *= 1 - q; }
      if (q > 0 && Math.min(w, h) < trait * 2) continue; // pas de filet qui traîne
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      ctx.fillStyle = CREME;
      ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
      ctx.beginPath();
      ctx.rect(x + trait / 2, y + trait / 2, Math.max(0, w - trait), Math.max(0, h - trait));
      ctx.clip();
      ctx.fillStyle = f.bg;
      ctx.fillRect(x, y, w, h);
      ctx.translate(f.x, f.y);
      if (f === titre) {
        const a = ease.expoOut(entre(ms, TITRE_IN, TITRE_IN + 420));
        if (a > 0) {
          const texte = infos?.title || 'Grille mouvante';
          const m = Math.min(f.w, f.h) * 0.12;
          const taille = ajuste(ctx, texte, TITRE, f.w - m * 2, f.h * 0.46);
          const petit = Math.max(11, Math.min(W, H) * 0.018);
          ctx.fillStyle = ENCRE;
          ctx.textBaseline = 'alphabetic';
          ctx.font = FINE(petit);
          ctx.globalAlpha = a;
          ctx.fillText(infos?.top || '', m, m + petit);
          ctx.textAlign = 'right';
          ctx.fillText(infos?.year || '', f.w - m, m + petit);
          ctx.textAlign = 'left';
          ctx.globalAlpha = 1;
          ctx.font = TITRE(taille);
          ctx.fillText(texte, m - taille * 0.04, f.h - m - taille * 0.08 + (1 - a) * taille * 1.6);
        }
      } else if (f.genre < FORMES.length) {
        const tw = f.w / f.nx;
        const th = f.h / f.ny;
        for (let j = 0; j < f.ny; j += 1) {
          for (let i = 0; i < f.nx; i += 1) {
            ctx.save();
            ctx.translate((i + 0.5) * tw, (j + 0.5) * th);
            FORMES[f.genre](ctx, Math.min(tw, th) / 2, f, t * 2 + f.phase);
            ctx.restore();
          }
        }
      } else {
        TEXTURES[f.genre - FORMES.length](ctx, f.w, f.h, f, t * 1.5 + f.phase);
      }
      ctx.restore();
    }
  },
};
