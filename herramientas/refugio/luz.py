# Luz por zonas, cielo, cordillera y barrio
from pix import *
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16.
class Luz:
    def __init__(s,w,hh,amb):
        s.w,s.h=w,hh;s.L=np.zeros((hh,w,3));s.L[:]=amb;s.A=np.zeros((hh,w,3));s.y,s.x=np.mgrid[0:hh,0:w]+.5;s.B=np.tile(BAY,(hh//4+1,w//4+1))[:hh,:w]
    def zona(s,x,y,w,hh,amb):s.L[y:y+hh,x:x+w]=amb
    def mascara(s,*rs):
        m=np.zeros((s.h,s.w),bool)
        for x,y,w,hh in rs:m[max(0,y):y+hh,max(0,x):x+w]=1
        return m
    def foco(s,x,y,r,col,f=1.,m=None,ry=None,pasos=7,pot=1.4):
        d=np.hypot((s.x-x)/r,(s.y-y)/(ry or r));v=np.clip(1-d,0,1)**pot;v=np.floor(v*pasos+s.B*.42)/pasos
        if m is not None:v=v*m
        s.L+=v[...,None]*np.array(col)*f
    def cono(s,x,y,ang,ab,r,col,f=1.,m=None):
        a=np.arctan2(s.y-y,s.x-x);d=np.hypot(s.x-x,s.y-y);v=np.clip(1-np.abs(a-ang)/ab,0,1)**.6*np.clip(1-d/r,0,1);v=np.floor(v*7+s.B*.42)/7
        if m is not None:v=v*m
        s.L+=v[...,None]*np.array(col)*f
    def halo(s,x,y,r,col,f=.35,pasos=5):
        d=np.hypot(s.x-x,s.y-y)/r;v=np.floor(np.clip(1-d,0,1)**1.6*pasos+s.B*.5)/pasos;s.A+=v[...,None]*np.array(col)*f*255
    def aplica(s,im):
        a=np.array(im.convert('RGB')).astype(float);o=a*np.minimum(s.L,1.55)+s.A;return Image.fromarray(np.clip(o,0,255).astype(np.uint8))
CAL=(1.,.74,.42);FRIO=(.45,.6,1.)
def cielo(w,hh,hor=150,sem=3,luna=None):
    c=C(w,hh);P=['#090b1e','#0c1028','#101734','#151e42','#1c2750','#26305e','#33386a'];B=np.tile(BAY,(hh//4+1,w//4+1))[:hh,:w]
    y=np.mgrid[0:hh,0:w][0];n=ruido(w,hh,(5,22),sem);v=np.clip((y/hor*5.2+n*1.6)+B*.55,0,6).astype(int);a=np.array([h(p) for p in P],np.uint8)[v];c.im=Image.fromarray(a);c.d=ImageDraw.Draw(c.im)
    if luna:
        x,yy=luna;c.e(x-9,yy-9,x+9,yy+9,'#fff0c8');c.e(x-9,yy-9,x+5,yy+7,'#ffe0a0');c.e(x-5,yy-4,x-2,yy-1,'#e8c080');c.e(x+1,yy+2,x+3,yy+4,'#e8c080');c.r(x-14,yy+3,20,2,P[4]);c.r(x-8,yy+5,22,2,P[3])
    return c
def cordillera(c,y0,alto=34,sem=5):
    """Los Andes: puntas quebradas con nieve en la cara que mira a la luna"""
    rr=np.random.default_rng(sem);X=[-10];Y=[y0-alto*.5]
    while X[-1]<c.w+10:X.append(X[-1]+int(rr.integers(12,30)));Y.append(y0-alto*(rr.random()*.5+(.5 if len(X)%2 else .12)))
    t=np.interp(range(c.w),X,Y)+ruido(c.w,1,1.2,sem)[0]*2.4;su=np.gradient(N.gaussian_filter1d(t,2))
    for x in range(c.w):
        y=int(t[x]);c.r(x,y,1,y0-y+60,'#1b2350');k=int(max(0,(y0-alto*.28-y))*.75+(np.sin(x*1.3)+np.sin(x*.45))*2)
        if k>0:c.r(x,y,1,k,'#3a4784' if su[x]>0 else '#6f80ba');c.r(x,y,1,1,'#8fa0d4' if su[x]<=0 else '#4a5894')
        if su[x]<=0:c.r(x,y+max(k,0),1,5,'#232d62')
def barrio(c,y0,sem=2,x0=0,x1=None,den=1.):
    """Techos del barrio con ventanas prendidas"""
    rr=np.random.default_rng(sem);x=x0;x1=x1 or c.w;c.r(x0,y0-12,x1-x0,110,'#0e132e')
    while x<x1:
        w=int(rr.integers(18,34));a=int(rr.integers(14,34));k=['#121836','#161c3e','#101530'][int(rr.integers(3))];c.r(x,y0-a,w,a+90,k)
        if rr.random()<.6:c.pol([(x-2,y0-a),(x+w//2,y0-a-7),(x+w+1,y0-a)],'#1d2046')
        else:c.r(x-1,y0-a,w+2,2,'#242a56')
        if rr.random()<.5:
            X=x+int(rr.integers(3,w-3));c.r(X,y0-a-12,1,12,'#0c1024');c.r(X-3,y0-a-11,7,1,'#0c1024');c.r(X-2,y0-a-8,5,1,'#0c1024')
        for yy in range(y0-a+5,y0+20,8):
            for xx in range(x+3,x+w-4,7):
                q=rr.random()
                if q<.3*den:c.r(xx,yy,3,4,'#ffc460' if q<.2*den else '#e88a3c');c.r(xx,yy,3,1,'#ffe49a')
                else:c.r(xx,yy,3,4,'#0b0f26')
        x+=w+int(rr.integers(-1,4))
def sombra(c,x,y,w,hh=3,a=95):
    s=Image.new('RGBA',(w,hh*2));ImageDraw.Draw(s).ellipse((0,0,w-1,hh*2-1),fill=(8,6,20,a));c._rec(s,int(x-w//2),int(y-hh)) if x-w//2<0 or y-hh<0 else c.im.alpha_composite(s,(int(x-w//2),int(y-hh)))
