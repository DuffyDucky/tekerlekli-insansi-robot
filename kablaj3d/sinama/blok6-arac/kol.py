import sys,os
from PIL import Image,ImageDraw
out,sut,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);fs=sys.argv[4:]
ims=[]
for f in fs:
    p=os.path.join(os.path.dirname(__file__),'../blokA-arac/ekran',f+'.jpg')
    if not os.path.exists(p): print('yok',f); continue
    i=Image.open(p); i=i.resize((w,int(i.height*w/i.width))); ImageDraw.Draw(i).text((6,6),f,fill=(255,0,0)); ims.append(i)
h=max(i.height for i in ims);n=(len(ims)+sut-1)//sut
k=Image.new('RGB',(w*sut,h*n),'white')
for j,i in enumerate(ims): k.paste(i,((j%sut)*w,(j//sut)*h))
k.save(os.path.join(os.path.dirname(__file__),'../blokA-arac/ekran',out+'.jpg'),quality=82)
