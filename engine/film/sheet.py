import sys,glob
from PIL import Image, ImageDraw
fs=sys.argv[2:]; n=len(fs); cols=min(n,6); rows=(n+cols-1)//cols; w,h=300,533
s=Image.new('RGB',(cols*w,rows*(h+24)),'white'); d=ImageDraw.Draw(s)
for i,f in enumerate(fs):
    im=Image.open(f).resize((w,h)); x,y=(i%cols)*w,(i//cols)*(h+24); s.paste(im,(x,y+24)); d.text((x+5,y+5),f.split('/')[-1],fill='black')
s.save(sys.argv[1])
