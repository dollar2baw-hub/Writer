"""Round 10: Codex's redrawn tu tien buttons (design/raw/10-nut-tu-tien) -> public/assets/theme/buttons/.
Each output keeps the exact pixel size AND the opaque box of the file it replaces (read from git at
BASE, the last commit with the old art), so the CSS slices/outsets in tuTien.css still fit.
States are derived here. Run: python3 -I scripts/build-tutien-buttons.py"""
import glob, io, os, re, subprocess
from PIL import Image, ImageEnhance

BASE = 'f133343'
RAW = 'design/raw/10-nut-tu-tien/'
DST = 'public/assets/theme/'
FAMILY = [  # (path prefix, raw normal, raw for the 'selected'/'on' state)
    ('buttons/text/btn-lenh-bai-sm-', 'btn-primary-sm', None),
    ('buttons/text/btn-lenh-bai-', 'btn-primary', None),
    ('buttons/text/btn-cuon-thu-', 'btn-secondary', None),
    ('buttons/text/btn-ngoc-phu-', 'btn-ai', None),
    ('buttons/text/btn-an-son-', 'btn-danger', None),
    ('buttons/group/chip-ngoc-', 'chip', 'chip-on'),
    ('buttons/group/segment-rail-', 'segment-rail', None),
    ('buttons/group/segment-pick-', 'btn-primary-sm', None),
    ('buttons/icon/icon-ngoc-boi-', 'round-lg', 'round-lg-on'),
    ('buttons/icon/icon-hat-chau-', 'round-sm', None),
]

def raw(name):
    im = Image.open(RAW + name + '.png').convert('RGBA')
    return im.crop(im.split()[3].point(lambda a: 255 if a > 16 else 0).getbbox())

def old(path):
    return Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{BASE}:{path}'], capture_output=True, check=True).stdout)).convert('RGBA')

def fit(art, ref, round_=False):
    size = ref.size
    bb = ref.split()[3].point(lambda a: 255 if a > 16 else 0).getbbox() or (0, 0) + size
    bw, bh = bb[2] - bb[0], bb[3] - bb[1]
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    if round_:                                                       # round art in a tall pendant box: contain
        k = min(bw / art.width, bh / art.height); nw, nh = round(art.width * k), round(art.height * k)
        out.paste(art.resize((nw, nh), Image.LANCZOS), ((size[0] - nw) // 2, (size[1] - nh) // 2))
    else:
        out.paste(art.resize((bw, bh), Image.LANCZOS), bb[:2])
    return out

def state(im, st):
    if st in ('hover', 'focus'): return ImageEnhance.Brightness(im).enhance(1.10)
    if st == 'pressed': return ImageEnhance.Brightness(im).enhance(0.86)
    if st == 'disabled':
        g = ImageEnhance.Color(im).enhance(0.25); g.putalpha(g.split()[3].point(lambda v: int(v * 0.6))); return g
    if st == 'danger':
        t = ImageEnhance.Color(im).enhance(0.4); a = im.split()[3]
        t = Image.blend(t, Image.new('RGBA', im.size, (190, 50, 40, 255)), 0.3); t.putalpha(a); return t
    return im

made = 0
files = subprocess.run(['git', 'ls-tree', '-r', '--name-only', BASE, DST + 'buttons/'], capture_output=True, text=True, check=True).stdout.split()
for f in files:
    rel = f[len(DST):]
    fam = next((x for x in FAMILY if rel.startswith(x[0])), None)
    if not fam or not rel.endswith('.png'): continue
    m = re.match(r'([a-z]+)-(dark|light)\.png$', rel[len(fam[0]):])
    if not m: continue
    st = m.group(1)
    src = fam[2] if st in ('selected', 'on') and fam[2] else fam[1]
    im = state(fit(raw(src), old(f), rel.startswith("buttons/icon/")), st)
    im.save(f, optimize=True); made += 1
print(made, 'files written')
