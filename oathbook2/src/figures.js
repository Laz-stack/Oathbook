// Figures on the map: they stand, walk, attack, cast, get hit and fall.
import * as THREE from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { every, wait, uTime, NOISE } from './world.js';

const LOOPS = new Set(['idle', 'walk']);
export class Figure {
  constructor(world, file, { tint, size = 1, ring = '#fff', offset = 0 } = {}) {
    this.world = world; this.root = new THREE.Group(); this.body = clone(file.scene); this.body.scale.multiplyScalar(size); this.root.add(this.body); world.scene.add(this.root); this.mats = []; this.skins = []; this.size = size;
    this.body.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.material = o.material.clone(); if (tint && o.material.name === 'skin') o.material.color.set(tint); this.rim(o.material); this.mats.push(o.material); this.skins.push(o); });
    this.mixer = new THREE.AnimationMixer(this.body); this.act = {}; for (const c of file.animations) this.act[c.name] = this.mixer.clipAction(c); this.now = null; this.play('idle'); this.mixer.update(offset);
    const ringMesh = this.ring = new THREE.Mesh(new THREE.RingGeometry(.36, .43, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: ring, transparent: true, opacity: .9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); ringMesh.position.y = .045; ringMesh.renderOrder = 2; this.root.add(ringMesh);
    this.stop = every(dt => { this.mixer.update(dt); return true; }); this.stride = 1;
  }
  rim(m) {   // a thin light edge, so figures stay readable at night
    const u = { value: .5 }, burn = this.burn ??= { value: 0 }; this.world.rims.push(u); m.onBeforeCompile = s => { s.uniforms.uRim = u; s.uniforms.uBurn = burn; s.fragmentShader = 'uniform float uRim,uBurn;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=mix(1.,.22,uBurn);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float rimF=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.); totalEmissiveRadiance+=vec3(.55,.68,1.)*rimF*uRim*smoothstep(-.3,.7,normal.y)+diffuseColor.rgb*uRim*.20;'); }; m.customProgramCacheKey = () => 'figure';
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
  async walk(steps, onStep) {
    if (steps.length < 2) return; this.play('walk', { speed: 1.25 }); const w = this.world;
    for (let i = 1; i < steps.length; i++) { const a = w.spot(steps[i - 1]), b = w.spot(steps[i]), up = Math.abs(b.y - a.y), T = Math.hypot(b.x - a.x, b.z - a.z) * .30 + (up > .5 ? .35 : 0), fx = a.x + w.board.w / 2, fy = a.z + w.board.d / 2, dx = b.x - a.x, dz = b.z - a.z; this.face(b, .14);
      await new Promise(done => every((dt, age) => { const k = Math.min(age / T, 1), g = w.board.height(fx + dx * k, fy + dz * k); this.at.set(a.x + dx * k, up > .5 ? THREE.MathUtils.lerp(a.y, b.y, k) + Math.sin(k * Math.PI) * .45 : g, a.z + dz * k); if (k === 1) { done(); return false; } return true; })); this.square = steps[i]; onStep?.(steps[i]); }
    this.play('idle', { fade: .2 });
  }
  flash(color = '#ff5533') { const c = new THREE.Color(color); every((dt, age) => { const k = Math.max(0, 1 - age / .3); for (const m of this.mats) if (m.name !== 'glow') { m.emissive.copy(c); m.emissiveIntensity = k * .8; } return k > 0; }); }
  char(to = 1) { const from = this.burn.value; every((dt, age) => { this.burn.value = from + (to - from) * Math.min(age / .5, 1); return age < .5; }); }
  // Mage Armor: a thin shining skin around the figure that stays
  shell() {
    if (this.shellMat) return; const u = this.shellMat = { on: { value: 0 }, sweep: { value: -1 }, uTime, y0: { value: 0 } }; this.shells = [];
    for (const s of this.skins) {
      const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
        sh.vertexShader = 'varying vec3 vN,vV,vP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <defaultnormal_vertex>\n#include <begin_vertex>').replace('#include <project_vertex>', '#include <project_vertex>\n vN=normalize(transformedNormal); mvPosition.xyz+=vN*.022; vV=-mvPosition.xyz; vP=(modelMatrix*vec4(transformed,1.)).xyz; gl_Position=projectionMatrix*mvPosition;').replace(/#if defined \( USE_ENVMAP \) \|\| defined \( USE_SKINNING \)[\s\S]*?#endif/, '');
        sh.fragmentShader = `varying vec3 vN,vV,vP; uniform float on,sweep,uTime,y0; ${NOISE}\n` + sh.fragmentShader.replace('#include <opaque_fragment>', `float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.2); float h=vP.y-y0; float band=exp(-pow((h-sweep)*7.,2.)); float slow=exp(-pow((fract(h*.55-uTime*.22)-.5)*9.,2.)); float n=vnoise(vP*9.+uTime*.6);
          float a=(f*(.85+.5*n)+slow*.20*(.4+f))*on+band*1.8; gl_FragColor=vec4(mix(vec3(.25,.55,1.),vec3(.62,.92,1.),f)*a*1.25,1.);`); }; m.customProgramCacheKey = () => 'shell';
      const c = new THREE.SkinnedMesh(s.geometry, m); c.bind(s.skeleton, s.bindMatrix); c.position.copy(s.position); c.quaternion.copy(s.quaternion); c.scale.copy(s.scale); c.frustumCulled = false; c.renderOrder = 5; s.parent.add(c); this.shells.push(c);
    }
    every(() => { u.y0.value = this.at.y; return !!this.shellMat; });
  }
  unshell() { this.shells?.forEach(s => s.removeFromParent()); this.shells = this.shellMat = null; }
  remove() { this.stop(); this.root.removeFromParent(); this.unshell(); this.world.rims.length = 0; }
}
// little round portraits for the turn order, made from the same models
export function portrait(world, file, { eye, look, tint, fov = 22 }) {
  const r = world.renderer, s = new THREE.Scene(), b = clone(file.scene), cam = new THREE.PerspectiveCamera(fov, 1, .1, 10), out = Object.assign(document.createElement('canvas'), { width: 192, height: 192 }); s.environment = world.scene.environment; s.environmentIntensity = .5; b.traverse(o => { if (o.isMesh) { o.frustumCulled = false; if (tint && o.material.name === 'skin') { o.material = o.material.clone(); o.material.color.set(tint); } } });
  const mix = new THREE.AnimationMixer(b); mix.clipAction(file.animations.find(a => a.name === 'idle')).play(); mix.update(.1); const sun = new THREE.DirectionalLight('#fff3e0', 3); sun.position.set(-1, 2, 3); s.add(b, sun, new THREE.HemisphereLight('#dff', '#665', 1.4)); s.background = new THREE.Color('#cfe6dc'); cam.position.set(...eye); cam.lookAt(...look);
  const rt = new THREE.WebGLRenderTarget(192, 192, { samples: 4, colorSpace: THREE.SRGBColorSpace }), px = new Uint8Array(192 * 192 * 4); r.setRenderTarget(rt); r.render(s, cam); r.readRenderTargetPixels(rt, 0, 0, 192, 192, px); r.setRenderTarget(null); rt.dispose();
  const g = out.getContext('2d'), im = g.createImageData(192, 192); for (let y = 0; y < 192; y++) for (let x = 0; x < 192; x++) { const a = ((191 - y) * 192 + x) * 4, q = (y * 192 + x) * 4; for (let c = 0; c < 3; c++) im.data[q + c] = px[a + c]; im.data[q + 3] = 255; } g.putImageData(im, 0, 0); return out.toDataURL('image/png');
}
