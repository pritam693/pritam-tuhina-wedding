import { useEffect, useRef } from 'react';
import { mountPetals, burst } from '../lib/petals';
/** Fixed petal canvas plus "tap anywhere for a burst of love". */
export function Petals() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const off = mountPetals(ref.current);
    const tap = (e: PointerEvent) => { if ((e.target as Element).closest('input,select,textarea,label,button,a')) return; burst(e.clientX, e.clientY, 18); };
    document.addEventListener('pointerdown', tap);
    return () => { off(); document.removeEventListener('pointerdown', tap); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 110 }} />;
}
