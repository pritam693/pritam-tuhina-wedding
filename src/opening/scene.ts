/**
 * Orchestrates the opening: idle envelope with a roaming light → seal press →
 * flaps open → camera dives into the envelope → curtains part with physics.
 * Pure TypeScript (no React) so the timeline is easy to tune in one place.
 */
import { Envelope } from './envelope';
import { Curtain } from './curtain';
import { Pearls } from './pearls';
import { clamp01, easeInOut, easeSine, reducedMotion } from '../lib/motion';

export type Phase = 'tapped' | 'cardGone' | 'stage';
export type Layout = { x: number; y: number; w: number; h: number };

/** All timings in seconds after the tap. */
const T = {
  pressEnd: 0.3,
  topFlap: [0.25, 1.35], bottomFlap: [0.6, 1.3],
  zoom: [1.75, 1.25], fade: [1.95, 1.0], cardGone: 3.0,
  part: [3.2, 3.8], tie: [4.2, 2.2], stage: 5.3, end: 13,
};

export class OpeningScene {
  private env: Envelope; private cur: Curtain; private pearls: Pearls;
  private ro: ResizeObserver; private idle = true; private started = false; private alive = true;
  private szT = 0;

  constructor(
    private root: HTMLElement,
    canvases: { envelope: HTMLCanvasElement; curtain: HTMLCanvasElement; pearls: HTMLCanvasElement },
    private on: { phase: (p: Phase) => void; layout: (l: Layout) => void },
  ) {
    const redraw = () => { this.cur.draw(); this.pearls.draw(this.cur); };
    this.env = new Envelope(canvases.envelope, () => this.env.draw());
    this.cur = new Curtain(canvases.curtain, redraw);
    this.pearls = new Pearls(canvases.pearls, redraw);
    this.ro = new ResizeObserver(() => { clearTimeout(this.szT); this.szT = window.setTimeout(() => this.resize(), 120); });
    this.ro.observe(root);
    this.resize();
    root.addEventListener('pointermove', this.onMove);
    if (!reducedMotion()) requestAnimationFrame(this.idleLoop);
  }

  get supported() { return this.env.supported && this.cur.supported; }

  private onMove = (e: PointerEvent) => {
    const r = this.root.getBoundingClientRect(), L = this.env.light;
    L.tx = (e.clientX - r.left) / r.width; L.ty = (e.clientY - r.top) / r.height; L.user = performance.now();
  };

  private resize() {
    const r = this.root.getBoundingClientRect(), w = r.width || innerWidth, h = r.height || innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
    this.env.resize(w, h, dpr);
    this.cur.resize(w, h, dpr, this.started ? 260 : 200);
    this.pearls.resize(w, h, dpr);
    this.pearls.draw(this.cur);
    const e = this.env.rect; this.on.layout({ x: e.x, y: e.y, w: e.w, h: e.h });
  }

  private idleLoop = (now: number) => {
    if (!this.idle || !this.alive) return;
    const L = this.env.light;
    if (now - L.user > 2500) { const t = now / 1000; L.tx = 0.5 + 0.38 * Math.sin(t * 0.55); L.ty = 0.3 + 0.22 * Math.cos(t * 0.4); }
    L.x += (L.tx - L.x) * 0.08; L.y += (L.ty - L.y) * 0.08;
    this.env.draw();
    requestAnimationFrame(this.idleLoop);
  };

  /** Run the full opening. Falls back to an instant reveal without WebGL or with reduced motion. */
  start() {
    if (this.started) return; this.started = true;
    this.on.phase('tapped');
    if (reducedMotion() || !this.supported) {
      this.idle = false; this.cur.openK = 1; this.cur.tieK = 1;
      this.on.phase('cardGone'); this.resize(); this.on.phase('stage'); return;
    }
    const fired = new Set<string>(); let t0: number | null = null, last = 0, acc = 0;
    const once = (k: Phase, t: number, at: number) => { if (t >= at && !fired.has(k)) { fired.add(k); if (k === 'cardGone') this.idle = false; this.on.phase(k); } };
    const span = (t: number, [a, d]: number[]) => clamp01((t - a) / d);
    const step = (now0: number) => {
      if (!this.alive) return;
      const now = now0;
      if (t0 === null) { t0 = now; last = now; }
      const t = (now - t0) / 1000, st = this.env.state;
      st.press = Math.sin(Math.PI * clamp01(t / T.pressEnd));
      st.top = easeSine(span(t, T.topFlap)) * Math.PI * 0.97;
      st.bottom = easeSine(span(t, T.bottomFlap)) * Math.PI * 0.95;
      st.zoom = 1 + 1.6 * easeInOut(span(t, T.zoom));
      st.fade = easeInOut(span(t, T.fade));
      once('cardGone', t, T.cardGone);
      this.cur.openK = easeInOut(span(t, T.part));
      this.cur.tieK = easeInOut(span(t, T.tie));
      once('stage', t, T.stage);
      if (t > T.part[0] - 0.2) { acc += Math.min(0.05, (now - last) / 1000); let n = 0; while (acc >= 1 / 60 && n < 4) { this.cur.step(1 / 60); acc -= 1 / 60; n++; } this.cur.draw(); this.pearls.draw(this.cur); }
      last = now;
      if (t < T.end) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  destroy() { this.alive = false; this.ro.disconnect(); this.root.removeEventListener('pointermove', this.onMove); }
}
