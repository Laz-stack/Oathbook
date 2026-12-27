// The 3D scene: light, sky, the free camera, and the photo look (soft near and far, glow, colours).
import * as THREE from 'three';
import { Weather, light } from './weather.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { Land, uT, dapple, sunT } from './land.js';
import { Air } from './air.js';
import { Sprites } from './sprites.js';
import { leaves } from './textures.js';
import { rich, Q } from './rich/rich.js';
import { Nature, marks } from './rich/nature.js';

export const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vnoise(p)*.55+vnoise(p*2.1+7.)*.29+vnoise(p*4.3+3.)*.16;}`;

const HIGH = .98, LOW = .43;   // the two camera tilts of the view button: from above, and the normal fight view
const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const clock = { t: 0, dt: 0, jobs: new Set() };
export const uTime = { value: 0 };
// every(fn): runs fn(dt, age) each picture until it returns false
export function every(fn) { const job = { fn, age: 0 }; clock.jobs.add(job); return () => clock.jobs.delete(job); }
export const wait = s => new Promise(done => every((dt, age) => age >= s ? (done(), false) : true));
export const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
export const tween = (s, fn) => new Promise(done => every((dt, age) => { fn(Math.min(age / s, 1)); if (age >= s) { done(); return false; } return true; }));

const LOOK = {
  day: { sky: ['#3d6f86', '#6f9fa6', '#a9c2b4'], fog: '#5b8f96', fogAt: [16, 60], tree: '#16404a', sun: '#ffe3bd', sunE: 5.6, sunAt: [10, 8.6, 1], up: '#6fa3d0', down: '#2a3648', hemi: .66, bloom: .42, expo: 1.0, water: ['#0a2a33', '#357a80', '#fff0c8'], camp: 4, lamp: 1.6, self: .10, shade: [.0, .045, .085], light: [1.02, 1.0, .95], vig: 1.0, dapple: 1, beam: ['#ffdca8', .011], mist: ['#5a9aa6', .50, 1.5], dark: '#0d1c2a', occ: 2.6, air: .035, cell: .22 },
  night: { sky: ['#0a0c24', '#141a3e', '#22305a'], fog: '#1a2a4c', fogAt: [14, 56], tree: '#070b1c', sun: '#8ea6ff', sunE: 2.9, sunAt: [-8, 10, 2], up: '#4a62b8', down: '#1c1a34', hemi: .80, bloom: .52, expo: 1.18, water: ['#0a1638', '#33539c', '#c4d6ff'], camp: 13, lamp: 9, self: .13, shade: [.02, .03, .12], light: [1.08, .98, .86], vig: 1.0, dapple: .8, beam: ['#7f9bff', .012], mist: ['#22356a', .5, 1], dark: '#070a1c', occ: 2.4, air: .022, cell: .42 },
};
// other places change the light of the day or the night; inside there is no day and no night
const PLACE = {
  swamp: { day: { sky: ['#3f5a55', '#66827a', '#93a893'], fog: '#5a7468', tree: '#1c332c', sun: '#ffe9b8', sunE: 4.0, up: '#7f9f90', mist: ['#5f8a76', 1.0, 2.2], water: ['#141d10', '#3f5a34', '#cfe0a0'], shade: [.01, .045, .03] }, night: { fog: '#1a3034', mist: ['#22504a', .9, 1.8], water: ['#0a1a16', '#2f5a4a', '#b8f0c8'] } },
  snow: { day: { sky: ['#6f9ac0', '#a5c4da', '#dbe8f0'], fog: '#a9c4d8', tree: '#4a6c86', sun: '#fff0dc', sunE: 3.3, up: '#a9ccf0', down: '#5a6a8a', hemi: .62, expo: .92, mist: ['#a9c8e0', .5, 1.4], dark: '#2a3e58', shade: [.01, .03, .08], camp: 7 }, night: { fog: '#24365e', sunE: 2.5, up: '#5f7ad0', expo: 1.05, tree: '#101a34' } },
  desert: { day: { sky: ['#4a93c0', '#93c2c8', '#f0d9a8'], fog: '#d9b888', tree: '#a8764c', sun: '#ffe2ae', sunE: 5.2, up: '#a9c0d8', down: '#6a4a34', hemi: .60, expo: .90, mist: ['#d8a868', .4, 1.2], dark: '#3a2418', shade: [.04, .02, .05], light: [1.04, .99, .90], dapple: .15 }, night: { fog: '#2c2a50', tree: '#14122c', dapple: .1 } },
  road: {}, village: { day: { dapple: .6 } },
};
const INSIDE = { sky: ['#05060c', '#070810', '#080a12'], fog: '#080a14', fogAt: [10, 34], tree: '#000', sun: '#9db4ff', sunE: 1.05, sunAt: [-5, 10, 3], up: '#5f6fb0', down: '#1c1a2a', hemi: .62, bloom: .60, expo: 1.2, water: ['#06202a', '#1c6a78', '#a8f4ff'], camp: 11, lamp: 11, self: .12, shade: [.02, .03, .10], light: [1.06, .99, .88], vig: 1.1, dapple: 0, beam: ['#8fa4ff', .004], mist: ['#1a2040', .35, .8], dark: '#04050c', occ: 2.6, air: .05, cell: .34 };
const IN = { cave: { up: '#4f7ab8', mist: ['#1c4a5a', .6, 1] }, crypt: { up: '#6a68a8', mist: ['#2a2a4a', .6, 1], sun: '#a9b0ff' }, dungeon: { up: '#7a6a8a', sun: '#ffd9b0', sunE: .9 }, hall: { up: '#a08a78', sun: '#ffe0b0', sunE: 1.3 } };
const lookOf = (theme, night, part, weather) => { const L = place4(theme, night); return IN[theme] || !part && (!weather || weather === 'clear') ? L : light(L, night, part, weather, theme); };
const place4 = (theme, night) => IN[theme] ? { ...INSIDE, ...IN[theme] } : { ...LOOK[night ? 'night' : 'day'], ...PLACE[theme]?.[night ? 'night' : 'day'] };
let shared = null;   // one graphics engine for all maps
const FULL = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
// near and far things melt into soft round spots, like a photo of a tiny model
const DOF = { uniforms: { tDiffuse: { value: null }, t: { value: null }, d: { value: null }, res: { value: new THREE.Vector2() }, f: { value: 18 }, band: { value: new THREE.Vector4(3, 20, 3, 14) }, k: { value: 1 }, edge: { value: .2 }, nf: { value: new THREE.Vector2(.5, 120) }, R: { value: 12 } }, vertexShader: FULL, fragmentShader: `varying vec2 vUv;uniform sampler2D t,d;uniform vec2 res,nf;uniform vec4 band;uniform float f,k,R,edge;
  float Z(vec2 u){float z=texture2D(d,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));} float coc(vec2 u,float z){float a=z>f?smoothstep(band.x,band.y,z-f):smoothstep(band.z,band.w,f-z);return clamp(a+smoothstep(.32,.56,abs(u.y-.5))*edge,0.,1.)*k;}
  void main(){vec4 s=vec4(texture2D(t,vUv).rgb,1.);if(k>0.){float z0=Z(vUv),c0=coc(vUv,z0);for(int i=1;i<44;i++){float q=sqrt(float(i)/44.),a=float(i)*2.39996;vec2 u=vUv+vec2(cos(a),sin(a))*q*R/res;float z=Z(u),c=coc(u,z);if(z>z0+1.)c=min(c,c0*1.4);float w=smoothstep(q-.12,q+.04,c);vec3 h=min(texture2D(t,u).rgb,vec3(9.));w*=1.+min(dot(h,vec3(.33)),3.)*.9;s+=vec4(h*w,w);}}gl_FragColor=vec4(s.rgb/s.a,1.);}` };
const GRADE = { uniforms: { tDiffuse: { value: null }, sh: { value: new THREE.Vector3() }, li: { value: new THREE.Vector3() }, ex: { value: 1 }, vg: { value: 1 }, ab: { value: 0 }, uT: uTime }, vertexShader: FULL, fragmentShader: `varying vec2 vUv;uniform sampler2D tDiffuse;uniform vec3 sh,li;uniform float ex,vg,uT,ab;
  vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);} float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
  void main(){vec2 q=(vUv-.5)*ab;vec3 c=vec3(texture2D(tDiffuse,vUv-q).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv+q).b)*ex;c=film(c*.86);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(c+sh*(1.-l)*(1.-l)*.55,c*li,smoothstep(.0,.75,l));c=mix(vec3(l),c,mix(.98,.80,smoothstep(.45,.95,l)));c=mix(c,c*c*(3.-2.*c),.40);float v=1.-vg*smoothstep(.30,.82,length(vUv-.5))*.72;c*=v;c+=(h(vUv*911.+fract(uT))-.5)*.018;gl_FragColor=vec4(c,1.);}` };

export class World {
  constructor(canvas, board, data) {
    this.board = board; this.data = data; this.canvas = canvas;
    clock.jobs.clear(); const r = this.renderer = shared ??= new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(28, 1, .5, 120);
    this.sun = new THREE.DirectionalLight('#fff', 3); const s = this.sun.shadow; this.sun.castShadow = true; s.mapSize.set(3072, 3072); Object.assign(s.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 44 }); s.bias = -.0004; s.normalBias = .035; s.radius = 3;
    if (this.rich = rich.on) { const k = Math.min(Q().shadow, r.capabilities.maxTextureSize); s.mapSize.set(k, k); }
    this.hemi = new THREE.HemisphereLight('#fff', '#555', 1); this.scene.add(this.sun, this.sun.target, this.hemi);
    this.fireLight = new THREE.PointLight('#ff9a4a', 8, 8, 1.25); this.scene.add(this.fireLight);
    this.flash = new THREE.PointLight('#ff8a35', 0, 26, 1.3); this.scene.add(this.flash); if (this.rich && Q().lamp) for (const l of [this.fireLight, this.flash]) { l.castShadow = true; l.shadow.mapSize.setScalar(Q().lamp); l.shadow.camera.near = .12; l.shadow.bias = -.004; l.shadow.normalBias = .04; l.shadow.radius = 2; l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; }
    this.skyCanvas = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }); this.sky = new THREE.CanvasTexture(this.skyCanvas); this.sky.colorSpace = THREE.SRGBColorSpace; this.scene.background = this.sky;
    this.sunDir = new THREE.Vector3(0, 1, 0); this.uSelf = { value: .15 }; this.uClock = uTime; this.uRim = { value: new THREE.Color('#fff') }; this.sprites = new Sprites(this); this.pace = 1; this.paceTo = 1; this.cine = { k: 0, to: 0, zoom: 1, yaw: 0, pitch: 0, at: new THREE.Vector3(), fast: 5 }; this.act = { k: 0, to: 0, lean: 1, c: new THREE.Color(), at: new THREE.Vector3() }; this.aura = new THREE.PointLight('#fff', 0, 9, 1.2); this.scene.add(this.aura); this.hold = 0; this.split = 0; this.scene.fog = new THREE.Fog('#000', 20, 50);
    this.view = { yaw: 0, yawTo: 0, pitch: LOW, pitchTo: LOW, own: false, dist: 17, distTo: 17, at: new THREE.Vector3(), to: new THREE.Vector3() }; this.shake = 0; this.pad = { bottom: 0, top: 0 }; this.look = LOOK.night; this.scale = Math.min(devicePixelRatio || 1, 2);
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4) }); this.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType })); this.dof = new ShaderPass(new THREE.ShaderMaterial(DOF)); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .5, .7, .95); this.grade = new ShaderPass(new THREE.ShaderMaterial(GRADE)); this.air = new Air(); this.dof.uniforms.t.value = this.air.out.texture; this.dof.uniforms.d.value = this.rt.depthTexture; for (const p of [this.dof, this.bloom, this.grade]) this.composer.addPass(p);
    this.cells = new THREE.DataTexture(new Uint8Array(board.w * board.d * 4), board.w, board.d); this.cells.magFilter = this.cells.minFilter = THREE.NearestFilter; this.cells.needsUpdate = true;
    this.uGround = { cells: { value: this.cells }, size: { value: new THREE.Vector2(board.w, board.d) }, aim: { value: new THREE.Vector4(0, 0, 0, 0) }, aimCol: { value: new THREE.Color('#ff7a2a') }, scorch: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 99)) }, cellGlow: { value: .3 }, ...(this.rich ? marks : {}) };
  }
  // clears everything of the old map out of the graphics memory
  dispose() { this.nature?.dispose(); clock.jobs.clear(); const done = new Set(), drop = m => { if (!m || done.has(m)) return; done.add(m); m.dispose?.(); }; this.scene.traverse(o => { drop(o.geometry); for (const m of [o.material].flat()) if (m) drop(m); drop(o.customDepthMaterial); drop(o.customDistanceMaterial); }); this.fireLight.shadow?.map?.dispose(); this.flash.shadow?.map?.dispose(); this.sun.shadow.map?.dispose(); this.rt.dispose(); this.composer.renderTarget1.dispose(); this.composer.renderTarget2.dispose(); this.bloom.dispose(); this.cells.dispose(); this.sky.dispose(); this.air.out?.dispose?.(); this.land?.fade.dispose(); this.land?.kindT?.dispose(); }
  // world place of a square (its middle) or of any point on the ground
  spot(p, up = 0) { return this.point(p.x + .5, p.y + .5, up); }
  point(x, y, up = 0) { return new THREE.Vector3(x - this.board.w / 2, this.board.height(x, y) + up, y - this.board.d / 2); }

  build(pieces) {
    const land = this.land = new Land(this.board, this.data); this.map = land.build(pieces, this.uGround); this.scene.add(this.map); this.campAt = land.campAt; this.uWater = land.uWater;
    if (!this.land.T.in && this.data.theme !== 'desert') this.leafFrame(); else this.leafMat = { color: new THREE.Color() };
    if (this.campAt) { this.fireLight.position.copy(this.campAt).add(new THREE.Vector3(0, .95, 0)); this.campfire(); } else this.fireLight.intensity = 0; for (const [v, k] of land.fires || []) this.fire(v.clone().setY(v.y - .42 * k - .05), k); if (!this.land.T.in) this.fireflies(); this.dust(); if (this.rich) this.nature = new Nature(this);
  }
  // dark leaves close to your eyes: they frame the picture, out of focus
  leafFrame() {
    const snow = this.data.theme === 'snow', map = leaves(21, snow ? ['#22384a', '#3a586e', '#6f94ac', '#b4cddd', '#eef6fc'] : ['#0a1008', '#121b0c', '#1d2a10', '#33431a', '#59662a'], snow), geo = new THREE.PlaneGeometry(1, 1), uv = geo.attributes.uv; for (let i = 0; i < 4; i++) uv.setX(i, uv.getX(i) * .25); let k = 3; const q = () => (k = k * 16807 % 2147483647) / 2147483647, L = [], M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
    for (const [cx, cy, n, a, b] of [[-1, 1.02, 26, .26, .16], [1, 1.02, 24, .22, .18], [-1, -.75, 16, .10, .22], [1, -.70, 16, .10, .22]]) for (let i = 0; i < n; i++) L.push({ x: cx * (1.06 - Math.abs(q() + q() - 1) * a), y: cy + (q() - .5) * 2 * b, s: .10 + q() * .10, p: q() * 6, r: (q() - .5) * .8 });
    const g = new THREE.InstancedMesh(geo, this.leafMat = new THREE.MeshBasicMaterial({ map, alphaTest: .5, fog: false }), L.length); g.frustumCulled = false; g.renderOrder = 9; this.scene.add(this.camera); this.camera.add(g); this.leaves4 = g;
    every(() => { const h = Math.tan(this.camera.fov * Math.PI / 360) * 2.4, w = h * this.camera.aspect, u = Math.min(h, w * 1.3), oy = (this.pad.bottom - this.pad.top) / this.h * h; L.forEach((d, i) => { P.set(d.x * w + Math.sin(clock.t * .7 + d.p) * .012 * u - Math.sign(d.x) * (Math.abs(d.x) - 1) * (w - u), d.y * h - oy, -2.4 - i * .0004); g.setMatrixAt(i, M.compose(P, Q.setFromAxisAngle(Z, d.r), S.setScalar(d.s * u * 2))); }); g.instanceMatrix.needsUpdate = true; return true; });
  }
  // paint(list): colours squares. list = [[squares, '#colour', strength], ...]
  paint(list) { const a = this.cells.image.data, w = this.board.w, c = new THREE.Color(); a.fill(0); for (const [ps, col, k = 1] of list) { c.set(col); for (const p of ps) { const i = (p.y * w + p.x) * 4; a[i] = c.r * 255; a[i + 1] = c.g * 255; a[i + 2] = c.b * 255; a[i + 3] = k * 255; } } this.cells.needsUpdate = true; }
  scorch(p, r) { const L = this.uGround.scorch.value, i = this.nextScorch = ((this.nextScorch ?? -1) + 1) % 4; L[i].set(p.x, p.z, r, 0); every(dt => { L[i].w = Math.min(L[i].w + dt, 20); return L[i].w < 20; }); }
  fire(at, k = 1) {
    const geo = new THREE.PlaneGeometry(.95, 1.25, 1, 1).translate(0, .52, 0), mat = new THREE.ShaderMaterial({ uniforms: { uTime, w0: { value: at.x * 3.7 % 9 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 u;void main(){u=uv;vec3 c=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vec3 p=c+(r*position.x+vec3(0.,position.y,0.))*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader: `varying vec2 u;uniform float uTime,w0;${NOISE} void main(){vec2 p=vec2(u.x*2.-1.,u.y);p=(floor(p*vec2(17.,38.))+.5)/vec2(17.,38.);float T=floor(uTime*12.)/12.+w0;float n=fbm(vec3(p.x*2.2,p.y*2.4-T*2.1,T*.5));p.x+=(n-.5)*.75*p.y;float w=.52*pow(1.-p.y,.75)*smoothstep(-.06,.16,p.y);float f=smoothstep(w,w*.25,abs(p.x))*smoothstep(1.02,.3,p.y+n*.55-.12);f=floor(f*4.+.5)/4.;vec3 c=mix(vec3(1.9,.30,.03),vec3(3.0,1.8,.55),smoothstep(.2,.9,f));gl_FragColor=vec4(c*f,f);}` });
    const m = new THREE.Mesh(geo, mat); m.position.copy(at); m.scale.setScalar(k); m.renderOrder = 3; m.frustumCulled = false; this.map.add(m); return m;
  }
  campfire() {
    this.fire(this.campAt.clone().setY(this.campAt.y + .1));
    every(() => { const t = clock.t; this.fireLight.intensity = this.look.camp * (.86 + .1 * Math.sin(t * 11) + .07 * Math.sin(t * 17.3 + 1) + .05 * Math.sin(t * 29)); return true; });
    this.sparks = this.points(26, '#ffb35a', .07, (i, t, v) => { const l = (t * .32 + i * .383) % 1, a = i * 2.4; v.set(this.campAt.x + Math.sin(a + l * 5) * .16 * (1 + l), this.campAt.y + .3 + l * 1.9, this.campAt.z + Math.cos(a * 1.7 + l * 4) * .16 * (1 + l)); return (1 - l) * Math.min(l * 8, 1); });
  }
  points(n, color, size, place) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), al = new Float32Array(n), v = new THREE.Vector3(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('al', new THREE.BufferAttribute(al, 1));
    const mat = new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(color) }, s: { value: size }, h: this.uH ??= { value: 600 }, k: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float al;varying float A;uniform float s,h;void main(){A=al;vec4 q=modelViewMatrix*vec4(position,1.);gl_PointSize=s*h/-q.z*2.;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying float A;uniform vec3 c;uniform float k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(c*(a*a*1.4+smoothstep(.35,.0,d)*2.),1.)*A*k;}' });
    const p = new THREE.Points(g, mat); p.frustumCulled = false; p.renderOrder = 4; this.scene.add(p); every(() => { if (!p.visible) return !p.done; for (let i = 0; i < n; i++) { al[i] = place(i, clock.t, v); v.toArray(pos, i * 3); } g.attributes.position.needsUpdate = g.attributes.al.needsUpdate = true; return true; }); return p;
  }
  fireflies() { const { w, d } = this.board, seed = Array.from({ length: 46 }, (_, i) => [((i * 7.31) % 1 + (i * .618) % 1) % 1 * w, (i * .7548) % 1 * d, i]); this.flies = this.points(46, '#d9ff7a', .085, (i, t, v) => { const [x, y, s] = seed[i], a = x + Math.sin(t * .23 + s) * 1.1, b = y + Math.cos(t * .19 + s * 2) * 1.1; v.copy(this.point(a, b, .55 + .35 * Math.sin(t * .6 + s * 3))); return Math.max(0, Math.sin(t * 1.1 + s * 5)) ** 2; }); }
  dust() { const { w, d } = this.board; this.motes = this.points(60, '#fff3c4', .045, (i, t, v) => { const a = (i * .618 % 1) * w - w / 2, b = (i * .7548 % 1) * d - d / 2; v.set(a + Math.sin(t * .2 + i) * .7, 1 + (i * .437 % 1) * 2.6 + Math.sin(t * .3 + i * 2) * .3, b + Math.cos(t * .17 + i) * .7); return .30 + .25 * Math.sin(t + i); }); }

  setTime(night, part = null, weather = 'clear') {
    const L = this.look = { ...lookOf(this.data.theme || 'forest', night, part, weather) }; if (this.rich && !this.land.T.in) { L.hemi *= night ? 1.3 : 2; L.shade = L.shade.map(v => v * 1.25 + .006); L.bloom *= 1.1; L.beam = [L.beam[0], L.beam[1] * 1.15]; } else if (this.rich) { L.hemi *= 1.55; L.sunE *= 1.5; L.shade = L.shade.map(v => v * 1.15); } (this.sky4 ??= new Weather(this, uTime)).set(this.land.T.in ? 'clear' : weather, night); this.night = night; this.sun.color.set(L.sun); this.sun.intensity = L.sunE; this.sun.position.set(...L.sunAt); this.sunDir.copy(this.sun.position).normalize(); sunT.value.set(L.sunAt[0] / L.sunAt[1], L.sunAt[2] / L.sunAt[1]); { const A = this.air, T = A.two.uniforms; A.u.sunD.value.copy(this.sunDir); T.beam.value.set(L.beam[0]).multiplyScalar(L.beam[1]); T.mist.value.set(L.mist[0]).multiplyScalar(L.mist[1]); T.mistK.value = L.mist[2]; T.dark.value.set(L.dark); T.occK.value = L.occ; } this.hemi.color.set(L.up); this.hemi.groundColor.set(L.down); this.hemi.intensity = L.hemi; this.bloom.strength = L.bloom; this.scene.fog.color.set(L.fog); dapple.value = L.dapple; this.land.paintFar(L.fog, L.tree, L, night); this.leafMat.color.set(night ? '#5a6a9a' : '#ffffff'); this.uSelf.value = L.self; this.uGround.cellGlow.value = L.cell;
    const g0 = this.grade.uniforms; g0.sh.value.set(...L.shade); g0.li.value.set(...L.light); g0.ex.value = L.expo; g0.vg.value = L.vig; for (const l of this.land.lamps) { l.l.intensity = L.lamp * l.k; l.s.material.opacity = night || this.land.T.in ? .5 : .14; } this.land.pane?.color.set('#ffc870').multiplyScalar(night ? 4.5 : 1.3);
    const W = this.uWater; W.a.value.set(L.water[0]); W.b.value.set(L.water[1]); W.c.value.set(L.water[2]); W.fogC.value.set(L.fog); if (this.campAt) W.glow.value.set(this.campAt.x, this.campAt.z, 0, night ? 3 : 0); if (this.flies) this.flies.visible = night && !['snow', 'desert'].includes(this.data.theme); this.motes.visible = !night || !!this.land.T.in;
    const g = this.skyCanvas.getContext('2d'), G = g.createLinearGradient(0, 0, 0, 512); L.sky.forEach((c, i) => G.addColorStop(i / 2.6, c)); G.addColorStop(1, L.fog); g.fillStyle = G; g.fillRect(0, 0, 512, 512);
    if (night) for (let i = 0; i < 90; i++) { g.globalAlpha = .25 + (i * .37 % 1) * .6; g.fillStyle = '#fff'; g.fillRect(Math.floor(i * 191.7 % 512), Math.floor(i * 83.3 % 260), 1 + (i % 7 === 0), 1 + (i % 7 === 0)); } g.globalAlpha = 1; this.sky.needsUpdate = true;
  }
  // the big moment of an attack or a spell: the world goes dark, the ground shines in the colour of the magic, the camera leans in
  mood(k, color, at, lean = 1) { const a = this.act; a.to = k; if (color) a.c.set(color); if (at) a.at.copy(at); if (k) a.lean = lean; }
  // a hit: time stands still for a moment, the colours split and the picture shakes
  punch(power = 1) { this.hold = Math.max(this.hold, .055 + .035 * power); if (calm.matches) return; this.split = Math.max(this.split, .007 * power); this.shake = Math.max(this.shake, .055 * power); }
  // ---- the free camera: slide, turn, tilt and zoom. Once you move it yourself (own), the app leaves it alone while everybody is in the picture
  turn(a) { this.view.yawTo += a; this.view.own = true; }
  tilt(a) { const v = this.view; v.pitchTo = Math.min(1.45, Math.max(.16, v.pitchTo + a)); v.own = true; }
  zoom(f) { const v = this.view; v.distTo = Math.min(34, Math.max(4, v.distTo * f)); v.own = true; }
  pan(dx, dy) { const v = this.view, k = v.dist * .00125 * (700 / Math.max(this.h, 400)), c = Math.cos(v.yaw), s = Math.sin(v.yaw); dy /= Math.max(Math.sin(v.pitch), .4); v.to.x -= (dx * c + dy * s) * k; v.to.z -= (dy * c - dx * s) * k; v.at.x = v.to.x; v.at.z = v.to.z; v.own = true; this.keep(); }
  keep() { const { w, d } = this.board, t = this.view.to; t.x = Math.min(w / 2, Math.max(-w / 2, t.x)); t.z = Math.min(d / 2, Math.max(-d / 2, t.z)); t.y = Math.max(0, this.board.height(t.x + w / 2, t.z + d / 2)); }
  preset(low) { const v = this.view; v.pitchTo = low ? LOW : HIGH; v.own = false; }
  get low() { return this.view.pitchTo < (LOW + HIGH) / 2; }
  lookAt(points, room = 1) {   // brings all these points into the picture
    const v = this.view; if (v.own && points.every(p => { const s = this.screen(p.clone().setY(p.y + .6)); return s.x > 24 && s.x < this.w - 24 && s.y > this.pad.top && s.y < this.h - this.pad.bottom - 20; })) return;
    const c = new THREE.Vector3(); points.forEach(p => c.add(p)); c.divideScalar(points.length); v.to.copy(c); this.keep(); let r = 1.5; const a = this.aspect || 1, cs = Math.cos(v.yawTo), sn = Math.sin(v.yawTo), sp = Math.sin(v.pitchTo);
    for (const p of points) { const dx = p.x - c.x, dz = p.z - c.z; r = Math.max(r, (Math.abs(dx * cs - dz * sn) + (a < 1 ? 1.25 : 1.75)) / a, Math.abs(dz * cs + dx * sn) * Math.max(sp, .45) * 1.12 + 1.5); } const D = Math.min(30, Math.max(8, r * room / Math.tan(14 * Math.PI / 180))); v.distTo = v.own ? Math.max(v.distTo, D) : D;
  }
  size(w, h, pad) {
    this.w = w; this.h = h; Object.assign(this.pad, pad); const free = h - this.pad.bottom - this.pad.top; const side = this.pad.right || 0; this.aspect = (w - side) / free; this.camera.fov = 28 * Math.min(h / free, 1.9); this.camera.aspect = w / h; this.camera.setViewOffset(w, h, side / 2, (this.pad.bottom - this.pad.top) / 2, w, h);
    this.renderer.setPixelRatio(this.scale); this.renderer.setSize(w, h, false); this.composer.setPixelRatio(this.scale); this.composer.setSize(w, h); const a = Math.round(w * this.scale), b = Math.round(h * this.scale); this.rt.setSize(a, b); this.air.size(a, b); this.nature?.mirror?.size(a, b); this.dof.uniforms.res.value.set(a, b); this.dof.uniforms.R.value = Math.min(a, b) * .012 + 2; if (this.uH) this.uH.value = h * this.scale / (2 * Math.tan(this.camera.fov * Math.PI / 360)); else this.uH = { value: h };
  }
  screen(p) { const v = p.clone().project(this.camera); return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h }; }
  pick(x, y) {   // ground point under a finger, in squares
    const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(x / this.w * 2 - 1, 1 - y / this.h * 2), this.camera); const o = ray.ray.origin, q = ray.ray.direction, { w, d } = this.board; let prev = null;
    for (let s = .8; s < 90; s += .05) { const a = o.x + q.x * s + w / 2, b = o.z + q.z * s + d / 2, h = o.y + q.y * s; if (a < 0 || b < 0 || a >= w || b >= d) { if (h < -1.2) break; continue; } if (h <= this.board.height(a, b)) return { x: a, y: b }; prev = a; } return null;
  }
  clear(figures) { this.land.clear(this.camera.position, figures, clock.dt * (this.cine.k > .05 ? 2.4 : 1)); }
  frame(dt) {
    if (this.hold > 0) { this.hold -= dt; dt *= .06; } if (this.pace !== 1 || this.paceTo !== 1) { this.pace += (this.paceTo - this.pace) * (1 - Math.exp(-dt * (this.paceTo < this.pace ? 26 : 7))); if (Math.abs(this.pace - this.paceTo) < .004) this.pace = this.paceTo; dt *= this.pace; } clock.dt = dt; clock.t += dt; uTime.value = uT.value = clock.t; for (const j of [...clock.jobs]) { j.age += dt; if (j.fn(dt, j.age) === false) clock.jobs.delete(j); }
    const v = this.view, k = 1 - Math.exp(-dt * 6); v.yaw += (v.yawTo - v.yaw) * k; v.pitch += (v.pitchTo - v.pitch) * k; v.dist += (v.distTo - v.dist) * k; v.at.lerp(v.to, k); const A = this.act, L = this.look; A.k += (A.to - A.k) * (1 - Math.exp(-dt * (A.to > A.k ? 7 : 3.5))); const bolt = this.sky4?.frame(dt, calm.matches) || 0; this.sun.intensity = L.sunE * (1 - .74 * A.k); this.uRim.value.copy(this.sun.color).multiplyScalar(this.sun.intensity * .42); this.hemi.intensity = L.hemi * (1 - .58 * A.k) + bolt * 1.6; this.scene.backgroundIntensity = 1 - .62 * A.k; this.scene.fog.color.set(L.fog).multiplyScalar(1 - .62 * A.k); this.land.far.value = 1 - .62 * A.k; this.aura.color.copy(A.c); this.aura.intensity = A.k * 11; this.aura.position.copy(A.at).y += 1.1; const F = this.scene.fog; F.near = v.dist + L.fogAt[0]; F.far = v.dist + L.fogAt[1]; this.uWater.fogR.value.set(F.near, F.far); this.uWater.fogC.value.copy(F.color); const lean = A.k * A.lean * (calm.matches ? 0 : 1);
    const Z = this.cine; Z.k += (Z.to - Z.k) * (1 - Math.exp(-dt / Math.max(this.pace, .2) * (Z.to ? Z.fast : 3.2))); if (Z.k < .002 && !Z.to) Z.k = 0; const z = Z.k, T = this.eye4 ??= new THREE.Vector3(); T.copy(v.at); if (z) T.lerp(Z.at, z); const yaw = v.yaw + Z.yaw * z, p = Math.max(.16, v.pitch - .09 * lean + (Z.pitch ? (Z.pitch - v.pitch) * z : 0)), dist = v.dist * (1 - .15 * lean) * (1 + (Math.min(1, Math.max(Z.zoom, 5.2 / v.dist)) - 1) * z), c = this.camera; c.position.set(T.x + Math.sin(yaw) * Math.cos(p) * dist, T.y + Math.sin(p) * dist + .5, T.z + Math.cos(yaw) * Math.cos(p) * dist); const { w, d } = this.board, low = this.land.h(c.position.x + w / 2, c.position.z + d / 2) + .5; if (c.position.y < low) c.position.y = low; c.lookAt(T.x, T.y + .5, T.z); this.nature?.frame(dt);
    if (this.shake > .001 && !calm.matches && !this.steady) { const s = this.shake; c.position.x += Math.sin(clock.t * 61) * s; c.position.y += Math.sin(clock.t * 53 + 1) * s; } this.shake *= Math.exp(-dt * 5); this.split *= Math.exp(-dt * 8); this.grade.uniforms.ab.value = this.split; if (this.quiet) return;
    const flat = 1 - Math.min(1, Math.max(0, (v.pitch - .3) / .9)), D = this.dof.uniforms; D.f.value = z ? dist : v.dist; D.band.value.set(2.2 + v.dist * (.42 - .22 * flat), 10 + v.dist * (1.6 - .7 * flat), 2 + v.dist * (.36 - .14 * flat), 5 + v.dist * (.62 - .22 * flat)); D.edge.value = .10 + .25 * flat; D.k.value = this.plain ? 0 : 1;
    c.updateMatrixWorld(); this.sprites.frame(); const r = this.renderer; if (this.nature) { this.nature.draw(); this.sprites.frame(); if (this.flash.castShadow) { this.n4 = (this.n4 || 0) + 1; if (this.flash.intensity > .05) this.flash.shadow.needsUpdate = true; if (this.campAt && this.n4 % 3 === 0) this.fireLight.shadow.needsUpdate = true; } } r.setRenderTarget(this.rt); r.render(this.scene, c); const dim = 1 - .7 * A.k, Q = this.air.two.uniforms, g = L.air; this.air.u.focus.value = v.dist; Q.beam.value.set(L.beam[0]).multiplyScalar(L.beam[1] * dim); Q.mist.value.set(L.mist[0]).multiplyScalar(L.mist[1] * dim); this.air.render(r, this.rt, c, this.sun, [[this.fireLight.position, this.fireLight.color, this.campAt ? this.fireLight.intensity * g * .16 : 0], ...this.land.lamps.map(l => [l.l.position, l.l.color, l.l.intensity * g * .12]), [this.flash.position, this.flash.color, Math.min(this.flash.intensity, 30) * .010], [this.aura.position, this.aura.color, this.aura.intensity * .010]], this.plain); this.composer.render(dt);
  }
}
