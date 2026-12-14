import { useEffect, useRef } from 'react';

// Une boucle muette qui ne joue que lorsqu'elle est à l'écran : plusieurs
// vidéos en 60 images par seconde lues en même temps feraient ramer la page.
function Loop({ video }) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) element.play().catch(() => {});
      else element.pause();
    }, { threshold: 0.25 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <figure>
      <video
        ref={ref}
        src={video.src}
        poster={video.poster}
        aria-label={video.label || video.caption}
        data-mobile-ok
        playsInline
        controls
        loop
        muted
        preload="none"
        className="block w-full bg-black"
        style={{ aspectRatio: video.aspect }}
      />
      {video.caption && <figcaption className="mt-3 text-xs tracking-widest uppercase opacity-50">{video.caption}</figcaption>}
    </figure>
  );
}

// Plusieurs vidéos d'une même partie (champ `videos`), côte à côte
export default function PartVideoGrid({ videos }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12">
      {videos.map((video) => <Loop key={video.src} video={video} />)}
    </div>
  );
}
