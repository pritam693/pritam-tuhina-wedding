import { useEffect, useRef, useState } from 'react';
import s from './Opening.module.css';
import { couple, wedding } from '../content';
import { OpeningScene, type Layout, type Phase } from '../opening/scene';

/** Full-screen opening: sealed envelope → silk curtains → names. */
export function Opening({ onEnter }: { onEnter: () => void }) {
  const root = useRef<HTMLDivElement>(null), env = useRef<HTMLCanvasElement>(null), cur = useRef<HTMLCanvasElement>(null), prl = useRef<HTMLCanvasElement>(null);
  const scene = useRef<OpeningScene | null>(null);
  const [phases, setPhases] = useState<Set<Phase>>(new Set());
  const [layout, setLayout] = useState<Layout | null>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!root.current || !env.current || !cur.current || !prl.current) return;
    const sc = new OpeningScene(root.current, { envelope: env.current, curtain: cur.current, pearls: prl.current }, {
      phase: p => setPhases(prev => new Set(prev).add(p)),
      layout: setLayout,
    });
    scene.current = sc;
    return () => sc.destroy();
  }, []);

  const has = (p: Phase) => phases.has(p);
  const cls = [s.gate, has('tapped') && s.tapped, has('cardGone') && s.cardGone, has('stage') && s.showStage, leaving && s.done].filter(Boolean).join(' ');
  const enter = () => { setLeaving(true); onEnter(); };

  return (
    <div className={cls} ref={root}>
      <div className={`${s.bg} ${s.bgP}`} style={{ backgroundImage: 'url(img/velvet_p.jpg)' }} />
      <div className={`${s.bg} ${s.bgL}`} style={{ backgroundImage: 'url(img/velvet_l.jpg)' }} />
      <div className={s.stage}>
        <div>
          <div className={s.heart}>♥</div>
          <div className={s.ttl}>We're getting married</div>
          <div className={s.rule}>❦</div>
          <div className={s.names}>{couple.partner1}<i>&amp;</i>{couple.partner2}</div>
          <div className={`bn ${s.bless}`}>{couple.blessingBn}</div>
          <div className={s.date}>{wedding.dateLabel}<br />{wedding.venue} · {wedding.place}</div>
          <button className={`btn ${s.enter}`} onClick={enter} tabIndex={has('stage') ? 0 : -1}>Open invitation</button>
        </div>
      </div>
      <canvas ref={cur} className={s.curtain} aria-hidden="true" />
      <canvas ref={prl} className={s.pearls} aria-hidden="true" />
      <div className={s.valshade} />
      <div className={s.valance} style={{ backgroundImage: 'url(img/valance.png)' }} />
      <canvas ref={env} className={s.envelope} aria-hidden="true" />
      {layout && (<>
        <button className={s.hit} style={{ left: layout.x, top: layout.y, width: layout.w, height: layout.h }} aria-label="Open the invitation" onClick={() => scene.current?.start()} />
        <div className={s.tapText} style={{ top: layout.y + layout.h * 0.755 }}>TAP TO OPEN</div>
      </>)}
      <div className={s.hint}>Move your finger across the envelope to catch the light</div>
    </div>
  );
}
