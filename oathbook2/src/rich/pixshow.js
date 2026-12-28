// Shows the pixel spells (pix.js, pixfx.js) in the 3D battle: two pictures that always face the camera, one behind the figures and one in front of them.
// Every drawn dot is as large as a dot of the figures. So far only for the section "New spell effects" of the model gallery.
import * as THREE from 'three';
import { every, wait } from '../world.js';
import { PPU } from '../sprites.js';
import { Q } from './rich.js';
import { Pix, Stage } from './pix.js';
import { FX, inkOf } from './pixfx.js';

// pose of the caster, kind of sound, colour of the light; good = it helps, nobody is hurt
const HOW = { fire: ['throw', 'fire', '#ff7a2a'], ice: ['push', 'cold', '#7ac4ff'], lightning: ['slam', 'lightning', '#8ab4ff'], thunder: ['slam', 'thunder', '#cfdcff'], poison: ['throw', 'poison', '#a0e040'], radiant: ['pray', 'radiant', '#ffd87a'], death: ['push', 'death', '#a050e0'], force: ['throw', 'force', '#a060ff'], mind: ['push', 'mind', '#ff70d0'], nature: ['slam', 'nature', '#80e060'], heal: ['pray', 'heal', '#80f0a0', 1], shield: ['block', 'force', '#60b0ff', 1], travel: ['pray', 'force', '#c0d4ff', 1] };
export const VERT = 'varying vec2 vUv;varying vec3 P;void main(){vUv=uv;P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}';
// depth: like a body that stands upright where the figure stands (between the two figures: somewhere between), but never below the ground
export const FRAG = `uniform sampler2D map;uniform vec3 fa,fb;uniform vec4 sx;uniform vec2 nf;uniform float hot;varying vec2 vUv;varying vec3 P;void main(){vec4 c=texture2D(map,vec2(vUv.x,1.-vUv.y));if(c.a<.02)discard;
  float k=clamp((vUv.x-sx.x)/(sx.y-sx.x),0.,1.);vec3 q=mix(fa,fb,k),r=normalize(P-cameraPosition),n=normalize(vec3(cameraPosition.x-q.x,0.,cameraPosition.z-q.z));float d=dot(q-cameraPosition,n)/min(dot(r,n),-.05)+sx.z,g=r.y<-.01?(q.y-cameraPosition.y)/r.y-sx.w:1e3;d=max(min(d,g),nf.x*2.);
  float z=-(viewMatrix*vec4(cameraPosition+r*d,1.)).z;gl_FragDepth=clamp(nf.y*(z-nf.x)/(z*(nf.y-nf.x)),0.,1.);gl_FragColor=vec4(c.rgb*hot,c.a);}`;
export class PixShow {
  constructor(battle) { this.b = battle; this.w = battle.world; }
  get busy() { return !!this.on; }
  // f: who casts, t: the target (or f itself), foe: where f looks
  async play(id, f, t, { foe = t } = {}) {
    if (this.on) return; this.on = true; const F = FX[id], [pose, kind, color, good] = HOW[id], w = this.w, b = this.b, cam = w.camera, V = (x, y, z) => new THREE.Vector3(x, y, z), man = x => x.lift + .95 * (x.sheet?.h ? x.sheet.h / 88 : 1) * (x.size || 1);
    if (f !== foe) await f.face(foe.at); const wide = w.aspect > 1; b.cam(good && id !== 'travel' && !wide ? [f, f, foe] : [f, foe], { zoom: (wide ? 14 : 15.5) / w.view.dist, yaw: 0, pitch: .42, fast: 3.4, up: .6 }); await wait(.55); const hand = f.mark(), C = f.at.clone(), T = t.at.clone(), A = hand.clone(), B = V(T.x, T.y + man(t), T.z), d = foe.at.clone().sub(C).setY(0), len = d.length() || 1, dir = d.divideScalar(len);
    // the canvas: large enough for the whole screen while the camera is as far away as now
    const D = () => Math.max(3, Math.min(V().copy(A).applyMatrix4(cam.matrixWorldInverse).z, V().copy(B).applyMatrix4(cam.matrixWorldInverse).z) * -1), far = D() * 1.12, tan = Math.tan(cam.fov * Math.PI / 360) / (cam.zoom || 1), H = Math.min(760, Math.ceil(2 * tan * far * PPU)), W = Math.min(960, Math.ceil(2 * tan * cam.aspect * far * PPU)), pix = new Pix(W, H);
    const cards = pix.planes.map((p, i) => { const map = new THREE.DataTexture(p.out, W, H); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = map.minFilter = THREE.NearestFilter; const m = new THREE.Mesh(this.geo ??= new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, vertexShader: VERT, fragmentShader: FRAG, uniforms: { map: { value: map }, fa: { value: C }, fb: { value: T }, sx: { value: new THREE.Vector4(0, 1, i ? -.75 : .12, i ? .2 : .06) }, nf: { value: new THREE.Vector2(cam.near, cam.far) }, hot: { value: 1.2 } } })); m.frustumCulled = false; m.renderOrder = 20 + i; m.scale.set(W / PPU, H / PPU, 1); m.visible = false; w.scene.add(m); return { m, map, p }; });
    const v = V(), M = new THREE.Matrix4(); let near = far; const see = (x, y, z, o) => { v.set(x, y, z).applyMatrix4(M); const q = Math.max(.4, -v.z), k = near / q * PPU; o[0] = W / 2 + v.x * k; o[1] = H / 2 - v.y * k; o[2] = q; return o; }, { w: bw, d: bd } = w.board, S = new Stage(pix, { see, floor: (x, z) => w.board.height(x + bw / 2, z + bd / 2), A, B, C, F: T, dir, sd: { x: -dir.z, z: dir.x }, len: id === 'travel' || t !== f ? len : 1.4 }, 7 + Math.floor(Math.random() * 1e6)); S.k = 1.6 * Q().bits;
    if (id === 'travel') { const e = foe.at.clone().addScaledVector(dir, -1.25); e.y = S.floor(e.x, e.z); S.to = e; } F.play(S); const sound = s => b.sound.magic?.(kind, s), go = Math.min(S.hit, .84), did = {}, once = (n, at, fn) => { if (S.t >= at && !did[n]) { did[n] = 1; fn(); } };
    const dim = '#' + new THREE.Color(color).multiplyScalar(id === 'fire' ? .6 : .3).getHexString(); w.mood(.8, dim, f.at); sound('gather'); const late = pose === 'push' ? { ice: .3, death: .2, mind: .2 }[id] : 0; if (!late) f.play(pose); if (pose === 'throw') await wait(.12); b.fx.light(A, color, 4, 1); const step = 1 / 30; let left = 0; const o = [0, 0, 0];
    const paint = () => { cam.updateMatrixWorld(); M.copy(cam.matrixWorldInverse); near = D(); S.frame(F.rows, inkOf(F)); const a = see(C.x, C.y, C.z, o)[0] / W, c = see(T.x, T.y, T.z, o)[0] / W, x = Math.abs(c - a) < .02 ? [a - 9, a + 9] : [a, c]; for (const q of cards) { q.m.visible = q.p.any; if (!q.p.any) continue; q.map.needsUpdate = true; q.m.position.copy(cam.position).addScaledVector(cam.getWorldDirection(v), near); q.m.quaternion.copy(cam.quaternion); q.m.material.uniforms.sx.value.x = x[0]; q.m.material.uniforms.sx.value.y = x[1]; } };
    const clean = () => { for (const q of cards) { w.scene.remove(q.m); q.m.material.dispose(); q.map.dispose(); } this.on = false; };
    await new Promise(end => every(dt => {
      if (b.shut) { clean(); end(); return false; } left += dt; if (left < step * .8) return true; if (late) once('pose', late, () => f.play(pose)); if (S.t < go + .06 || ['ice', 'death', 'lightning'].includes(id)) A.lerp(f.mark(), .7); const n = Math.min(4, Math.max(1, Math.round(left / step))), q = left / n; left = 0; for (let i = 0; i < n; i++) S.step(Math.min(q, .05));
      once('go', go, () => { if (go < S.hit) sound('fly'); w.mood(.8, dim, T); }); once('hit', S.hit, () => { sound('hit'); b.fx.light(good ? B : V(B.x, B.y + .4, B.z), color, id === 'fire' ? 20 : good ? 5 : 5, id === 'fire' ? 1 : .6); if (!good) { t.flash(id === 'fire' ? color : '#' + new THREE.Color(color).multiplyScalar(.4).getHexString(), .16); t.hurt(C); w.punch(id === 'fire' || id === 'thunder' ? 1.2 : .6); } else if (id === 'heal') t.flash(color, .6); });
      if (id === 'travel') { once('out', S.out, () => { f.u.goneC.value.set('#a8c0ff'); f.vanish(.16); }); once('in', S.inn, () => { f.root.position.copy(S.to); f.stand(); f.flash('#c0d4ff', .4); sound('hit'); }); }
      paint(); if (S.t < S.end + .3) return true; clean(); end(); return false; }));
    w.mood(0); b.back(); if (b.shut) return; await wait(.5); if (id === 'travel' && !b.shut) { f.u.goneC.value.setRGB(1, .32, .055); f.root.position.copy(C); f.flash('#c0d4ff', .4); }
  }
}
