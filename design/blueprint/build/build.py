# Rebuilds public/blueprint/index.html from src.html and the data files next to it.
from pathlib import Path
d = Path(__file__).parent
s = (d / 'src.html').read_text(encoding='utf-8')
for key, name in [('__LAND__', 'land.b64'), ('__GLS__', 'glasses_pts.b64'), ('__COAST__', 'coast.b64'), ('__GED__', 'gedges.b64'), ('__LENS__', 'lens.txt')]:
    s = s.replace(key, (d / name).read_text(encoding='utf-8'))
(d.parents[2] / 'public' / 'blueprint' / 'index.html').write_text(s, encoding='utf-8', newline='')
