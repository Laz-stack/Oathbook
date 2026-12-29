// The language of the story: English, or Indonesian. Only what the Dungeon Master writes and what is written to them;
// buttons, dice, spells, items and rules stay English. No screen here.
import * as Save from '../save.js';
export const TONGUES = [['en', 'English'], ['id', 'Bahasa Indonesia']];
export const indo = () => Save.pref('dmlang', 'en') === 'id';
export const pick = (en, id) => indo() ? id : en;
export const setTongue = k => Save.setPref('dmlang', k === 'id' ? 'id' : 'en');
const NAMES = 'Names of spells, items, skills, classes, species and monsters stay in English, as the app shows them ("Fireball", "Goblin").';
// for small questions: which of the answers are read by the player
export const also = what => indo() ? ` Write ${what} in natural, simple Indonesian (Bahasa Indonesia); the JSON keys and all fixed words stay in English. ${NAMES}` : '';
// for a page of the story. T.indo: this story has Indonesian pages, so going back to English must be said too
export function page(T) {
  if (!indo()) return T?.indo ? 'LANGUAGE: The player now wants English again. Write everything in simple clear English, also when earlier pages, notes or the player\'s words are in Indonesian.' : '';
  return `LANGUAGE: The player reads Indonesian. Write the story text in natural, lively Bahasa Indonesia, also when earlier pages are in English. This replaces "simple clear English" above; everything else there still holds.
- Write as a good Indonesian storyteller would, never a word-for-word translation. Everyday words, short sentences. Speak to the player as "kamu", to several heroes as "kalian". People may talk in their own way: formal, rough, joking.
- The form of speech stays the same: Mara: "Jangan terlalu terang lenteranya." Someone without a name: Anak itu: "Dua orang!"
- ${NAMES} Names of people and places never change.
- In the data block these are in Indonesian, because the player reads them or you wrote them for yourself: "options", "sum", every "why", "note", "title", "recap", "role", "mood", "voice", "want", "secret", "keep", "plan", "met", "moment".
- These stay in English exactly as listed above, because the app reads them: all keys, "roll", "adv", "who" (a hero's name or "all"), "foes", "hard", "type", "save", "map", "look", "weather", "state", "size", "kind", "level", "treasure", and the names of ordinary items ("Rope", "Torch").
- When a spell was not cast yet, ask them to write "aku merapal" and the English name of the spell.`;
}
