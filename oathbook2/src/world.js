// The 3D scene: light, sky, ground, water, trees and the camera.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vnoise(p)*.55+vnoise(p*2.1+7.)*.29+vnoise(p*4.3+3.)*.16;}`;

const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const clock = { t: 0, dt: 0, jobs: new Set() };
export const uTime = { value: 0 };
// every(fn): runs fn(dt, age) each picture until it returns false
export function every(fn) { const job = { fn, age: 0 }; clock.jobs.add(job); return () => clock.jobs.delete(job); }
export const wait = s => new Promise(done => every((dt, age) => age >= s ? (done(), false) : true));
export const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
export const tween = (s, fn) => new Promise(done => every((dt, age) => { fn(Math.min(age / s, 1)); if (age >= s) { done(); return false; } return true; }));

const LOOK = {
  day: { sky: ['#a9dcf2', '#e4f5ee', '#fdf3dc'], sun: '#fff0d2', sunE: 2.45, sunAt: [7, 13, 6], up: '#cfeaff', down: '#7f8f55', hemi: .92, env: .30, bloom: .20, expo: 1.0, water: ['#3fa6b8', '#a5e4dd'], camp: 2, rim: .10 },
  night: { sky: ['#0d0b26', '#241d52', '#3d3372'], sun: '#9db0ff', sunE: 1.45, sunAt: [-7, 12, 4], up: '#5866c4', down: '#241f45', hemi: .82, env: .16, bloom: .38, expo: 1.12, water: ['#1d2f66', '#8fb0ff'], camp: 7.5, rim: .75 },
};

export class World {
  constructor(canvas, board, data) {
    this.board = board; this.data = data; this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(28, 1, .5, 120);
    const pm = new THREE.PMREMGenerator(r); this.scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
    this.sun = new THREE.DirectionalLight('#fff', 3); const s = this.sun.shadow; this.sun.castShadow = true; s.mapSize.set(2048, 2048); Object.assign(s.camera, { left: -11.5, right: 11.5, top: 11.5, bottom: -11.5, near: 1, far: 34 }); s.bias = -.0004; s.normalBias = .035; s.radius = 3;
    this.hemi = new THREE.HemisphereLight('#fff', '#555', 1); this.scene.add(this.sun, this.sun.target, this.hemi);
    this.fireLight = new THREE.PointLight('#ff9a4a', 8, 8, 1.25); this.scene.add(this.fireLight);
    this.flash = new THREE.PointLight('#ff8a35', 0, 26, 1.3); this.scene.add(this.flash);
    this.skyCanvas = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }); this.sky = new THREE.CanvasTexture(this.skyCanvas); this.sky.colorSpace = THREE.SRGBColorSpace; this.scene.background = this.sky;
    this.view = { yaw: 0, yawTo: 0, pitch: .80, dist: 17, distTo: 17, at: new THREE.Vector3(), to: new THREE.Vector3() }; this.shake = 0; this.pad = { bottom: 0, top: 0 }; this.rims = []; this.look = LOOK.night; this.scale = Math.min(devicePixelRatio || 1, 2);
    this.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); this.composer.addPass(new RenderPass(this.scene, this.camera)); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .5, .55, .92); this.composer.addPass(this.bloom); this.composer.addPass(new OutputPass());
    this.cells = new THREE.DataTexture(new Uint8Array(board.w * board.d * 4), board.w, board.d); this.cells.magFilter = this.cells.minFilter = THREE.NearestFilter; this.cells.needsUpdate = true;
    this.uGround = { cells: { value: this.cells }, size: { value: new THREE.Vector2(board.w, board.d) }, aim: { value: new THREE.Vector4(0, 0, 0, 0) }, aimCol: { value: new THREE.Color('#ff7a2a') }, scorch: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 99)) }, uTime };
  }
  // world place of a square (its middle) or of any point on the ground
  spot(p, up = 0) { return this.point(p.x + .5, p.y + .5, up); }
  point(x, y, up = 0) { return new THREE.Vector3(x - this.board.w / 2, this.board.height(x, y) + up, y - this.board.d / 2); }

  build(ground, pieces) {
    const { w, d } = this.board, map = new THREE.Group(); this.scene.add(map); this.map = map; this.trees = [];
    ground.traverse(o => { if (o.isMesh) { o.receiveShadow = true; o.castShadow = true; this.groundMaterial(o.material); this.groundMesh = o; } }); map.add(ground);
    const kinds = new Map(); for (const t of this.data.things) { if (!kinds.has(t[0])) kinds.set(t[0], []); kinds.get(t[0]).push(t); }
    const many = new Set(['grass', 'fern', 'flowers']), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (const [kind, list] of kinds) {
      const src = pieces.getObjectByName(kind); if (!src) { console.warn('missing piece', kind); continue; } src.position.set(0, 0, 0);
      const holder = new THREE.Group(); holder.add(src); holder.updateMatrixWorld(true); const meshes = []; src.traverse(o => { if (o.isMesh) meshes.push(o); });
      if (many.has(kind)) for (const m of meshes) {
        const mat = m.material.clone(); this.sway(mat, .9, .5); const inst = new THREE.InstancedMesh(m.geometry, mat, list.length); inst.receiveShadow = true; inst.castShadow = kind === 'fern'; inst.frustumCulled = false;
        list.forEach((t, i) => { const p = this.point(t[1], t[2]); M.compose(p.setY(t[6]), Q.setFromAxisAngle(up, t[3]), new THREE.Vector3(t[4], t[4], t[4])).multiply(m.matrixWorld); inst.setMatrixAt(i, M); }); map.add(inst);
      } else for (const t of list) {
        const g = new THREE.Group(); g.position.copy(this.point(t[1], t[2])).setY(t[6] - .02); g.rotation.y = t[3]; g.scale.setScalar(t[4]); const tree = /oak|pine|dead|arch/.test(kind); const mats = [];
        for (const m of meshes) { const c = new THREE.Mesh(m.geometry, tree ? m.material.clone() : m.material); m.matrixWorld.decompose(c.position, c.quaternion, c.scale); c.castShadow = c.receiveShadow = true; g.add(c); if (tree) { mats.push(c.material); if (/oak|pine/.test(kind)) this.sway(c.material, .10, .8); } }
        map.add(g); if (tree) this.trees.push({ at: g.position.clone(), h: (/pine1/.test(kind) ? 3 : 2.5) * t[4], r: (kind === 'arch' ? .7 : .95) * t[4], mats, seen: 1 });
        if (kind === 'campfire') this.campAt = g.position.clone();
      }
    }
    this.water(); if (this.campAt) { this.fireLight.position.copy(this.campAt).add(new THREE.Vector3(0, 1.25, 0)); this.campfire(); } this.fireflies(); this.dust();
  }
  sway(mat, amount, speed) {
    mat.onBeforeCompile = s => { s.uniforms.uTime = uTime; s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <project_vertex>', `
      vec4 wp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wp=instanceMatrix*wp; vec3 org=instanceMatrix[3].xyz;
      #else
      vec3 org=modelMatrix[3].xyz;
      #endif
      wp=modelMatrix*wp; float hh=max(wp.y-org.y,0.); wp.x+=sin(uTime*${(speed * 2).toFixed(2)}+org.x*.8+org.z*.6)*hh*hh*${(amount * .30).toFixed(3)}; wp.z+=cos(uTime*${(speed * 1.4).toFixed(2)}+org.z+wp.x*.4)*hh*hh*${(amount * .2).toFixed(3)};
      vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;`); };
    mat.customProgramCacheKey = () => 'sway' + amount + speed;
  }
  groundMaterial(mat) {
    const U = this.uGround; mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vW;varying float vUp;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vW=(modelMatrix*vec4(transformed,1.)).xyz; vUp=normalize(mat3(modelMatrix)*objectNormal).y;');
      s.fragmentShader = `varying vec3 vW; varying float vUp; uniform sampler2D cells; uniform vec2 size; uniform vec4 aim; uniform vec3 aimCol; uniform vec4 scorch[4]; uniform float uTime; ${NOISE}\n` + s.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 g=vW.xz+size*.5; float burn=0.,ember=0.; float steepF=smoothstep(.82,.60,vUp);
        float fine=vnoise(vec3(vW.xz*5.5,2.))*.6+vnoise(vec3(vW.xz*17.,5.))*.4; float strata=fbm(vec3(vW.x*2.2,vW.y*7.5+vnoise(vW*2.)*2.,vW.z*2.2)); float crack=smoothstep(.05,.0,abs(vnoise(vec3(vW.x*3.1,vW.y*2.2,vW.z*3.1)+strata)-.5));
        diffuseColor.rgb*=mix(.76+.46*fine,(.62+.80*strata)*(1.-.45*crack),steepF);
        for(int i=0;i<4;i++){ float a=scorch[i].w; if(a<90.){ float d=length(vW.xz-scorch[i].xy)/scorch[i].z; float n=fbm(vec3(vW.xz*1.6,float(i)))*.5; float m=smoothstep(1.02,.62,d+n-.25); burn=max(burn,m*smoothstep(0.,.25,a)); ember=max(ember,m*smoothstep(.085,.0,abs(vnoise(vec3(vW.xz*4.2,1.))*.6+vnoise(vec3(vW.xz*13.,uTime*.12))*.4-.5))*smoothstep(.42,.75,vnoise(vec3(vW.xz*1.8,uTime*.25))+.12)*smoothstep(9.,0.,a)); } }
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.028,.022,.02),burn*.88);`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance+=vec3(1.25,.22,.025)*ember;
        if(vNormal.y>-2. && g.x>0. && g.y>0. && g.x<size.x && g.y<size.y){ vec4 c=texture2D(cells,(floor(g)+.5)/size); vec2 q=abs(fract(g)-.5); vec2 k=max(q-.30,0.); float e=length(k)-.135; float aa=fwidth(e)+.004; float fill=1.-smoothstep(0.,aa,e); float line=1.-smoothstep(.012,.012+aa,abs(e+.018));
          float a=c.a*(fill*.20+line*.60); diffuseColor.rgb=mix(diffuseColor.rgb,c.rgb,a*.75); totalEmissiveRadiance+=c.rgb*a*.30; }
        if(aim.z>0.){ float d=length(vW.xz-aim.xy); float r=abs(d-aim.z); float w=fwidth(d); float dash=smoothstep(.35,.42,abs(fract(atan(vW.z-aim.y,vW.x-aim.x)*7.64+uTime*.4)-.5)); totalEmissiveRadiance+=aimCol*(1.-smoothstep(.03,.03+w*1.5,r))*(1.6-dash); }`); };
  }
  // paint(list): colours squares. list = [[squares, '#colour', strength], ...]
  paint(list) { const a = this.cells.image.data, w = this.board.w, c = new THREE.Color(); a.fill(0); for (const [ps, col, k = 1] of list) { c.set(col); for (const p of ps) { const i = (p.y * w + p.x) * 4; a[i] = c.r * 255; a[i + 1] = c.g * 255; a[i + 2] = c.b * 255; a[i + 3] = k * 255; } } this.cells.needsUpdate = true; }
  scorch(p, r) { const L = this.uGround.scorch.value, i = this.nextScorch = ((this.nextScorch ?? -1) + 1) % 4; L[i].set(p.x, p.z, r, 0); every(dt => { L[i].w = Math.min(L[i].w + dt, 20); return L[i].w < 20; }); }
  water() {
    const { w, d, fine } = this.board, n = w * 4 + 1, m = d * 4 + 1, px = new Uint8Array(n * m * 4), level = -.17;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4; px[k] = Math.min(255, Math.max(0, (level - fine[j][i]) / .3 * 255)); px[k + 3] = 255; }
    const depth = new THREE.DataTexture(px, n, m); depth.magFilter = depth.minFilter = THREE.LinearFilter; depth.needsUpdate = true;
    this.uWater = { uTime, depth: { value: depth }, a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, glow: { value: new THREE.Vector4(0, 0, 0, 0) } };
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: this.uWater, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 u;varying vec3 vW;void main(){u=vec2(uv.x,1.-uv.y);vec4 q=modelMatrix*vec4(position,1.);vW=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: `varying vec2 u;varying vec3 vW;uniform sampler2D depth;uniform float uTime;uniform vec3 a,b;uniform vec4 glow;${NOISE}
      void main(){float D=texture2D(depth,u).r; if(D<.01)discard; vec2 f=vec2(.55,-.5)*uTime; float n=vnoise(vec3(vW.xz*3.4-f*1.4,uTime*.25)),m=vnoise(vec3(vW.xz*8.-f*3.,uTime*.5)); float rip=smoothstep(.055,.0,abs(n*.62+m*.38-.5))*.75; float foam=smoothstep(.22+.06*sin(uTime*1.3+vW.x*3.),.04,D)*smoothstep(.35,.6,m+.15);
      vec3 c=mix(b*.75,a,smoothstep(0.,.8,D)); c+=b*rip*.30; c=mix(c,vec3(1.)*max(b.g,.55),foam*.45); c+=vec3(1.,.5,.2)*glow.w*rip/(1.+dot(vW.xz-glow.xy,vW.xz-glow.xy)); gl_FragColor=vec4(c,mix(.55,.88,D)+foam*.1); }` }));
    mesh.position.y = level; mesh.renderOrder = 1; this.map.add(mesh);
  }
  campfire() {
    const geo = new THREE.PlaneGeometry(.95, 1.25, 1, 1).translate(0, .52, 0), mat = new THREE.ShaderMaterial({ uniforms: { uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 u;void main(){u=uv;vec3 c=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));vec3 p=c+r*position.x+vec3(0.,position.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader: `varying vec2 u;uniform float uTime;${NOISE} void main(){vec2 p=vec2(u.x*2.-1.,u.y);float n=fbm(vec3(p.x*2.2,p.y*2.4-uTime*2.1,uTime*.5));p.x+=(n-.5)*.75*p.y;float w=.52*pow(1.-p.y,.75)*smoothstep(-.06,.16,p.y);float f=smoothstep(w,w*.25,abs(p.x))*smoothstep(1.02,.3,p.y+n*.55-.12);vec3 c=mix(vec3(1.6,.22,.03),vec3(2.4,1.25,.32),smoothstep(.2,.9,f));gl_FragColor=vec4(c*f,f);}` });
    const m = new THREE.Mesh(geo, mat); m.position.copy(this.campAt).y += .1; m.renderOrder = 3; m.frustumCulled = false; this.map.add(m);
    every(() => { const t = clock.t; this.fireLight.intensity = this.look.camp * (.86 + .1 * Math.sin(t * 11) + .07 * Math.sin(t * 17.3 + 1) + .05 * Math.sin(t * 29)); return true; });
    this.sparks = this.points(26, '#ffb35a', .07, (i, t, v) => { const l = (t * .32 + i * .383) % 1, a = i * 2.4; v.set(this.campAt.x + Math.sin(a + l * 5) * .16 * (1 + l), this.campAt.y + .3 + l * 1.9, this.campAt.z + Math.cos(a * 1.7 + l * 4) * .16 * (1 + l)); return (1 - l) * Math.min(l * 8, 1); });
  }
  points(n, color, size, place) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), al = new Float32Array(n), v = new THREE.Vector3(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('al', new THREE.BufferAttribute(al, 1));
    const mat = new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(color) }, s: { value: size }, h: this.uH ??= { value: 600 }, k: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'attribute float al;varying float A;uniform float s,h;void main(){A=al;vec4 q=modelViewMatrix*vec4(position,1.);gl_PointSize=s*h/-q.z*2.;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying float A;uniform vec3 c;uniform float k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(c*(a*a*1.4+smoothstep(.35,.0,d)*2.),1.)*A*k;}' });
    const p = new THREE.Points(g, mat); p.frustumCulled = false; p.renderOrder = 4; this.scene.add(p); every(() => { if (!p.visible) return true; for (let i = 0; i < n; i++) { al[i] = place(i, clock.t, v); v.toArray(pos, i * 3); } g.attributes.position.needsUpdate = g.attributes.al.needsUpdate = true; return true; }); return p;
  }
  fireflies() { const { w, d } = this.board, seed = Array.from({ length: 46 }, (_, i) => [((i * 7.31) % 1 + (i * .618) % 1) % 1 * w, (i * .7548) % 1 * d, i]); this.flies = this.points(46, '#d9ff7a', .085, (i, t, v) => { const [x, y, s] = seed[i], a = x + Math.sin(t * .23 + s) * 1.1, b = y + Math.cos(t * .19 + s * 2) * 1.1; v.copy(this.point(a, b, .55 + .35 * Math.sin(t * .6 + s * 3))); return Math.max(0, Math.sin(t * 1.1 + s * 5)) ** 2; }); }
  dust() { const { w, d } = this.board; this.motes = this.points(60, '#fff3c4', .045, (i, t, v) => { const a = (i * .618 % 1) * w - w / 2, b = (i * .7548 % 1) * d - d / 2; v.set(a + Math.sin(t * .2 + i) * .7, 1 + (i * .437 % 1) * 2.6 + Math.sin(t * .3 + i * 2) * .3, b + Math.cos(t * .17 + i) * .7); return .30 + .25 * Math.sin(t + i); }); }

  setTime(night) {
    const L = this.look = night ? LOOK.night : LOOK.day; this.night = night; this.sun.color.set(L.sun); this.sun.intensity = L.sunE; this.sun.position.set(...L.sunAt); this.hemi.color.set(L.up); this.hemi.groundColor.set(L.down); this.hemi.intensity = L.hemi; this.scene.environmentIntensity = L.env; this.bloom.strength = L.bloom; this.renderer.toneMappingExposure = L.expo;
    if (this.uWater) { this.uWater.a.value.set(L.water[0]); this.uWater.b.value.set(L.water[1]); if (this.campAt) this.uWater.glow.value.set(this.campAt.x, this.campAt.z, 0, night ? 3 : 0); } if (this.flies) { this.flies.visible = night; this.motes.visible = !night; } for (const r of this.rims) r.value = L.rim;
    const g = this.skyCanvas.getContext('2d'), G = g.createLinearGradient(0, 0, 0, 512); L.sky.forEach((c, i) => G.addColorStop(i / 2, c)); g.fillStyle = G; g.fillRect(0, 0, 512, 512);
    if (night) for (let i = 0; i < 90; i++) { g.globalAlpha = .25 + (i * .37 % 1) * .6; g.fillStyle = '#fff'; g.beginPath(); g.arc(i * 191.7 % 512, i * 83.3 % 300, .45 + (i * .61 % 1) * .6, 0, 7); g.fill(); } g.globalAlpha = 1; this.sky.needsUpdate = true;
  }
  // ---- camera
  turn(dir) { this.view.yawTo += dir * Math.PI / 2; }
  zoom(f) { this.view.distTo = Math.min(34, Math.max(5.5, this.view.distTo * f)); }
  pan(dx, dy) { const v = this.view, k = v.dist * .00125 * (700 / Math.max(this.h, 400)), c = Math.cos(v.yaw), s = Math.sin(v.yaw); dy *= 1.35; v.to.x -= (dx * c + dy * s) * k; v.to.z -= (dy * c - dx * s) * k; v.at.copy(v.to); this.keep(); }
  keep() { const { w, d } = this.board, t = this.view.to; t.x = Math.min(w / 2 - 1, Math.max(1 - w / 2, t.x)); t.z = Math.min(d / 2 - 1, Math.max(1 - d / 2, t.z)); }
  lookAt(points, room = 1) {   // moves the camera so that all these points are in view
    const c = new THREE.Vector3(); points.forEach(p => c.add(p)); c.divideScalar(points.length); this.view.to.copy(c); this.keep(); let r = 1.5; const v = this.view, a = this.aspect || 1, cs = Math.cos(v.yawTo), sn = Math.sin(v.yawTo);
    for (const p of points) { const dx = p.x - c.x, dz = p.z - c.z; r = Math.max(r, (Math.abs(dx * cs - dz * sn) + 1.1) / a, Math.abs(dz * cs + dx * sn) * .8 + 1.3); } v.distTo = Math.min(30, Math.max(8, r * room / Math.tan(14 * Math.PI / 180)));
  }
  size(w, h, pad) {
    this.w = w; this.h = h; Object.assign(this.pad, pad); const free = h - this.pad.bottom - this.pad.top; this.aspect = w / free; this.camera.fov = 28 * Math.min(h / free, 1.9); this.camera.aspect = w / h; this.camera.setViewOffset(w, h, 0, (this.pad.bottom - this.pad.top) / 2, w, h);
    this.renderer.setPixelRatio(this.scale); this.renderer.setSize(w, h, false); this.composer.setPixelRatio(this.scale); this.composer.setSize(w, h); if (this.uH) this.uH.value = h * this.scale / (2 * Math.tan(this.camera.fov * Math.PI / 360)); else this.uH = { value: h };
  }
  screen(p) { const v = p.clone().project(this.camera); return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h }; }
  pick(x, y) {   // ground point under a finger, in squares
    const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(x / this.w * 2 - 1, 1 - y / this.h * 2), this.camera); const o = ray.ray.origin, q = ray.ray.direction, { w, d } = this.board; let prev = null;
    for (let s = 2; s < 90; s += .06) { const a = o.x + q.x * s + w / 2, b = o.z + q.z * s + d / 2, h = o.y + q.y * s; if (a < 0 || b < 0 || a >= w || b >= d) { if (h < -1.2) break; continue; } if (h <= this.board.height(a, b)) return { x: a, y: b }; prev = a; } return null;
  }
  // trees between the camera and a figure turn see-through
  clear(figures) {
    const c = this.camera.position, a = new THREE.Vector3(), b = new THREE.Vector3();
    for (const t of this.trees) { let hide = false; for (const f of figures) { a.copy(f).setY(f.y + .6).sub(c); const L = a.length(); a.divideScalar(L); b.copy(t.at).setY(t.at.y + t.h * .55).sub(c); const s = b.dot(a); if (s < L - .2) { b.addScaledVector(a, -s); if (Math.hypot(b.x, b.z) < t.r + .25 && Math.abs(b.y) < t.h * .62) { hide = true; break; } } } const to = hide ? .22 : 1; if (Math.abs(t.seen - to) > .01) { t.seen += (to - t.seen) * Math.min(1, clock.dt * 7); if (Math.abs(t.seen - to) < .02) t.seen = to; for (const m of t.mats) { m.transparent = t.seen < 1; m.opacity = t.seen; } } }
  }
  frame(dt) {
    clock.dt = dt; clock.t += dt; uTime.value = clock.t; for (const j of [...clock.jobs]) { j.age += dt; if (j.fn(dt, j.age) === false) clock.jobs.delete(j); }
    const v = this.view, k = 1 - Math.exp(-dt * 6); v.yaw += (v.yawTo - v.yaw) * k; v.dist += (v.distTo - v.dist) * k; v.at.lerp(v.to, k); const p = v.pitch, c = this.camera; c.position.set(v.at.x + Math.sin(v.yaw) * Math.cos(p) * v.dist, v.at.y + Math.sin(p) * v.dist + .5, v.at.z + Math.cos(v.yaw) * Math.cos(p) * v.dist); c.lookAt(v.at.x, v.at.y + .5, v.at.z);
    if (this.shake > .001 && !calm.matches) { const s = this.shake; c.position.x += Math.sin(clock.t * 61) * s; c.position.y += Math.sin(clock.t * 53 + 1) * s; } this.shake *= Math.exp(-dt * 5); if (!this.quiet) this.composer.render(dt);
  }
}
