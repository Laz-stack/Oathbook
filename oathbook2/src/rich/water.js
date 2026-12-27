// Water of the richer look: waves, the mirror picture of what stands at the bank, foam, and rings from feet and drops.
import * as THREE from 'three';
import { PIXNOISE } from '../textures.js';
export const rings = { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 9, 0)) }; let next = 0;
export const drip = (x, z, power = 1) => { rings.value[next = (next + 1) % 8].set(x, z, 0, power); };
export const flow = dt => { for (const r of rings.value) if (r.z < 5) r.z += dt; };
export const more = () => ({ rings, mir: { value: null }, mirM: { value: new THREE.Matrix4() }, mirK: { value: 0 }, sunD: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: new THREE.Color() }, eye: { value: new THREE.Vector3() }, fP: { value: new THREE.Vector3() }, fC: { value: new THREE.Color() }, sky: { value: new THREE.Color() } });
export const FRAG = `varying vec3 w;varying float z;uniform sampler2D depth,mir;uniform mat4 mirM;uniform float uT,mirK;uniform vec3 a,b,c,fogC,sunD,sunC,eye,fP,fC,sky;uniform vec2 fogR;uniform vec4 glow,area,rings[8];${PIXNOISE}
  float hi(vec2 p){vec2 q=vec2(p.x*.707+p.y*.707,p.y*.707-p.x*.707);float n=vn(q*vec2(3.4,1.5)+vec2(0.,-.85)*uT)*.55+vn(q*vec2(8.,3.6)+vec2(.3,-1.6)*uT)*.3+vn(p*13.+vec2(uT*.9,-uT*.6))*.15;for(int i=0;i<8;i++){float t=rings[i].z;if(t<3.){float l=length(p-rings[i].xy);n+=sin((l-t*1.5)*17.)*exp(-abs(l-t*1.5)*5.)*exp(-t*1.4)*rings[i].w*1.1;}}return n;}
  void main(){vec2 p=floor(w.xz*26.)/26.;float D=texture2D(depth,(p+area.xy)/area.zw).r;if(D<.03)discard;float e=.05,h=hi(p),hx=hi(p+vec2(e,0.))-hi(p-vec2(e,0.)),hy=hi(p+vec2(0.,e))-hi(p-vec2(0.,e));vec3 N=normalize(vec3(-hx*.9,1.,-hy*.9));vec3 V=normalize(eye-vec3(p.x,w.y,p.y));
    vec3 o=mix(b*.95,a,smoothstep(0.,.8,D))*(.62+.55*h);float F=pow(1.-max(0.,dot(N,V)),2.2);vec3 R=sky*.55;
    if(mirK>0.){vec4 m=mirM*vec4(w.x,w.y,w.z,1.);vec2 u=m.xy/m.w*.5+.5+N.xz*vec2(.045,.09);vec3 r=texture2D(mir,clamp(u,.002,.998)).rgb;R=mix(R,min(r,vec3(1.))*vec3(.46,.66,.76),mirK);}
    o=mix(o,R,clamp(.16+F*.8,0.,.66));vec3 H=normalize(V+sunD);float s=pow(max(0.,dot(N,H)),90.);s=step(.35,s)*.8+step(.12,s)*.25;o+=sunC*s*.34;vec3 L=fP-w;float ld=dot(L,L);o+=fC*(pow(max(0.,dot(N,normalize(V+normalize(L)))),30.)*2.2+.16)/(1.+ld*.22)*(b+.25);
    float g=step(.80,vn(vec2(p.x*9.+p.y*9.,(p.y-p.x)*1.7-uT*.9))*.66+h*.36);o+=c*g*.13;float foam=step(D+(h-.5)*.42,.21+.05*sin(uT*1.3+p.x*3.))*step(.34,vn(p*7.+vec2(uT*.4,-uT*.5)));o=mix(o,c*.55+b*.7,foam*.75);
    o+=vec3(1.,.5,.2)*glow.w*(g*.8+.08)/(1.+dot(w.xz-glow.xy,w.xz-glow.xy));o=mix(o,fogC,smoothstep(fogR.x,fogR.y,z));gl_FragColor=vec4(o,mix(.66,.95,D)+foam*.1);}`;
const V = () => new THREE.Vector3(), cam = new THREE.PerspectiveCamera(), rot = new THREE.Matrix4(), dir = V(), pt = V(), n4 = new THREE.Vector4(), plane = new THREE.Plane(), q4 = new THREE.Vector4();
export class Mirror {   // draws the place a second time from under the water
  constructor(world, y) { this.w = world; this.y = y; this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }); this.n = 0; }
  size(a, b) { this.rt.setSize(Math.max(4, Math.ceil(a / 3)), Math.max(4, Math.ceil(b / 3))); }
  render(hide) {
    const W = this.w, r = W.renderer, c = W.camera, y = this.y, U = W.uWater; if (c.position.y < y + .1) return; if (this.n++ % 2 && U.mirK.value) return; rot.extractRotation(c.matrixWorld); dir.set(0, 0, -1).applyMatrix4(rot); cam.position.set(c.position.x, 2 * y - c.position.y, c.position.z); cam.up.set(0, 1, 0).applyMatrix4(rot); cam.up.y *= -1; cam.lookAt(c.position.x + dir.x, 2 * y - (c.position.y + dir.y), c.position.z + dir.z); cam.near = c.near; cam.far = c.far; cam.updateMatrixWorld(); cam.projectionMatrix.copy(c.projectionMatrix); cam.projectionMatrixInverse.copy(c.projectionMatrixInverse);
    U.mirM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    // cut away everything under the water
    plane.setFromNormalAndCoplanarPoint(dir.set(0, 1, 0), pt.set(0, y - .02, 0)); plane.applyMatrix4(cam.matrixWorldInverse); n4.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const P = cam.projectionMatrix, e = P.elements; q4.set((Math.sign(n4.x) + e[8]) / e[0], (Math.sign(n4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); n4.multiplyScalar(2 / n4.dot(q4)); e[2] = n4.x; e[6] = n4.y; e[10] = n4.z + 1; e[14] = n4.w;
    const F = W.sprites.list; for (const f of F) { const u = f.u; u.cu.value.set(0, 1, 0); u.pit.value.set(0, 1); u.cf.value.setY(0).normalize(); } const seen = hide.filter(o => o?.visible); seen.forEach(o => { o.visible = false; }); const auto = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.setRenderTarget(this.rt); r.render(W.scene, cam); r.shadowMap.autoUpdate = auto; seen.forEach(o => { o.visible = true; }); U.mir.value = this.rt.texture; U.mirK.value = 1;
  }
  dispose() { this.rt.dispose(); }
}
