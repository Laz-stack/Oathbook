// Lava: slow, bright and thick, with a dark crust that breaks up. It uses the same numbers as the water, so the light of the place reaches it too.
import { PIXNOISE } from '../textures.js';
export const LAVA = `varying vec3 w;varying float z;uniform sampler2D depth;uniform float uT;uniform vec3 a,b,c,fogC;uniform vec2 fogR;uniform vec4 area;${PIXNOISE}
  float f3(vec2 p){return vn(p)*.55+vn(p*2.1+5.)*.29+vn(p*4.4+2.)*.16;}
  void main(){vec2 p=floor(w.xz*22.)/22.;float D=texture2D(depth,(p+area.xy)/area.zw).r;if(D<.03)discard;vec2 q=p+vec2(uT*.05,uT*.03);float s=f3(q*.9+f3(q*.7+uT*.04)*1.6),v=abs(f3(q*1.5-vec2(uT*.03,0.)+s)-.5)*2.;
    float crust=smoothstep(.42,.62,s)*smoothstep(.06,.20,v),heat=1.-v;vec3 o=mix(a*.7,b*.72,smoothstep(.35,.95,heat));o=mix(o,c*1.05,smoothstep(.90,.995,heat+.05*sin(uT*2.+p.x*4.+p.y*3.)));o=mix(o,vec3(.07,.035,.04)*(.7+.9*vn(p*9.)),crust*.9);
    float edge=1.-smoothstep(.03,.40,D);o+=c*edge*.34*(.7+.3*sin(uT*1.7+p.x*5.));float pop=step(.955,vn(p*3.2+floor(uT*.7)))*step(.5,fract(uT*.7));o+=c*pop*.4;
    o=mix(o,fogC,smoothstep(fogR.x,fogR.y,z));gl_FragColor=vec4(o,1.);}`;
