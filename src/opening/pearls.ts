/** Photographed pearls strung along the moving curtain edges and tie-backs. */
import type { Curtain } from './curtain';

const JIT = [1, 0.95, 1.03, 0.98, 1.05, 0.97, 1.01];
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export class Pearls {
  private ctx: CanvasRenderingContext2D;
  private pearl = new Image(); private gold = new Image(); private loaded = 0;
  private W = 0; private H = 0; private dpr = 1;
  constructor(private canvas: HTMLCanvasElement, onload: () => void) {
    this.ctx = canvas.getContext('2d')!;
    const done = () => { if (++this.loaded === 2) onload(); };
    this.pearl.onload = done; this.gold.onload = done;
    this.pearl.src = 'img/pearls.png'; this.gold.src = 'img/gold.png';
  }
  resize(w: number, h: number, dpr: number) { this.W = w; this.H = h; this.dpr = dpr; this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr); this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  private get r() { return Math.max(3.2, Math.min(7, Math.min(this.W, this.H) / 88)); }
  private dot(img: HTMLImageElement, x: number, y: number, r: number, n = 0) {
    const k = r / 44;
    if (img === this.pearl) this.ctx.drawImage(img, ((n * 7 + 3) % 6) * 128, 0, 128, 128, x - 58 * k, y - 56 * k, 128 * k, 128 * k);
    else this.ctx.drawImage(img, x - 58 * k, y - 56 * k, 128 * k, 128 * k);
  }
  private strand(pts: [number, number][], r: number) {
    let acc = 0, next = 0, n = 0, pr = r;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], seg = Math.hypot(x1 - x0, y1 - y0);
      while (seg > 0 && acc + seg >= next) { const t = (next - acc) / seg; if (t < 0 || t > 1) break; const rr = r * JIT[n % 7]; this.dot(this.pearl, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, rr, n); next += pr + rr + r * 0.04; pr = rr; n++; }
      acc += seg;
    }
  }
  draw(c: Curtain) {
    const { ctx, W, H } = this; ctx.clearRect(0, 0, W, H);
    if (this.loaded < 2 || !W) return;
    const r = this.r;
    if (c.openK > 0.02) {   // soft shadow the fabric casts on the backdrop: layered strokes, no blur filter (fast on Safari)
      const edges = ([0, 1] as const).map(m => c.edge(m, r * 0.7));
      ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const base = Math.max(10, W * 0.014), a0 = clamp01(c.openK * 2);
      for (const [wk, al] of [[3.4, 0.05], [2.5, 0.06], [1.7, 0.08], [1, 0.1]] as const) {
        ctx.strokeStyle = `rgba(25,0,3,${al * a0})`; ctx.lineWidth = base * wk;
        edges.forEach((e, m) => { const o = m ? -1 : 1; ctx.beginPath(); e.forEach(([x, y], i) => { const X = x + o * base * 1.6; if (i) ctx.lineTo(X, y + 8); else ctx.moveTo(X, y + 8); }); ctx.stroke(); });
      }
      ctx.restore();
    }
    for (const m of [0, 1] as const) this.strand(c.edge(m, r * 0.7), r);
    if (c.tieK > 0.02) {
      ctx.globalAlpha = clamp01(c.tieK * 1.4);
      const { gx, gy } = c.tie(), u = r * 2.4;
      for (const m of [0, 1]) {
        const X = (x: number) => (m ? W - x : x);
        const loop: [number, number][] = []; for (let s = 0; s <= 60; s++) { const t = s / 60; loop.push([X((gx + u * 0.6) * Math.sin(t * Math.PI)), gy - 1.4 * u + 2.8 * u * t + 0.4 * u * Math.sin(t * Math.PI)]); }
        this.strand(loop, r * 0.9);
        const s1: [number, number][] = [], s2: [number, number][] = [];
        for (let s = 0; s <= 30; s++) { const t = s / 30; s1.push([X(gx + 0.4 * u + 0.35 * u * Math.sin(t * 2)), gy + 0.5 * u + t * 5.4 * u]); s2.push([X(gx - 0.3 * u - 0.3 * u * Math.sin(t * 2)), gy + 0.5 * u + t * 3.6 * u]); }
        this.strand(s1, r * 0.85); this.strand(s2, r * 0.85);
        this.dot(this.gold, s1[30][0], s1[30][1] + r * 1.6, r * 1.3); this.dot(this.gold, s2[30][0], s2[30][1] + r * 1.5, r * 1.15); this.dot(this.gold, X(gx + 0.05 * u), gy + 0.35 * u, r * 1.9);
      }
      ctx.globalAlpha = 1;
    }
  }
}
