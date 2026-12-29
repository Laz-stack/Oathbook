// Light that bounces. The place becomes a coarse 3D grid of coloured blocks; some thousand points in the air look around in it,
// and keep how much light of which colour reaches them from which side. Ground, walls, leaves and figures read their soft light there.
//   still: sky, sun and lamps, worked out when a place opens or the hour changes. live: the light of spells, again and again while they burn
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { pace } from '../pace.js';

const CELL = .4, GAP = .8, EDGE = 5, LOW = -1.8, TOP = 5.4, LAMPS = 9;
// what every surface needs to read the light. One picture holds it: slices of the air next to each other, red, green and blue below each other
export const uGI = { giT: { value: null }, giO: { value: new THREE.Vector3() }, giN: { value: new THREE.Vector4(1, 1, 1, 1) }, giR: { value: new THREE.Vector2(1, 1) }, giG: { value: GAP }, giF: { value: new THREE.Color() }, giL: { value: new THREE.Vector3() }, giC: { value: new THREE.Color() } };
export const GI = `uniform sampler2D giT;uniform vec3 giO;uniform vec4 giN;uniform vec2 giR;uniform float giG;
vec4 giOne(vec2 u,float y,float c){vec2 t=vec2(mod(y,giN.w),floor(y/giN.w));return texture2D(giT,vec2((t.x*giN.x+u.x)/giR.x,(t.y*giN.z+u.y)/giR.y+c/3.));}
vec3 giAt(vec3 P,vec3 N){vec3 g=clamp((P+N*giG*.55-giO)/giG,vec3(0.),giN.xyz-1.);float y=min(floor(g.y),giN.y-2.),f=g.y-y;f=f*f*(3.-2.*f);vec2 u=g.xz+.5;vec4 n=vec4(1.,N*1.8);vec3 o;
  o.r=dot(mix(giOne(u,y,0.),giOne(u,y+1.,0.),f),n);o.g=dot(mix(giOne(u,y,1.),giOne(u,y+1.,1.),f),n);o.b=dot(mix(giOne(u,y,2.),giOne(u,y+1.,2.),f),n);return max(o,vec3(0.))*3.14159;}
vec3 giMix(vec3 P,vec3 N,vec3 far){vec2 q=(P.xz-giO.xz)/giG,e=min(q,giN.xz-1.-q);float k=smoothstep(0.,3.,min(e.x,e.y));return k<=0.?far:mix(far,giAt(P,N),k);}
`;
const HEMI = 'irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );';
// the soft light of a surface: what = its place in the world, or 'v' when the corners of a card have read it already
export const soft = (s, chunk, what) => { Object.assign(s.uniforms, uGI); return chunk.replace(HEMI, what === 'v' ? 'irradiance+=mix(getHemisphereLightIrradiance(hemisphereLights[i],geometryNormal),vGI.rgb,vGI.a);' : `vec3 gl4=giMix(${what},normalize((vec4(geometryNormal,0.)*viewMatrix).xyz),getHemisphereLightIrradiance(hemisphereLights[i],geometryNormal));${what === 'vGP' ? 'gl4+=giF*max(0.,1.-dot(gl4,vec3(.33))/max(.01,dot(giF,vec3(.33))));' : ''}irradiance+=gl4;`); };   // figures never sink into the dark

const lin = v => (v /= 255, v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), means = new Map();
export function mean(t, holes) { if (means.has(t)) return means.get(t); let d = t.image.data; if (!d && t.image.getContext) d = t.image.getContext('2d').getImageData(0, 0, t.image.width, t.image.height).data; const m = [0, 0, 0]; let n = 0; if (d) for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; if (holes && a < .5) continue; const k = holes ? 1 : (.72 + .32 * a) * .98; n++; for (let j = 0; j < 3; j++) m[j] += lin(d[i + j]) * k; } const o = m.map(v => v / Math.max(1, n)); means.set(t, o); return o; }

const VS = 'void main(){gl_Position=vec4(position.xy,0.,1.);}', HEAD = `precision highp sampler3D;uniform sampler3D vC,vN;uniform vec3 vO,vS;uniform float cell;
  vec4 vox(vec3 p){ivec3 i=ivec3(floor(p));return any(lessThan(p,vec3(0.)))||any(greaterThanEqual(p,vS))?vec4(0.):texelFetch(vC,i,0);}
  float way(vec3 p,vec3 d,float far){float T=1.,t=.6;for(int i=0;i<44;i++){if(t>=far)break;vec3 q=p+d*t;if(any(lessThan(q,vec3(0.)))||any(greaterThanEqual(q,vS)))break;T*=1.-texelFetch(vC,ivec3(q),0).a;if(T<.03)return 0.;t+=1.;}return T;}`;

export class Bounce {
  static can(r) { const g = r.getContext(); return !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float')) && g.getParameter(g.MAX_DRAW_BUFFERS) > 2; }
  // with real soft light the even light of before is no longer needed: shade may be shade, lamps make warm pools, the low sun throws long shadows
  static look(L, inside, night, theme) {
    const rock = ['cave', 'under', 'seacave'].includes(theme), T = Bounce.tune = {
      ...(rock ? { sky: .10, sun: .3, lamp: 2.6, wide: 1.6, gain: 3.2, haze: .38, fog: .5 } : inside ? { sky: .30, sun: .55, lamp: 1.05, wide: 1.35, gain: 1.7, haze: .55, fog: .8 } : { sky: night ? .85 : .8, sun: 1.25, lamp: 1.35, wide: 1.25, gain: 1.45, haze: .9, fog: .9 }),
      low: inside ? 1 : night ? .8 : .72, back: inside ? 0 : night ? -3 : -6, shade: .55, occ: 1.45, cool: inside || night ? 0 : .45, patch: inside ? 0 : .5, blaze: 4, spell: rock ? 2 : 1, fig: 1.3, lava: 1, ...(theme === 'volcano' ? { sky: .8, lava: 5, cool: 0, shade: .8 } : theme === 'swamp' ? { sky: .85 } : {}), ...globalThis.giTune }; uGI.giF.value.set(L.up).lerp(new THREE.Color('#fff'), .35).multiplyScalar(L.hemi * T.fig); L.hemi *= T.sky; L.air *= T.haze / T.lamp; L.mist = [L.mist[0], L.mist[1] * T.fog, L.mist[2]]; L.sunE *= T.sun; L.sunAt = [L.sunAt[0], L.sunAt[1] * T.low, L.sunAt[2] + T.back]; L.lamp *= T.lamp; L.camp *= T.lamp; L.shade = L.shade.map(v => v * T.shade); L.occ *= T.occ; L.dapple = Math.max(L.dapple, T.patch); if (T.cool) L.up = '#' + new THREE.Color(L.up).lerp(new THREE.Color('#4f78ff'), T.cool).getHexString(); }
  constructor(world) {
    this.w = world; const { w, d } = world.board, v = this.v = [Math.ceil((w + 2 * EDGE) / CELL), Math.ceil((TOP - LOW) / CELL), Math.ceil((d + 2 * EDGE) / CELL)], o = this.o = [-w / 2 - EDGE, LOW, -d / 2 - EDGE];
    this.blocks(); const vc = Math.ceil(Math.sqrt(v[1] * v[2] / v[0])), vr = Math.ceil(v[1] / vc), n = this.n = [Math.ceil(v[0] * CELL / GAP) + 1, Math.ceil(v[1] * CELL / GAP), Math.ceil(v[2] * CELL / GAP) + 1], nc = Math.ceil(Math.sqrt(n[1])), nr = Math.ceil(n[1] / nc), rt = (a, b, count = 1, f = THREE.NearestFilter) => new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false, count, minFilter: f, magFilter: f, generateMipmaps: false });
    this.lit = rt(v[0] * vc, v[2] * vr); this.still = rt(n[0] * nc, n[2] * nr, 3); this.live = rt(n[0] * nc, n[2] * nr, 3); this.all = rt(n[0] * nc, n[2] * nr * 3, 1, THREE.LinearFilter);
    uGI.giO.value.set(o[0], LOW + GAP * .5, o[2]); uGI.giN.value.set(...n, nc); uGI.giR.value.set(n[0] * nc, n[2] * nr * 3); uGI.giT.value = this.all.texture;
    const V3 = a => ({ value: new THREE.Vector3(...a) }), list = f => ({ value: Array.from({ length: LAMPS }, f) }), base = { vC: { value: this.col }, vN: { value: this.nor }, vO: V3(o), vS: V3(v), cell: { value: CELL }, vL: { value: new THREE.Vector2(vc, vr) } };
    const mat = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms, vertexShader: VS, fragmentShader });
    // step 1: how bright is every block? Sun and lamps with their shadows, and what the air brought there last time
    this.one = mat({ ...base, ...uGI, sunD: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: new THREE.Color() }, lp: list(() => new THREE.Vector4()), lc: list(() => new THREE.Vector4()), again: { value: 0 }, fire: { value: new THREE.Color(0, 0, 0) } }, `${HEAD}${GI}uniform vec2 vL;uniform vec3 sunD,sunC;uniform vec4 lp[${LAMPS}],lc[${LAMPS}];uniform float again;uniform vec3 fire;out vec4 o;
      void main(){ivec2 f=ivec2(gl_FragCoord.xy),s=ivec2(vS.xz),t=f/s;ivec3 q=ivec3(f.x%s.x,t.x+t.y*int(vL.x),f.y%s.y);o=vec4(0.);if(q.y>=int(vS.y))return;vec4 c=texelFetch(vC,q,0);if(c.a<.01)return;
        vec4 n4=texelFetch(vN,q,0);vec3 N=n4.xyz*2.-1.;float l=length(N);N=l>.01?N/l:vec3(0.);l=smoothstep(.15,.7,l);vec3 p=vec3(q)+.5,E=vec3(0.),W=vO+p*cell;
        float k=mix(.5,max(0.,dot(N,sunD)),l);if(k>0.&&dot(sunC,vec3(1.))>0.)E+=sunC*k*way(p+N*1.3*l,sunD,60.);
        for(int i=0;i<${LAMPS};i++){float I=dot(lc[i].rgb,vec3(1.));if(I<=0.)continue;vec3 r=lp[i].xyz-W;float D=length(r);if(D>lp[i].w)continue;r/=D;float a=pow(max(D,.45),-lc[i].w),b=clamp(1.-pow(D/lp[i].w,4.),0.,1.);k=mix(.5,max(0.,dot(N,r)),l);if(k>0.)E+=lc[i].rgb*k*a*b*b*way(p+N*1.3*l,r,D/cell-1.);}
        if(again>0.)E+=giAt(W,N*l)*again;
        o=vec4(c.rgb*c.rgb*E/3.14159+fire*n4.a,c.a);}`);
    // step 2: every point looks around
    const look = rays => mat({ ...base, ...uGI, lit: { value: this.lit.texture }, up: { value: new THREE.Color() }, down: { value: new THREE.Color() }, live: { value: 0 }, gain: { value: 1 } }, `#define RAYS ${rays}
      ${HEAD}uniform sampler2D lit;uniform vec2 vL;uniform vec3 giO,up,down;uniform vec4 giN;uniform float giG,live,gain;layout(location=0) out vec4 r;layout(location=1) out vec4 g;layout(location=2) out vec4 b;
      vec4 bright(ivec3 i){int y=i.y,c=int(vL.x);return texelFetch(lit,ivec2(y%c,y/c)*ivec2(vS.xz)+i.xz,0);}
      void main(){r=g=b=vec4(0.);ivec2 f=ivec2(gl_FragCoord.xy),s=ivec2(giN.xz),t=f/s;int y=t.x+t.y*int(giN.w);if(y>=int(giN.y))return;vec3 p=(giO+vec3(f.x%s.x,y,f.y%s.y)*giG-vO)/cell;
        // a point inside a wall or under the ground steps out of it first
        if(vox(p).a>.5){vec3 best=p;bool ok=false;for(int k=1;k<9&&!ok;k++){float q=float(k)*.75;vec3 T[5]=vec3[5](vec3(0,q,0),vec3(q,0,0),vec3(-q,0,0),vec3(0,0,q),vec3(0,0,-q));for(int j=0;j<5;j++)if(vox(p+T[j]).a<.3){best=p+T[j];ok=true;break;}}p=best;}
        for(int i=0;i<RAYS;i++){float z=1.-(float(i)+.5)/float(RAYS)*2.,a=float(i)*2.39996323,q=sqrt(1.-z*z);vec3 d=vec3(cos(a)*q,z,sin(a)*q),L=vec3(0.);float T=1.,m=.7;
          for(int j=0;j<40;j++){vec3 w=p+d*m;if(any(lessThan(w,vec3(0.)))||any(greaterThanEqual(w,vS)))break;ivec3 e=ivec3(w);float al=texelFetch(vC,e,0).a;if(al>.02){vec3 N=texelFetch(vN,e,0).xyz*2.-1.;float l=length(N),k=l>.01?mix(1.,smoothstep(-.35,.15,dot(N/l,-d)),smoothstep(.15,.7,l)):1.;L+=T*al*k*bright(e).rgb;T*=1.-al;if(T<.03)break;}m+=1.+m*.02;}
          L=max(vec3(0.),mix(vec3(dot(L,vec3(.33))),L,1.25))*gain;if(live<.5)L+=T*mix(down,up,d.y*.5+.5);vec4 h=vec4(1.,d);r+=h*L.r;g+=h*L.g;b+=h*L.b;}
        r/=float(RAYS);g/=float(RAYS);b/=float(RAYS);}`); this.two = look(72); this.quick = look(40);
    // step 3: all in one picture
    const T3 = k => Object.fromEntries([0, 1, 2].map(i => [k + i, { value: this[k === 's' ? 'still' : 'live'].textures[i] }])); this.three = mat({ ...T3('s'), ...T3('l'), k: { value: 1 }, on: { value: 0 }, H: { value: n[2] * nr } }, `uniform sampler2D s0,s1,s2,l0,l1,l2;uniform float k,on;uniform int H;out vec4 o;void main(){ivec2 f=ivec2(gl_FragCoord.xy);int c=f.y/H;f.y-=c*H;o=(c==0?texelFetch(s0,f,0):c==1?texelFetch(s1,f,0):texelFetch(s2,f,0))*k;if(on>0.)o+=(c==0?texelFetch(l0,f,0):c==1?texelFetch(l1,f,0):texelFetch(l2,f,0))*on;}`);
    this.quad = new FullScreenQuad(); this.age = 9; this.shown = -1;
  }
  // ---- the place in blocks: colour and how full, and where its surface looks
  blocks() {
    const [X, Y, Z] = this.v, [ox, oy, oz] = this.o, n = X * Y * Z, C = new Float32Array(n * 3), N = new Float32Array(n * 3), A = new Float32Array(n), W = new Float32Array(n), hot = new Set(), W0 = this.w, land = W0.land, { w, d } = W0.board, T = land.T, at = (x, y, z) => { const i = Math.floor((x - ox) / CELL), j = Math.floor((y - oy) / CELL), k = Math.floor((z - oz) / CELL); return i < 0 || j < 0 || k < 0 || i >= X || j >= Y || k >= Z ? -1 : (k * Y + j) * X + i; };
    const put = (q, c, a, nx, ny, nz) => { if (q < 0) return; A[q] += a; W[q] += a; for (let i = 0; i < 3; i++) C[q * 3 + i] += c[i] * a; N[q * 3] += nx * a; N[q * 3 + 1] += ny * a; N[q * 3 + 2] += nz * a; };
    // the ground
    const G = land.colours();
    for (let k = 0; k < Z; k++) for (let i = 0; i < X; i++) { const x = ox + (i + .5) * CELL, z = oz + (k + .5) * CELL, bx = x + w / 2, by = z + d / 2, h = land.h(bx, by), e = .25, a = land.h(bx - e, by) - land.h(bx + e, by), b = land.h(bx, by - e) - land.h(bx, by + e), l = Math.hypot(a, 2 * e, b), wet = h < land.waterY - .03, [dirt, pave] = land.earth(bx, by), c = wet ? G[4] : 2 * e / l < .74 ? G[3] : pave > .02 ? G[2] : dirt > 0 ? G[1] : G[0], far = T.in ? Math.max(-bx, -by, bx - w, by - d) : 0, dark = 1 - Math.min(1, Math.max(0, (far - .2) / 2.4)) * .97, col = c.map(v => v * dark), top = wet ? land.waterY : h; for (let j = 0; j < Y; j++) { const f = Math.min(1, (top - oy - j * CELL) / CELL); if (f <= .05) break; const q = (k * Y + j) * X + i; put(q, col, f >= 1 ? 1 : Math.max(.35, f), a / l, wet ? 1 : 2 * e / l, b / l); if (wet && T.lava) hot.add(q); } }
    // everything that stands on it, as many small dots
    const M = W0.map, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), s = CELL * CELL; M.updateMatrixWorld(true);
    M.traverse(m => { const g = m.isMesh && !m.isInstancedMesh && m.material?.userData?.gi; if (!g || !m.visible) return; const P = m.geometry.attributes.position, I = m.geometry.index, t = I ? I.count : P.count, k0 = m.material.color, col = mean(g()).map((v, i) => v * [k0.r, k0.g, k0.b][i]);
      for (let i = 0; i < t; i += 3) { a.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(m.matrixWorld); u.subVectors(b, a); v.subVectors(c, a); const lu = u.length(), lv = v.length(), cr = u.clone().cross(v), ar = cr.length() / 2; if (ar < 1e-6) continue; cr.divideScalar(ar * 2); const k = Math.min(40, Math.max(1, Math.ceil(Math.max(lu, lv) / (CELL * .5)))), cnt = k * (k + 1) / 2, w1 = ar / cnt / s * 1.2;
        for (let p = 0; p < k; p++) for (let q = 0; q < k - p; q++) { const f = (p + .33) / k, h = (q + .33) / k; put(at(a.x + u.x * f + v.x * h - cr.x * .05, a.y + u.y * f + v.y * h - cr.y * .05, a.z + u.z * f + v.z * h - cr.z * .05), col, w1, cr.x, cr.y, cr.z); } } });
    // leaves let some of the light through
    for (const [col, L] of land.greens || []) for (const t of L) put(at(t[0], t[1], t[2]), col, Math.min(.5, t[3] * t[3] / s * .17), t[4] * .3, t[5] * .3, t[6] * .3);
    const px = new Uint8Array(n * 4), nn = new Uint8Array(n * 4); for (let q = 0; q < n; q++) { const k = W[q]; if (!k) { nn[q * 4] = nn[q * 4 + 1] = nn[q * 4 + 2] = 128; continue; } for (let i = 0; i < 3; i++) { px[q * 4 + i] = Math.sqrt(Math.min(1, C[q * 3 + i] / k)) * 255; nn[q * 4 + i] = Math.max(0, Math.min(255, (N[q * 3 + i] / k * .5 + .5) * 255)); } px[q * 4 + 3] = Math.min(1, A[q]) * 255; } for (const q of hot) nn[q * 4 + 3] = 255;
    const tex = p => { const t = new THREE.Data3DTexture(p, X, Y, Z); t.magFilter = t.minFilter = THREE.NearestFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; }; this.col = tex(px); this.nor = tex(nn);
  }
  pass(m, to) { this.quad.material = m; this.w.renderer.setRenderTarget(to); this.quad.render(this.w.renderer); }
  lamps(L) { const U = this.one.uniforms; for (let i = 0; i < LAMPS; i++) { const l = L[i]; if (!l) { U.lc.value[i].set(0, 0, 0, 1); continue; } const [p, c, I, far, dec] = l; U.lp.value[i].set(p.x, p.y, p.z, far); U.lc.value[i].set(c.r * I, c.g * I, c.b * I, dec); } }
  // the still light: when a place opens, and when the hour changes
  bake() {
    const W = this.w, L = W.look, U = this.one.uniforms, r = W.renderer, was = r.getRenderTarget(), Q = this.two.uniforms; U.sunD.value.copy(W.sunDir); U.sunC.value.copy(W.sun.color).multiplyScalar(L.sunE * (1 - .30 * L.dapple)); this.lamps([W.campAt && [W.fireLight.position, W.fireLight.color, L.camp * .9, W.fireLight.distance, W.fireLight.decay], ...W.land.lamps.map(({ l, k }) => [l.position, l.color, L.lamp * k, l.distance, l.decay])].filter(Boolean));
    Q.up.value.copy(W.hemi.color).multiplyScalar(L.hemi / Math.PI); Q.down.value.copy(W.hemi.groundColor).multiplyScalar(L.hemi / Math.PI); Q.live.value = 0; U.fire.value.set(this.w.land.T.lava ? '#ff5a1c' : '#000').multiplyScalar(Bounce.tune.lava); Q.gain.value = Bounce.tune.gain; this.three.uniforms.k.value = 1; this.three.uniforms.on.value = 0;
    for (let i = 0; i < 4; i++) { U.again.value = i ? 1 : 0; this.pass(this.one, this.lit); this.pass(this.two, this.still); this.pass(this.three, this.all); } this.shown = 1; r.setRenderTarget(was);
  }
  // each picture: spells throw their light around, and the big moments darken the rest
  frame(dt) {
    const W = this.w, k = Math.min(3, W.hemi.intensity / Math.max(.01, W.look.hemi)), F = W.flash, A = W.aura, on = F.intensity > .05 || A.intensity > .05, r = W.renderer; uGI.giL.value.copy(F.position); uGI.giC.value.copy(F.color).multiplyScalar(F.intensity * .2); this.age += dt; const T = this.three.uniforms;
    if (on && this.age > 1 / (pace.step < 3 ? 32 : 18)) { this.age = 0; this.one.uniforms.sunC.value.setRGB(0, 0, 0); this.one.uniforms.again.value = 0; this.one.uniforms.fire.value.set(0, 0, 0); this.lamps([[F.position, F.color, F.intensity, F.distance, F.decay], [A.position, A.color, A.intensity, A.distance, A.decay]]); this.quick.uniforms.live.value = 1; this.quick.uniforms.gain.value = Bounce.tune.blaze; this.pass(this.one, this.lit); this.pass(this.quick, this.live); T.on.value = 1; this.shown = -1; } else if (!on && T.on.value) { T.on.value = 0; this.shown = -1; }
    if (Math.abs(this.shown - k) > .004) { this.shown = T.k.value = k; this.pass(this.three, this.all); }
  }
  dispose() { for (const t of [this.lit, this.still, this.live, this.all, this.col, this.nor, this.one, this.two, this.quick, this.three]) t.dispose(); uGI.giT.value = null; }
}
