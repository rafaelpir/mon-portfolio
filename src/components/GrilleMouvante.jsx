import { useEffect, useRef, useState } from 'react';
import creerSketch, { PALETTES } from './grilleMouvanteSketch';
import { analyserMusique } from './analyseMusique';

// Version testable du projet "Grille mouvante" (page projet, champ `playground: "grille"`).
// p5.js n'est chargé que quand le bloc approche de l'écran ; l'animation se met en pause hors écran.

// Formats proposés (ratio largeur / hauteur ; null = s'adapte à la page)
const FORMATS = [
  { id: 'libre', fr: 'Libre', en: 'Free', ratio: null },
  { id: 'carre', fr: 'Carré 1:1', en: 'Square 1:1', ratio: 1 },
  { id: 'rond', fr: 'Rond', en: 'Round', ratio: 1 },
  { id: 'portrait', fr: 'Portrait 4:5', en: 'Portrait 4:5', ratio: 4 / 5 },
  { id: 'story', fr: 'Story 9:16', en: 'Story 9:16', ratio: 9 / 16 },
  { id: 'paysage', fr: 'Paysage 16:9', en: 'Landscape 16:9', ratio: 16 / 9 },
  { id: 'affiche', fr: 'Affiche A', en: 'Poster A', ratio: 1 / Math.SQRT2 },
  { id: 'banniere', fr: 'Bannière 3:1', en: 'Banner 3:1', ratio: 3 },
];

const TEXTES = {
  fr: {
    aide: "Clic sur une case : la couper · appui long ou Maj + clic : la fusionner · glisser une cloison pour la déplacer · survol : la case s'emballe. Clavier (souris sur la grille) : Espace vague, P palette, N nouvelle, Z annuler, S export.",
    vague: 'Vague', nouvelle: 'Nouvelle', pause: 'Pause', reprendre: 'Reprendre', exporter: 'Exporter PNG',
    musique: 'Musique', musiqueAide: 'Choisis un morceau sur ton appareil : la grille danse dessus (le fichier reste chez toi)',
    lecture: 'Lecture', arret: 'Pause musique', retirer: 'Retirer la musique',
    analyse: 'Analyse du morceau', analyseEchec: 'analyse impossible, réaction en direct', frise: 'Frise du morceau : énergie, montées (hachures) et drops (traits). Clique pour te déplacer.',
    annuler: 'Annuler', video: 'Exporter vidéo', filme: 'Enregistrement', videoAide: 'Filme 6 secondes de la grille (MP4 ou WebM selon le navigateur)',
    palettes: 'Palettes', format: 'Format', label: 'Grille générative animée et interactive',
    lien: 'Copier le lien', copie: 'Lien copié', lienAide: 'Lien qui recrée cette composition de départ (format et palette compris)',
  },
  en: {
    aide: 'Click a cell: split it · long press or Shift + click: merge it · drag a divider to move it · hover: the cell speeds up. Keyboard (mouse over the grid): Space wave, P palette, N new, Z undo, S export.',
    vague: 'Wave', nouvelle: 'New', pause: 'Pause', reprendre: 'Resume', exporter: 'Export PNG',
    musique: 'Music', musiqueAide: 'Pick a track on your device: the grid dances to it (the file stays with you)',
    lecture: 'Play', arret: 'Pause music', retirer: 'Remove music',
    analyse: 'Analysing the track', analyseEchec: 'analysis failed, live reaction', frise: 'Track map: energy, build-ups (hatched) and drops (lines). Click to seek.',
    annuler: 'Undo', video: 'Export video', filme: 'Recording', videoAide: 'Records 6 seconds of the grid (MP4 or WebM depending on the browser)',
    palettes: 'Palettes', format: 'Format', label: 'Animated, interactive generative grid',
    lien: 'Copy link', copie: 'Link copied', lienAide: 'Link that recreates this starting composition (format and palette included)',
  },
};

// paramètres d'un lien partagé : ?g=graine&p=palette&f=format
function lireLien() {
  if (typeof window === 'undefined') return {};
  const q = new URLSearchParams(window.location.search);
  const g = parseInt(q.get('g'), 10), p = parseInt(q.get('p'), 10), f = q.get('f');
  return {
    graine: Number.isInteger(g) && g >= 0 ? g : undefined,
    palette: Number.isInteger(p) ? p : undefined,
    format: FORMATS.some((x) => x.id === f) ? f : undefined,
  };
}

export default function GrilleMouvante({ lang = 'fr' }) {
  const T = TEXTES[lang] || TEXTES.fr;
  const blocRef = useRef(null);
  const conteneurRef = useRef(null);
  const apiRef = useRef({});
  const instanceRef = useRef(null);
  const visibleRef = useRef(false);
  const pauseRef = useRef(false);

  const [palette, setPalette] = useState(0);
  const [pause, setPause] = useState(false);
  const [pret, setPret] = useState(false);
  const [format, setFormat] = useState('libre');
  const premierFormat = useRef(true);
  const lienRef = useRef(null);
  const [copie, setCopie] = useState(false);
  const [nbAnnuler, setNbAnnuler] = useState(0);
  const [film, setFilm] = useState(null);   // progression de l'export vidéo (0 → 1), null hors enregistrement
  const [peutFilmer, setPeutFilmer] = useState(false);
  const audioRef = useRef(null);
  const fichierRef = useRef(null);
  const [musique, setMusique] = useState(null);   // nom du morceau chargé
  const [joue, setJoue] = useState(false);
  const [carte, setCarte] = useState(null);       // résultat de l'analyse
  const [analyse, setAnalyse] = useState(null);   // progression (0 → 1), 'echec' ou null
  const jetonAnalyse = useRef(0);

  const appliquerBoucle = () => {
    const inst = instanceRef.current;
    if (!inst) return;
    if (visibleRef.current && !pauseRef.current) inst.loop();
    else inst.noLoop();
  };

  useEffect(() => {
    const bloc = blocRef.current;
    const conteneur = conteneurRef.current;
    if (!bloc || !conteneur) return;
    let annule = false;
    let demarre = false;
    lienRef.current = lireLien();
    if (lienRef.current.format) setFormat(lienRef.current.format);

    const demarrer = async () => {
      demarre = true;
      const { default: P5 } = await import('p5');
      if (annule) return;
      const reduit = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      instanceRef.current = new P5(
        creerSketch({ conteneur, api: apiRef.current, onPalette: setPalette, onHistorique: setNbAnnuler, reduit, initial: lienRef.current || {} }),
        conteneur
      );
      setPret(true);
      setPeutFilmer(!!apiRef.current.peutFilmer?.());
      appliquerBoucle();
    };

    const io = new IntersectionObserver(
      ([entree]) => {
        visibleRef.current = entree.isIntersecting;
        if (entree.isIntersecting && !demarre) demarrer();
        appliquerBoucle();
      },
      { rootMargin: '200px 0px' }
    );
    io.observe(bloc);

    const ro = new ResizeObserver(() => {
      apiRef.current.redimensionner?.(conteneur.clientWidth, conteneur.clientHeight);
    });
    ro.observe(conteneur);

    return () => {
      annule = true;
      const a = audioRef.current;
      if (a) { a.pause(); if (a.src.startsWith('blob:')) URL.revokeObjectURL(a.src); }
      io.disconnect();
      ro.disconnect();
      instanceRef.current?.remove();
      instanceRef.current = null;
    };
  }, []);

  // changement de format : le conteneur prend sa nouvelle taille, puis la grille se recompose
  useEffect(() => {
    if (premierFormat.current) { premierFormat.current = false; return; }
    const conteneur = conteneurRef.current;
    const id = requestAnimationFrame(() => {
      apiRef.current.reformater?.(conteneur.clientWidth, conteneur.clientHeight, format);
    });
    return () => cancelAnimationFrame(id);
  }, [format]);

  const ratio = FORMATS.find((f) => f.id === format)?.ratio ?? null;
  const tailleConteneur = ratio
    ? { aspectRatio: String(ratio), width: '100%', maxWidth: `calc(78vh * ${ratio})`, maxHeight: '78vh', margin: '0 auto' }
    : {};

  const basculerPause = () => {
    pauseRef.current = !pauseRef.current;
    setPause(pauseRef.current);
    if (pauseRef.current) audioRef.current?.pause();   // la musique s'arrête avec la grille
    appliquerBoucle();
  };

  // musique : un seul élément audio, branché une fois sur l'analyseur du sketch
  const choisirMusique = async (e) => {
    const fichier = e.target.files?.[0];
    e.target.value = '';
    if (!fichier) return;
    const a = audioRef.current;
    if (a.src.startsWith('blob:')) URL.revokeObjectURL(a.src);
    a.src = URL.createObjectURL(fichier);
    setMusique(fichier.name.replace(/\.[^.]+$/, ''));
    setCarte(null);
    apiRef.current.carteMusique?.(null);
    apiRef.current.brancherAudio?.(a);
    if (pauseRef.current) basculerPause();
    try { await a.play(); } catch { /* lecture refusée : le bouton Lecture reste disponible */ }
    // analyse complète en parallèle ; en attendant, la grille réagit en direct
    const jeton = ++jetonAnalyse.current;
    setAnalyse(0);
    try {
      const c = await analyserMusique(await fichier.arrayBuffer(), (k) => { if (jeton === jetonAnalyse.current) setAnalyse(k); });
      if (jeton !== jetonAnalyse.current) return;
      apiRef.current.carteMusique?.(c);
      setCarte(c);
      setAnalyse(null);
    } catch {
      if (jeton === jetonAnalyse.current) setAnalyse('echec');
    }
  };
  const basculerMusique = async () => {
    const a = audioRef.current;
    if (!a.src) return;
    apiRef.current.brancherAudio?.(a);
    if (a.paused) { if (pauseRef.current) basculerPause(); try { await a.play(); } catch { /* ignoré */ } }
    else a.pause();
  };
  const retirerMusique = () => {
    const a = audioRef.current;
    a.pause();
    if (a.src.startsWith('blob:')) URL.revokeObjectURL(a.src);
    a.removeAttribute('src');
    a.load();
    jetonAnalyse.current++;
    apiRef.current.carteMusique?.(null);
    setCarte(null);
    setAnalyse(null);
    setMusique(null);
  };

  // l'enregistrement a besoin que la grille tourne : on relance si elle était en pause
  const filmer = async () => {
    if (film !== null) return;
    if (pauseRef.current) basculerPause();
    setFilm(0);
    await apiRef.current.enregistrer?.(6, (k) => setFilm(k));
    setFilm(null);
  };

  const copierLien = async () => {
    const etat = apiRef.current.etat?.();
    if (!etat) return;
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('g', etat.graine);
    url.searchParams.set('p', etat.palette);
    url.searchParams.set('f', format);
    try {
      await navigator.clipboard.writeText(url.toString());
    } catch {
      window.prompt(T.lien, url.toString());
      return;
    }
    setCopie(true);
    setTimeout(() => setCopie(false), 1800);
  };

  const bouton = 'text-[11px] px-3 py-1.5 rounded transition-colors disabled:opacity-40';
  const neutre = `${bouton} bg-white/10 hover:bg-white/20 text-gray-300`;

  return (
    <div ref={blocRef} className="bg-black font-mono rounded-lg p-3 md:p-5">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 mb-3">
        <p className="text-[11px] text-gray-400 leading-relaxed max-w-xl">{T.aide}</p>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button className={neutre} onClick={() => apiRef.current.vague?.()} disabled={!pret}>{T.vague}</button>
          <button className={neutre} onClick={() => apiRef.current.nouvelle?.()} disabled={!pret}>{T.nouvelle}</button>
          <button className={neutre} onClick={() => apiRef.current.annuler?.()} disabled={!pret || nbAnnuler === 0}>{T.annuler}</button>
          <button className={neutre} onClick={basculerPause} disabled={!pret || film !== null}>{pause ? T.reprendre : T.pause}</button>
          <button className={neutre} onClick={copierLien} disabled={!pret} title={T.lienAide} aria-live="polite">
            {copie ? T.copie : T.lien}
          </button>
          <button className={`${bouton} bg-orange-600 hover:bg-orange-500 text-white`} onClick={() => apiRef.current.exporter?.()} disabled={!pret}>
            {T.exporter}
          </button>
          {peutFilmer && (
            <button className={`${bouton} bg-orange-600 hover:bg-orange-500 text-white tabular-nums`} onClick={filmer} disabled={!pret || film !== null} title={T.videoAide} aria-live="polite">
              {film === null ? T.video : `${T.filme} ${Math.ceil(6 * (1 - film))} s`}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-2">
        <span className="text-[10px] tracking-widest text-gray-500 mr-1 uppercase">{T.musique}</span>
        <input ref={fichierRef} type="file" accept="audio/*" className="hidden" onChange={choisirMusique} />
        <button className={neutre} onClick={() => fichierRef.current?.click()} disabled={!pret} title={T.musiqueAide}>
          {musique ? `♪ ${musique.length > 28 ? musique.slice(0, 27) + '…' : musique}` : `♪ ${T.musique}…`}
        </button>
        {musique && (
          <>
            <button className={neutre} onClick={basculerMusique} aria-pressed={joue}>{joue ? T.arret : T.lecture}</button>
            <button className={neutre} onClick={retirerMusique} aria-label={T.retirer} title={T.retirer}>×</button>
            <span className="text-[11px] text-gray-500 tabular-nums" aria-live="polite">
              {analyse === 'echec' ? T.analyseEchec : analyse !== null ? `${T.analyse}… ${Math.round(analyse * 100)} %` : carte ? `${Math.round(carte.bpm)} BPM` : ''}
            </span>
          </>
        )}
        <audio ref={audioRef} loop onPlay={() => setJoue(true)} onPause={() => setJoue(false)} className="hidden" />
      </div>
      {musique && carte && <Frise carte={carte} audio={audioRef} titre={T.frise} />}

      <div className="flex flex-wrap items-center gap-1 mb-2" role="group" aria-label={T.format}>
        <span className="text-[10px] tracking-widest text-gray-500 mr-2 uppercase">{T.format}</span>
        {FORMATS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFormat(f.id)}
            disabled={!pret}
            aria-pressed={format === f.id}
            className={`${bouton} ${format === f.id ? 'bg-white text-black' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}
          >
            {lang === 'en' ? f.en : f.fr}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1 mb-3" role="group" aria-label={T.palettes}>
        {PALETTES.map((pal, i) => (
          <button
            key={pal.nom}
            onClick={() => apiRef.current.palette?.(i)}
            disabled={!pret}
            aria-pressed={palette === i}
            className={`${bouton} flex items-center gap-2 ${palette === i ? 'bg-orange-600 text-white' : 'bg-white/10 text-gray-400 hover:bg-white/20'}`}
          >
            <span className="flex">
              {pal.cores.slice(0, 4).map((c) => (
                <span key={c} className="w-2.5 h-2.5 block" style={{ background: c }} />
              ))}
            </span>
            {pal.nom}
          </button>
        ))}
      </div>

      <div
        ref={conteneurRef}
        className={`bg-[#111] overflow-hidden select-none ${ratio ? '' : 'w-full h-[70vh] min-h-[420px] max-h-[860px]'}`}
        style={{ touchAction: 'pan-y', WebkitTouchCallout: 'none', WebkitUserSelect: 'none', ...tailleConteneur }}
        onContextMenu={(e) => e.preventDefault()}
        aria-label={T.label}
        role="img"
      />
    </div>
  );
}

// Frise du morceau : l'intensité analysée, les montées hachurées, les drops en traits, la tête de lecture.
function Frise({ carte, audio, titre }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    let id = 0;
    const dessiner = () => {
      const d = window.devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight;
      if (c.width !== Math.round(W * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
      const x = c.getContext('2d');
      x.setTransform(d, 0, 0, d, 0, 0);
      x.clearRect(0, 0, W, H);
      const X = (t) => (t / carte.duree) * W;
      // montées : hachures
      x.strokeStyle = 'rgba(255,255,255,0.18)';
      x.lineWidth = 1;
      for (const [a, b] of carte.montees) {
        x.save(); x.beginPath(); x.rect(X(a), 0, X(b) - X(a), H); x.clip();
        for (let k = X(a) - H; k < X(b); k += 4) { x.beginPath(); x.moveTo(k, H); x.lineTo(k + H, 0); x.stroke(); }
        x.restore();
      }
      // énergie
      const n = carte.intensite.length, pas = Math.max(1, Math.floor(n / W));
      x.fillStyle = 'rgba(234,88,12,0.75)';
      for (let px = 0; px < W; px++) {
        const i = Math.floor((px / W) * n);
        let m = 0; for (let j = i; j < Math.min(n, i + pas); j++) m = Math.max(m, carte.intensite[j]);
        const hh = 2 + m * (H - 4);
        x.fillRect(px, H - hh, 1, hh);
      }
      // drops
      x.fillStyle = '#fff';
      for (const t of carte.drops) x.fillRect(X(t) - 1, 0, 2, H);
      // tête de lecture
      const a = audio.current;
      if (a && a.duration) { x.fillStyle = '#ffd21f'; x.fillRect(X(a.currentTime) - 1, 0, 2, H); }
      id = requestAnimationFrame(dessiner);
    };
    dessiner();
    return () => cancelAnimationFrame(id);
  }, [carte, audio]);
  const chercher = (e) => {
    const a = audio.current, r = e.currentTarget.getBoundingClientRect();
    if (a && a.duration) a.currentTime = ((e.clientX - r.left) / r.width) * a.duration;
  };
  return (
    <canvas ref={ref} onClick={chercher} title={titre} aria-label={titre} role="img"
      className="w-full h-7 mb-3 cursor-pointer bg-white/5 rounded block" />
  );
}
