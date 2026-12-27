import sys, glob, os
from PIL import Image
os.makedirs('static/img', exist_ok=True)
for f in glob.glob('/tmp/png/*.png'):
    n = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA')
    if n == 'og':
        bg = Image.new('RGBA', im.size, sys.argv[1]); bg.alpha_composite(im); bg.convert('RGB').save('static/img/og.jpg', quality=86); continue
    im.save(f'static/img/{n}.webp', quality=84, method=5)
    if im.width == 900: im.resize((450, 450), Image.LANCZOS).save(f'static/img/{n}-450.webp', quality=82, method=5)
