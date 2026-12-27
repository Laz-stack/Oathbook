// The last steps of every picture: near and far melt into soft round spots, bright things glow, then the colours of a film.
// The soft spots are made at half size, where they cost a sixth; whatever is in focus comes straight from the sharp picture.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const FULL = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
// how soft a place is: below 0 in front of the focus, above 0 behind it
const COC = `uniform sampler2D d;uniform vec2 nf;uniform vec4 band;uniform float f,k,edge;float Z(vec2 u){float z=texture2D(d,u).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
  float coc(vec2 u){float z=Z(u),a=z>f?smoothstep(band.x,band.y,z-f):smoothstep(band.z,band.w,f-z),c=clamp(a+smoothstep(.32,.56,abs(u.y-.5))*edge,0.,1.)*k;return z>f?c:-c;}`;
const step = (uniforms, fragmentShader, defines = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, defines, vertexShader: FULL, fragmentShader: 'varying vec2 vUv;' + fragmentShader });
export class Soft {
  constructor(uT) {
    const f16 = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); this.a = f16(); this.b = f16(); this.quad = new FullScreenQuad();
    const u = this.u = { t: { value: null }, d: { value: null }, res: { value: new THREE.Vector2() }, f: { value: 18 }, band: { value: new THREE.Vector4(3, 20, 3, 14) }, k: { value: 1 }, edge: { value: .2 }, nf: { value: new THREE.Vector2(.5, 120) }, R: { value: 12 } };
    // 1: half size, with the softness kept in the fourth number
    this.pre = step(u, `uniform sampler2D t;${COC} void main(){gl_FragColor=vec4(min(texture2D(t,vUv).rgb,vec3(60.)),k>0.?coc(vUv):0.);}`);
    // 2: every place gathers what is spread over it. What is in focus never smears into the soft far away
    this.blur = step({ ...u, h: { value: this.a.texture } }, `uniform sampler2D h;uniform vec2 res;uniform float R;void main(){vec4 m=texture2D(h,vUv);float c0=abs(m.a),n=0.,W=1.;vec3 s=m.rgb;
      for(int i=1;i<TAPS;i++){float q=sqrt(float(i)/float(TAPS)),a=float(i)*2.39996;vec4 v=texture2D(h,vUv+vec2(cos(a),sin(a))*q*R/res);float c=abs(v.a);if(v.a>max(m.a,0.)+.06)c=min(c,c0*1.4);float w=smoothstep(q-.14,q+.05,c);vec3 g=min(v.rgb,vec3(9.));w*=1.+min(dot(g,vec3(.33)),3.)*.9;s+=g*w;W+=w;n+=v.a<0.?w:0.;}
      gl_FragColor=vec4(s/W,smoothstep(.12,.8,n/float(TAPS)*1.6));}`, { TAPS: 24 });
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .5, .7, .95); this.bloom.blendMaterial.visible = false;   // its glow is added in step 3
    // 3: all together, once, straight to the screen
    this.grade = step({ ...u, h: { value: null }, g: { value: this.bloom.renderTargetsHorizontal[0].texture }, sh: { value: new THREE.Vector3() }, li: { value: new THREE.Vector3() }, ex: { value: 1 }, vg: { value: 1 }, ab: { value: 0 }, uT }, `uniform sampler2D t,h,g;uniform vec3 sh,li;uniform float ex,vg,uT,ab;${COC}
      vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);} float n4(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      vec3 whole(vec2 u){vec3 c=texture2D(t,u).rgb;if(k>0.){vec4 q=texture2D(h,u);c=mix(c,q.rgb,max(smoothstep(.03,.20,abs(coc(u))),q.a));}return c+texture2D(g,u).rgb;}
      void main(){vec3 c;if(ab>.0002){vec2 q=(vUv-.5)*ab;c=vec3(whole(vUv-q).r,whole(vUv).g,whole(vUv+q).b);}else c=whole(vUv);c=film(c*ex*.86);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(c+sh*(1.-l)*(1.-l)*.55,c*li,smoothstep(.0,.75,l));c=mix(vec3(l),c,mix(.98,.80,smoothstep(.45,.95,l)));c=mix(c,c*c*(3.-2.*c),.40);float v=1.-vg*smoothstep(.30,.82,length(vUv-.5))*.72;c*=v;c+=(n4(vUv*911.+fract(uT))-.5)*.018;gl_FragColor=vec4(c,1.);}`);
  }
  size(a, b) { const x = Math.ceil(a / 2), y = Math.ceil(b / 2); this.a.setSize(x, y); this.b.setSize(x, y); this.bloom.setSize(a, b); this.u.res.value.set(a, b); this.u.R.value = Math.min(a, b) * .012 + 2; }
  draw(r, m, to) { this.quad.material = m; r.setRenderTarget(to); this.quad.render(r); }
  render(r, sharp, depth, dt) {
    this.u.t.value = sharp; this.u.d.value = depth; const k = this.u.k.value > 0; this.draw(r, this.pre, this.a); if (k) this.draw(r, this.blur, this.b); const h = k ? this.b : this.a;
    this.bloom.render(r, null, h, dt, false); this.grade.uniforms.h.value = h.texture; this.draw(r, this.grade, null);
  }
  dispose() { this.a.dispose(); this.b.dispose(); this.bloom.dispose(); for (const m of [this.pre, this.blur, this.grade]) m.dispose(); this.quad.dispose(); }
}
