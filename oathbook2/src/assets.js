// Loads the big files once: the 3D pieces, the forest map and the hand-drawn figures.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { loadCast } from './sprites.js';
let ready = null; const hear = new Set();
const json = async f => { const r = await fetch('models/' + f); if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); };
export function assets(onPart) {   // onPart(0..1): real progress
  if (onPart) hear.add(onPart);
  return ready ??= (async () => {
    const sizes = await json('sizes.json'), all = Object.values(sizes).reduce((a, b) => a + b, 0); let got = 0;
    const model = async n => {   // a 3D model packed as text in a data file, read piece by piece so the bar shows real progress
      const r = await fetch(`models/${n}.glb.json`); if (!r.ok) throw Error(n + ' ' + r.status); const parts = [], reader = r.body.getReader(); for (let p; !(p = await reader.read()).done;) { parts.push(p.value); got += p.value.length; for (const f of hear) f(Math.min(1, got / all)); }
      const text = atob(JSON.parse(await new Blob(parts).text()).glb), bytes = new Uint8Array(text.length); for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i); return new GLTFLoader().parseAsync(bytes.buffer, '');
    };
    const [forest, cast, land] = await Promise.all([json('forest.json'), json('cast.json').then(loadCast), model('forest_pieces')]); return { forest, cast, pieces: land.scene };
  })().catch(e => { ready = null; throw e; });
}
