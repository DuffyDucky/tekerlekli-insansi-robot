"""python kolaj.py <kare klasörü> <çıktı klasörü>: F14-… ve F15-… karelerini 3 × 3 kolaj yapar"""
import glob, os, sys
from PIL import Image
g, o = sys.argv[1:3]; os.makedirs(o, exist_ok=True)
for on in ("F14-1280", "F14-1254", "F15-1280", "F15-1254"):
    f = sorted(glob.glob(os.path.join(g, on + "-*.jpg")))
    for n in range(0, len(f), 9):
        im = Image.new("RGB", (1920, 1080))
        for i, p in enumerate(f[n:n + 9]): im.paste(Image.open(p).resize((640, 360), Image.LANCZOS), ((i % 3) * 640, (i // 3) * 360))
        im.save(os.path.join(o, "%s-%02d.jpg" % (on, n // 9)), quality=88)
    print(on, len(f), "kare")
