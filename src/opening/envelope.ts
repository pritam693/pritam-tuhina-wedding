/**
 * The sealed envelope: an embossed peony envelope (photo) whose two flaps
 * open in 3D on their hinges, an ivory wax seal riding on the top flap, all
 * re-lit by a light that follows the guest's finger. It keeps its real
 * proportions on every screen and rests on a dark velvet table.
 */
import { createGL, program, texture, type Tex } from './gl';

const EW = 640, EH = 1136;               // envelope art units
const SEAL_X = 322, SEAL_Y = 588, SEAL_SIZE = 270;

export type EnvelopeState = { top: number; bottom: number; sides: number; zoom: number; fade: number; press: number };

const VS = `attribute vec2 uv;
uniform float piece,ang,f,s,zoom;uniform vec2 res,ctr,sealC;uniform float sealS;
varying vec2 vUv;varying vec3 vP;varying vec2 vScr;
void main(){
 vec2 L;float z=0.;
 if(piece<3.5||piece>4.5){
  bool seal=piece>2.5&&piece<3.5;
  if(seal){L=sealC+(uv-.5)*sealS;}else{L=vec2(uv.x*${EW}.,uv.y*${EH}.);}
  L-=vec2(${EW / 2}.,${EH / 2}.);
  if((piece>.5&&piece<1.5)||seal){float d=L.y+${EH / 2}.;L.y=-${EH / 2}.+d*cos(ang);z=d*sin(ang)+(seal?3.:0.);}
  else if(piece>1.5&&piece<2.5){float d=${EH / 2}.-L.y;L.y=${EH / 2}.-d*cos(ang);z=d*sin(ang);}
  else if(piece<.5){float d=L.x+${EW / 2}.;L.x=-${EW / 2}.+d*cos(ang);z=d*sin(ang);}
  else if(piece>4.5){float d=${EW / 2}.-L.x;L.x=${EW / 2}.-d*cos(ang);z=d*sin(ang);}
  vec3 P=vec3(ctr+L*s*zoom,z*s*zoom);
  float k=f/(f-P.z);vec2 c=res*.5;vec2 sp=c+(P.xy-c)*k;
  vUv=uv;vP=P;vScr=sp;float w=1./k;
  gl_Position=vec4((sp.x/res.x*2.-1.)*w,(1.-sp.y/res.y*2.)*w,0.,w);
 }else{vUv=uv;vP=vec3(uv*res,0.);vScr=uv*res;gl_Position=vec4(uv.x*2.-1.,1.-uv.y*2.,0.,1.);}
}`;

const FS = `precision highp float;
uniform sampler2D A,N,M,SA,SN,TB;uniform float piece,ang,f,fade,tAsp;uniform vec2 res,eMin,eMax;uniform vec3 Lp;
varying vec2 vUv;varying vec3 vP;varying vec2 vScr;
void main(){
 vec3 cam=vec3(res*.5,f);vec3 V=normalize(cam-vP);vec3 L=normalize(Lp-vP);vec3 H=normalize(L+V);
 if(piece>3.5&&piece<4.5){
  vec2 sc=res/max(res.x/tAsp,res.y)*vec2(1./tAsp,1.);vec2 tuv=.5+(vUv-.5)*vec2(min(1.,res.x/(res.y*tAsp)),min(1.,res.y*tAsp/res.x));
  vec3 col=texture2D(TB,tuv).rgb;
  vec2 ec=(eMin+eMax)*.5,eh=(eMax-eMin)*.5;
  float spot=1.-smoothstep(.0,1.25,length((vScr-ec)/max(eh*1.9,vec2(1.))));col*=.55+.75*spot;
  vec2 q=abs(vScr-ec-vec2(0.,eh.y*.03))-eh;float sd=length(max(q,0.))+min(max(q.x,q.y),0.);
  col*=1.-.72*(1.-smoothstep(-eh.x*.02,eh.x*.16,sd));
  float inside=step(eMin.x,vScr.x)*step(vScr.x,eMax.x)*step(eMin.y,vScr.y)*step(vScr.y,eMax.y);
  gl_FragColor=vec4(col,(1.-inside)*(1.-fade));return;}
 if(piece>2.5&&piece<3.5){
  vec4 a=texture2D(SA,vUv);if(a.a<.01)discard;
  vec3 tn=texture2D(SN,vUv).rgb*2.-1.;vec3 Ty=vec3(0.,cos(ang),sin(ang)),Nw=vec3(0.,-sin(ang),cos(ang));if(dot(Nw,V)<0.)discard;
  vec3 n=normalize(vec3(1.,0.,0.)*tn.x+Ty*tn.y+Nw*tn.z);float nl=max(dot(n,L),0.),nh=max(dot(n,H),0.);
  float wrap=clamp((dot(n,L)+.5)/1.5,0.,1.);
  vec3 col=a.rgb*vec3(1.03,1.,.95)*(.58+.56*wrap)+vec3(1.,.98,.92)*(pow(nh,46.)*.5+pow(nh,9.)*.07);
  gl_FragColor=vec4(col,a.a*(1.-fade));return;}
 vec4 m=texture2D(M,vUv);float side=1.-smoothstep(.6,.92,m.r+m.g);float al=piece<.5?side*(1.-smoothstep(.498,.502,vUv.x)):piece>4.5?side*smoothstep(.498,.502,vUv.x):smoothstep(.15,.6,piece<1.5?m.r:m.g);if(al<.004)discard;
 vec3 Tx=vec3(1.,0.,0.),Ty=vec3(0.,1.,0.),Nw=vec3(0.,0.,1.);
 if(piece<.5){Tx=vec3(cos(ang),0.,sin(ang));Nw=vec3(-sin(ang),0.,cos(ang));}
 if(piece>4.5){Tx=vec3(cos(ang),0.,-sin(ang));Nw=vec3(sin(ang),0.,cos(ang));}
 if(piece>.5&&piece<1.5){Ty=vec3(0.,cos(ang),sin(ang));Nw=vec3(0.,-sin(ang),cos(ang));}
 if(piece>1.5&&piece<2.5){Ty=vec3(0.,cos(ang),-sin(ang));Nw=vec3(0.,sin(ang),cos(ang));}
 if(dot(Nw,V)<0.){float d=max(dot(-Nw,L),0.);vec3 inner=vec3(.42,.07,.10)*(.45+.6*d);gl_FragColor=vec4(inner,al*(1.-fade));return;}
 vec3 tn=texture2D(N,vUv).rgb*2.-1.;vec3 n=normalize(Tx*tn.x+Ty*tn.y+Nw*tn.z);
 float nl=max(dot(n,L),0.),nh=max(dot(n,H),0.);
 vec3 alb=texture2D(A,vUv).rgb;
 vec3 col=alb*(.58+.62*nl)+vec3(1.,.85,.82)*pow(nh,18.)*.05;
 gl_FragColor=vec4(col,al*(1.-fade));
}`;

export class Envelope {
  private gl: WebGLRenderingContext | null;
  private prog!: WebGLProgram;
  private buf!: WebGLBuffer & { n?: number };
  private tex: Record<string, Tex> = {};
  private W = 0; private H = 0;
  readonly light = { x: 0.3, y: 0.25, tx: 0.3, ty: 0.25, user: 0 };
  state: EnvelopeState = { top: 0, bottom: 0, sides: 0, zoom: 1, fade: 0, press: 0 };
  /** Envelope rectangle on screen (CSS px) at zoom 1 — used to place overlays. */
  rect = { x: 0, y: 0, w: 0, h: 0, s: 1 };

  constructor(private canvas: HTMLCanvasElement, private onReady: () => void) {
    this.gl = createGL(canvas);
    const gl = this.gl; if (!gl) return;
    this.prog = program(gl, VS, FS);
    this.buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    const q: number[] = [], NQ = 32;
    for (let i = 0; i < NQ; i++) { const a = i / NQ, b = (i + 1) / NQ; q.push(0, a, 1, a, 0, b, 1, a, 1, b, 0, b); }
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q), gl.STATIC_DRAW); this.buf.n = q.length / 2;
    const done = () => { if (Object.values(this.tex).every(t => t.ok)) { this.draw(); this.onReady(); } };
    for (const [k, src] of Object.entries({ A: 'img/env_a.jpg', N: 'img/env_n.jpg', M: 'img/env_m.png', SA: 'img/seal_a.png', SN: 'img/seal_n.png', TB: 'img/table.jpg' }))
      this.tex[k] = texture(gl, src, false, done);
  }
  get supported() { return !!this.gl; }

  resize(w: number, h: number, dpr: number) {
    this.W = w; this.H = h;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    const s = Math.min(w * 0.86 / EW, h * 0.86 / EH);
    this.rect = { w: EW * s, h: EH * s, x: (w - EW * s) / 2, y: (h - EH * s) / 2, s };
    this.draw();
  }

  draw() {
    const gl = this.gl; if (!gl || !this.W || !Object.values(this.tex).every(t => t.ok)) return;
    const { top, bottom, sides, zoom, fade, press } = this.state, { W, H } = this, s = this.rect.s;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.prog);
    const U = (n: string) => gl.getUniformLocation(this.prog, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    const loc = gl.getAttribLocation(this.prog, 'uv'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['A', 'N', 'M', 'SA', 'SN', 'TB'].forEach((k, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.tex[k]); gl.uniform1i(U(k), i); });
    const f = 1.6 * Math.max(W, H);
    gl.uniform2f(U('res'), W, H); gl.uniform2f(U('ctr'), W / 2, H / 2); gl.uniform1f(U('f'), f);
    gl.uniform1f(U('s'), s); gl.uniform1f(U('zoom'), zoom); gl.uniform1f(U('fade'), fade); gl.uniform1f(U('tAsp'), 1024 / 872);
    gl.uniform2f(U('sealC'), SEAL_X, SEAL_Y); gl.uniform1f(U('sealS'), SEAL_SIZE * (1 - 0.06 * press));
    const hw = EW * s * zoom / 2, hh = EH * s * zoom / 2;
    gl.uniform2f(U('eMin'), W / 2 - hw, H / 2 - hh); gl.uniform2f(U('eMax'), W / 2 + hw, H / 2 + hh);
    gl.uniform3f(U('Lp'), this.light.x * W, this.light.y * H, Math.max(W, H) * 0.8);
    const piece = (p: number, ang: number) => { gl.uniform1f(U('piece'), p); gl.uniform1f(U('ang'), ang); gl.drawArrays(gl.TRIANGLES, 0, this.buf.n!); };
    piece(4, 0);            // table
    piece(0, sides);        // left side flap
    piece(5, sides);        // right side flap
    piece(2, bottom);       // bottom flap
    piece(1, top);          // top flap
    piece(3, top);          // wax seal, riding on the top flap
  }
}
