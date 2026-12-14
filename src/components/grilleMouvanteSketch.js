// Sketch p5 (mode instance) de la "grille mouvante".
// La grille est un arbre de découpes : chaque découpe a un ratio animé, donc les cloisons bougent.
// Automatique : les cases se coupent, fusionnent, les cloisons glissent, les formes changent,
// et une vague traverse régulièrement la grille en apportant une nouvelle palette.
// Interactif : clic = couper la case à cet endroit, appui long ou Maj+clic = fusionner, glisser une cloison,
// survol = la case accélère ; touches (souris sur la grille) : Espace vague, P palette, N nouvelle, S export.

import { lire } from './analyseMusique';

export const PALETTES = [
  { nom: 'Base',      cores: ['#ffb000', '#ff4200', '#7da030', '#ff99cc', '#1d1d1b', '#f2f2e7'], contour: '#f2f2e7' },
  { nom: 'Pop',       cores: ['#1f3fff', '#ff3b1f', '#ffd21f', '#ff4fa3', '#111111', '#f5f1e8'], contour: '#f5f1e8' },
  { nom: 'Tropical',  cores: ['#0a8f5a', '#1fc8c8', '#ff9a1f', '#ff5e5b', '#14213d', '#fbf3e4'], contour: '#fbf3e4' },
  { nom: 'Nuit chic', cores: ['#0f1b3d', '#e3a72f', '#c8553d', '#8aa28b', '#e8b4a6', '#f4ecdc'], contour: '#f4ecdc' },
  { nom: 'Bauhaus',   cores: ['#e63322', '#1d4fa8', '#f2c230', '#2b2b2b', '#efe7d6'],            contour: '#efe7d6' },
  { nom: 'Agrumes',   cores: ['#ff7a00', '#ffcf3d', '#5b2a86', '#2fb38a', '#fff4e0', '#1b1b2f'], contour: '#fff4e0' },
  // celle de la photo de profil : noirs presque confondus, rouges sang, cloisons à peine visibles
  { nom: 'Noir rouge', cores: ['#050505', '#8f0f14', '#1c1c1c', '#c4161c', '#2e2e2e', '#5e0a0e'], contour: '#333333' },
];

const PI = Math.PI, TWO_PI = PI * 2, HALF_PI = PI / 2, QUARTER_PI = PI / 4;
const MIN = 45;      // côté minimal visé pour une case
const PRISE = 9;     // distance (px) pour attraper une cloison

// Boucle commune : toutes les animations font un nombre entier de tours en CYCLE secondes,
// elles reviennent donc exactement à leur point de départ (vitesses par case : ×½ ou ×1).
const CYCLE = 4;
const OM = (Math.PI * 2) / CYCLE;
const floor = Math.floor, max = Math.max, min = Math.min, round = Math.round;
const lerp = (a, b, t) => a + (b - a) * t;
const constrain = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
// pseudo-hasard reproductible (même entrée → même valeur dans [0, 1[)
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
function boucle(t, periode) {
  const f = ((t / periode) % 1 + 1) % 1;
  return ease(f < 0.5 ? f * 2 : 2 - f * 2);
}
// « clip » : arrive vite, dépasse à peine, revient pile en place
function clip(x) {
  const c1 = 1.25, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}
// compteur par crans : immobile, puis un saut qui se clipse en place
function pas(t, periode, dur = 0.4) {
  const c = t / periode, n = floor(c), f = c - n, s = 1 - dur;
  return n + (f < s ? 0 : clip((f - s) / dur));
}

// initial : { graine, palette } pour retrouver une composition (lien partagé)
export default function creerSketch({ conteneur, api, onPalette, onHistorique, reduit = false, initial = {} }) {
  return (p) => {
    const vitesse = reduit ? 0.4 : 1;
    let horloge = 0;
    let pal = 0;
    let racine;
    let feuilles = [];
    let internes = [];
    let prochaine_mutation = 0;
    let prochaine_structure = 0;
    let prochaine_vague = 7;
    let tenue = null;    // cloison en cours de glissement
    let appui = null;    // appui souris hors cloison (clic potentiel, ou appui long = fusion)
    let graine = 0;      // graine de la composition de départ
    const APPUI_LONG = 0.5;   // secondes

    // ---- géométrie : grille droite, ou « rond » (anneaux et secteurs) ----
    // En rond, l'arbre de découpes travaille dans un plan logique LW × LH, projeté en log-polaire :
    // x → angle (un tour complet), y → rayon (exponentiel, du disque central au bord).
    // Cette projection garde les proportions des cases : une case carrée reste « carrée » à tout rayon,
    // les cases rapetissent simplement vers le centre. Le disque central est une case à part.
    let rond = false;
    let LW = 1, LH = 1;           // dimensions logiques de la grille
    let CX = 0, CY = 0, RAY = 1;  // centre et rayon du disque (écran)
    const R0 = 0.2;               // rayon du disque central, en fraction de RAY
    let RHO = 1;                  // échelle : 1 px logique = 1 px écran au rayon RHO
    let centre = null;            // case du disque central (rond seulement)
    function geometrie() {
      if (!rond) { LW = p.width; LH = p.height; return; }
      CX = p.width / 2; CY = p.height / 2;
      RAY = min(p.width, p.height) / 2 - 3;
      RHO = RAY * 0.55;
      LW = TWO_PI * RHO;
      LH = Math.log(1 / R0) * RHO;
    }
    // logique → écran
    const ang = (x) => (x / LW) * TWO_PI - HALF_PI;            // le tour démarre en haut
    const ray = (y) => RAY * R0 * Math.exp(y / RHO);
    // écran → logique (null au-dehors du disque)
    function logique(sx, sy) {
      if (!rond) return [sx, sy];
      const dx = sx - CX, dy = sy - CY, r = Math.hypot(dx, dy);
      if (r > RAY) return null;
      const a = ((Math.atan2(dy, dx) + HALF_PI) % TWO_PI + TWO_PI) % TWO_PI;
      return [(a / TWO_PI) * LW, r < RAY * R0 ? -1 : Math.log(r / (RAY * R0)) * RHO];
    }
    const souris = () => logique(p.mouseX, p.mouseY) || [-1e6, -1e6];
    const MX = () => souris()[0], MY = () => souris()[1];
    // contour d'une case en rond : secteur d'anneau
    function chemin_secteur(ctx, x, y, w, h) {
      const a1 = ang(x), a2 = ang(x + w), r1 = ray(y), r2 = ray(y + h);
      ctx.beginPath();
      ctx.arc(CX, CY, r2, a1, a2);
      ctx.arc(CX, CY, r1, a2, a1, true);
      ctx.closePath();
    }
    // repère local d'une case en rond : boîte w' × h' centrée sur le milieu du secteur,
    // x le long de l'arc, y vers l'extérieur (comme la case droite dont elle vient)
    function repere_secteur(x, y, w, h) {
      const am = ang(x + w / 2), r1 = ray(y), r2 = ray(y + h);
      const rm = (r1 + r2) / 2;
      return { px: CX + rm * Math.cos(am), py: CY + rm * Math.sin(am), rot: am - HALF_PI, bw: (ang(x + w) - ang(x)) * rm, bh: r2 - r1 };
    }

    const temps = () => horloge;

    const R = (a, b) => p.random(a, b);

    // ---------- palettes et contenus ----------
    function definir_palette(i) {
      pal = i;
      if (onPalette) onPalette(i);
    }
    function palette_suivante() {
      let n;
      do { n = floor(R(0, PALETTES.length)); } while (n === pal);
      definir_palette(n);
    }
    function couleurs() {
      const c = PALETTES[pal].cores;
      const bg = p.random(c);
      let fg, ac;
      do { fg = p.random(c); } while (fg === bg);
      do { ac = p.random(c); } while (ac === bg || ac === fg);
      return { bg, fg, ac };
    }
    function nouveau_contenu(c, forme) {
      c.forme = forme !== undefined ? forme : floor(R(0, FORMES.length));
      c.col = couleurs();
      c.contour = PALETTES[pal].contour;
      c.vit = p.random([0.5, 1, 1]);
      c.bande = p.random(['b', 'b', 'm', 'a']);   // musique : la bande que la tuile écoute
      if (c.tl === undefined) c.tl = R(0, 20);
      if (c.boost === undefined) c.boost = 0;
      c.ne = horloge;   // date de naissance : une forme vit un minimum de temps avant d'être remplacée
      c.p = {
        dir: p.random([-1, 1]),
        rot: floor(R(0, 4)) * HALF_PI,
        n: floor(R(3, 7)),
        pointes: p.random([5, 6, 8, 10, 12, 16]),
        dents: p.random([3, 5, 7, 9]),
      };
      return c;
    }
    const feuille = () => ({ feuille: true, c: nouveau_contenu({ trans: null }) });

    // ---- voisinage : deux cases qui se touchent évitent le même fond et la même forme ----
    function voisines(f) {
      const a = f.rect, e = 1.5;
      if (!a) return [];
      return feuilles.filter((g) => {
        if (g === f || !g.feuille || !g.rect) return false;
        const b = g.rect;
        const cote_v = (Math.abs(a.x + a.w - b.x) < e || Math.abs(b.x + b.w - a.x) < e) && a.y < b.y + b.h - e && b.y < a.y + a.h - e;
        const cote_h = (Math.abs(a.y + a.h - b.y) < e || Math.abs(b.y + b.h - a.y) < e) && a.x < b.x + b.w - e && b.x < a.x + a.w - e;
        return cote_v || cote_h;
      });
    }
    // ce qu'une case montre, ou montrera à la fin de son passage
    const affiche = (g) => (g.c.trans ? g.c.trans.suivant : g.c);
    function conflits(cn, vs, forme_imposee) {
      let n = 0;
      for (const g of vs) {
        const v = affiche(g);
        if (v.col.bg === cn.col.bg) n += 2;
        if (forme_imposee === undefined && v.forme === cn.forme) n += 1;
      }
      return n;
    }
    // tire plusieurs contenus et garde celui qui jure le moins avec ses voisines
    function contenu_harmonieux(vs, forme) {
      let meilleur = nouveau_contenu({ trans: null }, forme), score = conflits(meilleur, vs, forme);
      for (let k = 0; k < 16 && score > 0; k++) {
        const c = nouveau_contenu({ trans: null }, forme);
        const sc = conflits(c, vs, forme);
        if (sc < score) { meilleur = c; score = sc; }
      }
      return meilleur;
    }
    // après une construction : chaque case se corrige par rapport à celles déjà posées
    function harmoniser() {
      for (const f of feuilles) {
        const vs = voisines(f);
        if (conflits(f.c, vs) === 0) continue;
        const tl = f.c.tl;
        f.c = contenu_harmonieux(vs);
        f.c.tl = tl;
      }
    }

    // ---------- construction ----------
    function choisir_direction(w, h) {
      if (w > h * 1.25) return 'v';
      if (h > w * 1.25) return 'h';
      return p.random(['v', 'h']);
    }
    // ---- proportions : pas de case trop fine ni démesurée ----
    const ASPECT_MAX = 2.4;                       // rapport long/court maximal d'une case
    const aire_cible = () => (LW * LH) / nb_cible();
    const aspect = (w, h) => max(w, h) / max(1, min(w, h));
    // plage de ratios autorisée pour couper (w,h) dans la direction dir
    function plage_ratio(w, h, dir) {
      const cote = dir === 'v' ? w : h, autre = dir === 'v' ? h : w;
      const lo = max(0.35, MIN / max(cote, 1), autre / (ASPECT_MAX * max(cote, 1)));
      return lo <= 1 - lo ? [lo, 1 - lo] : null;
    }
    function direction_coupe(w, h) {
      // on coupe d'abord le côté long ; l'autre seulement si le premier est impossible
      const d1 = w >= h ? 'v' : 'h', d2 = d1 === 'v' ? 'h' : 'v';
      if (plage_ratio(w, h, d1)) return d1;
      if (aspect(w, h) < 1.3 && plage_ratio(w, h, d2)) return d2;
      return null;
    }

    function decouper_initial(n, w, h, prof, x = 0, y = 0) {
      const dir = direction_coupe(w, h);
      if (!dir || prof > 8) return;
      const A = w * h, Ac = aire_cible();
      const doit = A > Ac * 1.8 || aspect(w, h) > ASPECT_MAX;
      if (!doit && (A < Ac * 0.7 || p.random() < 0.35)) return;
      const [lo, hi] = plage_ratio(w, h, dir);
      const r = aligner(x, y, w, h, dir, R(lo, hi), lo, hi);
      n.feuille = false;
      delete n.c;
      Object.assign(n, { dir, r, anim: null, a: feuille(), b: feuille() });
      if (dir === 'v') {
        decouper_initial(n.a, w * r, h, prof + 1, x, y);
        decouper_initial(n.b, w * (1 - r), h, prof + 1, x + w * r, y);
      } else {
        decouper_initial(n.a, w, h * r, prof + 1, x, y);
        decouper_initial(n.b, w, h * (1 - r), prof + 1, x, y + h * r);
      }
    }
    // même graine = même composition de départ (pour un format et une palette donnés) ;
    // ensuite le hasard reprend, la grille continue d'évoluer librement
    function construire(g) {
      graine = g !== undefined ? g : Math.floor(Math.random() * 1e6);
      p.randomSeed(graine);
      geometrie();
      racine = feuille();
      decouper_initial(racine, LW, LH, 0);
      // disque central : une case qui ne se coupe pas, posée à part de l'arbre
      centre = rond ? { feuille: true, centre: true, verrou: true, c: nouveau_contenu({ trans: null }) } : null;
      disposer_tout();
      harmoniser();
      p.randomSeed(Math.floor(Math.random() * 1e9));
    }
    // en rond, on compte sur la surface du disque (les cases du centre sont petites : on en veut un peu plus)
    const nb_cible = () => constrain(round((rond ? PI * RAY * RAY * 2.2 : p.width * p.height) / (170 * 170)), 6, 50);

    // ---------- structure animée ----------
    function animer(n, cible, dur, fin, courbe = ease) {
      n.anim = { de: n.r, a: cible, t0: temps(), dur, fin, courbe };
    }
    // ---- aimantation : les cloisons s'arrêtent sur une trame commune à toute la grille ----
    const unite = () => max(20, min(LW, LH) / 12);
    function aligner(x, y, w, h, dir, r, lo, hi) {
      const u = unite();
      const o = dir === 'v' ? x : y, L = dir === 'v' ? w : h;
      const base = Math.round((o + L * r) / u) * u;
      for (const cand of [base, base + u, base - u, base + 2 * u, base - 2 * u]) {
        const r2 = (cand - o) / L;
        if (r2 >= lo && r2 <= hi) return r2;
      }
      return r;
    }
    function maj(n, t) {
      if (n.feuille) return;
      if (n.anim) {
        const u = (t - n.anim.t0) / n.anim.dur;
        n.r = lerp(n.anim.de, n.anim.a, n.anim.courbe(constrain(u, 0, 1)));
        if (u >= 1) {
          const fin = n.anim.fin;
          n.anim = null;
          if (fin) fin();
        }
      }
      if (!n.feuille) { maj(n.a, t); maj(n.b, t); }
    }
    function disposer(n, x, y, w, h) {
      n.rect = { x, y, w, h };
      if (n.feuille) { feuilles.push(n); return; }
      internes.push(n);
      if (n.dir === 'v') {
        const wa = w * n.r;
        disposer(n.a, x, y, wa, h);
        disposer(n.b, x + wa, y, w - wa, h);
      } else {
        const ha = h * n.r;
        disposer(n.a, x, y, w, ha);
        disposer(n.b, x, y + ha, w, h - ha);
      }
    }
    function disposer_tout() {
      feuilles = [];
      internes = [];
      disposer(racine, 0, 0, LW, LH);
    }
    // toutes les cases qui se repeignent (en rond : le disque central en plus)
    const toutes = () => (centre ? [...feuilles, centre] : feuilles);

    // ---------- retour en arrière ----------
    // avant chaque geste de l'utilisateur, on garde une copie de la grille (structure, contenus, palette)
    const historique = [];
    const HISTORIQUE_MAX = 40;
    function copier_c(c) {
      return { ...c, trans: null, col: { ...c.col }, p: { ...c.p } };
    }
    function copier(n) {
      if (n.feuille) return { feuille: true, c: copier_c(n.c) };
      // fusion en cours : on garde la case qui reste ; coupe ou glissement en cours : la position visée
      if (n.anim && n.anim.fin) {
        const g = n.anim.a === 1 ? 'a' : 'b';
        if (n[g].feuille) return { feuille: true, c: copier_c(n[g].c) };
      }
      return { feuille: false, dir: n.dir, r: n.anim ? n.anim.a : n.r, anim: null, a: copier(n.a), b: copier(n.b) };
    }
    function memoriser() {
      historique.push({ racine: copier(racine), centre: centre ? { feuille: true, centre: true, verrou: true, c: copier_c(centre.c) } : null, pal });
      if (historique.length > HISTORIQUE_MAX) historique.shift();
      if (onHistorique) onHistorique(historique.length);
    }
    function vider_historique() {
      historique.length = 0;
      if (onHistorique) onHistorique(0);
    }
    function annuler() {
      const s = historique.pop();
      if (onHistorique) onHistorique(historique.length);
      if (!s) return false;
      if (tenue) tenue.tenu = false;
      tenue = null;
      appui = null;
      racine = s.racine;
      centre = s.centre;
      definir_palette(s.pal);
      disposer_tout();
      // les cases restaurées vivent un moment avant de changer, et la prochaine vague attend
      for (const f of toutes()) f.c.ne = temps();
      prochaine_vague = temps() + R(8, 12);
      return true;
    }

    function couper(f, dir, ratio) {
      const ancien = { feuille: true, c: f.c };
      const neuf = { feuille: true, c: contenu_harmonieux([...voisines(f), ancien]) };
      f.feuille = false;
      delete f.c;
      f.dir = dir;
      if (p.random() < 0.5) { f.a = ancien; f.b = neuf; f.r = 1; }
      else { f.a = neuf; f.b = ancien; f.r = 0; }
      animer(f, ratio, 1.1, null, clip);
    }
    function scinder(f) {
      const { w, h } = f.rect;
      const dir = direction_coupe(w, h);
      if (!dir) return false;
      const [lo, hi] = plage_ratio(w, h, dir);
      couper(f, dir, aligner(f.rect.x, f.rect.y, w, h, dir, R(lo, hi), lo, hi));
      return true;
    }
    function scinder_au_point(f, mx, my) {
      const { x, y, w, h } = f.rect;
      const essais = w >= h ? ['v', 'h'] : ['h', 'v'];
      for (const dir of essais) {
        const cote = dir === 'v' ? w : h;
        if (cote < 50) continue;
        const marge = max(0.12, 22 / cote);
        const brut = constrain(dir === 'v' ? (mx - x) / w : (my - y) / h, marge, 1 - marge);
        const ratio = aligner(x, y, w, h, dir, brut, marge, 1 - marge);
        // la nouvelle case pousse depuis le bord le plus proche du clic
        const ancien = { feuille: true, c: f.c };
        const neuf = { feuille: true, c: contenu_harmonieux([...voisines(f), ancien]) };
        f.feuille = false;
        delete f.c;
        f.dir = dir;
        if (ratio < 0.5) { f.a = neuf; f.b = ancien; f.r = 0; }
        else { f.a = ancien; f.b = neuf; f.r = 1; }
        animer(f, ratio, 0.7, null, clip);
        return true;
      }
      return false;
    }
    function fusionner(n) {
      const garder = p.random() < 0.5 ? 'a' : 'b';
      n.a.verrou = n.b.verrou = true;
      animer(n, garder === 'a' ? 1 : 0, 1.1, () => {
        const s = n[garder];
        n.feuille = true;
        n.c = s.c;
        delete n.a; delete n.b; delete n.dir; delete n.r;
      });
    }
    function decaler(n) {
      const { w, h } = n.rect;
      const cote = n.dir === 'v' ? w : h, autre = n.dir === 'v' ? h : w;
      // marge pour que les deux côtés gardent une proportion raisonnable
      const marge = constrain(max(MIN / max(cote, 1), autre / (ASPECT_MAX * max(cote, 1))), 0.2, 0.48);
      const cible = aligner(n.rect.x, n.rect.y, w, h, n.dir, constrain(n.r + R(-0.25, 0.25), marge, 1 - marge), marge, 1 - marge);
      animer(n, cible, 1.2, null, clip);
    }
    const libre = (n) => !n.anim && !n.tenu;
    const fusionnable = (n) => libre(n) && n.a.feuille && n.b.feuille && !n.a.verrou && !n.b.verrou
      && n.rect.w * n.rect.h < aire_cible() * 2.2 && aspect(n.rect.w, n.rect.h) <= ASPECT_MAX;

    // seulement_glisser : la musique gère les coupes et fusions, il ne reste que les cloisons qui glissent
    function action_structure(seulement_glisser = false) {
      if (seulement_glisser) {
        const cands = internes.filter(libre);
        if (cands.length) decaler(p.random(cands));
        return;
      }
      const cible = nb_cible();
      const peu = feuilles.length < cible * 0.8, trop = feuilles.length > cible * 1.2;
      const p_scinder = peu ? 0.6 : trop ? 0.1 : 0.3;
      const p_fusion = trop ? 0.6 : peu ? 0.1 : 0.3;
      const r = p.random();
      if (r < p_scinder) {
        let cands = feuilles.filter((f) => !f.verrou && direction_coupe(f.rect.w, f.rect.h));
        cands.sort((a, b) => b.rect.w * b.rect.h - a.rect.w * a.rect.h);
        cands = cands.slice(0, max(1, Math.ceil(cands.length / 2)));
        if (cands.length && scinder(p.random(cands))) return;
      } else if (r < p_scinder + p_fusion) {
        const cands = internes.filter(fusionnable);
        if (cands.length) { fusionner(p.random(cands)); return; }
      }
      const cands = internes.filter(libre);
      if (cands.length) decaler(p.random(cands));
    }

    // ---------- contenus et vagues ----------
    // Changement de forme : passage « tracé à la main » (voir plus bas). Hors vague, il démarre
    // quand l'ancienne forme revient à son état de repos (œil fermé, étoile rentrée, juste après un cran…),
    // et la nouvelle démarre elle aussi de son repos avant de se déployer.
    // Période du cycle principal de chaque forme (0 = mouvement continu, coupe possible à tout moment).
    const PERIODES = [4, 4, 4, 4, 4, 2, 2, 4, 0.5, 4, 0, 2, 0, 4, 0, 4, 4, 0, 4, 0, 4, 4];
    const AGE_MIN = 7;
    const periode = (cn) => PERIODES[cn.forme] || 0;   // secondes de vie minimales avant un remplacement automatique

    function au_repos(cn) {
      const P = periode(cn);
      if (!P) return true;
      const ph = ((cn.tl % P) + P) % P;
      return ph < 0.06 || P - ph < 0.03;
    }
    // opts.angle : sens imposé du coup de pinceau (vagues) ; une vague n'attend pas le repos
    function lancer_transition(f, delai, forme, opts = {}) {
      const c = f.c;
      if (c.trans) return;
      const suivant = contenu_harmonieux(voisines(f), forme);
      const P = periode(suivant);
      suivant.tl = P ? P * floor(R(1, 6)) + 0.001 : R(0, 20);   // départ au repos
      c.trans = { debut: temps() + delai, suivant, angle: opts.angle, vague: !!opts.vague };
    }
    function appliquer_transition(c) {
      const s = c.trans.suivant;
      Object.assign(c, { forme: s.forme, col: s.col, contour: s.contour, vit: s.vit, bande: s.bande, p: s.p, tl: s.tl, n_cible: undefined, horiz: undefined });
      c.ne = temps();
      c.trans = null;
    }
    // Trois chorégraphies : un cercle qui s'élargit depuis un point, un balayage rectiligne,
    // une spirale qui tourne autour du point. Chaque case est repeinte dans le sens de la vague.
    const ETALEMENT = 2.2;   // secondes entre la première et la dernière case touchée
    function vague(nouvelle_palette, ox, oy, etalement = ETALEMENT) {
      if (!feuilles.length) return;
      const manuel = ox !== undefined;
      const motif = manuel ? p.random(['cercle', 'cercle', 'spirale']) : p.random(['cercle', 'balayage', 'spirale']);
      if (!manuel) {
        const o = p.random(feuilles).rect;
        ox = o.x + o.w / 2;
        oy = o.y + o.h / 2;
      }
      const a_bal = floor(R(0, 8)) * QUARTER_PI;   // balayage : 8 directions
      const ca = Math.cos(a_bal), sa = Math.sin(a_bal);
      const coins = [[0, 0], [LW, 0], [0, LH], [LW, LH]];
      const proj = coins.map(([x, y]) => x * ca + y * sa);
      const pmin = Math.min(...proj), pmax = Math.max(...proj);
      const rmax = Math.max(...coins.map(([x, y]) => dist(ox, oy, x, y)), 1);
      const sens = p.random([-1, 1]);

      const unisson = p.random() < 0.33 ? floor(R(0, FORMES.length)) : undefined;
      if (nouvelle_palette !== undefined) definir_palette(nouvelle_palette);
      const touchees = [];
      for (const f of toutes()) {
        if (!f.feuille) continue;   // case coupée dans cette même image
        if (f.c.trans && f.c.trans.t0 !== undefined) continue;   // passage en cours : on le laisse finir
        f.c.trans = null;
        // le disque central se place juste sous le premier anneau, face à l'origine de la vague
        const cx = f.centre ? ox : f.rect.x + f.rect.w / 2, cy = f.centre ? -0.12 * LH : f.rect.y + f.rect.h / 2;
        const dx = cx - ox, dy = cy - oy, d = Math.hypot(dx, dy);
        let k, angle;
        if (motif === 'balayage') {
          k = (cx * ca + cy * sa - pmin) / max(1, pmax - pmin);
          angle = a_bal;
        } else if (motif === 'spirale') {
          const tour = ((sens * Math.atan2(dy, dx) + TWO_PI) % TWO_PI) / TWO_PI;
          k = 0.55 * tour + 0.45 * (d / rmax);
          angle = Math.atan2(dy, dx) + sens * HALF_PI;   // le pinceau suit la rotation
        } else {
          k = d / rmax;
          angle = d < 1 ? R(0, TWO_PI) : Math.atan2(dy, dx);   // le pinceau pousse vers l'extérieur
        }
        touchees.push([f, k, angle]);
      }
      // on lance dans l'ordre de passage : chaque case s'accorde avec les voisines déjà repeintes
      touchees.sort((a, b) => a[1] - b[1]);
      for (const [f, k, angle] of touchees) lancer_transition(f, k * etalement, unisson, { angle, vague: true });
      prochaine_vague = temps() + R(8, 12);
    }
    // ---------- musique ----------
    // Le visiteur charge un morceau (rien ne quitte son appareil). La musique ne pilote QUE l'animation
    // des tuiles (les formes dans les cases) ; la grille elle-même (cloisons, coupes, fusions, vagues,
    // palettes) garde sa vie habituelle.
    // - Avec la carte du morceau (analyse complète, voir analyseMusique.js) :
    //   · le temps propre des formes avance au rythme des temps (un demi-« temps de forme » par temps,
    //     soit le rythme normal à 120 BPM) : à 90 BPM elles vont plus lentement, à 170 plus vite ;
    //   · le mouvement se fait par à-coups sur le temps, nets dans les passages intenses, coulés dans les calmes ;
    //   · moitié moins vite dans les passages calmes ;
    //   · les phases des formes sont alignées sur les temps : leurs crans tombent sur la musique ;
    //   · sur un drop, toutes les tuiles ont un sursaut ;
    //   · les cases apparaissent (coupe) et disparaissent (fusion) sur les temps : leur nombre suit l'énergie
    //     (peu dans le calme, beaucoup dans l'intense), la grille se fragmente pendant une montée
    //     et se recompose après le drop. Les cloisons continuent de glisser seules.
    // - Chaque tuile écoute une bande (basses, médiums ou aigus) et pulse avec, comme un égaliseur.
    // - Pendant l'analyse (ou si elle échoue) : seulement la pulsation, mesurée en direct.
    let audio = null;   // { ctx, analyseur, donnees, sortie, el }
    const niveaux = { b: 0, m: 0, a: 0 };              // pulsation par bande (0 → 1)
    const moyennes = { b: 0, m: 0, a: 0 };             // niveaux moyens (écoute en direct)
    const musique_active = () => audio && !audio.el.paused && !audio.el.ended;
    const battement = (cn) => niveaux[(cn && cn.bande) || 'b'];
    api.brancherAudio = (el) => {
      if (audio && audio.el === el) { audio.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const source = ctx.createMediaElementSource(el);
      const analyseur = ctx.createAnalyser();
      analyseur.fftSize = 1024;
      analyseur.smoothingTimeConstant = 0.5;
      const sortie = ctx.createMediaStreamDestination();   // copie du son pour l'export vidéo
      source.connect(analyseur);
      analyseur.connect(ctx.destination);
      source.connect(sortie);
      audio = { ctx, analyseur, sortie, el, donnees: new Uint8Array(analyseur.frequencyBinCount) };
      ctx.resume();
    };

    let carte = null;
    const suivi = { tm: -1, k: 0, pos: -1, avance: 0, drops: 0 };
    let calage = 0;   // change à chaque nouvelle carte : les tuiles se réalignent sur les temps
    api.carteMusique = (c) => { carte = c; suivi.tm = -1; suivi.pos = -1; calage++; };
    const pilote = () => !!(carte && musique_active());

    // position dans le morceau en temps (fractionnaire) : 12,5 = au milieu du 13e temps
    function position(tm) {
      const T = carte.temps;
      if (suivi.tm < 0 || tm < suivi.tm - 0.05 || tm - suivi.tm > 0.5) {
        suivi.k = 0;
        while (suivi.k < T.length - 1 && T[suivi.k + 1].t <= tm) suivi.k++;
      }
      while (suivi.k < T.length - 1 && T[suivi.k + 1].t <= tm) {
        suivi.k++;
        cases_au_temps(suivi.k);
        // drop : sursaut de toutes les tuiles
        if (carte.drops.some((d) => Math.abs(d - T[suivi.k].t) < 0.1)) { for (const f of toutes()) f.c.boost = 1; suivi.drops++; }
      }
      const t0 = T[suivi.k] ? T[suivi.k].t : 0;
      const t1 = T[suivi.k + 1] ? T[suivi.k + 1].t : t0 + 60 / carte.bpm;
      return suivi.k + constrain((tm - t0) / max(1e-3, t1 - t0), 0, 1);
    }
    function suivre() {
      const tm = audio.el.currentTime;
      const saut = suivi.tm < 0 || tm < suivi.tm - 0.05 || tm - suivi.tm > 0.5;
      const pos = position(tm);
      suivi.tm = tm;
      // à-coups : dans chaque temps, l'essentiel du mouvement se fait juste après le temps.
      // nerf = 0 → mouvement régulier (calme), 1 → départ sec puis arrêt (intense)
      const I = lire(carte, carte.intensite, tm);
      const nerf = constrain((I - 0.25) / 0.5, 0, 1);
      const forme = (x) => { const k = floor(x), fr = x - k; return k + lerp(fr, 1 - Math.pow(1 - fr, 4), nerf); };
      const vit = I < 0.3 ? 0.5 : 1;   // passages calmes : moitié moins vite
      suivi.avance = saut || suivi.pos < 0 ? 0 : max(0, forme(pos) - forme(suivi.pos)) * 0.5 * vit;
      suivi.pos = pos;
      // attaque immédiate, retombée douce (~0,25 s) : l'impulsion se voit sans clignoter
      const retombe = Math.pow(0.0001, (p.deltaTime / 1000) / 0.25 / 4);
      const lu = { b: lire(carte, carte.pouls, tm + 0.02), m: lire(carte, carte.poulsMedium, tm + 0.02), a: lire(carte, carte.poulsAigus, tm + 0.02) };
      for (const k of ['b', 'm', 'a']) niveaux[k] = max(lu[k], niveaux[k] * retombe);
    }
    // ---- ajout et suppression de cases au rythme ----
    function cases_au_temps(k) {
      const b = carte.temps[k];
      const I = lire(carte, carte.intensite, b.t + 0.05);
      const montee = carte.montees.find(([a, z]) => b.t >= a && b.t < z);
      // nombre de cases visé : de 0,6× (calme) à 1,5× (intense) ; jusqu'à 2× à la fin d'une montée
      let facteur = 0.6 + 0.9 * I;
      if (montee) facteur = max(facteur, 1 + ((b.t - montee[0]) / max(1e-3, montee[1] - montee[0])));
      // hors calme, la cible oscille d'une case tous les deux temps : même au bon nombre,
      // des cases continuent d'apparaître et de disparaître en rythme
      const respire = I >= 0.3 && !montee ? (floor(k / 2) % 2 ? 1 : -1) * max(1, nb_cible() * 0.08) : 0;
      const cible = nb_cible() * facteur + respire;
      // cadence : chaque mesure dans le calme, un temps sur deux en moyenne, chaque temps dans l'intense ou en montée
      const actif = montee || I >= 0.7 ? true : I >= 0.3 ? k % 2 === 0 : b.premier;
      if (!actif) return;
      const ecart = feuilles.length - cible;
      if (ecart < -0.5) {
        // ajout : on coupe une des plus grandes cases (le temps fort coupe un peu plus franchement)
        let cands = feuilles.filter((f) => !f.verrou && !f.c.trans && direction_coupe(f.rect.w, f.rect.h));
        cands.sort((a, c) => c.rect.w * c.rect.h - a.rect.w * a.rect.h);
        cands = cands.slice(0, max(1, Math.ceil(cands.length / 3)));
        if (cands.length) scinder(p.random(cands));
      } else if (ecart > 0.5) {
        // suppression : deux cases sœurs fusionnent ; après un drop, la grille se recompose vite (deux à la fois)
        const n = (montee || I < 0.7) ? 1 : 2;
        for (let i = 0; i < n; i++) {
          const cands = internes.filter(fusionnable_musique);
          if (!cands.length) break;
          cands.sort((a, c) => a.rect.w * a.rect.h - c.rect.w * c.rect.h);
          fusionner(cands[floor(R(0, max(1, cands.length / 2)))]);
        }
      }
    }
    // fusion permise un peu plus largement qu'en temps normal (pour pouvoir redescendre après un drop)
    const fusionnable_musique = (n) => libre(n) && n.a.feuille && n.b.feuille && !n.a.verrou && !n.b.verrou
      && n.rect.w * n.rect.h < aire_cible() * 3 && aspect(n.rect.w, n.rect.h) <= ASPECT_MAX;

    // en direct (pendant l'analyse) : bandes de l'analyseur, au-dessus de leur moyenne récente
    function ecouter_direct() {
      const { analyseur, donnees, ctx } = audio;
      analyseur.getByteFrequencyData(donnees);
      const hz = ctx.sampleRate / analyseur.fftSize;
      const bande = (a, b) => { let s = 0, n = 0; for (let i = max(1, floor(a / hz)); i <= floor(b / hz); i++) { s += donnees[i]; n++; } return n ? s / n / 255 : 0; };
      const v = { b: bande(40, 150), m: bande(200, 2000), a: bande(3000, 10000) };
      for (const k of ['b', 'm', 'a']) {
        moyennes[k] += (v[k] - moyennes[k]) * 0.04;
        const cible = constrain((v[k] - moyennes[k] * 0.75) * 2.5, 0, 1);
        niveaux[k] += (cible - niveaux[k]) * (cible > niveaux[k] ? 0.5 : 0.12);
      }
    }
    function ecouter() {
      if (!musique_active()) {
        for (const k of ['b', 'm', 'a']) niveaux[k] *= 0.9;
        suivi.tm = -1; suivi.pos = -1;
        return;
      }
      if (carte) suivre();
      else ecouter_direct();
    }
    // avance du temps propre d'une tuile pendant cette image
    function avancer(c, acc) {
      if (!pilote()) return acc * c.vit;
      // première image sous cette carte : on aligne la phase de la forme sur un temps
      if (c.calage !== calage) { c.calage = calage; c.tl = Math.round(c.tl * 2) / 2; }
      return suivi.avance * c.vit * (1 + 2.2 * c.boost);
    }
    api.ecoute = () => ({ niveaux: { ...niveaux }, active: !!musique_active(), pilote: pilote(), pos: suivi.pos, drops: suivi.drops, cases: feuilles.length, cible: nb_cible() });   // état de l'écoute (débogage)

    function orchestrer(t) {
      ecouter();
      if (t > prochaine_mutation) {
        const mures = toutes().filter((f) => f.feuille && !f.c.trans && t - (f.c.ne || 0) > AGE_MIN);
        if (mures.length) lancer_transition(p.random(mures), 0);
        prochaine_mutation = t + R(0.7, 1.5) / (reduit ? 0.5 : 1);
      }
      if (t > prochaine_structure) {
        action_structure(pilote());
        prochaine_structure = t + R(0.3, 0.75) / (reduit ? 0.5 : 1);
      }
      if (t > prochaine_vague) {
        let n;
        do { n = floor(R(0, PALETTES.length)); } while (n === pal);
        vague(n);
      }
    }

    // ---------- souris ----------
    const dans_canvas = () => p.mouseX >= 0 && p.mouseY >= 0 && p.mouseX < p.width && p.mouseY < p.height
      && (!rond || logique(p.mouseX, p.mouseY) !== null);
    function feuille_sous(mx, my) {
      if (rond && my < 0) return centre;
      return feuilles.find((f) => mx >= f.rect.x && mx < f.rect.x + f.rect.w && my >= f.rect.y && my < f.rect.y + f.rect.h);
    }
    function cloison_proche(mx, my) {
      let meilleure = null, dmin = PRISE;
      for (const n of internes) {
        if (n.anim && n.anim.fin) continue;   // fusion en cours : on n'y touche pas
        const { x, y, w, h } = n.rect;
        let d;
        if (n.dir === 'v') {
          if (my < y || my > y + h) continue;
          d = Math.abs(mx - (x + w * n.r));
        } else {
          if (mx < x || mx > x + w) continue;
          d = Math.abs(my - (y + h * n.r));
        }
        if (d < dmin || (d === dmin && meilleure && w * h < meilleure.rect.w * meilleure.rect.h)) {
          dmin = d;
          meilleure = n;
        }
      }
      return meilleure;
    }
    function parent_de(cible, n = racine) {
      if (n.feuille) return null;
      if (n.a === cible || n.b === cible) return n;
      return parent_de(cible, n.a) || parent_de(cible, n.b);
    }

    p.mousePressed = () => {
      if (!dans_canvas()) return;
      const n = cloison_proche(MX(), MY());
      if (n) {
        memoriser();
        n.anim = null;
        n.tenu = true;
        tenue = n;
        return false;   // empêche le défilement de la page pendant le glissement (tactile)
      }
      appui = { x: MX(), y: MY(), sx: p.mouseX, sy: p.mouseY, t: performance.now(), fait: false, bouge: false };
    };
    p.mouseDragged = () => {
      if (appui && dist(appui.sx, appui.sy, p.mouseX, p.mouseY) >= 6) appui.bouge = true;
      if (!tenue) return;
      const { x, y, w, h } = tenue.rect;
      const cote = tenue.dir === 'v' ? w : h;
      const marge = constrain(20 / max(cote, 1), 0.03, 0.45);
      const [lx, ly] = rond ? (logique(p.mouseX, p.mouseY) || [x + w * tenue.r, y + h * tenue.r]) : [p.mouseX, p.mouseY];
      const r = tenue.dir === 'v' ? (lx - x) / w : (ly - y) / h;
      tenue.r = constrain(r, marge, 1 - marge);
      return false;
    };
    p.mouseReleased = () => {
      if (tenue) {
        // la cloison lâchée s'aimante sur la trame
        const { x, y, w, h } = tenue.rect;
        const cote = tenue.dir === 'v' ? w : h;
        const marge = constrain(20 / max(cote, 1), 0.03, 0.45);
        animer(tenue, aligner(x, y, w, h, tenue.dir, tenue.r, marge, 1 - marge), 0.35, null, clip);
        tenue.tenu = false;
        tenue = null;
        return false;
      }
      if (appui && !appui.fait && !appui.bouge && dist(appui.sx, appui.sy, p.mouseX, p.mouseY) < 6) {
        const f = feuille_sous(appui.x, appui.y);
        if (f && !f.verrou) {
          if (p.keyIsDown(p.SHIFT)) {
            const par = parent_de(f);
            if (par && fusionnable(par)) { memoriser(); fusionner(par); }
          } else {
            memoriser();
            if (!scinder_au_point(f, appui.x, appui.y)) { historique.pop(); if (onHistorique) onHistorique(historique.length); }
          }
        }
      }
      appui = null;
    };
    p.keyPressed = () => {
      if (!dans_canvas()) return;
      const k = p.key.toLowerCase();
      if (k === 'z') { annuler(); return false; }
      if (k === ' ') { memoriser(); vague(undefined, MX(), MY()); return false; }
      if (k === 'p') { api.palette(); return false; }
      if (k === 'n') { api.nouvelle(); return false; }
      if (k === 's') { api.exporter(); return false; }
    };

    // ---------- api pour le composant React ----------
    api.vague = () => { memoriser(); vague(); };
    api.annuler = () => annuler();
    api.palette = (i) => {
      if (i === undefined) {
        let n;
        do { n = floor(R(0, PALETTES.length)); } while (n === pal);
        i = n;
      }
      memoriser();
      vague(i);
    };
    api.nouvelle = () => { memoriser(); palette_suivante(); construire(); prochaine_vague = temps() + R(8, 12); };
    api.etat = () => ({ graine, palette: pal });
    // export PNG : une copie de l'image, signée en bas à droite (la grille à l'écran reste sans signature)
    const SIGNATURE = 'Rafael Piral · rafaelpiral.fr';
    // texte seul, petit et translucide, avec une ombre douce pour rester lisible sur tous les fonds
    // (ctx doit être à l'échelle de la grille : 1 unité = 1 px CSS)
    function signer(ctx) {
      const taille = constrain(min(p.width, p.height) * 0.016, 8, 11);
      ctx.save();
      ctx.font = `500 ${taille}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.globalAlpha = 0.5;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = taille * 0.4;
      ctx.fillStyle = rond ? '#f2f2e7' : PALETTES[pal].contour;   // en rond, la signature est sur le fond sombre
      ctx.fillText(SIGNATURE, p.width - taille, p.height - taille * 0.8);
      ctx.restore();
    }
    function telecharger(blob, nom) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = nom;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    api.exporter = () => {
      const src = p.canvas;
      const d = src.width / p.width;   // densité de pixels
      const c = document.createElement('canvas');
      c.width = src.width;
      c.height = src.height;
      const ctx = c.getContext('2d');
      ctx.drawImage(src, 0, 0);
      ctx.scale(d, d);
      signer(ctx);
      c.toBlob((blob) => { if (blob) telecharger(blob, `grille-mouvante-${Date.now()}.png`); }, 'image/png');
    };
    // export vidéo : on filme la grille pendant `duree` secondes (MP4 si le navigateur sait, sinon WebM),
    // signée comme le PNG, au plus 1920 px de côté
    let enreg = null;
    api.peutFilmer = () => typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream;
    api.enregistrer = (duree = 6, onProgres) => new Promise((ok) => {
      if (enreg || !api.peutFilmer()) { ok(false); return; }
      // avec la musique, la vidéo emporte le son
      const son = musique_active();
      const types = son
        ? ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm']
        : ['video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
      const type = types.find((t) => MediaRecorder.isTypeSupported(t));
      if (!type) { ok(false); return; }
      const src = p.canvas;
      const k = min(1, 1920 / max(src.width, src.height));
      const c = document.createElement('canvas');
      c.width = round((src.width * k) / 2) * 2;
      c.height = round((src.height * k) / 2) * 2;
      const flux = c.captureStream(30);
      if (son) for (const piste of audio.sortie.stream.getAudioTracks()) flux.addTrack(piste);
      const rec = new MediaRecorder(flux, { mimeType: type, videoBitsPerSecond: 10e6 });
      const morceaux = [];
      rec.ondataavailable = (e) => { if (e.data.size) morceaux.push(e.data); };
      rec.onstop = () => {
        enreg = null;
        telecharger(new Blob(morceaux, { type }), `grille-mouvante-${Date.now()}.${type.startsWith('video/mp4') ? 'mp4' : 'webm'}`);
        ok(true);
      };
      enreg = { c, ctx: c.getContext('2d'), rec, debut: performance.now(), duree, onProgres, fini: false };
      rec.start(500);
    });
    function filmer() {
      if (!enreg || enreg.fini) return;
      const { c, ctx } = enreg;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(p.canvas, 0, 0, c.width, c.height);
      ctx.setTransform(c.width / p.width, 0, 0, c.height / p.height, 0, 0);
      signer(ctx);
      const ecoule = (performance.now() - enreg.debut) / 1000;
      if (enreg.onProgres) enreg.onProgres(min(1, ecoule / enreg.duree));
      if (ecoule >= enreg.duree) { enreg.fini = true; enreg.rec.stop(); }
    }

    // ---------- p5 ----------
    // grain : un bruit fin posé sur toute la grille, qui saute à une nouvelle position
    // 12 fois par seconde, comme un grain de pellicule (boucle de 4 s). Mouvement réduit : grain fixe.
    let grain = null;
    function creer_grain() {
      const S = 256;
      const g = document.createElement('canvas');
      g.width = g.height = S;
      const cx = g.getContext('2d');
      const im = cx.createImageData(S, S);
      for (let i = 0; i < im.data.length; i += 4) {
        const v = Math.random() < 0.5 ? 0 : 255;
        im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
        im.data[i + 3] = Math.random() * Math.random() * 28;
      }
      cx.putImageData(im, 0, 0);
      grain = p.drawingContext.createPattern(g, 'repeat');
    }
    function poser_texture(t) {
      if (!grain) return;
      const ctx = p.drawingContext;
      const img = reduit ? 0 : floor(t * 12) % 48;
      const ox = floor(hash(img, 2.1) * 256), oy = floor(hash(img, 5.3) * 256);
      ctx.save();
      ctx.translate(ox, oy);
      ctx.fillStyle = grain;
      ctx.fillRect(-ox, -oy, p.width, p.height);
      ctx.restore();
    }

    p.setup = () => {
      p.pixelDensity(Math.min(2, window.devicePixelRatio || 1));
      p.createCanvas(max(1, conteneur.clientWidth), max(1, conteneur.clientHeight));
      creer_grain();
      p.strokeJoin(p.ROUND);
      const pi = Number.isInteger(initial.palette) && initial.palette >= 0 && initial.palette < PALETTES.length ? initial.palette : 0;
      definir_palette(pi);
      rond = initial.format === 'rond';
      construire(Number.isInteger(initial.graine) ? initial.graine : undefined);
    };

    p.draw = () => {
      const dt = Math.min(p.deltaTime / 1000, 0.1) * vitesse;
      horloge += dt;
      const t = temps();
      p.background(17);
      maj(racine, t);
      disposer_tout();
      orchestrer(t);
      disposer_tout();   // la structure a pu changer pendant orchestrer

      // survol et curseur
      const survol = dans_canvas() && !tenue ? feuille_sous(MX(), MY()) : null;
      const cl = dans_canvas() && !tenue ? cloison_proche(MX(), MY()) : tenue;
      p.canvas.style.cursor = cl ? (cl.dir === 'v' ? 'col-resize' : 'row-resize') : 'pointer';

      for (const f of toutes()) {
        const { x, y, w, h } = f.centre ? { x: 0, y: 0, w: 1, h: 1 } : f.rect;
        const c = f.c;
        c.boost += ((f === survol ? 1 : 0) - c.boost) * 0.08;
        const acc = dt * (1 + 2.2 * c.boost);
        c.tl += avancer(c, acc);

        let u = 0;
        if (c.trans && t >= c.trans.debut) {
          const tr = c.trans;
          if (tr.t0 === undefined) {
            // on attend que la forme actuelle soit au repos (au plus un cycle, pour ne pas bloquer)
            const P = periode(c);
            if (tr.vague || au_repos(c) || t - tr.debut > P / c.vit + 0.2) {
              tr.t0 = t;
              if (tr.angle === undefined) {
                tr.angle = p.random([0.6, 2.2, 3.7, 5.3]) + R(-0.25, 0.25);   // sens du coup de pinceau
                tr.angle2 = tr.angle + PI;   // le coloriage revient de l'autre côté
              } else {
                tr.angle2 = tr.angle;        // vague : les deux coups de pinceau suivent la vague
              }
              tr.graine = R(0, 100);
            }
          }
          if (tr.t0 !== undefined) {
            u = (t - tr.t0) / DUREE_TRACE;
            if (u >= 0.45) tr.suivant.tl += avancer(tr.suivant, acc);   // la nouvelle forme s'anime dès qu'elle se dessine
            if (u >= 1) { appliquer_transition(c); u = 0; }
          }
        }
        if (w < 1 || h < 1) continue;

        const ctx = p.drawingContext;
        if (rond) {
          // secteur d'anneau (ou disque central) : on découpe la forme exacte, on bouche les coins
          // que la boîte ne couvre pas avec le fond, puis on dessine la case dans son repère tourné
          const chemin = () => {
            if (f.centre) { ctx.beginPath(); ctx.arc(CX, CY, RAY * R0, 0, TWO_PI); }
            else chemin_secteur(ctx, x, y, w, h);
          };
          const b = f.centre ? { px: CX, py: CY, rot: 0, bw: 2 * RAY * R0, bh: 2 * RAY * R0 } : repere_secteur(x, y, w, h);
          ctx.save();
          chemin();
          ctx.clip();
          ctx.fillStyle = c.trans && u >= PHASES[2] ? c.trans.suivant.col.bg : c.col.bg;
          ctx.fill();
          ctx.translate(b.px, b.py);
          ctx.rotate(b.rot);
          if (u > 0) dessiner_trace(c, -b.bw / 2, -b.bh / 2, b.bw, b.bh, u);
          else dessiner_contenu(c, -b.bw / 2, -b.bh / 2, b.bw, b.bh, c.boost);
          ctx.restore();
          chemin();
          ctx.strokeStyle = c.contour;
          ctx.lineWidth = 2;
          ctx.stroke();
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
        if (u > 0) dessiner_trace(c, x, y, w, h, u);
        else dessiner_contenu(c, x, y, w, h, c.boost);
        ctx.restore();

        p.noFill();
        p.stroke(c.contour);
        p.strokeWeight(2);
        p.rect(x, y, w, h);
      }
      poser_texture(t);
      // appui long (doigt ou souris) : un anneau se remplit, puis la case fusionne avec sa voisine
      if (appui && !appui.fait && !appui.bouge && !tenue) {
        const tenu = (performance.now() - appui.t) / 1000;
        if (dist(appui.sx, appui.sy, p.mouseX, p.mouseY) >= 6) appui.bouge = true;
        else if (tenu >= APPUI_LONG) {
          appui.fait = true;
          const f = feuille_sous(appui.x, appui.y);
          const par = f && !f.verrou ? parent_de(f) : null;
          if (par && fusionnable(par)) { memoriser(); fusionner(par); }
        } else if (tenu > 0.12) {
          const k = (tenu - 0.12) / (APPUI_LONG - 0.12);
          p.noFill();
          p.stroke(17);
          p.strokeWeight(6);
          p.arc(appui.sx, appui.sy, 44, 44, -HALF_PI, -HALF_PI + TWO_PI * k);
          p.stroke(PALETTES[pal].contour);
          p.strokeWeight(3);
          p.arc(appui.sx, appui.sy, 44, 44, -HALF_PI, -HALF_PI + TWO_PI * k);
        }
      }
      if (cl) {
        // surligne la cloison attrapable
        const { x, y, w, h } = cl.rect;
        p.stroke(PALETTES[pal].contour);
        p.strokeWeight(5);
        if (rond) {
          const ctx = p.drawingContext;
          ctx.beginPath();
          if (cl.dir === 'v') {
            const a = ang(x + w * cl.r);
            ctx.moveTo(CX + ray(y) * Math.cos(a), CY + ray(y) * Math.sin(a));
            ctx.lineTo(CX + ray(y + h) * Math.cos(a), CY + ray(y + h) * Math.sin(a));
          } else {
            ctx.arc(CX, CY, ray(y + h * cl.r), ang(x), ang(x + w));
          }
          ctx.stroke();
        } else if (cl.dir === 'v') p.line(x + w * cl.r, y, x + w * cl.r, y + h);
        else p.line(x, y + h * cl.r, x + w, y + h * cl.r);
      }
      filmer();
      surveiller_cadence();
    };

    // ---- cadence : si l'appareil peine (moins de ~40 images/s pendant 3 s), on passe en densité 1.
    // Sur un écran Retina ça divise par 4 les pixels à peindre ; la différence se voit à peine.
    let moyenne_img = 16, lentes = 0, allege = false;
    function surveiller_cadence() {
      if (allege || enreg || p.pixelDensity() <= 1) return;
      if (p.deltaTime > 100 || document.hidden || p.frameCount < 30) return;   // reprise après pause, onglet caché
      moyenne_img = moyenne_img * 0.9 + p.deltaTime * 0.1;
      lentes = moyenne_img > 25 ? lentes + 1 : 0;
      if (lentes > 90) {
        allege = true;
        p.pixelDensity(1);
        creer_grain();
      }
    }
    api.qualite = () => ({ densite: p.pixelDensity(), allege, ms: moyenne_img });

    p.windowResized = () => {};   // le redimensionnement est piloté par le composant (ResizeObserver)
    api.redimensionner = (w, h) => { p.resizeCanvas(max(1, w), max(1, h)); geometrie(); };
    // nouveau format : on redimensionne puis on recompose la grille (même palette)
    api.reformater = (w, h, format) => {
      p.resizeCanvas(max(1, w), max(1, h));
      rond = format === 'rond';
      vider_historique();
      construire(graine);
      prochaine_vague = temps() + R(8, 12);
    };

    // ---------- passage « tracé à la main » ----------
    // 1. décoloriage : un coup de pinceau ondulé retire les aplats, il ne reste que le contour
    // 2. effacement : le contour se retire trait par trait
    // 3. dessin : la nouvelle forme se dessine à la plume, tous ses traits en même temps
    // 4. coloriage : un second coup de pinceau pose le nouveau fond et les aplats
    const DUREE_TRACE = 1.8;
    const PHASES = [0.22, 0.42, 0.7];   // fin du décoloriage, de l'effacement, du dessin

    // la forme au trait seul (aucun aplat), avec un trait qui avance de `longueur` pixels.
    // Le trait « bout » comme en dessin animé : à 8 images/s il bouge d'un rien, change d'épaisseur,
    // et un second passage plus fin, légèrement décalé, suit le premier comme une plume qui repasse.
    function dessiner_trait(cn, x, y, w, h, couleur, longueur, fond, graine = 0) {
      const ctx = p.drawingContext;
      p.push();
      p.translate(x, y);
      if (fond) {
        p.noStroke();
        p.fill(fond);
        p.rect(0, 0, w, h);
      }
      const base = max(1.6, min(w, h) * 0.012);
      const img = floor(horloge * 8);
      const amp = min(2.2, min(w, h) * 0.008);
      const proto = Object.getPrototypeOf(p);
      let couleur_passe = couleur, epaisseur = base;
      // pendant ce rendu, toute couleur de remplissage devient « pas de remplissage »
      // et tout trait devient le trait de plume
      p.fill = () => { proto.noFill.call(p); return p; };
      p.noStroke = () => { proto.stroke.call(p, couleur_passe); return p; };
      p.stroke = () => { proto.stroke.call(p, couleur_passe); return p; };
      p.strokeWeight = () => { proto.strokeWeight.call(p, epaisseur); return p; };
      const passe = (col, ep, lg, dx, dy) => {
        couleur_passe = col;
        epaisseur = ep;
        p.push();
        p.translate(dx, dy);
        proto.noFill.call(p);
        proto.stroke.call(p, col);
        proto.strokeWeight.call(p, ep);
        ctx.setLineDash([max(0.01, lg), 1e6]);
        dessiner_contenu(cn, 0, 0, w, h, 0, false, false);
        p.pop();
      };
      try {
        ctx.lineCap = 'round';
        const j = (k) => (hash(img + k, graine) - 0.5) * 2;
        // second passage : plus fin, translucide, un peu en retard sur le premier
        const fin = p.color(couleur);
        fin.setAlpha(150);
        passe(fin, base * 0.45, longueur * 0.93, amp * 1.6 * j(1), amp * 1.6 * j(2));
        // passage principal, épaisseur « appuyée » variable
        passe(couleur, base * (0.8 + 0.45 * hash(img, graine + 3)), longueur, amp * 0.5 * j(3), amp * 0.5 * j(4));
      } finally {
        delete p.fill; delete p.noStroke; delete p.stroke; delete p.strokeWeight;
        ctx.setLineDash([]);
        p.pop();
      }
    }

    // découpe la case derrière un front de pinceau ondulé (s : 0 → 1 traverse la case)
    function derriere_pinceau(x, y, w, h, s, angle, graine) {
      const ctx = p.drawingContext;
      const D = Math.hypot(w, h);
      const ca = Math.cos(angle), sa = Math.sin(angle);
      // le front part de derrière la case (poils compris) et la dépasse entièrement à la fin
      const front = -D * 0.64 + s * D * 1.3;
      const pts = [];
      const N = 170;
      for (let k = 0; k <= N; k++) {
        const v = -D + (2 * D * k) / N;
        const ondule = D * 0.04 * (Math.sin(v / D * 9 + graine) + 0.5 * Math.sin(v / D * 23 + graine * 2));
        // poils : de fines pointes irrégulières devant le front, comme un pinceau un peu sec
        const poil = k % 2 ? D * 0.065 * Math.pow(hash(k, graine), 1.6) : D * 0.01 * hash(k, graine + 1);
        pts.push([front + ondule + poil, v]);
      }
      const vers = ([a, b]) => [x + w / 2 + a * ca - b * sa, y + h / 2 + a * sa + b * ca];
      ctx.beginPath();
      let [px, py] = vers([-D, -D]);
      ctx.moveTo(px, py);
      for (const q of pts) { [px, py] = vers(q); ctx.lineTo(px, py); }
      [px, py] = vers([-D, D]);
      ctx.lineTo(px, py);
      ctx.closePath();
      ctx.clip();
    }

    // couleur de plume de la nouvelle forme, lisible sur l'ancien fond
    const encre = (cn, fond) => (cn.col.fg !== fond ? cn.col.fg : cn.col.ac !== fond ? cn.col.ac : cn.contour);
    function dessiner_trace(c, x, y, w, h, u) {
      const ctx = p.drawingContext;
      const tr = c.trans, neuf = tr.suivant;
      const K = max(w, h) * 6;   // longueur de trait qui couvre largement chaque forme
      const [p1, p2, p3] = PHASES;
      if (u < p1) {
        const s = ease(u / p1);
        dessiner_contenu(c, x, y, w, h, 0);
        ctx.save();
        derriere_pinceau(x, y, w, h, s, tr.angle, tr.graine);
        dessiner_trait(c, x, y, w, h, c.col.fg, K, c.col.bg, tr.graine);
        ctx.restore();
      } else if (u < p2) {
        dessiner_trait(c, x, y, w, h, c.col.fg, K * (1 - ease((u - p1) / (p2 - p1))), c.col.bg, tr.graine);
      } else if (u < p3) {
        dessiner_trait(neuf, x, y, w, h, encre(neuf, c.col.bg), K * ease((u - p2) / (p3 - p2)), c.col.bg, tr.graine + 1);
      } else {
        const s = ease((u - p3) / (1 - p3));
        dessiner_trait(neuf, x, y, w, h, encre(neuf, c.col.bg), K, c.col.bg, tr.graine + 1);
        ctx.save();
        derriere_pinceau(x, y, w, h, s, tr.angle2, tr.graine + 7);
        dessiner_contenu(neuf, x, y, w, h, 0);
        ctx.restore();
      }
    }

    // ---------- rendu d'un contenu (fond + forme) ----------
    // Formes déjà pensées pour remplir un rectangle ; les autres sont répétées en tuiles
    // le long du côté long, pour qu'une case allongée ne laisse pas de vide.
    const PLEINES = new Set([2, 4, 8, 10, 11, 12, 15, 17, 19, 20, 21]);

    // fond = false : forme seule ; maj = false : ne fait pas avancer le lissage des tuiles
    function dessiner_contenu(cn, x, y, w, h, boost, fond = true, maj = true) {
      p.push();
      p.translate(x, y);
      if (fond) {
        p.noStroke();
        p.fill(cn.col.bg);
        p.rect(0, 0, w, h);
      }
      p.translate(w / 2, h / 2);
      p.scale(1 + 0.06 * boost + (reduit ? 0.03 : 0.1) * battement(cn));
      p.stroke(cn.contour);
      p.strokeWeight(2);
      p.fill(cn.col.fg);
      const forme = FORMES[cn.forme];
      const W = w / 2, H = h / 2;
      if (PLEINES.has(cn.forme)) {
        forme(min(W, H), cn.tl, cn.p, cn.col, W, H);
      } else {
        if (cn.horiz === undefined) cn.horiz = W >= H;
        else if (maj && cn.horiz && H > W * 1.15) cn.horiz = false;
        else if (maj && !cn.horiz && W > H * 1.15) cn.horiz = true;
        const horiz = cn.horiz;
        const L = 2 * (horiz ? W : H);
        const rapport = horiz ? W / H : H / W;
        // nombre de tuiles visé, avec hystérésis (pas d'aller-retour quand la case hésite)
        const cible = rapport < 1.6 ? 1 : round(rapport);
        if (cn.n_cible === undefined) { cn.n_cible = cible; cn.n_lisse = cible; }
        else if (maj && cible !== cn.n_cible && Math.abs(rapport - cn.n_cible) > 0.65) cn.n_cible = cible;
        // le nombre de tuiles glisse en continu : les tuiles se resserrent et la nouvelle entre par le bord
        if (maj) {
          cn.n_lisse += (cn.n_cible - cn.n_lisse) * 0.07;
          if (Math.abs(cn.n_cible - cn.n_lisse) < 0.002) cn.n_lisse = cn.n_cible;
        }
        const nl = cn.n_lisse;
        const n = Math.ceil(nl - 0.001);
        const pasT = L / nl;
        const ctx = p.drawingContext;
        for (let i = 0; i < n; i++) {
          p.push();
          const o = -L / 2 + pasT * (i + 0.5);
          p.translate(horiz ? o : 0, horiz ? 0 : o);
          const tw = horiz ? pasT / 2 : W, th = horiz ? H : pasT / 2;
          // chaque tuile est découpée : une forme ne déborde pas sur sa voisine
          ctx.save();
          ctx.beginPath();
          ctx.rect(-tw, -th, 2 * tw, 2 * th);
          ctx.clip();
          // léger décalage de temps entre tuiles : le motif ondule le long de la case
          forme(min(tw, th), cn.tl + i * 0.35 * cn.p.dir, cn.p, cn.col, tw, th);
          ctx.restore();
          p.pop();
        }
      }
      p.pop();
    }

    // ---------- formes ----------
    // Les motifs répétitifs sont calés sur le centre de la case avec un espacement fixe :
    // quand la case change de taille, des éléments entrent ou sortent par les bords (rognés),
    // rien n'est recompté ni réarrangé d'un coup.
    const parite = (v) => ((v % 2) + 2) % 2;
    // Pivote d'un angle et réduit juste ce qu'il faut pour qu'une forme de demi-largeur `e`
    // reste entière dans un carré de demi-côté `h` pendant la rotation (taille pleine quand elle est droite).
    function pivoter_dans(angle, e, h) {
      p.rotate(angle);
      const k = min(1, (h * 0.97) / (e * (Math.abs(Math.cos(angle)) + Math.abs(Math.sin(angle)))));
      p.scale(k);
    }
    function orienter(rot, W, H) {
      p.rotate(rot);
      return round(rot / HALF_PI) % 2 ? [H, W] : [W, H];
    }
    function estrela(x, y, ri, re, n, a0) {
      const step = TWO_PI / n;
      p.beginShape();
      for (let i = 0; i < n; i++) {
        const a = a0 + step * i;
        p.vertex(x + Math.cos(a) * ri, y + Math.sin(a) * ri);
        p.vertex(x + Math.cos(a + step / 2) * re, y + Math.sin(a + step / 2) * re);
      }
      p.endShape(p.CLOSE);
    }
    function coroa_dupla(x, y, l, a, n, rel) {
      const ph = a * rel / 2, d = l / (n - 1);
      p.beginShape();
      for (let i = 0; i < n; i++) p.vertex(x + i * d, i % 2 ? y + ph : y);
      for (let i = 0; i < n; i++) p.vertex(x + l - i * d, i % 2 ? y + a - ph : y + a);
      p.endShape(p.CLOSE);
    }
    function machado(x, y, l, a, rel) {
      const e = l * rel / 2;
      p.beginShape();
      [[x, y], [x + e, y + e], [x + e, y], [x + l - e, y], [x + l - e, y + e], [x + l, y],
       [x + l, y + a], [x + l - e, y + a - e], [x + l - e, y + a], [x + e, y + a], [x + e, y + a - e], [x, y + a]]
        .forEach(([vx, vy]) => p.vertex(vx, vy));
      p.endShape(p.CLOSE);
    }
    function losango(x, y, l, a, rel) {
      const o = l * rel / 2;
      p.beginShape();
      p.vertex(x + o, y + a / 2);
      p.vertex(x + l / 2, y);
      p.vertex(x + l - o, y + a / 2);
      p.vertex(x + l / 2, y + a);
      p.endShape(p.CLOSE);
    }

    // h = demi-côté du plus grand carré qui tient dans la case ; W, H = demi-largeur / demi-hauteur
    const FORMES = [
      // étoile
      (h, t, q) => {
        p.rotate((pas(t, 4) * TWO_PI / q.pointes) * q.dir);
        const re = h * 0.92;
        estrela(0, 0, re * lerp(0.12, 0.8, boucle(t, 4)), re, q.pointes, 0);
      },
      // cercle + satellite
      (h, t, q, col) => {
        const d = 2 * h * lerp(0.35, 0.92, boucle(t, 4));
        p.circle(0, 0, d);
        p.fill(col.ac);
        const a = t * OM * 2 * q.dir;
        p.circle(Math.cos(a) * d * 0.25, Math.sin(a) * d * 0.25, d * 0.32);
      },
      // couronne double
      (h, t, q, col, W, H) => {
        const [w, hh] = orienter(q.rot, W, H);
        coroa_dupla(-w, -hh, 2 * w, 2 * hh, q.dents, lerp(0.15, 0.85, boucle(t, 4)));
      },
      // hache
      (h, t, q) => {
        pivoter_dans(pas(t, 4) * HALF_PI * q.dir, h, h);
        machado(-h, -h, 2 * h, 2 * h, lerp(0.2, 0.85, boucle(t, 4)));
      },
      // losange
      (h, t, q, col, W, H) => {
        losango(-W, -H, 2 * W, 2 * H, lerp(0.05, 0.85, boucle(t, 4)));
      },
      // tuile de Truchet
      (h, t, q, col) => {
        pivoter_dans(pas(t, 2) * HALF_PI * q.dir + q.rot, h, h);
        p.noFill();
        p.strokeCap(p.SQUARE);
        p.stroke(col.fg);
        p.strokeWeight(h * 0.38);
        p.arc(-h, -h, 2 * h, 2 * h, 0, HALF_PI);
        p.arc(h, h, 2 * h, 2 * h, PI, PI + HALF_PI);
      },
      // soleil
      (h, t, q, col) => {
        p.rotate(((t * OM) / q.pointes) * q.dir);   // un rayon de décalage par cycle
        const n = q.pointes, long = h * 0.95 * lerp(0.65, 1, boucle(t, 2));
        for (let k = 0; k < n; k++) {
          const a = (TWO_PI / n) * k, l = (PI / n) * 0.6;
          p.triangle(Math.cos(a - l) * h * 0.4, Math.sin(a - l) * h * 0.4,
                     Math.cos(a + l) * h * 0.4, Math.sin(a + l) * h * 0.4,
                     Math.cos(a) * long, Math.sin(a) * long);
        }
        p.fill(col.ac);
        p.circle(0, 0, h * 0.85);
      },
      // moulinet
      (h, t, q, col) => {
        const l = h * 0.95, w = l * lerp(0.3, 1, boucle(t, 4));
        pivoter_dans(pas(t, 2) * HALF_PI * q.dir, l, h);
        for (let k = 0; k < 4; k++) {
          p.push();
          p.rotate(k * HALF_PI);
          p.fill(k % 2 ? col.ac : col.fg);
          p.triangle(0, 0, 0, -l, -w, -l);
          p.pop();
        }
      },
      // croqueur : bouche qui claque, avale une file de points
      (h, t, q, col, W) => {
        p.scale(q.dir, 1);
        const Rr = h * 0.68;
        const cx = max(-W + Rr * 1.08, -W * 0.45);
        const ecart = Rr * 0.75, d = Rr * 0.28;
        p.fill(col.ac);
        const defil = ((t / 0.5) % 1) * ecart;   // un point avalé à chaque bouchée
        for (let x = cx + ecart - defil; x < W + ecart; x += ecart) {
          if (x > cx + Rr * 0.15) p.circle(x, 0, d);
        }
        const a = lerp(0.02, 0.24, boucle(t, 0.5)) * PI;
        p.fill(col.fg);
        p.arc(cx, 0, 2 * Rr, 2 * Rr, a, TWO_PI - a, p.PIE);
        p.noStroke();
        p.fill(col.bg);
        p.circle(cx + Rr * 0.12, -Rr * 0.52, Rr * 0.2);
      },
      // arc-en-ciel posé sur un bord
      (h, t, q, col, W, H) => {
        const [w, hh] = orienter(q.rot, W, H);
        const n = q.n, cyc = boucle(t, 4);
        const teintes = [col.fg, col.ac, col.bg];
        const rmax = min(w, 2 * hh) * 0.95;
        for (let k = 0; k < n; k++) {
          const g = ease(constrain((cyc * (n + 1.5) - k) / 1.5, 0, 1));
          const r = rmax * (1 - k / n) * g;
          p.fill(teintes[k % 3]);
          p.arc(0, hh, r * 2, r * 2, PI, TWO_PI, p.PIE);
        }
      },
      // rayures diagonales qui défilent
      (h, t, q, col, W, H) => {
        p.rotate(QUARTER_PI * q.dir);
        p.noStroke();
        const Rr = max(W, H) * 1.5, w = h * 0.28, off = ((t / CYCLE * 2) % 1) * 2 * w;
        for (let x = -Rr - 2 * w; x < Rr; x += 2 * w) p.rect(x + off, -Rr, w, 2 * Rr);
      },
      // damier dont les rangées glissent
      (h, t, q, col, W, H) => {
        p.noStroke();
        const c = (2 * h) / q.n;
        const R0 = Math.ceil(H / c) + 1, K0 = Math.ceil(W / c) + 3;
        for (let r = -R0; r <= R0; r++) {
          const sens = parite(r) ? 1 : -1;
          const off = ((sens * pas(t + r * 0.25, 2) * c) % (2 * c) + 2 * c) % (2 * c);
          for (let k = -K0; k <= K0; k++) {
            if (parite(k + r) === 0) p.rect(k * c + off - c, r * c - c / 2, c + 0.5, c + 0.5);
          }
        }
      },
      // trame de points traversée par une onde
      (h, t, q, col, W, H) => {
        p.noStroke();
        const c = (2 * h) / (q.n + 1);
        const nx = Math.ceil(W / c) + 1, ny = Math.ceil(H / c) + 1;
        const decal = parite(q.n + 1) ? 0 : c / 2;   // une rangée pile au centre ou deux de part et d'autre
        for (let i = -nx; i <= nx; i++) {
          for (let j = -ny; j <= ny; j++) {
            const px = i * c + decal, py = j * c + decal;
            const d = dist(px, py, 0, 0) / (h * 1.4);
            const v = (Math.sin(t * OM * 2 - d * 5 * q.dir) + 1) / 2;
            p.fill(parite(i + j) ? col.fg : col.ac);
            p.circle(px, py, c * 0.95 * v);
          }
        }
      },
      // œil qui cligne et regarde
      (h, t, q, col) => {
        p.rotate(q.rot % PI);
        const o = boucle(t, 4), w = h * 0.95, hh = h * 0.85 * o;
        p.beginShape();
        p.vertex(-w, 0);
        p.bezierVertex(-w * 0.4, -hh, w * 0.4, -hh, w, 0);
        p.bezierVertex(w * 0.4, hh, -w * 0.4, hh, -w, 0);
        p.endShape(p.CLOSE);
        p.fill(col.ac);
        p.circle(Math.sin(t * OM) * h * 0.3, 0, h * 0.62 * o);
      },
      // cible avec orbite
      (h, t, q, col) => {
        for (let k = 0; k < 3; k++) {
          p.fill(k % 2 ? col.bg : col.fg);
          p.circle(0, 0, 1.8 * h * (1 - k / 3));
        }
        p.fill(col.ac);
        const a = t * OM * q.dir;
        p.circle(Math.cos(a) * h * 0.6, Math.sin(a) * h * 0.6, h * 0.36);
      },
      // nœud papillon qui se retourne
      (h, t, q, col, W, H) => {
        const [w, hh] = orienter(q.rot, W, H);
        p.scale(Math.cos(pas(t, 4) * PI), 1);
        p.triangle(-w * 0.95, -hh * 0.95, -w * 0.95, hh * 0.95, 0, 0);
        p.fill(col.ac);
        p.triangle(w * 0.95, -hh * 0.95, w * 0.95, hh * 0.95, 0, 0);
      },
      // carrés imbriqués qui tournent en cascade
      (h, t, q, col) => {
        const n = q.n;
        for (let k = 0; k < n; k++) {
          p.push();
          const s = 1.75 * h * (1 - k / n);
          pivoter_dans(pas(t - k * 0.12, 4, 0.5) * HALF_PI * q.dir, s / 2, h);
          p.fill(k % 2 ? col.ac : col.fg);
          p.rect(-s / 2, -s / 2, s, s);
          p.pop();
        }
      },
      // zigzags qui défilent
      (h, t, q, col, W, H) => {
        const [w, hh] = orienter(q.rot % PI, W, H);
        p.noFill();
        p.strokeJoin(p.MITER);
        p.strokeCap(p.SQUARE);
        const st = h * 0.25, amp = h * 0.15, sp = h * 0.6;
        const R0 = Math.ceil(hh / sp) + 1, K0 = Math.ceil(w / st) + 3;
        for (let r = -R0; r <= R0; r++) {
          const y = r * sp;
          p.stroke(((r % 3) + 3) % 3 === 1 ? col.ac : col.fg);
          p.strokeWeight(h * 0.16);
          const off = ((((t / CYCLE) * 2) % 1) * 2 * st * (parite(r) ? 1 : -1) + 2 * st) % (2 * st);
          p.beginShape();
          for (let k = -K0; k <= K0; k++) {
            p.vertex(k * st + off - 2 * st, y + (parite(k) ? -amp : amp));
          }
          p.endShape();
        }
      },
      // deux demi-disques qui s'écartent comme des portes
      (h, t, q, col) => {
        p.rotate(q.rot);
        // fermées : un disque ; ouvertes : chaque moitié touche le bord sans en sortir
        const d = 1.3 * h, o = (h * 0.97 - d / 2) * boucle(t, 4);
        p.arc(-o, 0, d, d, HALF_PI, PI + HALF_PI, p.PIE);
        p.fill(col.ac);
        p.arc(o, 0, d, d, -HALF_PI, HALF_PI, p.PIE);
      },
      // égaliseur
      (h, t, q, col, W, H) => {
        const [w, hh] = orienter(q.rot, W, H);
        const bw = h * 0.35, nb = Math.ceil(w / bw) + 1;
        for (let i = -nb; i < nb; i++) {
          const v = (Math.sin(t * OM * 2 + i * 0.9 * q.dir) * 0.5 + 0.5) * 0.6 + 0.35 * boucle(t + i * 0.3, 2);
          const bh = 2 * hh * 0.92 * constrain(v, 0.05, 1);
          p.fill(parite(i) ? col.ac : col.fg);
          p.rect(i * bw + bw * 0.15, hh - bh, bw * 0.7, bh);
        }
      },
      // pilule qui s'étire dans le sens long
      (h, t, q, col, W, H) => {
        // l'axe ne bascule que si la case devient nettement plus longue dans l'autre sens
        if (q.horiz === undefined) q.horiz = W >= H;
        else if (q.horiz && H > W * 1.2) q.horiz = false;
        else if (!q.horiz && W > H * 1.2) q.horiz = true;
        const horiz = q.horiz;
        const L = (horiz ? W : H) * 2 * lerp(0.35, 0.92, boucle(t, 4));
        const e = h * 1.1;
        p.rectMode(p.CENTER);
        p.rect(0, 0, horiz ? L : e, horiz ? e : L, e / 2);
        p.rectMode(p.CORNER);
        p.fill(col.ac);
        const pos = Math.sin(t * OM) * max(0, L / 2 - e / 2);
        p.circle(horiz ? pos : 0, horiz ? 0 : pos, e * 0.6);
      },
      // quarts de cercle concentriques depuis un coin
      (h, t, q, col, W, H) => {
        const [w, hh] = orienter(q.rot, W, H);
        const n = q.n + 1, Rr = dist(0, 0, 2 * w, 2 * hh);
        const teintes = [col.fg, col.ac, col.bg];
        for (let k = 0; k < n; k++) {
          const r = Rr * (1 - k / n) * lerp(0.55, 1, boucle(t - k * 0.15, 4));
          p.fill(teintes[k % 3]);
          p.arc(-w, hh, 2 * r, 2 * r, -HALF_PI, 0, p.PIE);
        }
      },
    ];
  };
}
