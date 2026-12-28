/** Falling marigold petals and heart bursts drawn on one fixed canvas. */
import { reducedMotion } from './motion';

type Petal = { x: number; y: number; r: number; c: string; a: number; va: number; vx: number; vy: number; sw: number; life: number; heart: boolean };
const COLORS = ['#f0a91b', '#f6c445', '#e8571f', '#d8222f', '#ffffff'];
let ctx: CanvasRenderingContext2D | null = null;
let W = 0, H = 0, ambient = 0, running = false;
let petals: Petal[] = [], bursts: Petal[] = [];

const make = (x: number, y: number, burst: boolean): Petal => ({
  x, y, r: 5 + Math.random() * 7, c: COLORS[(Math.random() * COLORS.length) | 0], a: Math.random() * 6.28,
  va: (Math.random() - 0.5) * 0.08, vx: burst ? (Math.random() - 0.5) * 7 : (Math.random() - 0.5) * 0.6,
  vy: burst ? -Math.random() * 7 - 1 : 0.6 + Math.random() * 1.2, sw: Math.random() * 6.28, life: burst ? 90 : 1e9,
  heart: burst && Math.random() < 0.5,
});

function heart(c: CanvasRenderingContext2D, r: number) {
  c.beginPath(); c.moveTo(0, r * 0.3);
  c.bezierCurveTo(-r, -r * 0.5, -r * 0.4, -r * 1.2, 0, -r * 0.5);
  c.bezierCurveTo(r * 0.4, -r * 1.2, r, -r * 0.5, 0, r * 0.3); c.fill();
}

function frame() {
  if (!ctx) return;
  ctx.clearRect(0, 0, W, H);
  if (petals.length < ambient && Math.random() < 0.3) petals.push(make(Math.random() * W, -20, false));
  for (const p of [...petals, ...bursts]) {
    p.sw += 0.03; p.x += p.vx + Math.sin(p.sw) * 0.6; p.y += p.vy; p.a += p.va;
    if (p.life < 1e9) { p.vy += 0.18; p.life--; }
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
    ctx.globalAlpha = p.life < 1e9 ? Math.max(0, p.life / 90) : 0.85;
    ctx.fillStyle = p.heart ? '#e01e37' : p.c;
    if (p.heart) heart(ctx, p.r * 1.4); else { ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, 6.28); ctx.fill(); }
    ctx.restore();
  }
  petals = petals.filter(p => p.y < H + 30);
  bursts = bursts.filter(p => p.life > 0 && p.y < H + 30);
  requestAnimationFrame(frame);
}

export function mountPetals(canvas: HTMLCanvasElement) {
  ctx = canvas.getContext('2d');
  const size = () => { const d = devicePixelRatio || 1; W = innerWidth; H = innerHeight; canvas.width = W * d; canvas.height = H * d; ctx?.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
  if (!reducedMotion() && !running) { running = true; requestAnimationFrame(frame); }
  return () => removeEventListener('resize', size);
}
export const burst = (x: number, y: number, n = 18) => { if (!reducedMotion()) for (let i = 0; i < n; i++) bursts.push(make(x, y, true)); };
export const setAmbient = (n: number) => { ambient = n; };
export const shower = () => { for (let i = 0; i < 70; i++) petals.push(make(Math.random() * W, -Math.random() * H * 0.6, false)); };
