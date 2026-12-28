import { useEffect, useState } from 'react';
export function useCountdown(target: Date) {
  const calc = () => { const s = Math.max(0, Math.floor((target.getTime() - Date.now()) / 1000)); return [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60]; };
  const [v, setV] = useState(calc);
  useEffect(() => { const id = setInterval(() => setV(calc()), 1000); return () => clearInterval(id); }, [target]);
  return v;
}
