// The air between you and things: dark corners where things touch, mist, beams of sun that fall through the leaves, and glowing air around every light.
import { rich } from './rich/rich.js';
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { PIXNOISE } from './textures.js';
import { DAP, dapple, sunT, uT } from './land.js';

export const LIGHTS = 6;
const FULL = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const PLACE = 'uniform mat4 inv;uniform vec3 eye;vec3 at(vec2 u,float z){vec4 q=inv*vec4(vec3(u,z)*2.-1.,1.);return q.xyz/q.w;}';
export class Air {
  constructor() {
    const v = n => new THREE.Vector3(n, 0, 0), list = f => Array.from({ length: LIGHTS }, f);
    // u: shared by both steps
    const u = this.u = { d: { value: null }, inv: { value: new THREE.Matrix4() }, eye: { value: v(0) }, focus: { value: 17 }, res: { value: new THREE.Vector2(1, 1) }, px: { value: 600 }, sunD: { value: v(0) } };
    // step 1, at half size: r = sunlit air, g = dark corners, b = distance, a = nothing
    this.one = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: FULL, uniforms: { ...u, uT, dapple, sunT, sh: { value: null }, shM: { value: new THREE.Matrix4() } }, fragmentShader: `varying vec2 vUv;uniform sampler2D d;uniform highp sampler2DShadow sh;uniform mat4 shM;uniform vec2 res;uniform float focus,px;uniform vec3 sunD;${PLACE}${PIXNOISE}${DAP}
      float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      float sun(vec3 p){vec4 q=shM*vec4(p,1.);q.xyz/=q.w;if(any(lessThan(q.xy,vec2(0.)))||any(greaterThan(q.xy,vec2(1.)))||q.z>1.)return 1.;return texture(sh,vec3(q.xy,q.z-.0006));}
      void main(){float z=texture2D(d,vUv).r;vec3 p=at(vUv,z),r=p-eye;float D=length(r);r/=D;float n=ign(gl_FragCoord.xy);
        float occ=0.;if(z<1.&&D>focus*.3){vec3 dx=dFdx(p),dy=dFdy(p),N=normalize(cross(dx,dy));if(dot(N,r)>0.)N=-N;float R=1.1*px/D,a=n*6.283;
          for(int i=0;i<14;i++){float q=(float(i)+.5)/14.;a+=2.39996;vec2 s=vUv+vec2(cos(a),sin(a))*q*q*R/res;vec3 w=at(s,texture2D(d,s).r)-p;float l=dot(w,w);occ+=max(0.,dot(w,N)-.03)/(l+.05)*smoothstep(1.7,.5,l);}occ=occ/14.;}
        // walk along the line of sight through the part of the air under the leaves
        float t1=min(D,focus+26.),t0=r.y<-.01?clamp((4.6-eye.y)/r.y,0.,t1):0.,s=0.,st=(t1-t0)/16.;for(int i=0;i<16;i++){vec3 w=eye+r*(t0+st*(float(i)+n));float y=max(w.y,0.);if(y<4.8)s+=dap(w)*sun(w)*exp(-y*.30)*smoothstep(4.8,3.2,y);}
        float to=dot(r,sunD);s/=16.;gl_FragColor=vec4(s*s*(t1-t0)*2.6*(.55+.75*pow(max(0.,to*.5+.5),3.)),occ,min(D,900.),1.);}` });
    // step 2: puts it over the picture
    this.two = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: FULL, uniforms: { ...u, uT, t: { value: null }, a: { value: null }, k: { value: 1 }, mist: { value: new THREE.Color() }, mistK: { value: 1 }, beam: { value: new THREE.Color() }, dark: { value: new THREE.Color() }, occK: { value: 1 }, lp: { value: list(() => v(0)) }, lc: { value: list(() => new THREE.Color(0, 0, 0)) } }, fragmentShader: `varying vec2 vUv;uniform sampler2D t,d,a;uniform vec2 res;uniform float focus,k,mistK,occK,uT;uniform vec3 mist,beam,dark,sunD,lp[${LIGHTS}],lc[${LIGHTS}];${PLACE}${PIXNOISE}
      void main(){vec3 c=texture2D(t,vUv).rgb;float z=texture2D(d,vUv).r;vec3 p=at(vUv,z),r=p-eye;float D=length(r);r/=D;
        if(k>0.){vec2 h=2./res;vec3 s=vec3(0.);for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){vec3 q=texture2D(a,vUv+(vec2(x,y)-.5)*h).rgb;float w=1./(.02+abs(q.b-min(D,900.))*(q.b>200.&&D>200.?0.:1.));s+=vec3(q.rg,1.)*w;}s/=s.z;
          float o=1.-clamp(s.y*occK,0.,.86);o*=mix(1.,.0,0.);float l=dot(c,vec3(.33));c*=mix(mix(dark,vec3(1.),o),vec3(1.),smoothstep(.9,2.2,l));
          c+=beam*s.x${rich.on ? '*(z<1.?1.:.3)' : ''};}
        float y=p.y;if(z<1.){float f=1.-exp(-max(0.,D-focus-3.)*.075*mistK*exp(-max(y,0.)*.16)*(.72+.56*vn(p.xz*.33+vec2(uT*.05,-uT*.03))));f+=.30*mistK*smoothstep(4.,16.,D-focus)*exp(-abs(y+.2)*1.3);c=mix(c,mist*(.82+.5*pow(max(0.,dot(r,sunD)*.5+.5),2.)),clamp(f,0.,.86));}
        float e=min(D,60.);for(int i=0;i<${LIGHTS};i++){vec3 q=eye-lp[i];float b=dot(r,q),g=sqrt(max(.06,dot(q,q)-b*b));c+=lc[i]*(atan((e+b)/g)-atan(b/g))/g*exp(-g*.55);}
        gl_FragColor=vec4(c,1.);}` });
    this.half = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.out = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); this.quad = new FullScreenQuad();
  }
  size(a, b) { this.half.setSize(Math.ceil(a / 2), Math.ceil(b / 2)); this.out.setSize(a, b); this.u.res.value.set(a, b); }
  // lights: [[place, colour, strength], ...]
  render(r, rt, cam, sun, lights, plain) {
    const u = this.u, T = this.two.uniforms; u.d.value = rt.depthTexture; u.inv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); u.eye.value.copy(cam.position); u.px.value = rt.height * cam.projectionMatrix.elements[5] * .5;
    for (let i = 0; i < LIGHTS; i++) { const l = lights[i]; if (l) { T.lp.value[i].copy(l[0]); T.lc.value[i].copy(l[1]).multiplyScalar(l[2]); } else T.lc.value[i].setRGB(0, 0, 0); }
    T.k.value = plain || !sun.shadow.map ? 0 : 1;
    if (T.k.value) { this.one.uniforms.sh.value = sun.shadow.map.depthTexture; this.one.uniforms.shM.value.copy(sun.shadow.matrix); this.quad.material = this.one; r.setRenderTarget(this.half); this.quad.render(r); }
    T.t.value = rt.texture; T.a.value = this.half.texture; this.quad.material = this.two; r.setRenderTarget(this.out); this.quad.render(r); r.setRenderTarget(null); return this.out.texture;
  }
}
