# python kolaj.py <önek> <çıktı> ad… : ekranları iki sütunda birleştirir
import sys,os
from PIL import Image
k=os.path.join(os.path.dirname(__file__),'..','blokA-arac','ekran'); on,c,*a=sys.argv[1:]; g=[Image.open(os.path.join(k,f'{on}-{x}.jpg')) for x in a]; w=max(i.width for i in g); h=max(i.height for i in g); n=(len(g)+1)//2
r=Image.new('RGB',(2*w,n*h))
for i,x in enumerate(g): r.paste(x,((i%2)*w,(i//2)*h))
r.thumbnail((2000,2000)); r.save(c,quality=82)
