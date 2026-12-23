# Kontaktkarta: python tools/kontakt.py ut.png per_rad bredd fil1 fil2 …
import sys
from PIL import Image
ut,n,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);f=sys.argv[4:]
im=[Image.open(p).convert('RGB') for p in f];im=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in im]
h=max(i.height for i in im);r=(len(im)+n-1)//n
o=Image.new('RGB',(n*(w+6),r*(h+6)),(20,20,20))
for k,i in enumerate(im):o.paste(i,((k%n)*(w+6),(k//n)*(h+6)))
o.save(ut)
