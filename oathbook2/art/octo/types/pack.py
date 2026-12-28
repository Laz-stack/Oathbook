# python3 pack.py : puts the sample figures into the game (section "New figures"): src/art/samples/<name>.webp and list.js.
# The Fireball comes from fire.mjs (comet.webp, burst.webp). All others are drawn by ../big/medium.js and strange.js in the look of the big monsters; every moment has its own picture. The last number in the list: how big one pixel is in the battle
import json, os, pathlib, re, shutil, subprocess, tempfile
here = pathlib.Path(__file__).resolve().parent; out = here / '../../../src/art/samples'; out.mkdir(exist_ok=True)
BIG = {'bram': 'Bram', 'bandit': 'Bandit', 'goblin': 'Goblin Warrior', 'wolf': 'Wolf', 'wyrmling': 'Red Dragon Wyrmling', 'armor': 'Animated Armor', 'ghost': 'Ghost', 'ooze': 'Gray Ooze', 'rats': 'Swarm of Rats'}
t = tempfile.mkdtemp(); subprocess.run(['node', 'pack.mjs', '|'.join(BIG.values())], cwd=here / '../big', check=True, env={**os.environ, 'SMALL': '1', 'PACK_TO': t}); l = open(t + '/list.mjs').read(); L = []
for name, n in BIG.items():
    shutil.copy(t + '/' + re.sub('[^a-z]+', '_', n.lower()) + '.webp', out / (name + '.webp')); L.append(json.dumps(name) + ':' + re.search('"' + n + r'":(.*)\]', l).group(1) + ',1]')
(out / 'list.js').write_text('// Made by art/octo/types/pack.py. Do not change by hand. The same form as big_list.js\nexport const SAMPLES = {\n' + ',\n'.join(L) + '\n};\n'); subprocess.run(['node', 'fire.mjs', str(out)], cwd=here, check=True); print('packed', *BIG)
