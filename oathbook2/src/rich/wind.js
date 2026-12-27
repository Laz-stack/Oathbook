// What bends the plants: wind that comes in waves, figures that walk through, and big blasts. Shared by grass, bushes and trees.
import * as THREE from 'three';
export const bend = { folk: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, -50, 0, 0)) }, blast: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 9, 0)) }, wind: { value: 1 } };
export const BEND = `uniform vec4 folk[10],blast[3];uniform float wind;
  vec3 swayAt(vec3 b,float h,float soft){float T=uT;float g=sin(b.x*.34+b.z*.21-T*.85)*.5+.5;g=g*g*(.55+.45*sin(b.x*.9-b.z*.6-T*1.9));float s=(.34*g+.05*sin(T*2.3+b.x*2.1+b.z*1.3))*wind;vec3 o=vec3(s,-abs(s)*.25,s*.35*sin(T*.4))*h;
    if(soft>.5)for(int i=0;i<10;i++){vec2 d=b.xz-folk[i].xz;float l=length(d),r=folk[i].w;if(abs(b.y-folk[i].y)<1.2&&l<r){float k=1.-l/r;o.xz+=d/max(l,.05)*k*h*1.15;o.y-=k*h*.55;}}
    for(int i=0;i<3;i++){float a=blast[i].z;if(a<2.2){vec2 d=b.xz-blast[i].xy;float l=length(d);float w=exp(-pow((l-a*9.)*.75,2.))*exp(-a*1.3)*blast[i].w;w+=sin(a*16.-l*1.5)*exp(-a*2.6)*exp(-l*.22)*blast[i].w*.30;o.xz+=d/max(l,.2)*w*h*1.4;o.y-=abs(w)*h*.4;}}return o;}`;
export const setBend = s => { s.uniforms.folk = bend.folk; s.uniforms.blast = bend.blast; s.uniforms.wind = bend.wind; };
// a push of air that runs over the whole place
let next = 0; export const push = (at, power = 1) => { bend.blast.value[next = (next + 1) % 3].set(at.x, at.z, 0, power); };
export const blow = dt => { for (const b of bend.blast.value) if (b.z < 5) b.z += dt; };
