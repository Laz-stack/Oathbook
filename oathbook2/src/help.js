// "How to play": short pages in our own words, and the "?" button that opens the right one.
import { el, show, bar, icon, ib, popup, addIcons } from './ui.js';
addIcons({ wand: '<path d="M5 19 15 9M17 4v3M20 7h-3M19 11l1 1M12 4l1 1"/>', talk: '<path d="M4 6.500A2.500 2.500 0 0 1 6.500 4h11A2.500 2.500 0 0 1 20 6.500v6a2.500 2.500 0 0 1-2.500 2.500H12l-4.500 4v-4h-1A2.500 2.500 0 0 1 4 12.500zM8 8.500h8M8 11.500h5"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.300 9.300a2.800 2.800 0 1 1 4 2.600c-.9.500-1.300 1-1.300 1.900"/><path d="M12 17v.1"/>' });
// a page: title, picture, one line, then [what, explanation] or a plain sentence
export const HELP = {
  start: ['First steps', 'star', 'From a new hero to the first adventure', [
    ['1. Make a hero.', 'Tap Heroes, then New hero. In a hurry? "Surprise me" makes a complete one.'],
    ['2. Try a fight.', 'Practice fight on the first screen. Nothing can go wrong there, nobody is really hurt.'],
    ['3. Begin a story.', 'Tap New story, choose who goes, and tap Begin. The Dungeon Master sets the scene and asks what you do.'],
    ['4. Do anything.', 'Tap a suggestion or write your own idea. There is no wrong answer.'],
    'Everything is saved by itself, also in the middle of a fight. You can close the game at any time.']],
  hero: ['Making a hero', 'plus', 'Species, class, background and the rest', [
    ['Species', 'What you are born as. It gives a few talents, like seeing in the dark or a breath of fire.'],
    ['Class', 'What you do best. Easy to begin with: Fighter, Barbarian, Rogue. More to learn: Wizard, Druid, Sorcerer.'],
    ['Background', 'What you did before. It makes three abilities stronger and gives skills, a feat and some things.'],
    ['Abilities', 'Strength, Dexterity, Constitution, Intelligence, Wisdom and Charisma. The class card says which ones matter most. Constitution is good for everybody: more hit points.'],
    ['Choose for me', 'On every step this button picks something that fits. You can change it afterwards.'],
    'Rules choices stay once the hero is finished. Looks, name and story can always be changed.']],
  sheet: ['Reading the hero sheet', 'shield', 'What all the numbers mean', [
    ['Hit points', 'How much you can take. At 0 you fall down.'],
    ['Armor', 'An attack must roll at least this number to hit you.'],
    ['Ability and modifier', 'The big number is the ability, the small one with + or − is what you add to the dice.'],
    ['Proficiency', 'An extra bonus for everything you have learned. It grows with your level. A full dot means learned, a double one means you add it twice.'],
    ['Saving throw', 'A roll to get out of trouble: dodge the fire, shake off the poison.'],
    ['Passive Perception', 'What you notice without looking for it.'],
    'Tap a skill, a save or an attack to roll it.']],
  story: ['Playing a story', 'book', 'Choices, your own ideas, and the buttons', [
    ['What you do', 'Tap one of the suggestions, or write anything in the box below them. Say who does it: "Mira picks the lock while Bram watches the door."'],
    ['Faces', 'Tap a face for that hero: talk, items, spells, the sheet. The ring is the hit points; a hurt hero looks hurt.'],
    ['Small buttons', 'The wand casts a spell, the tent is for resting, the book is your journal with quests, people, places and notes. A bag appears when there is a shop.'],
    ['Story menu', 'The three lines at the top: help each other, set the tone, correct the last page, end the story.'],
    ['Wrong or strange?', 'Tell the Dungeon Master so in the story menu, or put it into the notes of the journal. Notes are never forgotten.']]],
  dice: ['Dice and rolls', 'dice', 'The app rolls every die', [
    ['A check', 'When something can go wrong, the Dungeon Master asks for a roll: a 20-sided die plus your bonus against a number. Easy is 10, hard is 20.'],
    ['Fair', 'The app rolls with the random numbers of your device. The Dungeon Master sees the result and must live with it.'],
    ['Advantage', 'Two dice, the better one counts. Disadvantage: the worse one counts.'],
    ['Inspiration', 'The star on a face. Use it to roll again after a bad roll. You get it for good play.'],
    ['20 and 1', 'In an attack a 20 always hits and doubles the damage dice; a 1 always misses.'],
    'In Settings the big 3D dice can be slow, quick or off. A tap always hurries them.']],
  fight: ['Fights', 'sword', 'Your turn, step by step', [
    ['The order', 'The faces at the top show who comes when. Everybody has one turn in a round.'],
    ['Your turn', 'Walk, use one action and one bonus action, in any order. The line under your name shows what is left.'],
    ['Walk', 'Tap a green square. Leaving the side of an enemy lets it strike at you once, unless you Disengage first.'],
    ['Attack', 'The big round button, or tap an enemy. Red circles show whom you can reach.'],
    ['Actions', 'Dash: walk twice as far. Dodge: harder to hit. Help, Hide, Ready, Grapple and Shove are there too.'],
    ['Behind things', 'Trees, walls and boxes protect. Higher ground and darkness count too.'],
    ['The camera', 'Drag to slide, two fingers to zoom, turn and tilt. The four corners button shows everybody.'],
    'Tap anybody to read about them. The open book keeps every roll of the fight.']],
  talk: ['Say or try anything', 'talk', 'Talk, trick, scare or run away', [
    ['Say, try', 'The violet button. Write whatever you like: "I kick the table over", "Lay down your weapons!"'],
    ['How it works', 'The Dungeon Master chooses what to roll and what may happen. You see it first and can still say no. The app rolls.'],
    ['What it costs', 'Talking is free. A trick or a serious attempt to persuade costs your action.'],
    ['Peace', 'Enemies who think can be calmed, frightened or bought. Beasts can be scared off. The dead and machines do not listen.'],
    ['They lose heart', 'When their leader falls or most of them are down, enemies may run or give up. You still get the experience.'],
    ['Run away', '"Everybody run!" ends the fight if all of you get off the field. No treasure, but you live.'],
    ['Teammates', 'Write an order: "Bram, protect Mira." Or tap the teammate and choose.']]],
  magic: ['Spells', 'wand', 'Slots, cantrips and concentration', [
    ['Cantrips', 'Small spells you can cast as often as you like. They grow with your level.'],
    ['Spell slots', 'Bigger spells use up a slot. The dots show how many are left. A long rest brings them back; for a Warlock a short rest is enough.'],
    ['Stronger', 'Many spells do more in a higher slot. The game asks which one you want.'],
    ['Prepared', 'You can only cast what is prepared. The sheet shows how many you may have. Most classes can change some after a long rest.'],
    ['Concentration', 'Some spells last only while you concentrate. You can hold one at a time, and a hit may break it.'],
    ['In a story', 'Tap the wand, or type it: "I cast Light". The game checks that the hero knows the spell and uses up the slot.'],
    ['Rituals', 'Outside a fight a spell marked as a ritual can be cast slowly, without a slot.'],
    'The Spell gallery (first screen, More) shows every spell.']],
  rest: ['Rest, healing and death', 'tent', 'What to do when you are hurt', [
    ['Short rest', 'One hour. Spend Hit Dice to get hit points back; some powers return.'],
    ['Long rest', 'A night. All hit points, all spell slots, and all Hit Dice. You need a safe enough place, once a day.'],
    ['Healing', 'Spells, potions, and a Healer\'s Kit to keep somebody alive.'],
    ['At 0', 'A hero falls. On each turn a die decides: three times 10 or more and the hero is stable, three times less and it is over. Any healing brings the hero back at once.'],
    ['Dead', 'High magic can bring the dead back. If all fall, the Dungeon Master tells what happens next; it does not have to be the end.']]],
  party: ['Your group', 'people', 'Friends, orders and the shared pouch', [
    ['Who plays whom', 'Up to four heroes. Play them all yourself, or let the app play some: tap a face, then the sheet.'],
    ['Friendship', 'Heroes start as strangers and can become close friends, through five steps. Helping, saving and talking brings them closer. See Journal, Group.'],
    ['Orders', 'Tap a face to ask, help or give an order. The hero answers in their own way.'],
    ['Everybody together', 'When the whole group sneaks or climbs, all roll, and half of you must make it.'],
    ['Shared pouch', 'Found things go in there. Take out what you need, or ask who wants it.'],
    ['Thinking for themselves', 'In the fight menu you can let the Dungeon Master\'s AI choose for teammates. Off, they follow good sense and your orders.']]],
  level: ['Getting better', 'up', 'Experience and levels', [
    ['Two ways', 'When you begin a story you choose: experience points for fights and deeds, or a level at big moments of the story.'],
    ['The arrow', 'A small arrow on a face means: this hero can go up. Open the sheet and tap Level up.'],
    ['What you get', 'More hit points, new class powers, more or bigger spells. At level 3 you choose a subclass, at 4, 8, 12, 16 and 19 a feat or better abilities.'],
    'Level 20 is the top.']],
  words: ['Conditions', 'eye', 'Poisoned, prone and the others', () => import('./fight/core.js').then(m => ['Blinded', 'Charmed', 'Deafened', 'Exhausted', 'Frightened', 'Grappled', 'Incapacitated', 'Invisible', 'Paralyzed', 'Petrified', 'Poisoned', 'Prone', 'Restrained', 'Stunned', 'Unconscious'].map(n => [n, m.COND[n]]))],
  dm: ['The Dungeon Master', 'spark', 'Who tells the story, and what it costs', [
    ['Who it is', 'An AI. It plays the world and everybody in it, but not your heroes. It cannot change dice, hit points or treasure as it likes: the app checks everything.'],
    ['On claude.ai', 'Claude tells the story, with your own claude.ai account and your normal Claude limit. In Settings you can choose which Claude: Sonnet, Opus or Haiku.'],
    ['On the website', 'An AI from openrouter.ai tells the story, with your own key. Type it into Settings, choose a model and tap Test. The game shows about what each story costs. The key stays in this browser.'],
    ['Ask as yourself', 'The speech bubble with the question mark, at the top of a story: ask what is going on, who somebody is, or how a rule works. The story waits, and it costs no time and no roll.'],
    ['In Indonesian', 'Settings, Language of the story: the Dungeon Master writes in Bahasa Indonesia, and you can too. To cast a spell in your own words, write "aku merapal" and its English name.'],
    ['It takes long, or stops', 'Tap Try again. Nothing is lost: your last page and all rolls are saved.']]],
  save: ['Saving and files', 'save', 'Backup, and sharing one hero or story', [
    ['By itself', 'The game saves after every page and in fights after every turn.'],
    ['Where', 'On claude.ai in your private storage, the same on all your devices. On the website only in this browser: clearing it deletes everything.'],
    ['Backup file', 'Settings, Save backup file. It holds all heroes and stories. The website reminds you after a week.'],
    ['One hero or one story', 'On the hero sheet (Story) and in the story menu, tap Save as a file. On another device: Settings, Open a file.']]],
  limits: ['What works differently here', 'pen', 'Rules that are shorter, or told as story', [
    ['Told as story', 'Making illusions real (Illusionist, level 14) and disguises of the Assassin: write what you do, the Dungeon Master decides.'],
    ['Shorter', 'Wild Magic has ten surges of our own. The Beast Master\'s companion chooses its own moves. Aspect of the Wilds is chosen once.'],
    ['In fights', 'Nobody can be pushed into lava or over an edge. Boxes and trees burst from big blasts, but cannot be attacked one by one.'],
    ['Not yet', 'Making things yourself (crafting).'],
    'Cards of powers say it too, when something works differently.']],
};
const page = async k => { let L = HELP[k][3]; if (typeof L === 'function') L = await L(); return el('div.help4', {}, L.map(x => Array.isArray(x) ? el('p', {}, el('b', {}, x[0]), ' ', x[1]) : el('p.soft', {}, x))); };
const cards = tap => el('div.list.one', {}, Object.entries(HELP).map(([k, [t, i, s]]) => el('button.card.hero.press', { onclick: () => tap(k) }, icon(i), el('div.t', {}, el('b', {}, t), el('small', {}, s)))));
// opens one topic; from there all others can be reached. The screen behind stays as it is
export async function help(k) { while (k) { const r = await popup(k === 'all' ? 'How to play' : HELP[k][0], k === 'all' ? end => [cards(end)] : [await page(k)], k === 'all' ? [['Close', null]] : [['All topics', 'all'], ['Close', null, 'main']]); k = r; } }
export const helpBtn = (k, cls) => ib('help', 'Help: ' + HELP[k][0], () => help(k), cls);
export function helpScreen({ home }) { show('help', el('section.page', {}, bar('How to play', home), el('div.scroll', {}, el('p.lead', {}, 'Short pages, one for each question. The ? on other screens opens the right one.'), cards(help)))); }
