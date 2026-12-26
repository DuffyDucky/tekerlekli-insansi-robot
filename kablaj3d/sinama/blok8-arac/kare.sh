# bash kare.sh <ders> <a> <b> <ön ad>: adımları fareyle oynar, kareleri çeker, kolaj yapar (scratchpad)
cd "$(dirname "$0")/../.."; bash ../montaj3d/sinama/blok7-arac/bekle.sh || exit 1; SURE=${SURE:-300000} node sinama/blokA-arac/kos.cjs "sinama/blok8-aday/index.html#$1" sinama/blokB-arac/kare.cjs "$1|$2|$3|$4" 2>&1 | cut -c1-900
python -X utf8 - "$4" <<'P'
import sys,glob,os
from PIL import Image
f=sorted(glob.glob(f'sinama/blokA-arac/ekran/{sys.argv[1]}-*.jpg'));O=os.environ['LOCALAPPDATA'].replace('\\','/')+'/Temp/claude/s/461384217887/scratchpad/'
for n in range(0,len(f),9):
    im=Image.new('RGB',(1920,1080))
    for i,p in enumerate(f[n:n+9]): im.paste(Image.open(p).resize((640,360),Image.LANCZOS),((i%3)*640,(i//3)*360))
    im.save(O+f'{sys.argv[1]}-{n//9}.jpg',quality=88)
print(len(f),'kare')
P
