"""Codex round 11 (chat box art): design/raw/11-chat -> public/assets/theme{,-xmas}/.

Run: python3 -I scripts/build-chat-art.py
- tt-/xmas-avatar.png -> chat/avatar.png (128 px) in the tu tien / Christmas set
- tt-/xmas-empty.png  -> chat/empty.webp (480 px wide, cropped to the drawing)
- 8 icons             -> buttons/icons/<name>.png (96 px black masks, ~10% margin) in both sets
"""
import os
from PIL import Image

RAW = 'design/raw/11-chat'
SETS = {'tt': 'public/assets/theme', 'xmas': 'public/assets/theme-xmas'}
ICONS = ['messages-square', 'paperclip', 'folder-open', 'send', 'square-pen', 'bookmark-plus', 'refresh-cw', 'image']


def crop(im, thr=10):
    box = im.getchannel('A').point(lambda a: 255 if a > thr else 0).getbbox()
    return im.crop(box)


def square(im, margin):
    side = int(max(im.size) * (1 + 2 * margin))
    out = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    out.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    return out


for key, base in SETS.items():
    os.makedirs(f'{base}/chat', exist_ok=True)
    av = square(crop(Image.open(f'{RAW}/{key}-avatar.png').convert('RGBA')), 0.0)
    av.resize((128, 128), Image.LANCZOS).save(f'{base}/chat/avatar.png', optimize=True)
    em = crop(Image.open(f'{RAW}/{key}-empty.png').convert('RGBA'))
    em = em.resize((480, round(480 * em.height / em.width)), Image.LANCZOS)
    em.save(f'{base}/chat/empty.webp', quality=88, method=6)

for name in ICONS:
    im = crop(Image.open(f'{RAW}/{name}.png').convert('RGBA'), 40)
    alpha = square(im, 0.1).getchannel('A').resize((96, 96), Image.LANCZOS)
    mask = Image.new('RGBA', (96, 96), (0, 0, 0, 0))
    mask.putalpha(alpha)
    for base in SETS.values():
        mask.save(f'{base}/buttons/icons/{name}.png', optimize=True)
print('ok')
