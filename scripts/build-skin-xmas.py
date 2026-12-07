"""Post-process Codex's Christmas raws (design/raw/09-xmas) into public/assets/theme-xmas/.
Every image the tu tiên skin references gets a twin with the SAME pixel size, so the generated
skin CSS (same slices) fits. States are derived here (hover/pressed/disabled/...)."""
import os, re, sys
from PIL import Image, ImageEnhance, ImageOps

RAW = 'design/raw/09-xmas/'
SRC = 'public/assets/theme/'
DST = 'public/assets/theme-xmas/'
refs = sorted(set(re.findall(r"/assets/theme/([A-Za-z0-9_./-]+\.(?:png|webp|svg))", open('src/theme/tuTien.css', encoding='utf-8').read())))

def raw(name):
    im = Image.open(RAW + name).convert('RGBA')
    if name == 'logo.png':                      # delivered on black: knock the corners out
        px = im.load(); w, h = im.size
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if max(r, g, b) < 28: px[x, y] = (0, 0, 0, 0)
    if name.startswith('m-sheet'):              # the bow overlaps the top edge: lift it out
        a = im.split()[3]; w, h = im.size
        top = next(y for y in range(h) if (lambda xs: xs and xs[-1] - xs[0] > w * .7)([x for x in range(0, w, 4) if a.getpixel((x, y)) > 16]))
        bow = im.crop((int(w * .34), 0, int(w * .66), top + int(h * .06)))
        body = im.crop((0, top, w, h)); px = body.load()
        src_x = int(w * .28)
        for y in range(0, int(h * .06)):
            c = px[src_x, y]
            for x in range(int(w * .35), int(w * .65)): px[x, y] = c
        BOWS[name] = bow
        im = body
    bb = im.split()[3].point(lambda a: 255 if a > 16 else 0).getbbox()
    return im.crop(bb) if bb else im

def state(im, st):
    if st in ('hover', 'focus'):
        return ImageEnhance.Brightness(im).enhance(1.10)
    if st == 'pressed':
        return ImageEnhance.Brightness(im).enhance(0.86)
    if st == 'disabled':
        g = ImageEnhance.Color(im).enhance(0.25)
        a = g.split()[3].point(lambda v: int(v * 0.6)); g.putalpha(a); return g
    return im

def theme_of(p):
    return 'light' if '-light' in p else 'dark'

def pick(p):
    """Return (raw file, state) for a referenced path, or None for a transparent placeholder."""
    t = theme_of(p)
    st = next((s for s in ('hover', 'pressed', 'disabled', 'focus', 'selected', 'saved', 'dirty', 'danger', 'error', 'on') if f'-{s}-' in p or p.endswith(f'-{s}.png')), 'normal')
    b = os.path.basename(p)
    L = lambda dark, light: light if t == 'light' else dark
    table = [
        (r'^backgrounds/.*desktop', L('bg-desktop-night.png', 'bg-desktop-day.png')),
        (r'^backgrounds/.*mobile', L('bg-mobile-night.png', 'bg-mobile-day.png')),
        (r'^textures/tex-silk', 'tex-dark.png'), (r'^textures/tex-rice', 'tex-light.png'),
        (r'^toolbar/tb-band-light', 'tb-band-light.png'), (r'^toolbar/tb-band', 'tb-band.png'),
        (r'^toolbar/well-sq-on', 'well-sq-on.png'), (r'^toolbar/well-sq', 'well-sq.png'),
        (r'^toolbar/well-on', 'well-on.png'), (r'^toolbar/well', 'well.png'),
        (r'^deco/mountains', 'deco-bottom.png'), (r'^deco/cranes', 'deco-sleigh.png'),
        (r'^deco/branch-corner', 'deco-corner.png'), (r'^deco/divider', 'deco-divider.png'),
        (r'^deco/seal', 'deco-seal.png'), (r'^deco/empty', 'deco-empty.png'), (r'^illustrations/', 'deco-empty.png'),
        (r'^ui/controls/row-selected-mark', 'row-mark.png'),
        (r'^fields/card-board', 'card-board.png'), (r'^fields/card-title-band', 'card-title-band.png'),
        (r'^fields/progress-track|^ui/controls/progress-track', 'progress-track.png'),
        (r'^fields/progress-fill|^ui/controls/progress-fill', 'progress-fill.png'),
        (r'^buttons/text/btn-lenh-bai-sm', 'btn-primary-sm.png'),
        (r'^buttons/text/btn-lenh-bai|^ui/buttons/btn-primary', 'btn-primary.png'),
        (r'^buttons/text/btn-cuon-thu|^ui/buttons/btn-secondary', 'btn-secondary.png'),
        (r'^buttons/text/btn-ngoc-phu', 'btn-ai.png'), (r'^buttons/text/btn-an-son|^ui/buttons/btn-danger', 'btn-danger.png'),
        (r'^buttons/group/chip-ngoc-selected|^ui/controls/chip-selected', 'btn-primary-sm.png'),
        (r'^buttons/group/chip-ngoc|^ui/controls/chip', 'chip.png'),
        (r'^buttons/group/segment-rail|^ui/controls/segment-track', 'segment-rail.png'),
        (r'^buttons/group/segment-pick|^ui/controls/segment-thumb', 'btn-primary-sm.png'),
        (r'^buttons/icon/icon-ngoc-boi-on', 'round-lg-on.png'), (r'^buttons/icon/icon-ngoc-boi', 'round-lg.png'),
        (r'^buttons/icon/icon-hat-chau', 'round-sm.png'),
        (r'^fields/field-area|^ui/inputs/input-field', L('field-area-dark.png', 'field-area-light.png')),
        (r'^fields/field-line', L('field-line-dark.png', 'field-line-light.png')),
        (r'^fields/field-select-arrow', 'select-arrow.png'),
        (r'^ui/frames/frame-modal|^ui/frames/frame-panel|^ui/frames/frame-page', 'frame-modal.png'),
        (r'^ui/frames/frame-confirm', 'frame-confirm.png'), (r'^ui/frames/frame-card', 'frame-card.png'),
        (r'^ui/frames/frame-toast', 'frame-toast.png'), (r'^ui/ornaments/orn-peach-branch', 'dialog-corner.png'),
        (r'^ui/ornaments/orn-divider', 'deco-divider.png'),
        (r'^mobile/m-topbar', L('m-topbar.png', 'm-topbar-light.png')),
        (r'^mobile/m-sheet-handle', None),
        (r'^mobile/m-sheet', L('m-sheet.png', 'm-sheet-light.png')),
        (r'^mobile/m-drawer', L('m-drawer.png', 'm-drawer-light.png')),
    ]
    for pat, r in table:
        if re.search(pat, p):
            return r, st
    return None, st

BOWS = {}
made, blank, icons = [], [], 0
for p in refs:
    out = DST + p
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if p.startswith('buttons/icons/'):           # icons are colour masks: reuse
        Image.open(SRC + p).save(out); icons += 1; continue
    if p.endswith('.svg'):                        # logo: raster stand-in, same name
        im = raw('logo.png').resize((512, 512), Image.LANCZOS)
        im.save(out.replace('.svg', '.png'))
        open(out, 'w').write('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512"><image width="512" height="512" href="brand-seal.png" xlink:href="brand-seal.png"/></svg>')
        made.append(p); continue
    size = Image.open(SRC + p).size
    r, st = pick(p)
    if p.startswith('mobile/m-sheet-handle'):
        raw('m-sheet.png'); im = BOWS['m-sheet.png']; bb = im.split()[3].point(lambda a: 255 if a > 16 else 0).getbbox(); im = im.crop(bb)
        size = (72, round(72 * im.height / im.width))
    elif r is None:
        Image.new('RGBA', size, (0, 0, 0, 0)).save(out); blank.append(p); continue
    else:
        im = raw(r)
    if r and r.startswith(('bg-', 'tex-')):
        im = ImageOps.fit(im.convert('RGB'), size, Image.LANCZOS).convert('RGBA')
    elif p.startswith(('deco/', 'illustrations/', 'ui/ornaments/')):
        # Free-standing pictures: keep their shape (contain); corner pieces hug the top-right.
        k = min(size[0] / im.width, size[1] / im.height); nw, nh = round(im.width * k), round(im.height * k)
        canvas = Image.new('RGBA', size, (0, 0, 0, 0))
        corner = 'corner' in p or 'peach-branch' in p
        canvas.paste(im.resize((nw, nh), Image.LANCZOS), (size[0] - nw if corner else (size[0] - nw) // 2, 0 if corner else (size[1] - nh) // 2))
        im = canvas
    elif not p.startswith(('buttons/', 'ui/buttons/', 'ui/controls/chip', 'ui/controls/segment')):
        im = im.resize(size, Image.LANCZOS)
    else:
        # Fit into the tu tien art's own opaque box, so its transparent margins (which the CSS
        # compensates with border-image-outset) are kept and nothing overflows the button box.
        bb = Image.open(SRC + p).convert('RGBA').split()[3].point(lambda a: 255 if a > 16 else 0).getbbox() or (0, 0) + size
        canvas = Image.new('RGBA', size, (0, 0, 0, 0))
        bw, bh = bb[2] - bb[0], bb[3] - bb[1]
        if abs((im.width / im.height) / (bw / bh) - 1) > 0.15:   # very different shape: contain, don't squash
            k = min(bw / im.width, bh / im.height); nw, nh = round(im.width * k), round(im.height * k)
            canvas.paste(im.resize((nw, nh), Image.LANCZOS), ((size[0] - nw) // 2, bb[1] + (bh - nh) // 2))
        else:
            canvas.paste(im.resize((bw, bh), Image.LANCZOS), bb[:2])
        im = canvas
    if st == 'danger':
        im = ImageEnhance.Color(im).enhance(0.4); im = Image.blend(im, Image.new('RGBA', size, (190, 30, 50, 255)), 0.25); 
    im = state(im, st)
    if out.endswith('.webp'):
        im.save(out, 'WEBP', quality=86, method=6)
    else:
        im.save(out, optimize=True)
    made.append(p)
print(f'{len(made)} made, {icons} icons reused, {len(blank)} transparent placeholders')
for b in blank: print('  blank:', b)
