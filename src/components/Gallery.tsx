import { useEffect, useRef, useState } from 'react';
import s from './Gallery.module.css';
import { photos, type Photo } from '../content';
import { Reveal } from './Reveal';
export function Gallery() {
  const strip = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Photo | null>(null);
  const step = (d: number) => { const el = strip.current; const first = el?.firstElementChild as HTMLElement | null; if (el && first) el.scrollBy({ left: d * (first.offsetWidth + 26), behavior: 'smooth' }); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return (
    <section className={s.moments} id="moments">
      <Reveal className={`wrap ${s.head}`}>
        <div><h2>Our moments</h2><p>A few favourite frames of us. Tap any photo to see it larger.</p></div>
        <div className={s.nav}><button onClick={() => step(-1)} aria-label="Previous photo">←</button><button onClick={() => step(1)} aria-label="Next photo">→</button></div>
      </Reveal>
      <div className={s.strip} ref={strip} tabIndex={0} onKeyDown={e => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}>
        {photos.map(p => (
          <button key={p.src + p.caption} className={s.pol} style={{ ['--r' as string]: `${p.tilt}deg` }} onClick={() => setOpen(p)} aria-label={`Open photo: ${p.caption}`}>
            <img loading="lazy" src={p.src} alt={p.caption} /><span className={s.cap}>{p.caption}</span>
          </button>
        ))}
      </div>
      {open && <button className={s.lb} onClick={() => setOpen(null)} aria-label="Close photo"><img src={open.src} alt={open.caption} /></button>}
    </section>
  );
}
