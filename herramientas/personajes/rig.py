# Dibuja perros en pixel art de 48x48 a partir de un esqueleto: volumen, luz en 5 tonos y contorno de color
import numpy as np, math
from PIL import Image
from scipy import ndimage as N
W=48;SS=1
def lienzo(n):
    global W,xx,yy
    W=n;yy,xx=np.mgrid[0:n,0:n].astype(float);xx+=.5;yy+=.5
lienzo(48)
hx=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)],float)
def ruido(seed,s):
    r=np.random.default_rng(seed).standard_normal((W,W));r=N.gaussian_filter(r,s);return r/np.abs(r).max()
class Lienzo:
    def __init__(o,contorno):
        o.c=np.zeros((W,W,3));o.a=np.zeros((W,W),bool);o.id=np.zeros((W,W),int);o.n=0;o.cont=contorno;o.linea={}
    def parte(o,pts,rampa,marcas=(),pelo=0,sem=1,luz=0,linea=None,aplana=1.,grupo=None):
        """pts: [(x,y,radio)...] cadena suave. rampa: 5 colores de oscuro a claro. marcas: [(mascara,rampa)]"""
        X,Y=xx,yy
        if pelo:
            X=xx+ruido(sem,.75)*pelo;Y=yy+ruido(sem+9,.75)*pelo
        best=np.full((W,W),1e9);h=np.zeros((W,W))
        P=pts if len(pts)>1 else [pts[0],(pts[0][0]+.01,pts[0][1],pts[0][2])]
        for (x0,y0,r0),(x1,y1,r1) in zip(P,P[1:]):
            dx,dy=x1-x0,y1-y0;t=np.clip(((X-x0)*dx+(Y-y0)*dy)/(dx*dx+dy*dy+1e-9),0,1);r=r0+(r1-r0)*t
            d=np.hypot(X-x0-dx*t,Y-y0-dy*t);best=np.minimum(best,d-r);h=np.maximum(h,np.sqrt(np.clip(r*r-d*d,0,None)))
        o.pinta(best<0,h,rampa,marcas,luz,linea,aplana,grupo)
    def forma(o,pol,rampa,luz=0,linea=None,marcas=(),grupo=None):
        from PIL import ImageDraw
        k=8;i=Image.new('L',(W*k,W*k));ImageDraw.Draw(i).polygon([(x*k,y*k) for x,y in pol],fill=255)
        m=np.array(i.resize((W,W),Image.BOX))>127;h=np.minimum(N.distance_transform_edt(np.pad(m,1))[1:-1,1:-1],3)
        o.pinta(m,h,rampa,marcas,luz,linea,1.,grupo)
    def pinta(o,m,h,rampa,marcas,luz,linea,aplana,grupo):
        if not m.any():return
        H=N.gaussian_filter(np.where(m,h,0),.8)*aplana;gx=N.sobel(H,1)/8;gy=N.sobel(H,0)/8;l=np.sqrt(gx*gx+gy*gy+1)
        s=(-gx*-.42+-gy*-.78+.62)/l+luz                     # luz arriba a la izquierda
        t=np.clip(np.digitize(s,[.12,.42,.74,1.0]),0,4)
        col=np.array([hx(c) for c in rampa])[t]
        for mk,rp in marcas:
            q=mk&m;col[q]=np.array([hx(c) for c in rp])[t][q]
        o.n+=1;g=grupo or o.n+100
        # línea interior donde esta parte se monta sobre otra
        if linea is not None and linea!='':
            b=N.binary_dilation(m,np.array([[0,1,0],[1,1,1],[0,1,0]]))&~m&o.a&(o.id!=g);o.c[b]=hx(linea)
        o.c[m]=col[m];o.a|=m;o.id[m]=g
    def px(o,x,y,c):
        x,y=int(round(x)),int(round(y))
        if 0<=x<W and 0<=y<W:o.c[y,x]=hx(c);o.a[y,x]=True
    def sello(o,x,y,filas,pal,flip=False):
        x,y=math.floor(x+.5),math.floor(y+.5)
        for j,f in enumerate(filas):
            for i,ch in enumerate(f):
                if ch!='.':o.px(x+i,y+j,pal[ch])
    def listo(o,sombra=True):
        im=np.zeros((W,W,4),np.uint8);a=o.a
        b=N.binary_dilation(a,np.array([[0,1,0],[1,1,1],[0,1,0]]))&~a
        # contorno del color vecino, muy oscurecido (más claro arriba, donde da la luz)
        idx=N.distance_transform_edt(~a,return_distances=False,return_indices=True);v=o.c[idx[0],idx[1]]
        cc=hx(o.cont)*.72+v*.16
        im[a]=np.dstack([o.c,np.full((W,W),255)])[a].astype(np.uint8);im[b]=np.dstack([cc,np.full((W,W),255)])[b].astype(np.uint8)
        return im
R=dict( # rampas: de sombra (fría) a luz (cálida)
 miel=['#7a3f22','#a85f27','#d38a32','#edb24a','#ffdc84'], miel2=['#4f2a22','#744026','#99582a','#bb7734','#d99a4a'],
 crema=['#a98872','#cfb08c','#ecd7ae','#faeccb','#fffaea'], rojo=['#6d1230','#a11a34','#d42b39','#f0513f','#ff8a5e'],
 gris=['#33344e','#4c5070','#6b7192','#8d95b4','#b9c2d8'], gris2=['#24253a','#353852','#4a4f6d','#666d8c','#8890ac'],
 blanco=['#7d86a6','#a8b3cb','#d3dcea','#eff4fa','#ffffff'], plata=['#59607f','#7b85a4','#a3aec8','#c9d3e4','#eef3fa'],
 negro=['#0c0d1c','#171a30','#262b48','#3c4568','#64729a'], negroc=['#141226','#211e38','#332e4e','#4c4668','#756c8c'],
 tan=['#6e3218','#9a4a1e','#c86d2a','#e8923e','#ffc06a'], leon=['#7d4a2e','#ab6e3e','#d19a5a','#ebc07e','#fde2aa'],
 masc=['#17101a','#271a24','#3a2830','#523a3e','#70524f'], choco=['#24110f','#3d1f17','#5c3120','#7d472b','#a5683d'],
 vainilla=['#94714a','#bf9a62','#e0c084','#f3dda8','#fff3cf'], azul=['#12306b','#1c4d9e','#2a7bd0','#46aef0','#96e0ff'],
 rosa=['#7a1c50','#b52c6a','#e84c8a','#ff83ad','#ffbfd2'], verde=['#12452f','#1c6b3e','#2f9a4c','#5cc765','#a4eb8c'])
def rot(p,a,c):
    s,k=math.sin(a),math.cos(a);x,y=p[0]-c[0],p[1]-c[1];return(c[0]+x*k-y*s,c[1]+x*s+y*k)
def perro(b,pose='idle',f=0):
    """b: datos de la raza. pose: idle/correr/ataque/dano"""
    L=Lienzo(b.get('cont','#1c0f1c'));q=b['pelaje'];lin=b['linea'];q2=b.get('patas',q);pn=b.get('punta',q2)
    cx,cy=b['cad'];px_,py=b['pecho'];suelo=W-2.6;dy=0;incl=0;hx_,hy=b['cab'];boca=b.get('boca',0);an=[0,0,0,0];lev=[0,0,0,0];cola=0;parp=False;est=0
    if pose=='idle':dy=[0,.0,.7,.7][f];hy+=[0,-.3,.3,.6][f];cola=[0,.12,.2,.08][f];parp=(f==3 and b.get('parp',0))
    if pose=='correr':
        t=f/6*2*math.pi;am=b.get('zanc',.62)
        fases=[t,t+.55,t+math.pi*.95,t+math.pi*.95+.55]                      # galope: atrás cerca, atrás lejos, adelante cerca, adelante lejos
        an=[math.sin(p)*am*(1.05 if i<2 else 1) for i,p in enumerate(fases)];lev=[max(0,math.cos(p))*3.4 for p in fases]
        dy=-1.3-math.sin(t*1+.6)*1.3;est=math.cos(t)*.9;hy+=math.sin(t+.4)*.9;cola=math.sin(t)*.28-.2;boca=max(boca,1)
    if pose=='ataque':
        k=[-1,1][f];hx_+=[-1.6,2.6][f];hy+=[-1.2,1.4][f];px_+=k*.9;cx+=k*.4;an=[.12,.3,[.25,-.5][f],[.1,-.8][f]];lev=[0,0,0,[0,3.5][f]];boca=[3,2][f];dy=[-.4,.2][f]
    if pose=='aullido':                       # solo el jefe: cabeza al cielo
        b=dict(b);b['hocico']=dict(b['hocico'],a=[-.35,-.95,-1.05][f],l=[9.6,7.4,7.8][f],y=[1.6,-1.6,-2.4][f]);b['aulla']=1
        hx_+=[-1,-2.4,-2.8][f];hy+=[-.6,1.6,1.0][f];boca=[1,2,2][f];cola=[.1,-.2,-.3][f];parp=f>0
    if pose=='sacudida':                      # shar pei (razas con 'pliegues'): plantado, la cabeza y la piel van de lado a lado
        L.meneo=[-1,.35,1,-.35][f];hx_+=L.meneo*1.7;hy+=[1.6,.4,1.6,.4][f];an=[-.26,-.12,.30,.16];dy=[1.0,.5,1.0,.5][f];boca=[2,1,2,1][f];cola=-L.meneo*.45;parp=True
    if pose=='dano':hx_-=2;hy+=1.8;an=[-.35,-.15,.45,.25];boca=2;parp=2;dy=.9;cola=-.7
    cx-=est;px_+=est;cy+=dy;py+=dy;hy+=dy;hx_+=est
    L.gesto=(pose,f,boca,parp)                # para las razas que dibujan su propia cara (extra)
    rl=b['pata'];
    def pata(i,x,y,lejos,tras):
        a=an[i];rp=q2 if not lejos else [q2[0],q2[0],q2[0],q2[1],q2[1]];rpn=pn if not lejos else [pn[0],pn[0],pn[1],pn[1],pn[2]]
        largo=suelo-y-lev[i]-1.2;r0,r1=rl;pie=(x+a*largo*1.0,suelo-1.5-lev[i])
        if tras: rod=(x+a*largo*.35+2.0-abs(a),y+largo*.42);cor=(x+a*largo*.72-2.0,y+largo*.70)
        else: rod=(x+a*largo*.42+(.8 if lev[i]>1 else 0),y+largo*.45);cor=(x+a*largo*.8-(1.6 if lev[i]>1 else .1),y+largo*.78)
        cadena=[(x,y,r0),(rod[0],rod[1],r0*.74),(cor[0],cor[1],r1),(pie[0],pie[1]-.3,r1*.98)]
        zona=yy>pie[1]-b.get('calcetin',3.2)
        L.parte(cadena,rp,[(zona,rpn)],pelo=b.get('pelo',0)*.5,sem=i+3,linea=lin,luz=-.05)
        L.parte([(pie[0]+.2,pie[1]+.15,r1*1.02),(pie[0]+1.5,pie[1]+.35,r1*.94)],rpn,linea=None,grupo=L.n+100)
    dx=b.get('sep',2.6)
    pata(1,cx+dx,cy+1.2,True,True);pata(3,px_+b.get('sepd',dx*1.25),py+1.4,True,False)
    # cola
    c0=b['cola'];p0=(cx-b['rc']*.72,cy-b['rc']*.35);pts=[]
    for i,(x,y,r) in enumerate(c0):
        g=rot((x,y),cola*(i/len(c0)),(0,0));pts.append((p0[0]+g[0],p0[1]+g[1],r))
    L.parte(pts,b.get('colap',q),[(xx+yy*0<pts[-1][0]+b.get('colan',-99),pn)] if 'colan' in b else [],pelo=b.get('pelo',0),sem=30,linea=lin)
    # cuerpo
    mk=[(f_(xx-est*0,yy-dy),R[r]) for f_,r in b.get('marcas',[])]
    cu=[(cx,cy,b['rc'])]+[(cx+(px_-cx)*t,cy+(py-cy)*t+o_+0*dy,r) for t,o_,r in b['lomo']]+[(px_,py,b['rp'])]
    L.parte(cu,q,mk,pelo=b.get('pelo',0),sem=5,linea=lin,aplana=.9)
    if 'panza' in b:   # vientre y pecho claros: solo dentro del cuerpo
        m=(L.id==L.n+100);X=[(cx+(px_-cx)*t,cy+(py-cy)*t+o_,r) for t,o_,r in b['panza'][1]]
        d=np.full((W,W),1e9)
        for (a0,b0,r0),(a1,b1,r1) in zip(X,X[1:]):
            ux,uy=a1-a0,b1-b0;t=np.clip(((xx-a0)*ux+(yy-b0)*uy)/(ux*ux+uy*uy+1e-9),0,1);d=np.minimum(d,np.hypot(xx-a0-ux*t,yy-b0-uy*t)-(r0+(r1-r0)*t))
        z=m&(d<0);sh=np.clip((yy-(cy+b['rc']*.1))/6,0,1);T=np.where(sh>.75,1,np.where(sh>.45,2,3));L.c[z]=np.array([hx(c) for c in b['panza'][0]])[T][z]
    if 'pliegues' in b:b['pliegues'](L,'cuerpo',cx,cy,px_,py)   # arrugas del lomo y los hombros
    if 'crin' in b:                           # pelos parados en el lomo
        for i in range(6):
            t=i/5;X=cx+(px_-cx)*t+1;Y=cy+(py-cy)*t-(b['rc']+(b['rp']-b['rc'])*t)*.86+(1.2 if 0<t<1 else .4)
            L.forma([(X-1.8,Y+1.8),(X-2.6-(i%2)*.6,Y-2.6-(i%2)),(X+1.6,Y+1.4)],R[b['crin']],luz=.02)
    pata(0,cx-.6,cy+1.4,False,True);pata(2,px_-b.get('atrasd',1.6),py+1.9,False,False)
    # cuello
    cu_=b.get('cuello',(5.2,4.4));L.parte([(px_-.4,py-2.2,cu_[0]),(hx_-1.6,hy+2.6,cu_[1])],b.get('cuellop',q),b.get('cuellom',lambda *a:[])(hx_,hy) if 'cuellom' in b else [],pelo=b.get('pelo',0),sem=12,linea=None,grupo=103+0)
    if 'melena' in b:
        for i,(x,y,r) in enumerate(b['melena']):L.parte([(hx_+x,hy+y,r)],b.get('melenap',q),pelo=b.get('pelo',0)*1.25,sem=40+i,linea=None,luz=.02,grupo=777)
    if 'collar' in b:
        t,rp=b['collar'];ax,ay=(px_-.4)*.42+(hx_-1.6)*.58,(py-2.2)*.42+(hy+2.6)*.58;ux,uy=hx_-1.6-(px_-.4),hy+2.6-(py-2.2);n=math.hypot(ux,uy);nx,ny=-uy/n,ux/n;w=(cu_[0]+cu_[1])/2+.1
        A=(ax+nx*w,ay+ny*w);B=(ax-nx*w,ay-ny*w);L.parte([(A[0],A[1],1.25),(B[0],B[1],1.25)],R[rp],linea=lin)
        fr=max((A,B),key=lambda p:p[0]);
        if t=='panuelo':L.forma([(fr[0]-6.6,fr[1]-1.6),(fr[0]+1.4,fr[1]-.4),(fr[0]-2.0,fr[1]+6.4)],R[rp],luz=.1,linea=lin)
        if t=='placa':L.sello(fr[0]-1,fr[1]+.6,['.o.','oyo','.o.'],dict(o='#e8952a',y='#fff2a0'))
        if t=='puas':
            for k in(.12,.42,.72):L.sello(A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k-.5,['w','g'],dict(w='#ffffff',g='#9fb0cc'))
    # oreja lejana, cabeza, hocico
    hr=b['rh'];ang=b.get('cabang',0);E=b['oreja']
    def oreja(lejos):
        E=b['oreja2'] if lejos and 'oreja2' in b else b['oreja']
        ox,oy=hx_+E.get('x',-1)+(3.0 if lejos else 0),hy+E.get('y',-hr*.6)+(-.6 if lejos else 0);rp=E.get('p',q);rp=rp if not lejos else [rp[0],rp[0],rp[1],rp[2],rp[2]];bat=0
        if pose=='correr':bat=math.sin(f/6*2*math.pi+1)*.35
        if pose=='dano':bat=.5
        if pose=='sacudida':bat=L.meneo*1.1
        if E['t']=='caida':
            s=E['l'];g=lambda x,y:rot((x,y),bat*.9,(0,0));p1,p2,p3=g(-.6,s*.2),g(-1.4,s*.6),g(-.6,s)
            L.parte([(ox,oy,E['r']*.72)]+[(ox+p[0],oy+p[1],E['r']*k) for p,k in((p1,.95),(p2,1.05),(p3,.85))],rp,linea=lin,luz=-.03)
        else:
            s=E['l'];w=E['r'];d=E.get('d',-.12)-bat*.6+(.10 if lejos else 0);g=lambda x,y:rot((x,y),d,(0,0));P=[(-w,1.6),(-w*.25,-s),(w,1.2)]
            if E['t']=='doblada':          # base parada y la punta que cae hacia adelante
                L.forma([(ox+g(*p)[0],oy+g(*p)[1]) for p in[(-w,1.6),(-w*.75,-s*.62),(w*.35,-s*.72),(w,1.4)]],rp,linea=lin,luz=-.08)
                L.forma([(ox+g(*p)[0],oy+g(*p)[1]) for p in[(-w*.95,-s*.66),(w*.3,-s*.95),(w*1.35,-s*.55),(w*1.9,s*.10),(w*.9,-s*.02),(w*.1,-s*.34)]],rp,linea=lin,luz=.16);return
            if E['t']=='atras':            # galgo: pegada hacia atras
                L.parte([(ox,oy,w),(ox-s*.55,oy-.8+bat,w*.8),(ox-s,oy+1.2+bat*2,w*.45)],rp,linea=lin);return
            L.forma([(ox+g(*p)[0],oy+g(*p)[1]) for p in P],rp,linea=lin,luz=.05)
            if E['t']=='punta' and not lejos:L.forma([(ox+g(*p)[0],oy+g(*p)[1]) for p in[(-w*.35,1.2),(-w*.1,-s*.6),(w*.55,1.1)]],E.get('in',R['rosa'])[:3]+E.get('in',R['rosa'])[1:3],linea=None)
    oreja(True)
    ho=b['hocico'];hp=ho.get('p',q);hl,ha,hr0,hr1=ho['l'],ho['a'],ho['r0'],ho['r1'];x0,y0=hx_+hr*.35,hy+ho.get('y',1.4)
    if boca:   # mandíbula
        ab={1:1.7,2:3.0,3:4.2}[boca];jx,jy=x0+hl*.80,y0+ab+hr1*.7+ha*hl;
        if b.get('aulla') and f:jx,jy=x0+hl*.98+2.6,y0+ha*hl*.42+2.2
        L.parte([(x0-.6,y0+1.4,hr0*.62),(jx,jy,hr1*.62)],hp,linea=lin,luz=-.22)
        if boca>=1:L.parte([(x0+.6,y0+1.2+ab*.25,1.1),(jx-.6,jy-1.0,.95)],[ '#5c1030','#7a1a3c','#a82a4a','#c84058','#c84058'],linea=None)
        lg=b.get('lengua',['#c23a5e','#ff7f98']);L.parte([(x0+hl*.3,y0+ab*.62+1.0,.9),(jx-.9+(0 if boca<2 else -.5),jy-.6+(1.5 if boca==1 else .3),1.0)],[lg[0],lg[0],lg[1],lg[1],lg[1]],linea=None)
    L.parte([(hx_,hy,hr)]+[(hx_+x,hy+y,r) for x,y,r in b.get('craneo',[])],b.get('cabp',q),[(f_(xx-hx_,yy-hy),R[r]) for f_,r in b.get('cabm',[])],pelo=b.get('pelo',0)*.6,sem=22,linea=lin if 'melena' not in b else lin,grupo=500)
    L.parte([(x0-.4,y0,hr0),(x0+hl,y0+ha*hl,hr1)],hp,[(f_(xx-hx_,yy-hy),R[r]) for f_,r in b.get('hocm',[])],linea=None,luz=.02,grupo=500)
    if 'pliegues' in b:b['pliegues'](L,'cara',hx_,hy,x0,y0)
    tx,ty=x0+hl+hr1*.45,y0+ha*hl-hr1*.75
    nz=b.get('nariz','#170d18');L.sello(tx-1.4,ty-.6,['.kk.','kwkk','.kk.'],dict(k=nz,w='#8f8aa8'))
    # boca cerrada: línea y colmillo
    if not boca:
        for i in range(int(hl*.9)):L.px(x0+hl-i-.2,y0+ha*(hl-i)+hr1*.62+(.6 if i>hl*.55 else 0),b.get('labio',lin))
    else:
        for k in(.35,.85):L.px(x0+hl*k,y0+ha*hl*k+hr1*.9+.3,'#ffffff')
        if b.get('fiero') or boca>1:L.px(x0+hl*.85,y0+ha*hl+hr1*.9+1.2,'#ffffff')
    # ojo con brillo y ceja
    if b.get('jefe') and not parp:
        ex,ey=hx_+b['ojo'][0],hy+b['ojo'][1];L.sello(ex-2,ey-3,['cccc...','..cccc.','kkkkkcc','kwikwk.','kwiikk.','.kkkk..'],dict(k='#1a0f1c',i=b['iris'],w='#fff6c8',c=b['ceja']));oreja(False);b['extra'](L,hx_,hy,px_,py,b);return L.listo()
    ex,ey=hx_+b['ojo'][0],hy+b['ojo'][1];ir=b.get('iris','#5a2c14');ce=b.get('ceja',lin)
    if parp and b.get('jefe'):
        L.sello(ex-2,ey-1,['k...k.','.kkk..'] if parp is True else ['kk..kk','.kkkk.','..kk..','.kkkk.','kk..kk'],dict(k='#1a0f1c'))
    elif parp:
        L.sello(ex-1,ey,['k..','.kk'] if parp is True else ['k.k','.k.','k.k'],dict(k='#1a0f1c'))
    else:
        L.sello(ex-1,ey-1,['kkk.','kiwk','kikk','.kk.'] if not b.get('claro') else ['kkkk','wiwk','wikk','.kk.'],dict(k='#1a0f1c',i=ir,w='#ffffff'))
        if b.get('fiero') or pose=='ataque':L.sello(ex-2,ey-3,['cc...','.ccc.','...cc'],dict(c=ce))
        elif 'cejac' in b:L.sello(ex-1,ey-3,['.ccc'],dict(c=b['cejac']))
    oreja(False)
    if 'extra' in b:b['extra'](L,hx_,hy,px_,py,b)
    return L.listo()

def paloma(pose='idle',f=0):
    """32x32. idle 2, caminar (vuelo) 2, dano 1"""
    lienzo(32);L=Lienzo('#14142a');g=R['gris'];vuela=pose!='idle';y=(19.4+(.5 if f else 0)) if not vuela else [17,16][f];cb=(0,.8)[f] if pose=='idle' else 0
    if not vuela:
        for x in(14,17):
            for k in range(4):L.px(x,y+5+k,'#e8607a')
            L.px(x+1,y+8,'#ff8a9c')
    L.parte([(10,y+2,1.8),(4.4,y+4,1.5)],R['gris2'],linea='#24253a');L.parte([(11.4,y+1,3.8),(16.4,y,4.7),(19,y-2,3.9)],g,[((xx>17)&(yy>y-1),R['plata'])],linea='#24253a')
    L.parte([(19.6,y-2.6,3.0),(21,y-7+cb,2.4)],['#1c4a4a','#2a7a68','#3fae86','#8a62c8','#c79af0'],linea=None);L.parte([(21.6,y-8.4+cb,3.2)],g,linea=None)
    L.forma([(24,y-9.6+cb),(28.4,y-7.2+cb),(24,y-6.4+cb)],['#8a4a1c','#b8661c','#f0982c','#ffc04a','#ffe08a'],linea='#24253a')
    if vuela and f==0:L.forma([(18,y-1),(16,y-12),(10.5,y-15),(5,y-10),(8,y-2),(12,y+2)],R['plata'],linea='#24253a',marcas=[(yy<y-9.4,R['gris2'])])
    elif vuela:L.forma([(18,y-1),(13,y+1),(7,y+9),(10,y+11),(17,y+7),(20,y+2)],R['plata'],linea='#24253a',marcas=[(yy>y+6.6,R['gris2'])])
    else:L.parte([(16.4,y-1,3.1),(11,y+1.2,2.9),(6,y+3.4,1.4)],R['plata'],[((np.abs(xx-11.4)<.6)|(np.abs(xx-8.4)<.6),R['gris2'])],linea='#24253a')
    if pose=='dano':L.sello(21,y-10+cb,['k.k','.k.','k.k'],dict(k='#1a0f1c'))
    else:L.sello(21,y-10+cb,['kkk','kok','kkk'],dict(k='#1a0f1c',o='#ff7a2a'))
    return L.listo()

def girar(im,grados,suelo):
    """Gira un cuadro (para la caída) y lo apoya en el piso"""
    n=im.shape[0];g=Image.fromarray(im).resize((n*8,n*8),0).rotate(grados,resample=0).resize((n,n),0);a=np.array(g);ys=np.where(a[...,3].any(1))[0]
    return np.roll(a,suelo-ys.max(),0)
def sombra(im,suelo,alfa=85):
    """Sombra suave en el piso, debajo del dibujo"""
    n=im.shape[0];a=im.copy();m=im[...,3]>0;xs=np.where(m[int(n*.45):].any(0))[0]
    if len(xs)==0:return a
    c=(xs.min()+xs.max())/2;r=min((xs.max()-xs.min())*.46,n*.40);y,x=np.mgrid[0:n,0:n];e=(((x-c)/r)**2+((y-suelo)/(n*.045))**2<1)&~m
    a[e]=(0,0,0,alfa);return a
def cuadros(b):
    """Todas las animaciones de un perro: { nombre: [imagenes] }"""
    n=b.get('n',48);lienzo(n);s=n-2
    o={'idle':[perro(b,'idle',f) for f in range(4)],'correr':[perro(b,'correr',f) for f in range(6)],'ataque':[perro(b,'ataque',f) for f in range(2)],'dano':[perro(b,'dano')]}
    if 'pliegues' in b:o['sacudida']=[perro(b,'sacudida',f) for f in range(4)]
    if b.get('jefe'):o['aullido']=[perro(b,'aullido',f) for f in range(3)]
    d=o['dano'][0];o['muerte']=[girar(d,28,s),girar(d,95,s),girar(d,180,s)]
    return {k:[sombra(i,s) for i in v] for k,v in o.items()}
def cuadros_paloma():
    o={'idle':[paloma('idle',f) for f in(0,1)],'caminar':[paloma('caminar',f) for f in(0,1)],'dano':[paloma('dano')]};d=o['dano'][0];o['muerte']=[girar(d,40,29),girar(d,110,29),girar(d,180,29)]
    return {k:[sombra(i,30,70) for i in v] for k,v in o.items()}


# ---------------- Personas ----------------
def persona(b,pose='idle',f=0):
    """Persona de 48x48 mirando a la derecha. b: colores, pelo, ropa y lo que lleva en la mano"""
    lienzo(48);L=Lienzo(b.get('cont','#160d1a'));piel=b['piel'];lin=b.get('linea','#2a1620');an=b.get('ancho',1.)
    paso=0;dy=0;inc=b.get('inc',0);br=b.get('brazo',.25);brl=-.2;hy=0;hx_=0;ojo='normal';boca=0;sube=0
    if pose=='idle':dy=[0,0,.6,.6][f];hy=[0,-.2,.3,.5][f];ojo='cerrado' if f==3 and b.get('parp',1) else 'normal'
    if pose=='caminar':
        t=f/6*2*math.pi;paso=math.sin(t);sube=math.cos(t);dy=-abs(math.sin(t))*-.5-.4;inc+=b.get('tambaleo',.05)*math.sin(t);br+=-paso*.35;brl=paso*.45;hy=-abs(paso)*.4
    if pose=='ataque':k=f;br=[-1.0,1.12][k];inc+=[-.12,.22][k];hx_=[-1,1.6][k];ojo='enojo';boca=2;paso=[-.2,.7][k];dy=[0,.6][k]
    if pose=='dano':inc-=.28;hx_=-1.6;hy=1;ojo='x';boca=2;br=.9;brl=-.9;paso=-.4
    cx=22;cad=33.2+dy;alto=b.get('torso',11.5);hom=(cx+inc*alto+0,cad-alto)
    # piernas
    def pierna(s,lejos):
        rp=b['pantalon'];rp=rp if not lejos else [rp[0],rp[0],rp[0],rp[1],rp[2]];z=b['zapato'];z=z if not lejos else [z[0],z[0],z[0],z[1],z[2]]
        p=paso*s;lv=max(0,sube*s)*2.2 if pose=='caminar' else 0;x0=cx+(1.9 if lejos else -1.9)*an;px=x0+p*4.6;py=44.2-lv
        L.parte([(x0,cad,3.0*an),(x0+p*2.6+.6,cad+5.2-lv*.3,2.3),(px,py-2.0,1.9)],rp,linea=lin,luz=-.03)
        L.parte([(px-.6,py,1.75),(px+2.4,py+.3,1.5)],z,linea=lin)
    def brazo(a,lejos):
        rp=b['manga'];rp=rp if not lejos else [rp[0],rp[0],rp[1],rp[1],rp[2]];q=piel if not lejos else [piel[0],piel[0],piel[1],piel[2],piel[2]]
        x0,y0=hom[0]+(2.6 if lejos else -2.6)*an,hom[1]+2.6;l1,l2=b.get('largo',(5.0,5.0));c=(x0+math.sin(a)*l1,y0+math.cos(a)*l1);a2=a+(.3 if a>1 else .55 if a>-.5 else .1);m=(c[0]+math.sin(a2)*l2,c[1]+math.cos(a2)*l2)
        if b.get('corta'):L.parte([(c[0],c[1],1.6),(m[0],m[1],1.5)],q,linea=lin);L.parte([(x0,y0,2.5),(x0+(c[0]-x0)*.8,y0+(c[1]-y0)*.8,2.2)],rp,linea=lin)
        else:L.parte([(x0,y0,2.5),(c[0],c[1],2.1),(m[0]-math.sin(a2)*1.4,m[1]-math.cos(a2)*1.4,1.9)],rp,linea=lin)
        return m,a2
    ml,al=brazo(brl+(.25 if pose!='caminar' else 0),True);L.parte([(ml[0],ml[1],1.6)],[piel[0],piel[0],piel[1],piel[2],piel[2]],linea=lin)
    if 'lejos' in b:b['lejos'](L,ml,al,pose,f)
    pierna(-1,True);pierna(1,False)
    # torso
    w=b.get('panza',0);mk=[(g(xx-hom[0]-(yy-hom[1])*-inc,yy-dy),rp) for g,rp in b.get('marcas',[])]
    L.parte([(hom[0],hom[1]+3.2,4.9*an),(hom[0]*.5+cx*.5+w*.5,(hom[1]+cad)/2+.6,(5.0+w)*an),(cx,cad-.4,(4.4+w*.6)*an)],b['ropa'],mk,linea=lin)
    if 'falda' in b:L.forma([(cx-6.4*an,cad-3),(cx+6.4*an,cad-3),(cx+8.2*an,cad+b['falda']),(cx-8.0*an,cad+b['falda'])],b['ropa'],linea=lin,luz=.02)
    if 'detalle' in b:b['detalle'](L,cx,cad,hom,dy)
    # cabeza
    X,Y=hom[0]+hx_+.9+inc*5,hom[1]-6.0+hy+b.get('cuello',0);L.parte([(hom[0]+.6,hom[1]+.6,2.2),(X-.2,Y+4,2.2)],[piel[0],piel[0],piel[1],piel[2],piel[2]],linea=None)
    if 'peloatras' in b:b['peloatras'](L,X,Y)
    L.parte([(X,Y,6.4),(X+.8,Y+2.2,5.6)],piel,linea=lin,luz=.34,grupo=900);L.parte([(X+6.6,Y+1.6,1.35),(X+7.2,Y+2.1,1.2)],piel,linea=None,luz=.3,grupo=900)   # nariz
    L.sello(X-2.6,Y+.6,['pp','ps','.p'],dict(p=piel[2],s=piel[1]))
    ex,ey=X+2.6,Y-.6;d=dict(k='#1a0f1c',w='#ffffff',i=b.get('iris','#3a2214'),r=piel[1],o='#8a6a86',c=b.get('ceja','#1a0f1c'))
    if ojo=='cerrado':L.sello(ex-1,ey,['....','kkkk'],d)
    elif ojo=='x':L.sello(ex,ey-1,['k.k','.k.','k.k'],d)
    else:L.sello(ex-1,ey-1,b.get('ojos',['wwkk','wwki','rrr.']),d);L.sello(ex-1,ey-3,['cc...','.cccc'] if ojo=='enojo' or b.get('serio') else ['.ccc.'],d)
    if boca:L.sello(X+2.4,Y+4.2,['mmmm','mttm','.mm.'],dict(m='#4a1024',t='#ffffff'))
    else:L.sello(X+2.8,Y+4.8,b.get('labios',['mmm']),dict(m=b.get('labio','#7a3028'),p='#e8607a'))
    if 'cara' in b:b['cara'](L,X,Y)
    b['pelo'](L,X,Y)
    m,a2=brazo(br,False)
    if 'mano' in b:b['mano'](L,m,a2,pose,f)
    L.parte([(m[0],m[1],1.75)],piel,linea=lin)
    return L.listo()
def linea_(L,p,q,rampa,r,lin='#160d1a'):L.parte([(p[0],p[1],r),(q[0],q[1],r)],rampa,linea=lin)
def cuadros_persona(b):
    o={'idle':[persona(b,'idle',f) for f in range(4)],'caminar':[persona(b,'caminar',f) for f in range(6)],'ataque':[persona(b,'ataque',f) for f in range(2)],'dano':[persona(b,'dano')]};d=o['dano'][0]
    o['muerte']=[girar(d,18,46),girar(d,55,46),girar(d,90,46)];return {k:[sombra(i,46) for i in v] for k,v in o.items()}
