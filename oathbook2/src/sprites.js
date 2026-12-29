// Hand-drawn pixel figures (art/*.px.js) standing in the 3D world, seen from the front, the side or the back.
import * as THREE from 'three';
import { rich } from './rich/rich.js';
import { GI, soft } from './rich/bounce.js';

export const CELL = 96, PPU = 42, COLS = 20;      // one picture is 96 x 96 pixels; 42 pixels = one square
const FEET = 6;                                    // the feet stand 6 pixels above the lower edge
const bytes = t => { const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
const image = t => createImageBitmap(new Blob([bytes(t)], { type: 'image/png' }));

export async function loadCast(data) {
  const out = {};
  await Promise.all(Object.entries(data).map(async ([name, d]) => {
    const im = await image(d.png), c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }), g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = map.minFilter = THREE.LinearFilter; map.generateMipmaps = false; out[name] = { map, face: await image(d.face), tip: d.tip };
  })); return out;
}
// a sheet drawn by the app itself (heroes, monsters): {canvas, face, tip, cols, cell, feet}
export function wrapSheet(s) { if (!s.map) { const map = s.map = new THREE.CanvasTexture(s.canvas); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = map.minFilter = THREE.LinearFilter; map.generateMipmaps = false; s.cols ??= 23; s.cell ??= CELL; s.feet ??= FEET; if (s.rel) { const r = s.relMap = new THREE.CanvasTexture(s.rel); r.magFilter = r.minFilter = THREE.NearestFilter; r.generateMipmaps = false; } } return s; }
// the small round picture for the turn order
export function portrait(sheet, bg) { const c = Object.assign(document.createElement('canvas'), { width: 102, height: 102 }), g = c.getContext('2d'), G = g.createLinearGradient(0, 0, 0, 102); G.addColorStop(0, bg); G.addColorStop(1, '#1d1a2a'); g.fillStyle = G; g.fillRect(0, 0, 102, 102); g.imageSmoothingEnabled = false; g.drawImage(sheet.face, 0, 0, 102, 102); return c.toDataURL('image/png'); }

const UV = `uniform vec3 cell;uniform vec4 dims;vec2 sheetUv(vec2 u){if(cell.z<0.)u.x=1.-u.x;return vec2((cell.x+u.x)/dims.x,1.-(cell.y+1.-u.y)/dims.w);}\n`;
// the richer look: every pixel knows where it looks, so light falls on the real shape and draws a bright edge
const RICHN = `vec4 rl=texture2D(relief,(floor(vS*RS)+.5)/RS);nT=vec3((rl.rg*2.-1.)*step(.5,rl.a),0.);nT.z=sqrt(max(.05,1.-dot(nT.xy,nT.xy)));nT.x*=cell.z;wN=normalize(cr*nT.x+cu*nT.y-cf*nT.z);vec3 normal=normalize((viewMatrix*vec4(wN,0.)).xyz);vec3 nonPerturbedNormal=normal;`;
const RICHLIT = `{ vec3 D=directDiff0/max(T.rgb,vec3(.02));float m=dot(D,vec3(.33));D=mix(D,vec3(m),.10)*(1.55/(1.+m*.52))*mix(.74,1.04,smoothstep(-.05,.6,hgt));float edge=pow(1.-nT.z,1.5);D+=rimC*(edge*max(0.,dot(wN,sunD)*.7+.3)*open*1.5+topp*.35*max(0.,wN.y));reflectedLight.directDiffuse=D*T.rgb;}`;
// a burning spell close by: the side of a figure that looks at it catches its colour, its edge most of all
const GLOW = `{vec3 fd=giL-vGP;fd.y=max(fd.y,.15);float fr=length(fd);fd/=max(fr,.01);float sx=dot(fd,gcr),near=min(.6,pow(max(fr,1.),-1.15));vec2 sg=vec2((sx<0.?-1.:1.)*(cell.z<0.?-1.:1.),0.);
  float e1=1.-px(ii+sg).a,e2=1.-px(ii+sg*3.).a,e3=1.-px(ii+sg*6.).a,k=smoothstep(.1,.6,abs(sx));float w=.30+k*(e1*1.5+e2*.75+e3*.35)+topp*.6;reflectedLight.directDiffuse+=min(giC*near,vec3(2.4))*w*(T.rgb*.8+.2*dot(T.rgb,vec3(.4)));}`;
export class Sprites {
  constructor(world) { this.w = world; this.list = []; }
  add(f, sheet, size) {
    const C = sheet.cell || CELL, ft = sheet.feet ?? FEET, W = C / PPU, dims = { value: new THREE.Vector4(sheet.cols || COLS, C, ft, (sheet.views || 3) * (sheet.rows || 1)) };
    const u = f.u = { at: { value: f.root.position }, cr: { value: new THREE.Vector3() }, gcr: null, cu: { value: new THREE.Vector3() }, cf: { value: new THREE.Vector3() }, pit: { value: new THREE.Vector2() }, seeN: { value: new THREE.Vector3() }, cell: { value: new THREE.Vector3(0, 0, 1) }, sheet: { value: sheet.map }, sunD: { value: this.w.sunDir }, sunC: { value: this.w.sun.color }, lit: { value: new THREE.Vector2() }, self: this.w.uSelf, uT: this.w.uClock, hot: { value: new THREE.Vector4(1, .3, .1, 0) }, burn: { value: 0 }, gone: { value: 0 }, goneC: { value: new THREE.Color(1, .32, .055) }, ward: { value: 0 }, sweep: { value: -9 }, side: { value: new THREE.Vector3() }, tall: { value: size }, dims, veil: { value: 0 }, grow: { value: 1 }, relief: { value: sheet.relMap || null }, side2: { value: new THREE.Vector3(1, 0, 0) }, lampAt: { value: this.w.flash.position }, rimC: this.w.uRim }, R = !!sheet.relMap; u.gcr = u.cr;
    const geo = new THREE.PlaneGeometry(W * size, W * size, 1, 24).translate(0, (W / 2 - ft / PPU) * size, 0), mat = new THREE.MeshStandardMaterial({ roughness: 1, alphaTest: .5, map: sheet.map });
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, u); s.vertexShader = 'uniform vec3 at,cr,cu,cf,sunD,seeN;uniform vec2 pit;uniform float tall,grow;varying vec2 vS;\n' + UV + s.vertexShader.replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n transformedNormal=normalize((viewMatrix*vec4(seeN,0.)).xyz);').replace('#include <begin_vertex>', 'vS=sheetUv(uv); vec3 transformed=at+(cr*position.x+cu*position.y)*grow;' + (rich.bounce ? 'vGP=at+vec3(cr.x*position.x,max(.25,position.y),cr.z*position.x);' : ''))
        // the card leans with the camera, but its depth is that of a figure standing upright on the ground
        .replace('#include <project_vertex>', '#include <project_vertex>\n float sl=min(-position.y*pit.x/pit.y,position.y*pit.y/max(pit.x,.05))*grow;sl=clamp(sl,-2.,2.)-.24; vec4 dq=projectionMatrix*viewMatrix*vec4(transformed+cf*sl,1.); gl_Position.z=dq.z/dq.w*gl_Position.w;')
        .replace('#include <shadowmap_vertex>', 'worldPosition=vec4(at+vec3(0.,.75,0.)+sunD*.8,1.);\n#include <shadowmap_vertex>');
      s.fragmentShader = `uniform sampler2D sheet;uniform float self,burn,gone,ward,sweep,uT;uniform vec3 goneC;uniform vec4 hot;uniform vec3 sunC;uniform vec2 lit;uniform vec4 dims;varying vec2 vS;uniform float veil;
        #define RS vec2(dims.x*dims.y,dims.w*dims.y)
        ${R ? 'uniform sampler2D relief;uniform vec3 cr,cu,cf,cell,sunD,rimC;vec3 wN=vec3(0.),nT=vec3(0.,0.,1.);' : ''}
        vec4 px(vec2 i){return texture2D(sheet,(i+.5)/RS);} float hsh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}\n` + s.fragmentShader.replace('#include <map_fragment>', `
          vec2 tp=vS*RS,fw=max(fwidth(tp),vec2(1e-4)),ip=floor(tp+.5);vec4 T=texture2D(sheet,(ip+clamp((tp-ip)/fw,-.5,.5))/RS);   // every drawn pixel stays sharp at any size
          vec2 ii=floor(tp);vec2 sd=vec2(sign(lit.x),0.);float open=1.-.5*(px(ii+sd).a+px(ii+sd*2.+vec2(0.,1.)).a),shut=1.-.5*(px(ii-sd*2.).a+px(ii-sd*4.).a),topp=1.-px(ii+vec2(0.,1.)).a;float hgt=(mod(ii.y,dims.y)-dims.z)/(dims.y-dims.z);vec3 add=vec3(0.);
          if(ward>0.||sweep>-1.){float band=exp(-pow((hgt-sweep)*9.,2.));if(T.a<.5){float n=max(max(px(ii+vec2(1,0)).a,px(ii-vec2(1,0)).a),max(px(ii+vec2(0,1)).a,px(ii-vec2(0,1)).a)),n2=max(max(px(ii+vec2(2,0)).a,px(ii-vec2(2,0)).a),max(px(ii+vec2(0,2)).a,px(ii-vec2(0,2)).a));float e=n>.5?1.:n2>.5?.35:0.;float p=.62+.38*sin(hgt*16.-uT*3.);if(e*(ward+band)>.2){T=vec4(.10,.25,.45,1.);add=mix(vec3(.12,.42,1.),vec3(.55,.9,1.),e*p)*e*(ward*p*1.5+band*2.);}}else add=vec3(.25,.6,1.)*(band*.8+ward*.10*step(.93,sin(hgt*9.-uT*1.6)));}
          if(veil>0.&&hsh(ii+3.)<veil)discard;if(gone>0.){float d=hsh(ii)*.6+(1.-hgt)*.0+hgt*.4;if(d<gone)discard;if(d<gone+.10)add+=goneC*2.2;}
          T.rgb=mix(T.rgb,T.rgb*vec3(.20,.15,.16),burn);diffuseColor=vec4(T.rgb,T.a);`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec3 directDiff0=reflectedLight.directDiffuse; vec3 L=reflectedLight.directDiffuse/max(T.rgb,vec3(.02)); float m=dot(L,vec3(.33)); L=mix(L,vec3(m),.18)*(1.12/(1.+m*.60))*mix(.66,1.06,smoothstep(-.05,.75,hgt))*(1.-.42*shut)*(1.+(open*abs(lit.x)*1.5+topp*.5)*vec3(1.1,1.,.8)); reflectedLight.directDiffuse=L*T.rgb;${R ? RICHLIT : ''} ${rich.bounce ? GLOW : ''} }   // lamps never bleach a figure; the side to the sun shines, the other side and the feet stay dark`).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=T.rgb*self*(1.-burn)+add+hot.rgb*hot.a*(.25+dot(T.rgb,vec3(.5)));').replace('#include <normal_fragment_begin>', R ? RICHN : 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); if (R) s.vertexShader = s.vertexShader.replace('#include <shadowmap_vertex>', '#include <shadowmap_vertex>\n#if defined(USE_SHADOWMAP) && NUM_POINT_LIGHT_SHADOWS > 0\n vPointShadowCoord[0]=pointShadowMatrix[0]*vec4(at+vec3(0.,.7,0.)+normalize(lampAt-at-vec3(0.,.7,0.))*.75,1.);\n#endif').replace('uniform vec3 at,cr', 'uniform vec3 lampAt;uniform vec3 at,cr');
      if (rich.bounce) { s.vertexShader = 'varying vec3 vGP;' + s.vertexShader; s.fragmentShader = GI + `uniform vec3 giF,giL,giC,gcr;${R ? '' : 'uniform vec3 cell;'}varying vec3 vGP;` + s.fragmentShader.replace('#include <lights_fragment_begin>', soft(s, THREE.ShaderChunk.lights_fragment_begin, 'vGP')); }
    }; mat.customProgramCacheKey = () => (R ? 'spriteR' : 'sprite') + rich.bounce; const card = f.card = new THREE.Mesh(geo, mat); card.frustumCulled = false; card.receiveShadow = true;
    // its shadow: the same picture, turned to the sun
    const sm = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: sheet.map, alphaTest: .5, side: THREE.DoubleSide }), place = s => { Object.assign(s.uniforms, { at: u.at, side: u.side, cell: u.cell, dims: u.dims, grow: u.grow }); s.vertexShader = 'uniform vec3 at,side;uniform float grow;\n' + UV + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv=sheetUv(uv);\n#endif').replace('#include <begin_vertex>', 'vec3 transformed=at+(side*position.x+vec3(0.,position.y,0.))*grow;'); }; sm.onBeforeCompile = dm.onBeforeCompile = place; sm.customProgramCacheKey = () => 'shade'; dm.customProgramCacheKey = () => 'shadeD';
    const shade = f.shade = new THREE.Mesh(geo, sm); shade.customDepthMaterial = dm; if (R) { const qm = shade.customDistanceMaterial = new THREE.MeshDistanceMaterial({ map: sheet.map, alphaTest: .5, side: THREE.DoubleSide }); qm.onBeforeCompile = s => { place(s); s.uniforms.side = u.side2; }; qm.customProgramCacheKey = () => 'shadeQ'; } shade.castShadow = true; shade.frustumCulled = false; this.w.scene.add(card, shade); this.list.push(f); this.point(f);
  }
  // the outline of a figure that somebody else hides: it only shows where something stands well in front of it
  glimpse(f, on, color) {
    if (!f.hint) { if (!on) return; const u = f.u; f.hint = new THREE.Mesh(f.card.geometry, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthFunc: THREE.GreaterDepth, uniforms: { at: u.at, cr: u.cr, cu: u.cu, cf: u.cf, pit: u.pit, grow: u.grow, cell: u.cell, dims: u.dims, sheet: u.sheet, tint: { value: new THREE.Color(color) }, k: { value: 0 } },
      vertexShader: 'uniform vec3 at,cr,cu,cf;uniform vec2 pit;uniform float grow;varying vec2 vS;\n' + UV + 'void main(){vS=sheetUv(uv);vec3 q=at+(cr*position.x+cu*position.y)*grow;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);float sl=min(-position.y*pit.x/pit.y,position.y*pit.y/max(pit.x,.05))*grow;sl=clamp(sl,-2.,2.)-.24-.5;vec4 dq=projectionMatrix*viewMatrix*vec4(q+cf*sl,1.);gl_Position.z=dq.z/dq.w*gl_Position.w;}',
      fragmentShader: 'uniform sampler2D sheet;uniform vec3 tint;uniform float k;uniform vec4 dims;varying vec2 vS;float a(vec2 i){return step(.5,texture2D(sheet,(i+.5)/vec2(dims.x*dims.y,dims.w*dims.y)).a);}void main(){vec2 i=floor(vS*vec2(dims.x*dims.y,dims.w*dims.y));if(a(i)<.5)discard;float e=1.-a(i+vec2(1.,0.))*a(i-vec2(1.,0.))*a(i+vec2(0.,1.))*a(i-vec2(0.,1.));gl_FragColor=vec4(tint*mix(.5,1.1,e),mix(.2,.95,e)*k);}' })); f.hint.frustumCulled = false; f.hint.renderOrder = 6; this.w.scene.add(f.hint); }
    f.hint.want = on ? 1 : 0;
  }
  remove(f) { this.list = this.list.filter(g => g !== f); for (const m of [f.hint, f.card, f.shade]) { if (!m) continue; m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } f.shade.customDepthMaterial.dispose(); f.shade.customDistanceMaterial?.dispose(); }
  point(f) {   // turns the card to the camera and picks front, side or back
    const u = f.u, d = u.cf.value.copy(f.root.position); d.y += .7; d.sub(this.w.camera.position).normalize(); const p = Math.min(Math.asin(Math.min(1, Math.max(0, -d.y))), 1.40), y = Math.atan2(-d.x, -d.z), cp = Math.cos(p), sp = Math.sin(p); d.set(-Math.sin(y) * cp, -sp, -Math.cos(y) * cp); u.cr.value.set(Math.cos(y), 0, -Math.sin(y)); u.cu.value.set(-Math.sin(y) * sp, cp, -Math.cos(y) * sp); u.pit.value.set(sp, cp); u.lit.value.set(this.w.sunDir.dot(u.cr.value), 0); u.seeN.value.set(Math.sin(y) * .6, .80, Math.cos(y) * .6);
    const a = Math.atan2(this.w.sunDir.x, this.w.sunDir.z); u.side.value.set(Math.cos(a), 0, -Math.sin(a));
    let r = f.root.rotation.y - y; r = Math.atan2(Math.sin(r), Math.cos(r)); const q = Math.abs(r), was = f.see ?? 1, front = was === 0 ? .85 : .62, back = was === 2 ? 2.25 : 2.5; f.see = q < front ? 0 : q > back ? 2 : 1; const two = f.sheet.views < 3; if (two) f.see = f.sheet.views === 1 ? 0 : q > (was === 2 ? 1.75 : 2.05) ? 2 : 0; if ((two || f.see === 1) && (q > .12 && q < 3.02 || !f.flip)) f.flip = r < 0 ? -1 : 1; { const L = this.w.flash.position, a = Math.atan2(L.x - f.root.position.x, L.z - f.root.position.z); u.side2.value.set(Math.cos(a), 0, -Math.sin(a)); } const n = f.sheet.cols || COLS, k = f.sheet.rows || 1; const q4 = f.sheet.at ? f.sheet.at[f.pic] ?? 0 : f.pic; u.cell.value.set(q4 % n, (two ? f.see / 2 : f.see) * k + (k > 1 ? Math.floor(q4 / n) : 0), two || f.see === 1 ? f.flip : 1); u.lit.value.x *= u.cell.value.z;
  }
  frame() { for (const f of this.list) this.point(f); }
}
