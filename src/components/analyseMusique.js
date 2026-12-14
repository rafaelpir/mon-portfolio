// Analyse complète d'un morceau, faite une fois au chargement (tout reste dans le navigateur).
// On en tire une « carte » que la grille suit pendant la lecture :
// - tempo et grille des temps (suivi de battue par programmation dynamique, d'après Ellis 2007),
//   force de chaque temps et premiers temps de mesure ;
// - enveloppes par bande (basses, ensemble, aigus) → pulsation des formes ;
// - intensité lissée (0 → 1) → calme, moyen, intense ;
// - drops (bond d'énergie au début d'une mesure) et montées (les mesures qui les précèdent).

const SR = 22050;   // fréquence de travail : largement assez pour des enveloppes
const HOP = 256;    // une valeur toutes les ~11,6 ms
const PAS = HOP / SR;

const attendre = () => new Promise((r) => setTimeout(r, 0));   // rend la main à la page entre deux étapes

async function decoder(octets) {
  const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const ctx = new AC(1, 1, 44100);
  return await new Promise((ok, ko) => {
    const p = ctx.decodeAudioData(octets, ok, ko);
    if (p && p.then) p.then(ok, ko);
  });
}

// rend le morceau à travers un filtre (ou sans) en mono 22 kHz, et en tire l'enveloppe RMS par pas
async function enveloppe(tampon, filtre) {
  const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const n = Math.ceil(tampon.duration * SR);
  const ctx = new AC(1, n, SR);
  const src = ctx.createBufferSource();
  src.buffer = tampon;
  let fin = src;
  if (filtre) {
    for (const [type, f] of filtre) {
      const b = ctx.createBiquadFilter();
      b.type = type;
      b.frequency.value = f;
      fin.connect(b);
      fin = b;
    }
  }
  fin.connect(ctx.destination);
  src.start();
  const rendu = await ctx.startRendering();
  const x = rendu.getChannelData(0);
  const m = Math.floor(x.length / HOP);
  const env = new Float32Array(m);
  for (let i = 0; i < m; i++) {
    let s = 0;
    for (let j = i * HOP, k = j + HOP; j < k; j++) s += x[j] * x[j];
    env[i] = Math.sqrt(s / HOP);
  }
  return env;
}

const centile = (a, q) => {
  const t = Float32Array.from(a).sort();
  return t[Math.min(t.length - 1, Math.floor(q * t.length))] || 1e-6;
};
function moyenne_glissante(a, demi) {
  const n = a.length, out = new Float32Array(n), cum = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) cum[i + 1] = cum[i] + a[i];
  for (let i = 0; i < n; i++) {
    const a0 = Math.max(0, i - demi), a1 = Math.min(n, i + demi + 1);
    out[i] = (cum[a1] - cum[a0]) / (a1 - a0);
  }
  return out;
}
// nouveauté : hausses du log-niveau (les attaques), moins leur moyenne locale
function nouveaute(env) {
  const n = env.length, d = new Float32Array(n);
  for (let i = 1; i < n; i++) d[i] = Math.max(0, Math.log(1e-4 + env[i]) - Math.log(1e-4 + env[i - 1]));
  const m = moyenne_glissante(d, Math.round(0.25 / PAS));
  for (let i = 0; i < n; i++) d[i] = Math.max(0, d[i] - m[i]);
  return d;
}

// tempo : autocorrélation de la nouveauté, pondérée autour de 120 BPM, en renforçant le double de la période
function tempo(nov) {
  const n = nov.length;
  const lmin = Math.floor(60 / 190 / PAS), lmax = Math.ceil(60 / 65 / PAS);
  const sc = [];
  for (let L = lmin; L <= lmax; L++) {
    let s = 0;
    for (let i = 0; i + 2 * L < n; i += 2) s += nov[i] * (nov[i + L] + 0.5 * nov[i + 2 * L]);
    const bpm = 60 / (L * PAS);
    const poids = Math.exp(-0.5 * Math.pow(Math.log2(bpm / 120) / 0.7, 2));
    sc.push([L, s * poids]);
  }
  let k = 0;
  for (let i = 1; i < sc.length; i++) if (sc[i][1] > sc[k][1]) k = i;
  // affinage entre deux pas (parabole)
  let L = sc[k][0];
  if (k > 0 && k < sc.length - 1) {
    const [a, b, c] = [sc[k - 1][1], sc[k][1], sc[k + 1][1]];
    const den = a - 2 * b + c;
    if (den < 0) L += (0.5 * (a - c)) / den;
  }
  return L;   // période en pas (fractionnaire)
}

// suivi de battue : chaque temps maximise la nouveauté tout en restant proche de la période
function battue(nov, P) {
  const n = nov.length, score = new Float32Array(n), prec = new Int32Array(n).fill(-1);
  const norme = centile(nov, 0.9) || 1;
  const TENSION = 120;
  for (let i = 0; i < n; i++) {
    const o = nov[i] / norme;
    let meilleur = 0, mj = -1;
    for (let j = i - Math.round(2 * P); j <= i - Math.round(P / 2); j++) {
      if (j < 0) continue;
      const r = Math.log((i - j) / P);
      const v = score[j] - TENSION * r * r;
      if (v > meilleur || mj < 0) { meilleur = v; mj = j; }
    }
    score[i] = o + (mj >= 0 ? Math.max(0, meilleur) : 0);
    prec[i] = mj >= 0 && meilleur > 0 ? mj : -1;
  }
  // on part du meilleur score dans la dernière période et on remonte
  let i = n - 1;
  for (let j = Math.max(0, n - Math.round(P)); j < n; j++) if (score[j] > score[i]) i = j;
  const temps = [];
  while (i >= 0) { temps.push(i); i = prec[i]; }
  temps.reverse();
  // complète le début s'il manque des temps (introduction sans attaque)
  while (temps.length && temps[0] - P > 0) temps.unshift(Math.round(temps[0] - P));
  return temps;
}

export async function analyserMusique(octets, progres = () => {}) {
  progres(0.05);
  const tampon = await decoder(octets);
  progres(0.25);
  const [basses, tout, aigus] = await Promise.all([
    enveloppe(tampon, [['lowpass', 160], ['lowpass', 160]]),
    enveloppe(tampon, null),
    enveloppe(tampon, [['highpass', 3000]]),
  ]);
  progres(0.6);
  await attendre();
  const n = Math.min(basses.length, tout.length, aigus.length);

  // nouveauté : surtout les basses (kick), un peu l'ensemble et les aigus (caisse claire, charleston)
  const nb = nouveaute(basses), nt = nouveaute(tout), na = nouveaute(aigus);
  const nov = new Float32Array(n);
  for (let i = 0; i < n; i++) nov[i] = 0.55 * nb[i] + 0.3 * nt[i] + 0.15 * na[i];
  const P = tempo(nov);
  const bpm = 60 / (P * PAS);
  await attendre();
  progres(0.75);
  const idx = battue(nov, P);
  progres(0.9);

  // force de chaque temps (attaque autour du temps, relative aux autres temps)
  const pres = (a, i) => { let m = 0; for (let j = Math.max(0, i - 3); j <= Math.min(n - 1, i + 3); j++) m = Math.max(m, a[j]); return m; };
  const brut = idx.map((i) => pres(nov, i));
  const fmax = centile(brut, 0.95) || 1;
  // premier temps de mesure. Avec un kick sur chaque temps, les basses ne suffisent pas :
  // on cherche surtout la phase (sur 4) où le morceau change (les sections démarrent sur un premier temps),
  // et un peu celle où les basses et les attaques sont les plus fortes.
  const mesure = Math.round(4 * P);
  const cum = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) cum[i + 1] = cum[i] + Math.log(1e-4 + tout[i]);
  const moy = (a, b) => { a = Math.max(0, a); b = Math.min(n, b); return b > a ? (cum[b] - cum[a]) / (b - a) : 0; };
  const changement = idx.map((i) => Math.abs(moy(i, i + mesure) - moy(i - mesure, i)));
  const cn = centile(changement, 0.95) || 1;
  const bn0 = centile(idx.map((i) => pres(nb, i) + 0.5 * basses[i]), 0.95) || 1;
  const sb = [0, 0, 0, 0];
  idx.forEach((i, k) => { sb[k % 4] += changement[k] / cn + 0.3 * (pres(nb, i) + 0.5 * basses[i]) / bn0; });
  const phase = sb.indexOf(Math.max(...sb));

  // intensité : niveau d'ensemble lissé sur une mesure, ramené à 0 → 1
  const lisse = moyenne_glissante(tout, Math.round(mesure / 2));
  const haut = centile(lisse, 0.97), bas = centile(lisse, 0.05);
  const intensite = new Float32Array(n);
  for (let i = 0; i < n; i++) intensite[i] = Math.min(1, Math.max(0, (lisse[i] - bas) / Math.max(1e-6, haut - bas)));

  // pulsation d'une bande : son niveau au-dessus de sa moyenne d'une seconde
  const pulsation = (env) => {
    const haut = centile(env, 0.97) || 1, m = moyenne_glissante(env, Math.round(0.5 / PAS)), out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = Math.min(1, Math.max(0, ((env[i] - 0.8 * m[i]) / haut) * 2.5));
    return out;
  };
  const pouls = pulsation(basses), poulsMedium = pulsation(tout), poulsAigus = pulsation(aigus);

  // mesures, drops et montées
  const t = (i) => i * PAS;
  const temps = idx.map((i, k) => ({ t: t(i), force: Math.min(1, brut[k] / fmax), premier: (k - phase) % 4 === 0 }));
  const debuts = temps.filter((b) => b.premier).map((b) => b.t);
  const niveau = (a, b) => {
    const i0 = Math.max(0, Math.floor(a / PAS)), i1 = Math.min(n, Math.ceil(b / PAS));
    let s = 0; for (let i = i0; i < i1; i++) s += intensite[i];
    return i1 > i0 ? s / (i1 - i0) : 0;
  };
  const dm = (4 * P) * PAS;
  const drops = [];
  for (let j = 4; j < debuts.length - 1; j++) {
    const apres = niveau(debuts[j], debuts[j] + 2 * dm);
    const avant = niveau(debuts[j] - 4 * dm, debuts[j]);
    // un drop suit souvent une coupure : on compare aussi à la dernière mesure seule
    const juste_avant = niveau(debuts[j] - dm, debuts[j]);
    if (apres > 0.55 && (apres - avant > 0.2 || apres - juste_avant > 0.3)) {
      if (!drops.length || debuts[j] - drops[drops.length - 1] > 8 * dm) drops.push(debuts[j]);
    }
  }
  const montees = drops.map((d) => [Math.max(0, d - 4 * dm), d]);
  progres(1);
  return { bpm, duree: tampon.duration, pas: PAS, temps, drops, montees, intensite, pouls, poulsMedium, poulsAigus };
}

// valeur d'une courbe à l'instant t (en secondes)
export const lire = (carte, courbe, t) => {
  const i = Math.floor(t / carte.pas);
  return i >= 0 && i < courbe.length ? courbe[i] : 0;
};
