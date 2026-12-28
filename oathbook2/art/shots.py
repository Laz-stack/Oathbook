# python3 art/shots.py <folder with the pictures of shots.mjs> : packs them for the model gallery into src/art/shots/
import json, pathlib, sys
from PIL import Image
F = sorted(pathlib.Path(sys.argv[1]).glob('*.png')); R = pathlib.Path(__file__).resolve().parent / '../src/art/shots'; W, H = 252, 210; O = Image.new('RGB', (W * 10, H * -(-len(F) // 10)))
for i, f in enumerate(F): O.paste(Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS), (i % 10 * W, i // 10 * H))
R.mkdir(exist_ok=True); O.save(R / 'shots.webp', quality=80, method=5); (R / 'list.js').write_text('// Made by art/shots.py. Pictures of the places and objects (o_...), ten in a row\nexport const SHOTS = ' + json.dumps([f.stem for f in F]) + ';\n'); print(len(F), 'pictures', (R / 'shots.webp').stat().st_size // 1024, 'KB')
