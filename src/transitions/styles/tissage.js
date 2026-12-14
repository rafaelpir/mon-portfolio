import { ajuste, borne, ease, entre } from '../outils';

// Tapis : l'écran se tisse. Les rangs se posent case par case depuis le bas,
// un fil vers la droite, le suivant vers la gauche. Une fois le tapis fini,
// ses cadres avancent depuis le centre, d'un coup et sans fondu, autour du
// médaillon noir qui porte le titre. Puis il se défait : on tire les rangs un
// à un, de gauche et de droite, et la page apparaît dessous.
const NOIR = '#000000';
const BLANC = '#ffffff';
const BLEU = '#1d4fa8';
const VERT = '#13713f';
const JAUNE = '#ffb92e';
const ROUGE = '#dd2222';
const TITRE = (t) => `800 ${t}px "PP Neue Montreal", Helvetica, sans-serif`;
const FINE = (t) => `400 ${t}px "PP Neue Montreal", Helvetica, sans-serif`;

const TISSE = 780; // dernier rang posé
const RANG = 300; // durée de pose d'un rang
const MEDAILLON = 800;
const TITRE_IN = 900;
const SORT = 1560;
const RETRAIT = 420; // durée de retrait d'un rang
const ECART = 340;
const FIN = SORT + ECART + RETRAIT;

// Les motifs d'une case, dans un carré de 10 unités
const MOTIFS = [
  () => {}, // aplat
  (c) => [1, 5, 8].forEach((y) => c.fillRect(0, y, 10, 1.4)), // rayures
  (c) => { c.fillRect(2, 2, 6, 1.4); c.fillRect(2, 2, 1.4, 6); c.fillRect(2, 6.6, 6, 1.4); c.fillRect(6.6, 4.4, 1.4, 3); c.fillRect(4.6, 4.4, 3, 1.2); }, // clé
  (c) => [[3, 3], [7, 3], [3, 7], [7, 7]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 1.3, 0, 7); c.fill(); }), // points
  (c) => { c.fillRect(0, 0, 5, 5); c.fillRect(5, 5, 5, 5); }, // damier
  (c) => { c.beginPath(); c.arc(5, 5, 2.8, 0, 7); c.fill(); }, // disque
  (c) => { c.beginPath(); c.arc(5, 10, 5, Math.PI, 0); c.fill(); }, // demi-lune
  (c) => { c.fillRect(4.1, 1.8, 1.8, 6.4); c.fillRect(1.8, 4.1, 6.4, 1.8); }, // croix
];

// Les cadres, du centre vers le bord : [fond, dessin, motif] ; null = noir
const CADRES = [
  [BLANC, BLANC, 0], [JAUNE, BLANC, 4], null, [NOIR, BLEU, 5], null,
  [BLANC, VERT, 6], [BLEU, BLANC, 5], null, [BLEU, NOIR, 1], [BLEU, VERT, 7],
  [NOIR, BLANC, 4], null, [BLANC, BLEU, 3], [BLEU, BLANC, 2], null,
  [NOIR, JAUNE, 5], null, [BLANC, BLEU, 1], [BLEU, BLANC, 7], null,
];
// Cases des amas, plus colorées
const AMAS = [
  [BLANC, BLEU, 2], [BLEU, BLANC, 3], [BLANC, VERT, 6], [JAUNE, BLEU, 5], [BLEU, BLANC, 7],
  [BLANC, ROUGE, 5], [VERT, BLANC, 4], [BLANC, BLEU, 1], [BLEU, BLANC, 0], [NOIR, BLANC, 6],
];

const hasard = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

// Chaque case est dessinée une fois, puis copiée : des centaines par image
function tuile(def, cote) {
  const toile = document.createElement('canvas');
  toile.width = cote; toile.height = cote;
  const c = toile.getContext('2d');
  c.fillStyle = def ? def[0] : NOIR;
  c.fillRect(0, 0, cote, cote);
  if (def) {
    c.scale(cote / 10, cote / 10);
    c.fillStyle = def[1];
    MOTIFS[def[2]](c);
  }
  return toile;
}

export default {
  couvre: TISSE + 20,
  duree: FIN + 20,
  lecture: [TITRE_IN + 160, SORT], // titre lisible : ralenti (voir TENUE)
  polices: ['800 64px "PP Neue Montreal"', '400 16px "PP Neue Montreal"'],
  prepare(W, H, r) {
    // nombre impair de cases : le tapis est symétrique autour de son centre
    const pas = Math.max(18, Math.round(Math.min(W, H) / 27));
    const impair = (n) => (n % 2 ? n : n + 1);
    const cols = impair(Math.ceil(W / pas));
    const rows = impair(Math.ceil(H / pas));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cote = Math.ceil(pas * dpr);
    const rangs = [];
    for (let y = 0; y < rows; y += 1) {
      rangs.push({
        sens: y % 2 ? 1 : -1,
        pose: ((rows - 1 - y) / (rows - 1)) * (TISSE - RANG),
        retrait: SORT + (Math.abs(y - (rows - 1) / 2) / (rows / 2)) * ECART * 0.75 + r.random() * ECART * 0.25,
      });
    }
    return {
      pas, cols, rows, rangs,
      ox: Math.round((W - cols * pas) / 2),
      oy: Math.round((H - rows * pas) / 2),
      graine: r.int(1, 900),
      cadres: CADRES.map((d) => tuile(d, cote)),
      amas: AMAS.map((d) => tuile(d, cote)),
    };
  },
  dessine(ctx, W, H, ms, e, infos) {
    const { pas, cols, rows, rangs, ox, oy, graine } = e;
    const cx = (cols - 1) / 2;
    const cy = (rows - 1) / 2;
    const avance = Math.floor(Math.max(0, ms - 250) / 130); // les cadres avancent par crans

    for (let y = 0; y < rows; y += 1) {
      const rang = rangs[y];
      // le fil avance case par case
      const poses = Math.floor(entre(ms, rang.pose, rang.pose + RANG) * cols + 0.001);
      if (!poses) continue;
      const q = ease.in(entre(ms, rang.retrait, rang.retrait + RETRAIT));
      if (q >= 1) continue;
      const tire = Math.round(q * (cols + 1)) * pas * rang.sens; // par crans d'une case
      const dy = Math.abs(y - cy);
      for (let i = 0; i < poses; i += 1) {
        const x = rang.sens > 0 ? i : cols - 1 - i;
        const px = ox + x * pas + tire;
        if (px >= W || px + pas <= 0) continue;
        const dx = Math.abs(x - cx);
        // amas symétriques, qui grossissent et se résorbent
        const n = Math.sin(dx * 0.33 + graine) * Math.cos(dy * 0.41 - graine) + Math.sin((dx + dy) * 0.21 + ms * 0.0022);
        let img;
        if (n > 0.95) {
          const h = hasard(dx + graine, dy);
          // chaque case change de motif à son propre rythme
          const cran = Math.floor(ms / (160 + h * 420) + h * 10);
          img = e.amas[Math.floor(hasard(dx + cran * 3.7, dy + graine) * e.amas.length)];
        } else {
          const k = Math.max(dx, dy) - avance;
          img = e.cadres[((k % e.cadres.length) + e.cadres.length) % e.cadres.length];
        }
        ctx.drawImage(img, px, oy + y * pas, pas + 0.5, pas + 0.5);
      }
    }

    // le médaillon, aligné sur les cases ; il s'ouvre depuis le centre et se
    // referme avant que les rangs partent
    const o = ease.inOut(entre(ms, MEDAILLON, MEDAILLON + 200)) * (1 - ease.inOut(entre(ms, SORT - 20, SORT + 130)));
    if (o <= 0) return;
    const mw = borne(Math.round(((W > H ? 0.46 : 0.84) * W) / pas / 2), 3, Math.floor(cols / 2)) * 2 - 1;
    const mh = Math.max(7, Math.round((rows * (W > H ? 0.3 : 0.14)) / 2) * 2 + 1);
    const demi = Math.max(1, Math.round((o * mw) / 2));
    const x0 = ox + (cx + 0.5) * pas;
    const y0 = oy + (cy + 0.5) * pas;
    const l = Math.min(mw, demi * 2 - 1) * pas;
    const haut = mh * pas;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0 - l / 2, y0 - haut / 2, l, haut);
    ctx.clip();
    ctx.fillStyle = NOIR;
    ctx.fillRect(x0 - l / 2, y0 - haut / 2, l, haut);
    const b = Math.max(2, pas * 0.12);
    ctx.strokeStyle = BLANC;
    ctx.lineWidth = b;
    ctx.strokeRect(x0 - l / 2 + pas * 0.35, y0 - haut / 2 + pas * 0.35, Math.max(0, l - pas * 0.7), haut - pas * 0.7);
    const a = entre(ms, TITRE_IN, TITRE_IN + 120);
    if (a > 0) {
      const texte = infos?.title || 'Tapis';
      const taille = ajuste(ctx, texte, TITRE, (mw - 3) * pas, haut * 0.56);
      const petit = Math.max(11, Math.min(W, H) * 0.018);
      ctx.globalAlpha = a;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = BLANC;
      ctx.font = TITRE(taille);
      ctx.fillText(texte, x0, y0 - petit * 0.7);
      ctx.fillStyle = JAUNE;
      ctx.font = FINE(petit);
      ctx.fillText([infos?.top, infos?.year].filter(Boolean).join(' · '), x0, y0 + haut / 2 - pas * 0.5 - petit * 1.3);
    }
    ctx.restore();
  },
};
