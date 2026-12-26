// Turns the Blender figures into pixel art, live and from any camera angle:
// each figure is drawn into its own cell, cleaned up like a hand-made sprite, and stood on the map as a flat card.
import * as THREE from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

const PPU = 80, SPAN = 3, CELL = PPU * SPAN, COLS = 4, MID = .78, FPS = 15;   // PPU = pixels per square
const FLOAT = { type: THREE.HalfFloatType };
const CLEAN = `uniform sampler2D t,dz;uniform vec2 res;uniform float steps,near;
  vec4 px(vec2 c){vec4 s=vec4(0.);for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec4 q=texture2D(t,(c*2.+vec2(float(i),float(j))+.5)/(res*2.));s+=vec4(min(q.rgb,vec3(6.))*q.a,q.a);}return vec4(s.rgb/max(s.a,.01),s.a*.25);}
  float dp(vec2 c){float m=1.;for(int j=0;j<2;j++)for(int i=0;i<2;i++)m=min(m,texture2D(dz,(c*2.+vec2(float(i),float(j))+.5)/(res*2.)).r);return m;}
  float bay(vec2 p){p=mod(floor(p),4.);float a=mod(p.x+p.y*2.,4.),b=mod(p.x*3.+p.y,4.);return (a*4.+b+.5)/16.-.5;}
  void main(){vec2 c=floor(gl_FragCoord.xy);vec4 o=px(c);vec4 a=px(c+vec2(1,0)),b=px(c-vec2(1,0)),d=px(c+vec2(0,1)),e=px(c-vec2(0,1));
    if(o.a>=.5){
      vec3 over=min(max(o.rgb-1.,0.),vec3(.45));vec3 g=pow(clamp(o.rgb,0.,1.),vec3(1./2.2));float l=dot(g,vec3(.3,.59,.11));
      vec3 blur=pow(clamp((a.rgb*a.a+b.rgb*b.a+d.rgb*d.a+e.rgb*e.a)/max(a.a+b.a+d.a+e.a,.01),0.,1.),vec3(1./2.2));g+=(g-blur)*.95;                       // crisper details
      g=mix(vec3(l),g,1.10);g=(g-.5)*1.24+.50;
      float q=max(max(g.r,max(g.g,g.b)),.02);float k=(floor(q*steps+bay(c)*.42)+.5)/steps;g*=k/q;                                                      // a small set of colour steps
      g=mix(g,g*vec3(.86,.84,1.12),(1.-smoothstep(.10,.55,k))*.7);g=mix(g,g*vec3(1.05,1.01,.92),smoothstep(.65,1.,k));                                  // cool shadows, warm lights
      float z=dp(c),n=max(max(z-dp(c+vec2(1,0)),z-dp(c-vec2(1,0))),max(z-dp(c+vec2(0,1)),z-dp(c-vec2(0,1))));g*=mix(1.,.52,smoothstep(near,near*1.6,n)); // drawn lines inside the figure
      gl_FragColor=vec4(pow(clamp(g,0.,1.),vec3(2.2))+over*.8,1.);}
    else{float m=max(max(a.a,b.a),max(d.a,e.a));if(m>=.5){vec3 s=(a.rgb*a.a+b.rgb*b.a+d.rgb*d.a+e.rgb*e.a)/(a.a+b.a+d.a+e.a);gl_FragColor=vec4(min(s,vec3(1.))*.10+vec3(.006,.004,.010),1.);}else gl_FragColor=vec4(0.);}}`;

export class Sprites {
  constructor(world, rows = 2) {
    this.w = world; this.list = []; this.t = 0; this.last = -1; this.dir = new THREE.Vector3(); this.stage = new THREE.Scene(); this.holder = new THREE.Group(); this.stage.add(this.holder); this.cam = new THREE.OrthographicCamera(-SPAN / 2, SPAN / 2, SPAN / 2, -SPAN / 2, .5, 12.5);
    this.key = new THREE.DirectionalLight('#fff3e2', 3.0); this.back = new THREE.DirectionalLight('#a9c4ff', 1.1); this.stage.add(this.key, this.key.target, this.back, this.back.target, new THREE.HemisphereLight('#cfd8ff', '#6d5c68', 1.05)); this.stage.environment = world.scene.environment; this.stage.environmentIntensity = .35;
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, dz: { value: null }, res: { value: new THREE.Vector2() }, steps: { value: 14 }, near: { value: .0075 } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: CLEAN })); this.quad.frustumCulled = false; this.flat = new THREE.Scene(); this.flat.add(this.quad);
    this.map = { value: null }; this.grid = new THREE.Vector2(); this.sheet(rows); this.caster = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  }
  target(w, h) { return { big: new THREE.WebGLRenderTarget(w * 2, h * 2, { ...FLOAT, samples: 4, magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(w * 2, h * 2) }), small: new THREE.WebGLRenderTarget(w, h, { ...FLOAT, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter }) }; }
  sheet(rows) { this.rows = rows; this.rt?.big.dispose(); this.rt?.small.dispose(); this.rt = this.target(CELL * COLS, CELL * rows); this.map.value = this.rt.small.texture; this.grid.set(COLS, rows); this.last = -1; }

  add(f) {
    const slot = [...Array(64).keys()].find(i => !this.list.some(g => g.slot === i)); f.slot = slot; while (slot >= COLS * this.rows) this.sheet(this.rows + 1);
    const geo = new THREE.PlaneGeometry(SPAN, SPAN, 1, 16), mat = new THREE.MeshStandardMaterial({ roughness: 1, alphaTest: .5, map: this.rt.small.texture }), u = f.uCard = { at: { value: f.root.position }, cr: { value: new THREE.Vector3() }, cu: { value: new THREE.Vector3() }, cf: { value: new THREE.Vector3() }, pit: { value: new THREE.Vector2() }, slot: { value: new THREE.Vector2() }, grid: { value: this.grid }, sheet: this.map, sunD: { value: this.w.sunDir }, self: this.w.uSelf, seeN: { value: new THREE.Vector3(0, 1, 0) } };
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, u); s.vertexShader = 'uniform vec3 at,cr,cu,cf,sunD,seeN;uniform vec2 pit,slot,grid;varying vec2 vS;\n' + s.vertexShader.replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n transformedNormal=normalize((viewMatrix*vec4(seeN,0.)).xyz);').replace('#include <begin_vertex>', `vS=(uv+slot)/grid; vec3 transformed=at+vec3(0.,${MID},0.)+cr*position.x+cu*position.y;`)
        // the card leans with the camera, but its depth is that of a figure standing upright on the ground
        .replace('#include <project_vertex>', `#include <project_vertex>\n float sl=min(-position.y*pit.x/pit.y,(${MID}+position.y*pit.y)/max(pit.x,.05));sl=clamp(sl,-2.,2.)-.22; vec4 dq=projectionMatrix*viewMatrix*vec4(transformed+cf*sl,1.); gl_Position.z=dq.z/dq.w*gl_Position.w;`)
        .replace('#include <shadowmap_vertex>', `worldPosition=vec4(at+vec3(0.,.8,0.)+sunD*.75,1.);\n#include <shadowmap_vertex>`);
      s.fragmentShader = 'uniform sampler2D sheet;uniform vec2 grid;uniform float self;varying vec2 vS;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec2 rs=grid*${CELL.toFixed(1)},tp=vS*rs,fw=max(fwidth(tp),vec2(1e-4)),ip=floor(tp+.5);vec4 T=texture2D(sheet,(ip+clamp((tp-ip)/fw,-.5,.5))/rs); T.rgb/=max(T.a,.01); diffuseColor=vec4(min(T.rgb,vec3(1.)),T.a);`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec3 L=reflectedLight.directDiffuse/max(T.rgb,vec3(.02))*3.1416*.3183; float m=dot(L,vec3(.33)); L=mix(L,vec3(m),.42)*(1.12/(1.+m*.62)); reflectedLight.directDiffuse=L*T.rgb; }   // lamps never bleach a figure`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=T.rgb*self+max(T.rgb-.92,0.)*.9;').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
    }; mat.customProgramCacheKey = () => 'sprite'; const card = f.card = new THREE.Mesh(geo, mat); card.frustumCulled = false; card.receiveShadow = true; card.renderOrder = 0; this.w.scene.add(card); this.list.push(f); this.last = -1; this.point(f);
  }
  remove(f) { this.list = this.list.filter(g => g !== f); f.card.removeFromParent(); f.card.geometry.dispose(); f.card.material.dispose(); }
  point(f) {   // turns the card to the camera
    const u = f.uCard, c = this.w.camera.position, d = u.cf.value.copy(f.root.position); d.y += MID; d.sub(c).normalize(); const p = Math.min(Math.asin(Math.min(1, Math.max(0, -d.y))), 1.40), y = Math.atan2(-d.x, -d.z); f.seen = { p, y }; d.set(-Math.sin(y) * Math.cos(p), -Math.sin(p), -Math.cos(y) * Math.cos(p)); u.cr.value.set(Math.cos(y), 0, -Math.sin(y)); u.cu.value.set(-Math.sin(y) * Math.sin(p), Math.cos(p), -Math.cos(y) * Math.sin(p)); u.pit.value.set(Math.sin(p), Math.cos(p)); u.slot.value.set(f.slot % COLS, Math.floor(f.slot / COLS)); u.seeN.value.set(Math.sin(y) * .55, .83, Math.cos(y) * .55);
  }
  aim(p, y) { const c = this.cam, d = 6; c.position.set(Math.sin(y) * Math.cos(p) * d, MID + Math.sin(p) * d, Math.cos(y) * Math.cos(p) * d); c.lookAt(0, MID, 0); const s = (l, a, b, r) => l.position.set(Math.sin(y + a) * r, b, Math.cos(y + a) * r); s(this.key, -.75, 3.6, 3.4); s(this.back, 2.5, 3, 4); }
  wear(f, paint) { for (const m of f.skins) m.material = paint ? m.userData.paint : this.caster; if (f.shells) for (const s of f.shells) s.visible = paint; }
  frame(dt) {
    this.t += dt; for (const f of this.list) this.point(f); const tick = Math.floor(this.t * FPS), v = this.w.view, turned = Math.abs(v.yaw - (this.yaw ?? 9)) + Math.abs(v.pitch - (this.pit ?? 9)) > .012; if (tick === this.last && !turned) return; this.last = tick; this.yaw = v.yaw; this.pit = v.pitch;
    const r = this.w.renderer, keep = this.begin(this.rt.big), S = CELL * 2, b = this.rt.big; b.scissorTest = true;
    for (const f of this.list) { b.viewport.set(f.slot % COLS * S, Math.floor(f.slot / COLS) * S, S, S); b.scissor.copy(b.viewport); r.setRenderTarget(b); this.aim(f.seen.p, f.seen.y); this.wear(f, true); this.holder.rotation.y = f.root.rotation.y; this.holder.add(f.body); r.render(this.stage, this.cam); f.root.add(f.body); this.wear(f, false); }
    b.scissorTest = false; b.viewport.set(0, 0, S * COLS, S * this.rows); this.end(this.rt, keep, 1);
  }
  begin(big) { const r = this.w.renderer, k = { c: r.getClearColor(new THREE.Color()).clone(), a: r.getClearAlpha(), ac: r.autoClear, sh: r.shadowMap.enabled }; r.setClearColor(0, 0); r.setRenderTarget(big); r.clear(); r.autoClear = false; r.shadowMap.enabled = false; return k; }
  end(rt, k, line) { const r = this.w.renderer, u = this.quad.material.uniforms; u.t.value = rt.big.texture; u.dz.value = rt.big.depthTexture; u.res.value.set(rt.small.width, rt.small.height); u.near.value = .0075 * line; r.setRenderTarget(rt.small); r.clear(); r.render(this.flat, this.cam); r.setRenderTarget(null); r.autoClear = k.ac; r.shadowMap.enabled = k.sh; r.setClearColor(k.c, k.a); }

  // a little pixel portrait for the turn order
  portrait(body, { at, size, yaw = .35, pitch = .08, bg = '#5d7f7a' }) {
    const n = 88, rt = this.target(n, n), k = this.begin(rt.big), r = this.w.renderer, c = this.cam, o = [c.left, c.right, c.top, c.bottom]; Object.assign(c, { left: -size, right: size, top: size, bottom: -size }); c.updateProjectionMatrix(); this.aim(pitch, yaw); c.position.y += at - MID; this.holder.rotation.y = 0; this.holder.add(body); r.render(this.stage, c); body.removeFromParent(); this.end(rt, k, 1);
    [c.left, c.right, c.top, c.bottom] = o; c.updateProjectionMatrix(); const px = new Uint16Array(n * n * 4); r.readRenderTargetPixels(rt.small, 0, 0, n, n, px); rt.big.dispose(); rt.small.dispose(); const out = Object.assign(document.createElement('canvas'), { width: n, height: n }), g = out.getContext('2d'), im = g.createImageData(n, n), B = new THREE.Color(bg);
    const f = v => Math.pow(Math.min(1, Math.max(0, THREE.DataUtils.fromHalfFloat(v))), 1 / 2.2) * 255; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = ((n - 1 - y) * n + x) * 4, q = (y * n + x) * 4, sh = 1.15 - .5 * y / n, on = THREE.DataUtils.fromHalfFloat(px[a + 3]) > .5, b = [B.r, B.g, B.b]; for (let i = 0; i < 3; i++) im.data[q + i] = on ? f(px[a + i]) : Math.pow(b[i], 1 / 2.2) * 255 * sh; im.data[q + 3] = 255; } g.putImageData(im, 0, 0); return out.toDataURL('image/png');
  }
}
// pixel heroes have big heads and small bodies
export const SHAPE = { elf: { head: 1.85, x: 1.10, y: .84 }, goblin: { head: 1.32, x: 1.16, y: 1.1 } };
export function shaped(file, kind) {
  const b = clone(file.scene), s = SHAPE[kind], h = b.getObjectByName('head');
  if (kind === 'elf') { b.updateMatrixWorld(true); const dark = new THREE.MeshBasicMaterial({ color: '#150b1c' }), iris = new THREE.MeshBasicMaterial({ color: '#3f86c9' }), shine = new THREE.MeshBasicMaterial({ color: '#ffffff' }), at = (m, w, t, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, t, .010), m); q.position.set(x, y, z); b.add(q); q.updateMatrixWorld(true); h.attach(q); q.userData.eye = true; }; for (const k of [-1, 1]) { at(dark, .027, .036, k * .037, 1.172, .097); at(iris, .015, .016, k * .036, 1.163, .103); at(shine, .009, .010, k * .036 - .005, 1.180, .106); } }
  h.scale.setScalar(s.head); b.scale.multiply(new THREE.Vector3(s.x, s.y, s.x)); return b;
}
export const moves = file => file.animations.map(c => { const k = c.clone(); k.tracks = k.tracks.filter(t => !(t.name.endsWith('.scale'))); return k; });
