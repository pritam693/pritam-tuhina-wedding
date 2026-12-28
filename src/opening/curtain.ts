/**
 * Ivory silk curtains simulated as cloth (Verlet integration with distance
 * constraints): gravity, inertia and air drag give the fabric weight; pleats
 * come from the slack between rod hooks; a tie-back gathers each panel.
 * One panel is simulated and mirrored for the other side.
 */
import { createGL, program, texture, type Tex } from './gl';

const NX = 40, NY = 54, N = NX * NY;
const id = (i: number, j: number) => j * NX + i;
const PH0 = Array.from({ length: 64 }, (_, i) => 0.75 + 0.5 * Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1));
const PER = 5;
const zpat = (i: number, A: number) => (i === 0 ? 0 : A * (0.72 * PH0[i % 64] * Math.sin((2 * Math.PI * i) / PER + 0.9 * Math.sin(i * 0.37)) + 0.45 * Math.sin((2 * Math.PI * i) / 11.3 + 1.3)));

const VS = `attribute vec3 p;attribute vec3 n;attribute vec2 uv;uniform vec2 res;varying vec3 vN;varying vec2 vUv;varying float vZ;
void main(){vN=n;vUv=uv;vZ=p.z;gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,-p.z/4000.,1.);}`;
const FS = `precision highp float;varying vec3 vN;varying vec2 vUv;varying float vZ;uniform sampler2D T,RP;uniform float uS,aoK;
void main(){vec3 n=normalize(vN);if(n.z<0.)n=-n;vec3 L=normalize(vec3(-.38,-.55,.74));vec3 V=vec3(0.,0.,1.);vec3 H=normalize(L+V);
 float wrap=clamp((dot(n,L)+.42)/1.42,0.,1.);
 vec3 Tt=normalize(vec3(0.,1.,0.)-n*n.y);float th=dot(Tt,H);float st=sqrt(max(0.,1.-th*th));
 float an=pow(st,28.)*.16+pow(st,6.)*.09;float sp=pow(max(dot(n,H),0.),30.)*.06;float rim=pow(1.-clamp(n.z,0.,1.),2.5)*.10;
 float det=texture2D(T,vec2(vUv.x*uS,vUv.y)).r;det=mix(1.,det/.88,.12);
 float ao=clamp(.80+vZ*aoK,.55,1.06);vec3 alb=vec3(.97,.925,.85);
 float lum=(.30+.74*wrap)*ao*det;vec3 base=texture2D(RP,vec2(clamp((lum-.22)/.86,0.,1.),.5)).rgb*vec3(1.03,1.,.95);
 vec3 col=mix(alb*lum,base,.7)+vec3(1.,.975,.93)*(an+sp+rim)*(.35+.65*wrap)+vec3(.14,.03,.03)*(1.-wrap)*.45;
 gl_FragColor=vec4(col,1.);}`;

export class Curtain {
  openK = 0; tieK = 0;
  W = 0; H = 0;
  P = new Float32Array(N * 3);
  private O = new Float32Array(N * 3);
  private cons = new Float32Array(0);
  private pinX = new Float32Array(NX); private pinZ = new Float32Array(NX);
  private Lh = 0; private Lv = 0; private A = 0;
  private gl: WebGLRenderingContext | null;
  private prog!: WebGLProgram;
  private bufs!: { pos: WebGLBuffer; nrm: WebGLBuffer; uv: WebGLBuffer; idx: WebGLBuffer };
  private nIdx = 0; private tex!: Tex; private ramp!: Tex;
  private vPos = new Float32Array(N * 6); private vNrm = new Float32Array(N * 6);
  readonly NX = NX; readonly NY = NY;

  constructor(private canvas: HTMLCanvasElement, private onReady: () => void) {
    this.gl = createGL(canvas);
    const gl = this.gl; if (!gl) return;
    this.prog = program(gl, VS, FS);
    this.bufs = { pos: gl.createBuffer()!, nrm: gl.createBuffer()!, uv: gl.createBuffer()!, idx: gl.createBuffer()! };
    const uv: number[] = [], idx: number[] = [];
    for (let s = 0; s < 2; s++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) uv.push(i / (NX - 1), j / (NY - 1));
    for (let s = 0; s < 2; s++) { const o = s * N; for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = o + id(i, j); idx.push(a, a + 1, a + NX, a + 1, a + NX + 1, a + NX); } }
    this.nIdx = idx.length;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bufs.uv); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bufs.idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const ready = () => { if (this.tex.ok && this.ramp.ok) { this.draw(); this.onReady(); } };
    this.tex = texture(gl, 'img/curtain.jpg', true, ready);
    this.ramp = texture(gl, 'img/silk_ramp.png', false, ready);
  }
  get supported() { return !!this.gl; }

  private fitA(dx: number, L: number) {
    let lo = 0, hi = L * 3;
    for (let it = 0; it < 28; it++) { const A = (lo + hi) / 2; let s = 0; for (let i = 1; i < NX; i++) { const dz = zpat(i, A) - zpat(i - 1, A); s += Math.sqrt(dx * dx + dz * dz); } s /= NX - 1; if (s > L) hi = A; else lo = A; }
    return (lo + hi) / 2;
  }
  private pins(k: number) {
    const span0 = this.W * 0.5 + 16, span1 = this.W * (this.W < 640 ? 0.27 : 0.38), span = span0 + (span1 - span0) * k, dx = span / (NX - 1);
    const a = this.fitA(dx, this.Lh);
    for (let i = 0; i < NX; i++) { this.pinX[i] = -8 + dx * i; this.pinZ[i] = zpat(i, a); }
    this.A = a;
  }

  resize(w: number, h: number, dpr: number, settleSteps: number) {
    this.W = w; this.H = h;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    const { P, O } = this;
    this.Lh = ((w * 0.5 + 16) / (NX - 1)) * 1.38; this.Lv = (h * 1.16) / (NY - 1);
    // rest lengths from the closed, pleated layout
    this.pins(0);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const p = id(i, j) * 3; P[p] = this.pinX[i]; P[p + 1] = j * this.Lv - 4; P[p + 2] = this.pinZ[i]; }
    const cons: number[] = [];
    const add = (a: number, b: number, st: number) => { const pa = a * 3, pb = b * 3; cons.push(a, b, Math.hypot(P[pa] - P[pb], P[pa + 1] - P[pb + 1], P[pa + 2] - P[pb + 2]), st); };
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const a = id(i, j);
      if (i < NX - 1) add(a, id(i + 1, j), 1);
      if (j < NY - 1) add(a, id(i, j + 1), 1);
      if (i < NX - 1 && j < NY - 1) { add(a, id(i + 1, j + 1), 0.6); add(id(i + 1, j), id(i, j + 1), 0.6); }
      if (j < NY - 2) add(a, id(i, j + 2), 0.5);
      if (i < NX - 2) add(a, id(i + 2, j), 0.4);
    }
    this.cons = new Float32Array(cons);
    this.pins(this.openK);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const p = id(i, j) * 3; P[p] = this.pinX[i]; P[p + 1] = j * this.Lv - 4; P[p + 2] = this.pinZ[i] * (1 - (0.35 * j) / NY); }
    O.set(P);
    for (let i = 0; i < settleSteps; i++) this.step(1 / 60);
    this.draw();
  }

  get tieRow() { return Math.round((0.46 / 1.16) * (NY - 1)); }

  step(dt: number) {
    const { P, O, W, H } = this;
    const g = H * 1.1 * dt * dt, damp = 0.95, floor = H * 1.25, tj = this.tieRow;
    const tx0 = W * 0.02, tx1 = W * (W < 640 ? 0.085 : 0.115), ty = H * 0.46;
    this.pins(this.openK);
    for (let k = NX; k < N; k++) {
      const p = k * 3, vx = (P[p] - O[p]) * damp, vy = (P[p + 1] - O[p + 1]) * damp, vz = (P[p + 2] - O[p + 2]) * damp;
      O[p] = P[p]; O[p + 1] = P[p + 1]; O[p + 2] = P[p + 2]; P[p] += vx; P[p + 1] += vy + g; P[p + 2] += vz;
    }
    const cons = this.cons;
    for (let it = 0; it < 6; it++) {
      for (let i = 0; i < NX; i++) { const p = i * 3; P[p] = this.pinX[i]; P[p + 1] = -4; P[p + 2] = this.pinZ[i]; O[p] = P[p]; O[p + 1] = P[p + 1]; O[p + 2] = P[p + 2]; }
      for (let c = 0; c < cons.length; c += 4) {
        const a = cons[c] * 3, b = cons[c + 1] * 3, r = cons[c + 2], s = cons[c + 3];
        let dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = ((d - r) / d) * 0.5 * s;
        dx *= f; dy *= f; dz *= f;
        if (a >= NX * 3) { P[a] += dx; P[a + 1] += dy; P[a + 2] += dz; }
        if (b >= NX * 3) { P[b] -= dx; P[b + 1] -= dy; P[b + 2] -= dz; }
      }
      if (this.tieK > 0) for (let i = 0; i < NX; i++) { const p = id(i, tj) * 3, tx = tx0 + ((tx1 - tx0) * i) / (NX - 1); P[p] += (tx - P[p]) * this.tieK * 0.35; P[p + 1] += (ty - P[p + 1]) * this.tieK * 0.35; P[p + 2] *= 1 - this.tieK * 0.08; }
      const hb = (NY - 1) * NX, flare = Math.min(0.22, (0.22 * 390) / Math.max(390, W) + 0.1);
      for (let i = 0; i < NX; i++) { const p = (hb + i) * 3, c = -8 + ((W * 0.5 + 22) * i) / (NX - 1), o = -8 + (W * flare * i) / (NX - 1), tx = c + (o - c) * this.openK; P[p] += (tx - P[p]) * 0.025; }
      for (let k = NX; k < N; k++) { const p = k * 3; if (P[p + 1] > floor) { P[p + 1] = floor; O[p] = P[p] * 0.6 + O[p] * 0.4; } if (P[p] < -12) P[p] = -12; if (P[p + 2] > 90) P[p + 2] = 90; if (P[p + 2] < -90) P[p + 2] = -90; }
    }
  }

  /** Smoothed inner-edge silhouette of one panel (m=1 mirrored), in CSS px. */
  edge(m: 0 | 1, inset: number): [number, number][] {
    const { P, W } = this;
    let pts: [number, number][] = [];
    for (let j = 1; j < NY; j++) { let x = -1e9; for (let i = NX - 8; i < NX; i++) x = Math.max(x, P[id(i, j) * 3]); pts.push([x, P[id(NX - 1, j) * 3 + 1]]); }
    for (let pass = 0; pass < 2; pass++) pts = pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)]; return [(a[0] + 2 * q[0] + c[0]) / 4, (a[1] + 2 * q[1] + c[1]) / 4]; });
    pts = pts.map(q => [m ? W - (q[0] - inset) : q[0] - inset, q[1]]);
    const out: [number, number][] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < 6; s++) { const t = s / 6, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)) as [number, number]); }
    }
    return out;
  }
  /** Where the tie-back sits: outermost fabric x and y at the tie row. */
  tie(): { gx: number; gy: number } {
    const tj = this.tieRow; let gx = -1e9;
    for (let i = 0; i < NX; i++) gx = Math.max(gx, this.P[id(i, tj) * 3]);
    return { gx, gy: this.P[id(NX - 1, tj) * 3 + 1] };
  }

  draw() {
    const gl = this.gl; if (!gl || !this.W) return;
    const { P, vPos, vNrm, W } = this;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = id(i, j), p = k * 3;
      const a = id(Math.max(i - 1, 0), j) * 3, b = id(Math.min(i + 1, NX - 1), j) * 3, c = id(i, Math.max(j - 1, 0)) * 3, d = id(i, Math.min(j + 1, NY - 1)) * 3;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[d] - P[c], wy = P[d + 1] - P[c + 1], wz = P[d + 2] - P[c + 2];
      let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
      vPos[p] = P[p]; vPos[p + 1] = P[p + 1]; vPos[p + 2] = P[p + 2]; vNrm[p] = nx; vNrm[p + 1] = ny; vNrm[p + 2] = nz;
      const q = (N + k) * 3; vPos[q] = W - P[p]; vPos[q + 1] = P[p + 1]; vPos[q + 2] = P[p + 2]; vNrm[q] = -nx; vNrm[q + 1] = ny; vNrm[q + 2] = nz;
    }
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!this.tex.ok || !this.ramp.ok) return;
    gl.useProgram(this.prog);
    const attr = (b: WebGLBuffer, n: string, arr: Float32Array | null, sz: number) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); if (arr) gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW); const l = gl.getAttribLocation(this.prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, sz, gl.FLOAT, false, 0, 0); };
    attr(this.bufs.pos, 'p', vPos, 3); attr(this.bufs.nrm, 'n', vNrm, 3); attr(this.bufs.uv, 'uv', null, 2);
    const U = (n: string) => gl.getUniformLocation(this.prog, n);
    gl.uniform2f(U('res'), W, this.H); gl.uniform1f(U('uS'), Math.max(1, Math.round((W * 0.5) / 260))); gl.uniform1f(U('aoK'), 0.22 / Math.max(4, this.A));
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniform1i(U('T'), 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.ramp); gl.uniform1i(U('RP'), 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bufs.idx); gl.drawElements(gl.TRIANGLES, this.nIdx, gl.UNSIGNED_SHORT, 0);
  }
}
