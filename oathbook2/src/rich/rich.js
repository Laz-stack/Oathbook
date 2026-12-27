// Is the richer look on, and how much of it can this device draw?
export const rich = { on: false, level: 'beautiful' };
// shadows: size of the sun's shadow picture. lamp: size of the shadows that spells and fire throw (0 = none). bits: how many particles. scale: sharpness
export const LEVELS = {
  beautiful: { name: 'Beautiful', w: 'Everything on. For strong devices.', shadow: 4096, lamp: 512, bits: 1, scale: 2, grass: 1, folk: 1, mirror: 1 },
  balanced: { name: 'Balanced', w: 'A little less sharp, no moving spell shadows.', shadow: 2048, lamp: 0, bits: .6, scale: 1.5, grass: .6, folk: .6, mirror: 0 },
  fast: { name: 'Fast', w: 'For older devices, or to save battery.', shadow: 1024, lamp: 0, bits: .3, scale: 1, grass: .3, folk: .3, mirror: 0 },
};
export const Q = () => LEVELS[rich.level] || LEVELS.balanced;
// a first guess from the device itself; the person can change it at any time
export function guess() { const m = navigator.deviceMemory || 8, c = navigator.hardwareConcurrency || 4; return m >= 8 && c >= 8 ? 'beautiful' : m >= 4 && c >= 6 ? 'balanced' : 'fast'; }
