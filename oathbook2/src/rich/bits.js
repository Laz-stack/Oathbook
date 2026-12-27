// Thousands of small pixel pictures (sparks, smoke, flames, ice, leaves...) in one go. The graphics chip moves them; the app only throws them.
import * as THREE from 'three';
import { uTime, clock, NOISE } from '../world.js';
import { Q } from './rich.js';

export const KIND = { dot: 0, puff: 1, flame: 2, streak: 3, shard: 4, star: 5, heart: 6, leaf: 7, drop: 8, ring: 9, cross: 10, flake: 11, rock: 12, ray: 13, rune: 14, petal: 15, thread: 16, bubble: 17, note: 18 };
const MAX = 7000, rnd = (a, b) => a + Math.random() * (b - a), one = v => Array.isArray(v) ? rnd(v[0], v[1]) : v, C = new THREE.Color(), ATTR = [['a0', 4], ['a1', 4], ['a2', 4], ['a3', 4], ['a4', 4], ['a5', 4], ['a6', 4]];
export class Bits {
  constructor(world) {
    this.w = world; this.at = 0; const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [k, n] of ATTR) { const a = this[k] = new THREE.InstancedBufferAttribute(new Float32Array(MAX * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } this.a0.array.fill(-999); this.a1.array.fill(0); g.instanceCount = MAX;
    this.u = { uT: uTime, fP: { value: world.flash.position }, fC: { value: new THREE.Color() }, sun: { value: new THREE.Color() }, amb: { value: new THREE.Color() }, gust: { value: new THREE.Vector2(.4, .1) } };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
      vertexShader: `attribute vec4 a0,a1,a2,a3,a4,a5,a6;uniform float uT;uniform vec2 gust;varying vec2 q;varying float K,k,sz,sd,tt;varying vec3 c0,c1,wp;
        void main(){float t=uT-a0.w,L=a1.w;if(t<0.||t>=L){gl_Position=vec4(9.,9.,9.,1.);return;}k=t/L;tt=t;K=a3.w;c0=a3.rgb;c1=a4.rgb;sd=fract(a0.w*7.13+a0.x*3.7+a1.x*5.1+a1.z*2.3);q=position.xy;
        float d=max(a2.w,.01),e=(1.-exp(-d*t))/d;vec3 p=a0.xyz+a1.xyz*e;p.y-=a2.z*(t-e)/d;vec3 vel=a1.xyz*exp(-d*t);vel.y-=a2.z*e;float s=sd*44.;p+=a6.x*vec3(sin(t*2.1+s),sin(t*1.7+s*2.)*.6,cos(t*2.3+s*3.))*min(1.,t*2.);p.xz+=gust*a6.z*t*(.5+.5*sin(t*.7+s));
        if(a5.w>0.)p=mix(p,a5.xyz,pow(k,2.2)*a5.w);if(a6.y>-90.)p.y=max(p.y,a6.y+.03);
        float g=K==1.||K==2.?1.-(1.-k)*(1.-k):k;sz=mix(a2.x,a2.y,g);wp=p;vec4 mv=viewMatrix*vec4(p,1.);vec2 o=position.xy*sz;
        if(K==3.){vec2 ax=(viewMatrix*vec4(vel,0.)).xy;float l=length(ax);ax=l>.001?ax/l:vec2(1.,0.);o=ax*position.x*sz*(1.+l*.30)+vec2(-ax.y,ax.x)*position.y*sz*.35;}
        else if(K==13.)o=vec2(position.x*sz*.22,position.y*sz*2.6);
        else{float r=a4.w*(t+1.)+s*(K==4.||K==12.||K==7.||K==15.||K==1.?1.:0.),cs=cos(r),sn=sin(r);if(K==7.||K==15.)o.x*=.25+.75*abs(sin(t*4.+s));if(a4.w!=0.||K==1.)o=vec2(o.x*cs-o.y*sn,o.x*sn+o.y*cs);}
        mv.xy+=o;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `varying vec2 q;varying float K,k,sz,sd,tt;varying vec3 c0,c1,wp;uniform vec3 fP,fC,sun,amb;${NOISE}
        float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+sd*9.)*43758.5);}
        void main(){float n=clamp(floor(sz*72.),K==11.?11.:5.,44.);vec2 p=(floor((q*.5+.5)*n)+.5)/n*2.-1.;float r=length(p);vec3 c=mix(c0,c1,k),L=amb+sun*.55+fC/(1.+dot(fP-wp,fP-wp)*.5);
          if(K==0.){float a=smoothstep(1.,0.,r)*(1.-k);gl_FragColor=vec4(c*(a*a*1.3+smoothstep(.45,0.,r)*1.6*(1.-k)),0.);}
          else if(K==1.){float v=vnoise(vec3(p*1.7+sd*20.,tt*.5+sd*9.))*.62+vnoise(vec3(p*3.9+sd*7.,tt*.8))*.38;float b=1.-r+(v-.5)*.9-k*k*.85;if(b<.12)discard;vec3 N=vec3(p,sqrt(max(0.,1.-r*r)));float l=clamp(dot(N,vec3(.25,.80,.45))*.6+.4+(v-.5)*.7,0.,1.);l=floor(l*4.+.5)/4.;vec3 fd=normalize((viewMatrix*vec4(fP-wp,0.)).xyz+vec3(.001,.002,.003));float fl=floor(max(0.,dot(N,fd)*.6+.4)*4.+.5)/4.;vec3 o=c*(amb*(.5+.5*l)+sun*l*.55)+c*fC*fl*1.6/(1.+dot(fP-wp,fP-wp)*.55);float a=smoothstep(.12,.34,b)*(1.-smoothstep(.55,1.,k))*.80*smoothstep(0.,.05,k);gl_FragColor=vec4(o*a,a);}
          else if(K==2.){float v=vnoise(vec3(p*2.+sd*30.,-tt*3.+sd*9.))*.65+vnoise(vec3(p*4.7+sd*11.,-tt*4.))*.35;float b=1.02-r+(v-.5)*1.1-k*.95;if(b<.05)discard;float hot=clamp(b*1.25-k*.35,0.,1.);hot=floor(hot*5.+.5)/5.;vec3 o=mix(c1*.55,c0,smoothstep(.12,.55,hot));o=mix(o,c0*1.5+vec3(.75,.65,.45),smoothstep(.55,1.,hot));float a=smoothstep(.05,.22,b);gl_FragColor=vec4(o*a*1.35,a*.45*k);}
          else if(K==3.){float a=smoothstep(1.,.1,abs(p.y))*smoothstep(-1.,.8,p.x)*(1.-k*k);gl_FragColor=vec4((c*1.9+vec3(.6)*step(.45,p.x)*step(abs(p.y),.4))*a,0.);}
          else if(K==4.){float e=abs(p.x)*2.1+abs(p.y);if(e>1.)discard;float f=p.x>0.?1.:.55;f+=step(.72,e)*.45;f=mix(f,1.7,step(abs(p.x+p.y*.3-.1),.12));float a=1.-smoothstep(.75,1.,k);vec3 o=c*f*(L*.55+.45);gl_FragColor=vec4(o*a,a*.9);}
          else if(K==5.){float a=max(0.,1.-(sqrt(abs(p.x))+sqrt(abs(p.y))));a=smoothstep(.0,.18,a)*(.4+.6*abs(sin(tt*9.+sd*20.)))*(1.-k*k);gl_FragColor=vec4(c*a*2.2+vec3(a*step(r,.25)),0.);}
          else if(K==6.){vec2 z=vec2(abs(p.x)*1.15,p.y*1.1+.15-sqrt(abs(p.x))*.62);if(length(z)>.72)discard;float a=1.-smoothstep(.7,1.,k);gl_FragColor=vec4(c*(p.y>.1&&p.x<0.?1.8:1.15)*a,a*.6);}
          else if(K==7.||K==15.){float e=abs(p.x)*2.2+p.y*p.y*(K==15.?.7:1.);if(e>1.)discard;float a=1.-smoothstep(.85,1.,k);vec3 o=c*(abs(p.x)<.12&&K==7.?.65:p.x>0.?1.1:.85)*(L*.8+.2);gl_FragColor=vec4(o*a,a);}
          else if(K==8.){if(r>.9)discard;float a=(1.-smoothstep(.8,1.,k));vec3 o=c*(.55+.6*step(p.y,.1))*(L*.6+.4)+vec3(.8)*step(length(p-vec2(-.3,.35)),.3);gl_FragColor=vec4(o*a,a*.8);}
          else if(K==9.){float a=smoothstep(.18,0.,abs(r-.82))*(1.-k);gl_FragColor=vec4(c*a*1.8,0.);}
          else if(K==10.){float x=min(abs(p.x),abs(p.y)),y=max(abs(p.x),abs(p.y));float a=step(x,.26)*step(y,.86)*(1.-smoothstep(.6,1.,k));float g=smoothstep(1.,0.,r)*.35*(1.-k);gl_FragColor=vec4(c*(a*1.7+g)+vec3(a*step(x,.12)*.7),a*.4);}
          else if(K==11.){float a=atan(p.y,p.x),z=abs(sin(a*3.))*r;float s=step(z,.17)*step(r,.95)+step(abs(r-.55),.10)*step(z,.42);if(s<.5)discard;float f=1.-smoothstep(.7,1.,k);gl_FragColor=vec4(c*1.35*f,f*.7);}
          else if(K==12.){float e=r+(h2(floor(p*2.5))-.5)*.35;if(e>.78)discard;float l=clamp(.55+p.y*.45-p.x*.25,.15,1.);l=floor(l*4.+.5)/4.;float a=1.-smoothstep(.85,1.,k);vec3 o=c0*l*(L*.9+.1)+c1*max(0.,1.-k*2.2)*(.4+.6*step(.5,h2(floor(p*3.))));gl_FragColor=vec4(o*a,a);}
          else if(K==13.){float a=smoothstep(1.,.0,abs(p.x))*smoothstep(1.,.1,abs(p.y))*sin(k*3.14);gl_FragColor=vec4(c*a*1.6,0.);}
          else if(K==14.){vec2 i=floor((p*.5+.5)*vec2(5.,6.));i.x=min(i.x,4.-i.x);float a=step(.48,fract(sin(dot(i,vec2(17.1,41.7))+floor(sd*37.)*3.1)*4375.))*sin(k*3.14);gl_FragColor=vec4(c*a*1.9,0.);}
          else if(K==17.){float a=smoothstep(.20,.02,abs(r-.74))+step(length(p-vec2(-.32,.34)),.16);if(a<.1)discard;float f=1.-smoothstep(.8,1.,k);gl_FragColor=vec4(c*a*(L*.4+.8)*f,a*.35*f);}
          else if(K==18.){float a=step(length((p-vec2(-.18,-.5))*vec2(1.,1.35)),.38)+step(abs(p.x-.14),.09)*step(-.5,p.y)*step(p.y,.8)+step(abs(p.y-.68+(p.x-.14)*.55),.15)*step(.1,p.x)*step(p.x,.72);if(a<.5)discard;float f=1.-smoothstep(.7,1.,k);gl_FragColor=vec4(c*1.5*f,.6*f);}
          else{float a=smoothstep(.30,0.,abs(p.y-sin(p.x*3.+sd*9.+tt)*.4))*smoothstep(1.,.6,abs(p.x))*(1.-smoothstep(.6,1.,k));gl_FragColor=vec4(c*a*(L*.5+.5),a*.7);}}` });
    const o = this.mesh = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; world.scene.add(o);
  }
  // kind, how many, and how: { at, spread, disc, speed, dir, cone, up, life, size, to, color, end, gravity, drag, turb, floor, wind, target, pull, delay, spin, heat }
  // from: function (i, position) that places every single one
  throw(kind, n, o = {}) {
    const K = KIND[kind], N = Math.max(1, Math.round(n * (o.must ? 1 : Q().bits))), first = this.at, P = new THREE.Vector3(), W = new THREE.Vector3(), c0 = C.set(o.color || '#fff').multiplyScalar(o.heat || 1).toArray(), c1 = C.set(o.end || o.color || '#fff').multiplyScalar(o.heat || 1).toArray();
    for (let q = 0; q < N; q++) {
      const i = this.at; this.at = (this.at + 1) % MAX; P.copy(o.at || W.set(0, 0, 0)); if (o.from) o.from(q, P, N); if (o.spread) { const s = o.spread; P.x += rnd(-s, s); P.y += rnd(-s, s) * (o.flat ?? 1); P.z += rnd(-s, s); } if (o.disc) { const a = rnd(0, 6.283), r = Math.sqrt(Math.random()) * o.disc; P.x += Math.cos(a) * r; P.z += Math.sin(a) * r; }
      const s = one(o.speed ?? 0); if (o.dir) { const cone = o.cone ?? .3; W.copy(o.dir).normalize().add(new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(cone)).normalize().multiplyScalar(s); } else if (o.out) { W.copy(P).sub(o.out).setY(0); if (W.lengthSq() < 1e-4) W.set(rnd(-1, 1), 0, rnd(-1, 1)); W.normalize().multiplyScalar(s); W.y = one(o.up ?? 0); } else { const a = rnd(0, 6.283), z = rnd(o.up === undefined ? -.3 : o.up, 1), r = Math.sqrt(Math.max(0, 1 - z * z)); W.set(Math.cos(a) * r * s, z * s, Math.sin(a) * r * s); }
      const life = one(o.life ?? [.5, 1]), size = one(o.size ?? [.05, .1]), g = o.floor === false ? -99 : o.floor === true ? P.y - .5 : typeof o.floor === 'number' ? o.floor : this.w.board.height(P.x + W.x * .3 + this.w.board.w / 2, P.z + W.z * .3 + this.w.board.d / 2);
      this.a0.array.set([P.x, P.y, P.z, clock.t + one(o.delay ?? 0)], i * 4); this.a1.array.set([W.x, W.y, W.z, life], i * 4); this.a2.array.set([size, size * one(o.to ?? 1), o.gravity ?? 0, one(o.drag ?? 1)], i * 4); this.a3.array.set([...c0, K], i * 4); this.a4.array.set([...c1, one(o.spin ?? 0) * (Math.random() < .5 ? -1 : 1)], i * 4); const T = o.target; this.a5.array.set(T ? [T.x, T.y, T.z, o.pull ?? 1] : [0, 0, 0, 0], i * 4); this.a6.array.set([one(o.turb ?? 0), g, o.wind ?? 0, 0], i * 4);
    }
    for (const [k, z] of ATTR) { const a = this[k]; if (this.at > first) a.addUpdateRange(first * z, N * z); else a.clearUpdateRanges(); a.needsUpdate = true; } this.busy = Math.max(this.busy || 0, clock.t + 9);
  }
  frame() { const w = this.w, u = this.u; u.fC.value.copy(w.flash.color).multiplyScalar(w.flash.intensity * .07); u.sun.value.copy(w.sun.color).multiplyScalar(w.sun.intensity * .19); u.amb.value.copy(w.hemi.color).multiplyScalar(w.hemi.intensity * .55).addScalar(.05); u.gust.value.set(.35 + .25 * Math.sin(clock.t * .4), .12 * Math.sin(clock.t * .27)); }
  clear() { this.a1.array.fill(0); this.a1.clearUpdateRanges(); this.a1.needsUpdate = true; }
}
