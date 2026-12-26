// Figures on the map: they stand, walk, attack, cast, get hit and fall.
import * as THREE from 'three';
import { every, wait, uTime, NOISE } from './world.js';
import { shaped, moves } from './sprites.js';

const LOOPS = new Set(['idle', 'walk']);
export class Figure {
  constructor(world, file, kind, { tint, size = 1, ring = '#fff', offset = 0 } = {}) {
    this.world = world; this.root = new THREE.Group(); this.body = shaped(file, kind); this.body.scale.multiplyScalar(size); this.root.add(this.body); world.scene.add(this.root); this.mats = []; this.skins = []; this.size = size;
    this.body.traverse(o => { if (!o.isMesh) return; o.castShadow = !o.userData.eye; o.frustumCulled = false; o.material = o.material.clone(); if (tint && o.material.name === 'skin') o.material.color.set(tint); this.rim(o.material); this.mats.push(o.material); this.skins.push(o); o.userData.paint = o.material; });
    this.mixer = new THREE.AnimationMixer(this.body); this.act = {}; for (const c of moves(file)) this.act[c.name] = this.mixer.clipAction(c); this.now = null; this.play('idle'); this.mixer.update(offset);
    const ringMesh = this.ring = new THREE.Mesh(new THREE.RingGeometry(.40, .445, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: ring, transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); ringMesh.position.y = .045; ringMesh.renderOrder = 2; this.root.add(ringMesh);
    this.stop = every(dt => { this.mixer.update(dt); return true; }); world.sprites.add(this);
  }
  rim(m) {   // a thin light edge, so figures stay readable at night
    const u = { value: .5 }, burn = this.burn ??= { value: 0 }; this.world.rims.push(u); m.onBeforeCompile = s => { s.uniforms.uRim = u; s.uniforms.uBurn = burn; s.fragmentShader = 'uniform float uRim,uBurn;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=mix(1.,.22,uBurn);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float rimF=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.); totalEmissiveRadiance+=vec3(.55,.68,1.)*rimF*uRim*.5*smoothstep(-.3,.7,normal.y);'); }; m.customProgramCacheKey = () => 'figure';
  }
  // plays a movement; for one-time movements the promise ends when it is finished
  play(name, { fade = .16, speed = 1, hold = false } = {}) {
    const a = this.act[name]; if (!a || (LOOPS.has(name) && this.now === a)) return Promise.resolve(); const loop = LOOPS.has(name); a.reset().setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1); a.clampWhenFinished = true; a.timeScale = speed; a.setEffectiveWeight(1); if (this.now && this.now !== a) { a.crossFadeFrom(this.now, fade, false); } a.play(); this.now = a; if (loop) return Promise.resolve();
    return wait(a.getClip().duration / speed).then(() => { if (!hold && this.now === a) this.play('idle', { fade: .25 }); });
  }
  place(square) { this.root.position.copy(this.world.spot(square)); this.square = square; }
  get at() { return this.root.position; }
  mark(name) { const o = this.body.getObjectByName(name); return o ? o.getWorldPosition(new THREE.Vector3()) : this.at.clone().setY(this.at.y + .8); }
  face(p, time = .18) { const to = Math.atan2(p.x - this.at.x, p.z - this.at.z); let from = this.root.rotation.y, d = ((to - from + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; every((dt, age) => { const k = Math.min(age / time, 1); this.root.rotation.y = from + d * k * (2 - k); return k < 1; }); return wait(time); }
  // walks through all squares in one flowing move: rounded corners, steady speed, soft turns
  async walk(steps, onStep) {
    if (steps.length < 2) return; const w = this.world, P = steps.map(q => w.spot(q)), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z) + (Math.abs(P[i].y - P[i - 1].y) > .5 ? .7 : 0));
    const all = L.at(-1), T = all * .29 + .16, seg = s => { let i = 1; while (i < P.length - 1 && s > L[i]) i++; return [i, Math.min(1, Math.max(0, (s - L[i - 1]) / (L[i] - L[i - 1])))]; }, on = s => { const [i, k] = seg(s); return [P[i - 1].x + (P[i].x - P[i - 1].x) * k, P[i - 1].z + (P[i].z - P[i - 1].z) * k]; }, way = s => { const r = Math.min(.42, s, all - s), a = on(s - r), b = on(s + r), c = on(s); return [(a[0] + b[0] + c[0] * 2) / 4, (a[1] + b[1] + c[1] * 2) / 4]; };
    this.face(P[1], .12); this.play('walk', { speed: 1.25 }); let done = 0;
    await new Promise(end => every((dt, age) => {
      const k = Math.min(age / T, 1), e = .12, s = all * (k < e ? k * k / (2 * e) : k > 1 - e ? 1 - e - (1 - k) ** 2 / (2 * e) : k - e / 2) / (1 - e), [x, z] = way(Math.min(all, s)), [i, u] = seg(s), up = Math.abs(P[i].y - P[i - 1].y) > .5; this.at.set(x, up ? THREE.MathUtils.lerp(P[i - 1].y, P[i].y, u) + Math.sin(u * Math.PI) * .45 : w.board.height(x + w.board.w / 2, z + w.board.d / 2), z);
      if (age > .1 && k < 1) { const f = way(Math.min(all, s + .2)), to = Math.atan2(f[0] - x, f[1] - z); if (Math.hypot(f[0] - x, f[1] - z) > .02) { const d = ((to - this.root.rotation.y + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; this.root.rotation.y += d * (1 - Math.exp(-dt * 12)); } }
      while (done < P.length - 1 && s >= L[done + 1] - .02) { done++; this.square = steps[done]; onStep?.(steps[done]); } if (k === 1) { this.at.copy(P.at(-1)); end(); return false; } return true; }));
    this.play('idle', { fade: .2 });
  }
  flash(color = '#ff5533') { const c = new THREE.Color(color); every((dt, age) => { const k = Math.max(0, 1 - age / .3); for (const m of this.mats) if (m.name !== 'glow' && m.emissive) { m.emissive.copy(c); m.emissiveIntensity = k * .8; } return k > 0; }); }
  char(to = 1) { const from = this.burn.value; every((dt, age) => { this.burn.value = from + (to - from) * Math.min(age / .5, 1); return age < .5; }); }
  // Mage Armor: a thin shining skin around the figure that stays
  shell() {
    if (this.shellMat) return; const u = this.shellMat = { on: { value: 0 }, sweep: { value: -1 }, uTime, y0: { value: 0 } }; this.shells = [];
    for (const s of this.skins) { if (!s.isSkinnedMesh) continue;
      const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
        sh.vertexShader = 'varying vec3 vN,vV,vP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <defaultnormal_vertex>\n#include <begin_vertex>').replace('#include <project_vertex>', '#include <project_vertex>\n vN=normalize(transformedNormal); mvPosition.xyz+=vN*.018; vV=-mvPosition.xyz; vP=(modelMatrix*vec4(transformed,1.)).xyz; gl_Position=projectionMatrix*mvPosition;').replace(/#if defined \( USE_ENVMAP \) \|\| defined \( USE_SKINNING \)[\s\S]*?#endif/, '');
        sh.fragmentShader = `varying vec3 vN,vV,vP; uniform float on,sweep,uTime,y0; ${NOISE}\n` + sh.fragmentShader.replace('#include <opaque_fragment>', `float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2); float h=vP.y-y0; float band=exp(-pow((h-sweep)*7.,2.)); float slow=exp(-pow((fract(h*.55-uTime*.22)-.5)*9.,2.)); float n=vnoise(vP*9.+uTime*.6);
          float a=(f*(1.25+.6*n)+slow*.30*(.4+f))*on+band*.55; gl_FragColor=vec4(mix(vec3(.25,.55,1.),vec3(.62,.92,1.),f)*a*1.25,1.);`); }; m.customProgramCacheKey = () => 'shell';
      const c = new THREE.SkinnedMesh(s.geometry, m); c.bind(s.skeleton, s.bindMatrix); c.position.copy(s.position); c.quaternion.copy(s.quaternion); c.scale.copy(s.scale); c.frustumCulled = false; c.renderOrder = 5; c.visible = false; s.parent.add(c); this.shells.push(c);
    }
  }
  unshell() { this.shells?.forEach(s => s.removeFromParent()); this.shells = this.shellMat = null; }
  remove() { this.stop(); this.world.sprites.remove(this); this.root.removeFromParent(); this.unshell(); this.world.rims.length = 0; }
}
// little pixel portraits for the turn order, made from the same models
export function portrait(world, file, kind, { tint, ...view }) {
  const b = shaped(file, kind); b.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (tint && o.material.name === 'skin') { o.material = o.material.clone(); o.material.color.set(tint); } } }); const mix = new THREE.AnimationMixer(b); mix.clipAction(moves(file).find(a => a.name === 'idle')).play(); mix.update(.1); return world.sprites.portrait(b, view);
}
