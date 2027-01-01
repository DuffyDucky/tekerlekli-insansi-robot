"""python kolaj.py <kare klasörü> <çıktı klasörü>: kare-<bölüm>-<en>-<no>-<iş>-a/b.png karelerinden kolaj. Solda işin başı, sağda ortası; her sayfada iki iş, yazılar okunacak boyda"""
import glob, os, re, sys
from PIL import Image, ImageDraw, ImageFont
g, o = sys.argv[1:3]; os.makedirs(o, exist_ok=True); isler = {}
for p in glob.glob(os.path.join(g, "kare-*.png")):
    m = re.match(r"kare-(\w+)-(\d+)-(\d+)-(.+?)(?:-([ab]))?\.png$", os.path.basename(p))
    if m: isler.setdefault((m[1], m[2]), {}).setdefault((int(m[3]), m[4]), {})[m[5] or "a"] = p
yazi = ImageFont.truetype("arial.ttf", 20)
for (b, en), l in sorted(isler.items()):
    s = sorted(l.items())
    for n in range(0, len(s), 2):
        im = Image.new("RGB", (1920, 1130), "#202428"); d = ImageDraw.Draw(im)
        for i, ((no, ad), k) in enumerate(s[n:n + 2]):
            for j, h in enumerate("ab"):
                if h in k:
                    f = Image.open(k[h]).convert("RGB"); f.thumbnail((958, 540), Image.LANCZOS); im.paste(f, (j * 961, i * 565 + 25))
                    d.text((j * 961 + 6, i * 565 + 1), f"{no} {ad.replace('_', ':')} {'başı' if h == 'a' else 'ortası'}", fill="white", font=yazi)
        im.save(os.path.join(o, f"{b}-{en}-{n // 2:02d}.jpg"), quality=88)
    print(b, en, len(s), "iş")
