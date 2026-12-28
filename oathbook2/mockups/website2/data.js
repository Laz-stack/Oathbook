// Example content for all three looks
export const HEROES = [
  { id: 'bram', n: 'Bram', c: 'Human Fighter', hp: 44, max: 49, ac: 18, sp: 30, col: '#2458e6', ab: [18, 13, 16, 10, 12, 8], best: 'Longsword', line: 'Stands in front, hits twice.' },
  { id: 'mira', n: 'Mira', c: 'Elf Wizard', hp: 27, max: 27, ac: 12, sp: 30, col: '#0c8f63', ab: [8, 14, 13, 18, 12, 10], best: 'Fireball', line: 'Burns whole rooms, reads every rune.' },
  { id: 'hilda', n: 'Hilda', c: 'Dwarf Cleric', hp: 26, max: 43, ac: 18, sp: 30, col: '#e09a00', ab: [14, 8, 16, 10, 18, 12], best: 'Healing Word', line: 'Keeps the others on their feet.' },
  { id: 'pip', n: 'Pip', c: 'Halfling Rogue', hp: 38, max: 38, ac: 15, sp: 30, col: '#d93a2b', ab: [8, 18, 14, 13, 12, 14], best: 'Sneak Attack', line: 'You will not see this one coming.' }];
export const AB = ['Strength', 'Dexterity', 'Constitution', 'Intelligence', 'Wisdom', 'Charisma'];
export const mod = v => { const m = Math.floor((v - 10) / 2); return m < 0 ? '−' + -m : '+' + m; };
export const TALES = [{ film: 'village', n: 'The Mill at Ashford', s: 'Day 3, evening. Hilda is hurt.' }, { film: 'snow', n: 'White Pass', s: 'Day 11, noon. The camp is running out of wood.' }, { film: 'ship', n: 'The Last Ferry', s: 'Day 1, morning. Something follows the ship.' }];
export const PLACE = 'Ashford, village square', DID = 'You turn the broken lantern in your hands.';
export const TALE = [['', 'Claw marks, on the inside of the glass. Something small was kept in here, and it wanted out.'], ['Mara', 'My brother found it at the old mill. He went back last night. He did not come home.']];
// the hero who is best at it is shown with every idea
export const IDEAS = [['hilda', 'Ask Mara about her brother', 'story'], ['mira', 'Study the lantern', 'story'], ['bram', 'Press Old Bertram', 'story'], ['pip', 'Go to the mill', 'fight']];
export const ACTS = [['Attack', 'Longsword', 'action'], ['Powers', '3 ready', 'action'], ['Move', '30 ft', 'move'], ['Items', '5 at hand', 'bonus'], ['More', 'Dodge', 'action']];
export const TURNS = [['bram_face', 90], ['goblinboss', 70, 1], ['mira_face', 100], ['bugbearwarrior', 100, 1], ['hilda_face', 60], ['goblinwarrior', 40, 1], ['pip_face', 100]];
