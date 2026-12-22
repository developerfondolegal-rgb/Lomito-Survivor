# Herramientas de dibujo del refugio a tamaño nativo (1 píxel de aquí = 2 de pantalla): materiales y muebles
import os,sys,math,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as N
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','personajes'))
import rig as g
R=g.R
recorta=lambda a:Image.fromarray(a).crop(Image.fromarray(a).getbbox())
OSC='#14101c'
h=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))+(255,)
RA=dict(R,
 madera=['#2e1a18','#52301f','#7e4c2a','#a86c38','#d49a54'],madera2=['#24161a','#40261f','#5e3a28','#7e5234','#a47244'],pino=['#5a3a24','#86592e','#b5823f','#d9a95a','#f4d088'],
 teja=['#3c1a1c','#6a2c22','#9c4428','#c86434','#f0945a'],adobe=['#4a3228','#6e4a36','#94684a','#b48660','#d0a67c'],muro=['#5e5a72','#8c8698','#b8b0b4','#d8cfc8','#f2ebdc'],
 hierro=['#0e0f18','#1c1f2c','#2e3344','#465064','#74809a'],lata=['#3a4458','#5c6a80','#8896a8','#b4c2ce','#e8f2f6'],cobre=['#5a2418','#8c3e20','#c4662c','#ec9848','#ffd490'],
 celeste=['#1c4a5c','#2c7084','#4a9cac','#7cc8cc','#bcecE4'],menta=['#234e48','#33746a','#54a08c','#84c8ac','#c0ecd0'],mostaza=['#6a4214','#96641c','#c89030','#ecbc50','#ffe28c'],
 ladrillo=['#4a2024','#74342c','#a05038','#c4704c','#e49a70'],piedra=['#23263a','#3a3f56','#586078','#7c869c','#a8b2c4'],hoja=['#0e2c20','#18492c','#2a7038','#4c9a48','#8cc860'],
 morado=['#2e1a44','#4c2c6c','#7446a0','#a06ccc','#d0a4f0'],crema2=['#8c6c54','#b8946c','#dcc090','#f2deb0','#fff6d8'],vino=['#3a1024','#601c34','#902e44','#bc4c58','#e88484'],tela=['#1c2c5c','#2c4888','#4470b8','#74a0dc','#b4d4f8'],
 cemento=['#32364a','#4c5166','#6c7286','#8e95a6','#b4bac6'],tierra=['#1e1418','#30201e','#4a3226','#684832','#8a6444'])
class C:
    def __init__(s,w,hh):s.im=Image.new('RGBA',(w,hh));s.d=ImageDraw.Draw(s.im);s.w=w;s.h=hh
    def r(s,x,y,w,hh,c):
        if w>0 and hh>0:s.d.rectangle((x,y,x+w-1,y+hh-1),fill=h(c) if isinstance(c,str) else c)
    def l(s,x0,y0,x1,y1,c,w=1):s.d.line((x0,y0,x1,y1),fill=h(c) if isinstance(c,str) else c,width=w)
    def p(s,x,y,c):
        if 0<=x<s.w and 0<=y<s.h:s.im.putpixel((int(x),int(y)),h(c) if isinstance(c,str) else c)
    def e(s,x0,y0,x1,y1,c):s.d.ellipse((x0,y0,x1,y1),fill=h(c) if isinstance(c,str) else c)
    def pol(s,pts,c):s.d.polygon(pts,fill=h(c) if isinstance(c,str) else c)
    def b(s,x,y,w,hh,q):
        """Caja con luz arriba a la izquierda"""
        s.r(x,y,w,hh,q[2]);s.r(x,y+hh-1,w,1,q[0]);s.r(x+w-1,y,1,hh,q[1]);s.r(x,y,1,hh-1,q[3]);s.r(x,y,w-1,1,q[4])
    def pon(s,im,x,y):s.im.alpha_composite(im,(int(x),int(y))) if x>=0 and y>=0 else s._rec(im,int(x),int(y))
    def _rec(s,im,x,y):
        im=im.crop((max(0,-x),max(0,-y),im.width,im.height));s.im.alpha_composite(im,(max(0,x),max(0,y)))
    def pie(s,im,x,y):s.pon(im,x-im.width//2,y-im.height)
def borde(im,c=OSC,k=None):
    a=np.array(im);p=np.pad(a,((1,1),(1,1),(0,0)));m=p[...,3]>0;b=N.binary_dilation(m,g.CRUZ)&~m;p[b]=h(c);return Image.fromarray(p)
def obj(w,hh,f,c=OSC):
    q=C(w,hh);f(q);return borde(q.im,c)
def sello(filas,pal):
    q=C(max(map(len,filas)),len(filas))
    for j,f in enumerate(filas):
        for i,ch in enumerate(f):
            if ch!='.':q.p(i,j,pal[ch])
    return q.im
def lz(n,f,c=OSC):
    g.lienzo(n);L=g.Lienzo(c);f(L);return recorta(L.listo())
rnd=np.random.default_rng(7)
def ruido(w,hh,s,sem=1):
    a=N.gaussian_filter(np.random.default_rng(sem).standard_normal((hh,w)),s);return a/np.abs(a).max()
def pinta(q,m,x,y,c):
    a=np.array(q.im);sub=a[y:y+m.shape[0],x:x+m.shape[1]];sub[m[:sub.shape[0],:sub.shape[1]]]=h(c);a[y:y+m.shape[0],x:x+m.shape[1]]=sub;q.im=Image.fromarray(a);q.d=ImageDraw.Draw(q.im)
def moteado(im,q,amt=.06,sem=3):
    """Pone motas claras y oscuras sobre un color liso, para que no se vea plano"""
    a=np.array(im);r=np.random.default_rng(sem).random(a.shape[:2]);base=np.array(h(q[2]));m=(a==base).all(-1)
    a[m&(r<amt)]=h(q[1]);a[m&(r>1-amt*.7)]=h(q[3]);return Image.fromarray(a)
# ---------- materiales ----------
def adobe(w,hh,sem=1,q=None,bw=13,bh=6):
    q=q or RA['adobe'];c=C(w,hh);rr=np.random.default_rng(sem);c.r(0,0,w,hh,q[0])
    for j,y in enumerate(range(0,hh,bh)):
        x=-(j%2)*(bw//2)-int(rr.integers(0,2))
        while x<w:
            ww=bw+int(rr.integers(-2,3));t=int(rr.choice([1,2,2,2,3]));c.r(max(x,0),y,min(ww-1,ww-1+x) if x<0 else ww-1,bh-1,q[t]);
            c.r(max(x,0),y,ww-2 if x>=0 else ww-2+x,1,q[min(4,t+1)]);c.r(max(0,x),y+bh-2,ww-1 if x>=0 else ww-1+x,1,q[t-1])
            for _ in range(2):c.p(x+int(rr.integers(1,max(2,ww-2))),y+int(rr.integers(1,bh-1)),q[max(0,t-1)])
            x+=ww
    return c.im
def pared(w,hh,q,zoc,alto=22,dib='rayas',sem=2):
    c=C(w,hh);c.r(0,0,w,hh,q[2]);m=ruido(w,hh,6,sem);pinta(c,m>.45,0,0,q[1]) if dib is None else None
    if dib=='rayas':
        for x in range(4,w,12):c.r(x,0,4,hh,q[3]);c.r(x-1,0,1,hh,q[1])
    if dib=='flores':
        for j,y in enumerate(range(5,hh-alto,11)):
            for x in range(4+(j%2)*7,w,14):c.pon(sello(['.a.','aba','.a.','.c.'],dict(a=q[4],b=RA['vino'][3],c=RA['hoja'][2])),x,y)
    if dib=='rombos':
        for y in range(hh-alto):
            for x in range(w):
                if (x+y)%12==0 or (x-y)%12==0:c.p(x,y,q[3])
    if dib=='azulejo':
        for y in range(0,hh,8):c.r(0,y,w,1,q[1])
        for j,y in enumerate(range(0,hh,8)):
            for x in range(0,w,8):c.r(x,y,1,8,q[1]);c.p(x+1,y+1,q[4]);c.p(x+2,y+1,q[4])
    c.im=moteado(c.im,q,.03,sem);c.d=ImageDraw.Draw(c.im)
    if alto:
        y=hh-alto;c.r(0,y,w,alto,zoc[2]);c.r(0,y,w,1,zoc[4]);c.r(0,y+1,w,1,zoc[3]);c.r(0,y+2,w,1,zoc[0])
        for x in range(8,w,16):c.r(x,y+5,1,alto-8,zoc[1]);c.r(x+1,y+5,1,alto-8,zoc[3])
    c.r(0,0,w,2,q[0]);c.r(0,2,w,1,q[4]);return c.im
def descascarar(base,abajo,nivel=.1,sem=5,s=5,q=None):
    """Pared pintada que se cae a pedazos y deja ver el adobe"""
    q=q or RA['muro'];a=np.array(base);b=np.array(abajo);hh,w=a.shape[:2];m=ruido(w,hh,s,sem)>nivel
    a[m]=b[m];up=m&~np.roll(m,1,0);dn=~m&np.roll(m,1,0)&(np.arange(hh)[:,None]>0);a[up]=h('#2c1c1c');a[dn]=h(q[4]);return Image.fromarray(a)
def tablas(w,hh,q,paso=26,sem=1,alto=4):
    c=C(w,hh);rr=np.random.default_rng(sem)
    for j,y in enumerate(range(0,hh,alto)):
        x=-int(rr.integers(0,paso))
        while x<w:
            ww=paso+int(rr.integers(-6,7));t=int(rr.choice([1,2,2,3]));c.r(x,y,ww,alto,q[t]);c.r(x,y,ww,1,q[min(4,t+1)]);c.r(x+ww-1,y,1,alto,q[0])
            for _ in range(3):
                X=x+int(rr.integers(1,ww-3));c.r(X,y+int(rr.integers(1,alto)),int(rr.integers(2,6)),1,q[t-1])
            x+=ww
        c.r(0,y+alto-1,w,1,q[0])
    return c.im
def baldosas(w,hh,a,b,t=8,sem=1):
    c=C(w,hh)
    for y in range(0,hh,t):
        for x in range(0,w,t):
            q=a if (x//t+y//t)%2==0 else b;c.r(x,y,t,t,q[2]);c.r(x,y,t,1,q[3]);c.r(x,y,1,t,q[3]);c.r(x,y+t-1,t,1,q[1]);c.r(x+t-1,y,1,t,q[1])
    return c.im
# ---------- muebles ----------
def ventana(w=22,hh=28,cort=None,rota=False,q=None):
    q=q or RA['madera']
    def f(c):
        c.b(0,0,w,hh,q);c.r(3,3,w-6,hh-6,'#16204a');c.r(3,3,w-6,(hh-6)//2,'#1e2c60')
        for i in range(8):
            x=3+(i*7)%(w-7);y=4+(i*11)%(hh-10);c.r(x,y,1,3,'#5878b8');
        c.r(w-8,5,2,4,'#ffd070')
        if rota:c.pol([(4,4),(9,4),(6,10),(8,14),(4,13)],'#080a18')
        c.r(w//2-1,2,2,hh-4,q[2]);c.r(3,hh//2-1,w-6,2,q[2]);c.r(3,hh//2-1,w-6,1,q[3])
        if cort:
            for i in range(5):c.r(2+i,2,1,hh-5-i*2,cort[[2,3,2,1,2][i]]);c.r(w-3-i,2,1,hh-5-i*2,cort[[2,1,2,3,2][i]])
            c.r(1,1,w-2,2,cort[4]);c.r(1,3,w-2,2,cort[1])
        c.b(-1 if 0 else 0,hh-2,w,2,q)
        if rota:c.l(1,8,w-2,17,RA['pino'][2],3);c.l(1,7,w-2,16,RA['pino'][3]);c.l(1,20,w-2,12,RA['pino'][1],3);c.l(1,19,w-2,11,RA['pino'][2])
    return obj(w,hh,f)
def estufa():
    """Estufa a leña con su cañón y la tetera"""
    def f(c):
        q=RA['hierro'];c.b(10,0,5,30,q)                  # cañón
        c.r(9,8,7,2,q[3]);c.r(9,18,7,2,q[3])
        c.b(1,30,28,3,q);c.b(3,33,24,17,q);c.r(4,50,3,3,q[1]);c.r(23,50,3,3,q[1])
        c.b(7,36,15,10,q);c.r(8,37,13,8,'#a8300c');c.r(9,39,11,6,'#f07018');c.r(10,41,9,4,'#ffb83a');c.r(12,42,5,3,'#fff0a0')
        for x in(11,14,17):c.r(x,37,1,8,q[1])
        c.r(24,40,2,1,RA['cobre'][3]);c.r(5,47,18,1,q[3])
    e=obj(30,53,f);t=tetera();c=C(e.width+4,e.height);c.pon(e,0,0);c.pon(t,16,31-t.height+1);return c.im
def tetera():
    def f(L):
        q=RA['lata'];L.parte([(7,11.5,4.2),(9.6,11.5,4.2)],q);L.forma([(12.4,10),(16.4,6.4),(17.4,7.4),(14,13)],q);L.parte([(8.4,6.8,1.0)],RA['hierro'])
        for x,y in((4,6),(4,5),(5,4),(6,3),(7,3),(8,3),(9,3),(10,3),(11,4),(12,5),(12,6)):L.px(x,y,'#2e3344')
    return lz(20,f)
def ollon():
    def f(L):
        q=RA['lata'];L.forma([(3,8),(23,8),(22,22),(4,22)],q);L.parte([(4,8,1.6),(22,8,1.6)],RA['tierra']);L.parte([(6,7.4,1.6),(20,7.4,1.6)],['#7a3a14','#a8561c','#d8802c','#f4aa48','#ffd88c'])
        for x,c in((8,'#4c9a48'),(12,'#f0e0b0'),(17,'#e8602c')):L.px(x,7,c);L.px(x+1,7,c)
        L.sello(1,12,['kk','k.','kk'],dict(k='#2e3344'));L.sello(23,12,['kk','.k','kk'],dict(k='#2e3344'))
    return lz(27,f)
def cocina():
    """Cocina a gas esmaltada, con balón de gas al lado"""
    def f(c):
        q=RA['muro'];c.b(0,4,28,24,q);c.r(0,0,28,4,q[1]);c.r(0,0,28,1,q[4]);c.r(2,28,3,2,'#1c1f2c');c.r(23,28,3,2,'#1c1f2c')
        for x in(3,8,13,18,23):c.r(x,5,2,2,'#2e3344');c.p(x,5,'#e8323c')
        c.b(3,10,22,14,q);c.r(6,13,16,8,'#2a1a1c');c.r(7,14,14,6,'#6a3418');c.r(9,16,10,3,'#c8702c');c.r(5,11,18,1,RA['lata'][3])
        for x in(2,8,18,24):c.r(x,-1,3,1,'#1c1f2c')
    return obj(28,30,f)
def balon():
    def f(L):
        q=['#7a4a14','#ac7018','#dc9c24','#f8c848','#fff0a0'];L.parte([(6.5,9.5,4.6),(6.5,17,4.6)],q);L.sello(4,2,['kkkkk','k...k','kkkkk'],dict(k='#8896a8'));L.sello(3,12,['wwwwwww','wrwrwrw','wwwwwww'],dict(w='#f2ebdc',r='#c4302c'))
    return lz(23,f)
def refri():
    def f(c):
        q=RA['menta'];c.b(0,0,20,42,q);c.r(0,13,20,1,q[0]);c.r(1,14,18,1,q[4]);c.r(16,6,2,5,RA['lata'][4]);c.r(16,18,2,8,RA['lata'][4]);c.r(2,42,3,2,'#1c1f2c');c.r(15,42,3,2,'#1c1f2c')
        c.r(4,18,5,6,'#fff6d8');c.r(5,20,3,1,'#c4302c');c.r(6,19,1,3,'#c4302c');c.r(10,20,2,2,'#f8c848');c.r(5,28,3,3,'#4470b8');c.r(3,4,6,3,'#fff6d8');c.r(4,5,3,1,'#34487e')
    return obj(20,44,f)
def meson(w=40,q=None):
    q=q or RA['celeste']
    def f(c):
        c.b(0,0,w,4,RA['crema2']);c.b(1,4,w-2,21,q);c.r(2,25,w-4,2,'#1c1420')
        for x in range(3,w-10,(w-4)//3):c.b(x,7,(w-10)//3,15,q);c.r(x+2,13,1,3,RA['cobre'][4])
    return obj(w,27,f)
def repisa(w,cosas):
    """Tabla en la pared con cosas encima: [(dx, dibujo)]"""
    a=max(i.height for _,i in cosas);c=C(w+2,a+7)
    for x,i in cosas:c.pon(i,x,a-i.height+1)
    c.pon(obj(w,3,lambda q:q.b(0,0,w,3,RA['madera'])),0,a);c.r(5,a+4,2,3,RA['madera'][1]);c.r(w-6,a+4,2,3,RA['madera'][1]);return c.im
def frasco(q,w=6,hh=9):
    def f(c):c.b(0,2,w,hh-2,q);c.r(1,0,w-2,2,RA['madera'][2]);c.r(1,4,1,hh-6,q[4])
    return obj(w,hh,f)
def tarro(planta='cardenal',q=None):
    """Planta en tarro de conserva, como en los patios"""
    q=q or RA['lata']
    def f(L):
        v=RA['hoja']
        if planta=='cardenal':
            L.parte([(8,12,4.6),(12,10,4.4),(10,7,3.6)],v,pelo=1.2)
            for x,y in((6,6),(12,4),(14,9),(8,10)):L.sello(x-1,y-1,['.r.','rpr','.r.'],dict(r='#e8323c',p='#ff9a8a'))
        if planta=='suegra':
            for x,a in((7,3),(10,0),(13,4),(9,5)):L.forma([(x-1.6,17),(x-.8,a+3),(x,a+1),(x+1.4,a+4),(x+1.6,17)],v,linea=v[0])
        if planta=='colgante':
            for x in(5,8,11,14):L.parte([(x,8,1.8),(x+(x-10)*.3,13,1.6),(x+(x-10)*.4,18+x%3,1.2)],v,linea=v[0],pelo=.6)
        if planta=='cactus':L.parte([(10,16,3),(10,7,2.8)],v,linea=v[0]);L.parte([(6,12,1.6),(5.6,9,1.5)],v,linea=v[0]);L.sello(9,3,['ppp'],dict(p='#ff83ad'))
        if planta!='colgante':L.forma([(6,16),(14.6,16),(14,24),(6.6,24)],q,linea=OSC);L.sello(6,18,['ccccccccc','ccwwcwwcc'],dict(c='#c4302c' if q is RA['lata'] else q[1],w='#fff6d8'))
        else:L.forma([(5,4),(15,4),(14,10),(6,10)],RA['ladrillo'],linea=OSC)
    return lz(26,f)
def sofa(q=None,w=46):
    q=q or RA['vino']
    def f(L):
        L.forma([(4,5),(6,2),(w-4,2),(w-2,5),(w-2,20),(4,20)],q)
        L.forma([(7,14),(w//2,14),(w//2,20),(7,20)],[q[1],q[2],q[3],q[3],q[4]],linea=q[0]);L.forma([(w//2+1,14),(w-6,14),(w-6,20),(w//2+1,20)],[q[1],q[2],q[3],q[3],q[4]],linea=q[0])
        L.forma([(3,20),(w-3,20),(w-3,26),(3,26)],q,linea=q[0])
        for x in(1,w-7):L.forma([(x,11),(x+1,9),(x+6,9),(x+7,11),(x+7,26),(x,26)],q,linea=q[0])
        L.sello(3,26,['mm'],dict(m='#52301f'));L.sello(3,27,['mm'],dict(m='#52301f'));L.sello(w-5,26,['mm'],dict(m='#52301f'));L.sello(w-5,27,['mm'],dict(m='#52301f'))
        k=['#f2deb0','#e8602c','#4a9cac','#ecbc50']                        # paño a crochet en el respaldo
        for i in range(12):
            for j in range(7-(abs(i-6)//2)):L.px(w//2-6+i,2+j,k[(i//2+j//2)%4])
    return lz(w+4,f)
def cojin(q):return lz(14,lambda L:(L.forma([(2,3),(11,2),(12,10),(3,11)],q),L.sello(5,5,['.o.','ooo','.o.'],dict(o=q[4]))))
def tele():
    def f(c):
        c.l(9,8,3,0,RA['lata'][3]);c.l(13,8,19,1,RA['lata'][3]);c.b(0,8,24,18,RA['madera']);c.r(2,10,15,13,'#101828');c.r(3,11,13,11,'#3a78a8');c.r(4,12,11,5,'#7cc8e8');c.r(3,18,13,4,'#4c9a48');c.r(8,14,4,5,'#f2ebdc');c.r(9,13,2,2,'#1c1420')
        c.r(19,11,3,3,RA['cobre'][3]);c.r(19,16,3,1,'#2e1a18');c.r(19,18,3,1,'#2e1a18');c.r(19,20,3,1,'#2e1a18');c.r(3,26,3,5,RA['madera'][1]);c.r(18,26,3,5,RA['madera'][1])
    return obj(24,31,f)
def lampara(q=None):
    q=q or RA['mostaza']
    def f(c):
        c.pol([(5,0),(12,0),(16,10),(1,10)],q[3]);c.pol([(5,0),(8,0),(6,10),(1,10)],q[4]);c.r(1,10,16,1,q[1]);c.r(8,11,2,30,RA['madera'][2]);c.r(8,11,1,30,RA['madera'][3]);c.b(4,41,10,3,RA['madera'])
    return obj(18,44,f)
def ampolleta(largo=8):
    c=C(7,largo+8);c.r(3,0,1,largo,'#0e0f18');c.pon(sello(['.kkk.','.kkk.','.yyy.','ywwwy','ywwwy','.yyy.'],dict(k='#2e3344',y='#ffc85a',w='#fffbe0')),1,largo);return c.im
def banderines(w,comba=6,cols=('#e8323c','#f2ebdc','#3468c8','#f8c848','#4c9a48')):
    c=C(w,comba+12);px=None
    for x in range(w):
        y=round(4*comba*(x/w)*(1-x/w));c.p(x,y,'#c8b08c')
    for i,x in enumerate(range(3,w-7,9)):
        y=round(4*comba*((x+3)/w)*(1-(x+3)/w))+1;q=cols[i%len(cols)]
        for k in range(4):c.r(x+k,y+k*2,7-k*2,2,q)
        c.r(x,y,1,1,'#ffffff');c.r(x+5,y,1,3,OSC);
    return c.im
def calendario():
    """Calendario de almacén: foto de paisaje arriba, hojas abajo"""
    def f(c):
        c.r(0,0,13,20,'#fff6d8');c.r(1,1,11,8,'#7cc8e8');c.pol([(1,8),(5,3),(8,6),(10,4),(11,8)],'#f2ebdc');c.r(1,7,11,2,'#2a7038');c.r(1,10,11,2,'#c4302c')
        for y in(13,15,17):
            for x in range(1,12,2):c.p(x,y,'#34487e' if x<10 else '#c4302c')
        c.r(7,15,2,2,'#e8323c')
    return obj(13,20,f)
def cuadro(w=15,hh=13,t='perro'):
    def f(c):
        c.b(0,0,w,hh,RA['mostaza']);c.r(2,2,w-4,hh-4,'#33746a' if t=='perro' else '#7cc8e8')
        if t=='perro':c.r(5,5,5,5,'#d38a32');c.r(4,4,2,3,'#744026');c.r(9,4,2,3,'#744026');c.p(6,6,'#1a0f1c');c.p(8,6,'#1a0f1c');c.p(7,8,'#1a0f1c')
        else:c.pol([(2,hh-3),(6,4),(9,8),(11,6),(w-3,hh-3)],'#8c8698');c.r(6,4,1,2,'#ffffff');c.r(2,hh-4,w-4,2,'#2a7038')
    return obj(w,hh,f)
def cama(w=36,q=None,cab=True):
    """Cama de cajón de feria con frazada"""
    q=q or RA['tela']
    def f(c):
        m=RA['pino'];c.b(0,8,w,9,m);c.r(0,12,w,1,m[0]);c.r(w//3,8,1,9,m[1]);c.r(2*w//3,8,1,9,m[1])
        for x in(2,w-4):c.r(x,9,1,1,m[0]);c.r(x,14,1,1,m[0])
        c.r(2,17,4,2,m[0]);c.r(w-6,17,4,2,m[0]);c.r(2,4,w-4,4,q[3]);c.r(2,4,w-4,1,q[4])
        for x in range(4,w-4,6):c.r(x,5,2,7,q[1]);c.r(x+2,5,1,5,q[4])
        c.r(2,7,w-4,1,q[1])
    return obj(w,19,f)
def velador():return obj(12,16,lambda c:(c.b(0,0,12,14,RA['madera']),c.b(2,3,8,5,RA['madera']),c.p(5,5,'#ffd490'),c.p(6,5,'#ffd490'),c.r(1,14,2,2,RA['madera'][0]),c.r(9,14,2,2,RA['madera'][0])))
def ropero():
    def f(c):
        q=RA['madera2'];c.b(0,0,26,46,q);c.r(1,-0,24,2,q[4]);c.b(2,4,11,38,q);c.b(13,4,11,38,q);c.r(11,22,1,4,RA['cobre'][4]);c.r(14,22,1,4,RA['cobre'][4]);c.r(15,6,7,20,'#4a6a94');c.l(16,20,21,9,'#a8c8e0');c.r(2,46,3,2,q[0]);c.r(21,46,3,2,q[0])
    return obj(26,48,f)
def alfombra(w,q,hh=5):
    c=C(w,hh);c.r(1,0,w-2,hh,q[2]);c.r(0,1,w,hh-2,q[2]);c.r(1,0,w-2,1,q[3])
    for x in range(3,w-3,6):c.r(x,hh//2,3,1,q[4]);
    c.r(1,hh-1,w-2,1,q[1]);return c.im
def silla_playa(flip=False):
    """Silla de playa de lona a rayas"""
    def f(c):
        m=RA['pino'];c.l(3,0,19,24,m[1],2);c.l(20,12,5,24,m[2],2);c.l(12,10,21,10,m[3])
        P=[(3,1),(5,6),(8,11),(12,15),(17,16),(22,14)];cl=['#e8323c','#fff6d8','#3468c8','#fff6d8','#e8323c','#fff6d8','#3468c8','#fff6d8','#e8323c','#fff6d8']
        T=[];n=0
        for (x0,y0),(x1,y1) in zip(P,P[1:]):
            for k in range(12):T.append((x0+(x1-x0)*k/12,y0+(y1-y0)*k/12))
        for i,(x,y) in enumerate(T):c.r(int(x),int(y),4 if i<38 else 2,3 if i>24 else 2,cl[i//6])
    im=obj(26,26,f);return im.transpose(0) if flip else im
def tina(w=52,hh=22,espuma=True):
    """Tina de lata"""
    def f(c):
        q=RA['lata']
        for y in range(hh):
            m=int(y*y*.012);c.r(m,y,w-2*m,1,q[2]);c.r(m,y,3,1,q[4]);c.r(m+3,y,4,1,q[3]);c.r(w-m-8,y,5,1,q[1]);c.r(w-m-3,y,3,1,q[0])
        for y in(5,12,17):c.r(int(y*y*.012),y,w-2*int(y*y*.012),1,q[1]);c.r(int(y*y*.012)+1,y+1,w-2-2*int(y*y*.012),1,q[3])
        c.r(0,0,w,2,q[4]);c.r(0,2,w,1,q[0]);c.r(5,7,4,3,q[0]);c.r(6,8,2,1,q[4])
        for x,y in((20,9),(33,15),(40,8)):c.r(x,y,2,1,'#a8643c')
    return obj(w,hh,f)
def espuma(w,hh,sem=3,n=14,rmin=1.4,rmax=3.4):
    rr=np.random.default_rng(sem);k=max(w,hh)+8
    def f(L):
        q=['#7c94c4','#a8c4e4','#d4e8f8','#f0faff','#ffffff']
        P=sorted([(4+rr.random()*w,4+rr.random()*hh,rmin+rr.random()*(rmax-rmin)) for _ in range(n)],key=lambda p:p[1])
        L.parte([(4+w*.08,4+hh*.7,rmax*.8),(4+w*.5,4+hh*.6,rmax*.9),(4+w*.92,4+hh*.7,rmax*.8)],q)
        for x,y,r in P:L.parte([(x,y,r)],q,linea=q[1])
    return lz(k,f,'#4a5c94')
def lenera():
    def f(c):
        for j,y in enumerate((10,5,0)):
            for i in range(5-j):
                x=i*6+j*3;c.e(x,y,x+5,y+5,RA['madera'][1]);c.e(x+1,y+1,x+4,y+4,RA['pino'][3]);c.r(x+2,y+2,2,2,RA['pino'][1])
    return obj(30,16,f)
def cajon(cosa='papas',w=20):
    def f(c):
        m=RA['pino'];k={'papas':['#8a6438','#b88c50'],'tomates':['#c4302c','#f06048'],'vacio':['#2a1a1c','#2a1a1c']}[cosa]
        if cosa!='vacio':
            for i in range(w//4):c.e(1+i*4,1,5+i*4,5,k[0]);c.p(2+i*4,2,k[1]);c.p(3+i*4,2,k[1])
        for y in(5,9):c.b(0,y,w,3,m)
        c.r(1,8,1,1,m[0]);c.r(0,5,2,8,m[1]);c.r(w-2,5,2,8,m[1])
    return obj(w,13,f)
def tarro_pintura(q):return obj(9,10,lambda c:(c.b(0,2,9,8,RA['lata']),c.r(0,2,9,2,q[3]),c.r(1,4,2,4,q[2]),c.r(5,4,1,2,q[2]),c.r(1,0,7,1,'#74809a')))
def escala(hh=56):
    def f(c):
        m=RA['pino'];c.r(0,0,2,hh,m[3]);c.r(12,0,2,hh,m[2])
        for y in range(5,hh-2,8):c.r(2,y,10,2,m[3]);c.r(2,y+1,10,1,m[1])
    return obj(14,hh,f)
def andamio(w=60,hh=44):
    def f(c):
        m=RA['pino'];a=RA['lata']
        for x in(2,w-5):c.r(x,0,3,hh,a[2]);c.r(x,0,1,hh,a[4])
        c.l(4,hh-2,w-5,22,a[1]);c.l(4,22,w-5,hh-2,a[1]);c.b(0,18,w,4,m);c.r(w//3,18,1,4,m[0]);c.r(2*w//3,18,1,4,m[0])
    return obj(w,hh,f)
def escombro(w,hh,sem=1):
    rr=np.random.default_rng(sem);k=max(w,hh)+6
    def f(L):
        for i in range(w//3):
            t=rr.random();x=3+t*w;y=3+hh-(1-abs(t-.5)*2)*hh*rr.random()-1;s=2+rr.random()*2.4;q=[RA['adobe'],RA['adobe'],RA['teja'],RA['piedra']][int(rr.integers(4))]
            L.forma([(x-s,y+s*.8),(x-s*.8,y-s*.7),(x+s*.7,y-s),(x+s*1.2,y+s*.5),(x+s*.3,y+s)],q,linea='#1c1218')
    return lz(k,f,'#1c1218')
def balde(q=None):return obj(12,11,lambda c:(c.pol([(0,1),(11,1),(9,10),(2,10)],(q or RA['tela'])[2]),c.r(0,0,12,2,(q or RA['tela'])[4]),c.r(2,3,1,6,(q or RA['tela'])[3]),c.r(9,3,1,6,(q or RA['tela'])[1])))
def casita(q=None,nombre=True):
    q=q or RA['madera']
    def f(c):
        c.pol([(3,14),(16,2),(29,14),(29,30),(3,30)],q[2])
        for y in range(8,30,5):c.r(3,y,27,1,q[1])
        for i in range(17):c.r(16-i,1+int(i*.86),3,2,RA['teja'][3 if i%3 else 4]);c.r(15+i,1+int(i*.86),3,2,RA['teja'][2 if i%3 else 1])
        c.e(9,13,23,29,'#140e18');c.r(9,21,15,9,'#140e18');c.r(11,9,11,4,'#fff6d8')
        if nombre:
            for x in(12,14,15,17,18,20):c.p(x,10,'#52301f');c.p(x,11,'#52301f')
        c.r(3,14,1,16,q[4])
    return obj(33,30,f)
def gallinero():
    def f(c):
        m=RA['pino'];c.b(0,8,40,4,RA['lata'])
        for x in range(1,40,4):c.r(x,8,1,4,RA['lata'][1])
        c.r(0,8,40,1,'#a8643c');c.r(2,12,36,20,'#1c1622')
        for x in range(2,38):
            for y in range(12,32):
                if (x+y)%5==0 or (x-y)%5==0:c.p(x,y,'#8896a8')
        c.r(1,12,2,22,m[3]);c.r(37,12,2,22,m[2]);c.r(19,12,2,22,m[2]);c.b(1,30,38,3,m)
        c.r(4,27,14,3,'#d9a95a');c.r(5,26,11,1,'#f4d088');c.e(9,24,12,27,'#fff6d8');c.e(12,25,15,28,'#f2deb0')
    return obj(40,34,f)
def farol_calle(hh=96):
    def f(c):
        m=RA['madera2'];c.r(8,0,4,hh,m[2]);c.r(8,0,1,hh,m[3]);c.r(11,0,1,hh,m[1]);c.r(0,6,20,2,m[2]);c.r(0,6,20,1,m[3])
        for x in(1,5,14,18):c.r(x,4,1,2,'#bcecE4')
        c.b(12,14,5,8,RA['lata'])
    return obj(20,hh,f)
def tendedero(w):
    c=C(w,24)
    for x in range(w):c.p(x,round(4*3*(x/w)*(1-x/w)),'#d8cfc8')
    return c
def polera(q,t='polera'):
    if t=='polera':return obj(13,12,lambda c:(c.r(3,0,7,12,q[2]),c.pol([(3,0),(0,3),(1,6),(3,5)],q[2]),c.pol([(9,0),(12,3),(11,6),(9,5)],q[1]),c.r(3,1,1,10,q[3]),c.r(3,4,7,1,q[4])))
    if t=='calcetin':return obj(6,9,lambda c:(c.r(0,0,3,7,q[2]),c.r(0,6,6,3,q[3]),c.r(0,0,3,1,q[4])))
    return obj(14,16,lambda c:[(c.r(x,y,2,2,q[3 if (x//2+y//2)%2 else 1])) for x in range(0,14,2) for y in range(0,16,2)])
def parron(w):
    """Parrón: parra sobre un armazón de palos, con uvas"""
    c=C(w,26)
    c.r(0,6,w,3,RA['madera'][2]);c.r(0,6,w,1,RA['madera'][3])
    k=w+8
    def f(L):
        rr=np.random.default_rng(4)
        for i in range(w//4):
            x=4+rr.random()*w;y=5+rr.random()*8;L.parte([(x,y,2.2+rr.random()*1.6)],RA['hoja'],pelo=1,sem=i,linea=RA['hoja'][0])
        for i in range(w//17):
            x=9+i*17;y=13+i%2*2
            for j,fila in enumerate((4,3,2,1)):
                for u in range(fila):L.sello(x+u*2+(4-fila),y+j*2,['ab','bc'],dict(a='#b48ae0',b='#7446a0',c='#4c2c6c'))
    im=lz(k,f,'#0a1c18');c.pon(im,max(0,(w-im.width)//2),0);return c.im
def vapor(c,x,y,n=3):
    for i in range(n):
        X=x+[0,2,-1,1][i%4];Y=y-i*5;c.r(X,Y,1,3,(230,236,250,120-i*28));c.r(X+1,Y-2,1,3,(230,236,250,120-i*28))
