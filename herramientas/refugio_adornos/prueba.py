import sys,importlib
from pix import *
m=importlib.import_module(sys.argv[1]);k=int(sys.argv[3]) if len(sys.argv)>3 else 5
H=Image.new('RGBA',(1500,980),(58,62,92,255));x=y=6;mm=0
for n in sys.argv[2].split(','):
    r=getattr(m,n);r=r() if callable(r) else r
    for im in r[:4] if len(r)<8 else [r[0],r[2],r[5],r[7]]:
        print(n,im.size);i=im.resize((im.width*k,im.height*k),0)
        if x+i.width>1496:x=6;y+=mm+8;mm=0
        H.alpha_composite(i,(x,y));x+=i.width+10;mm=max(mm,i.height)
H=H.crop((0,0,1500,min(980,y+mm+6)));H.save('/tmp/claude-0/s/465998373173/scratchpad/swarm/refugio-adornos/p.png')
