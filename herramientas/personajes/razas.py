import rig
from rig import *
Q=R
B={}
Q['azulado']=['#2a3150','#414c72','#5d6b94','#8391b6','#b4c0da'];Q['azulado2']=['#1f2540','#30395c','#46527a','#63719a','#8d9abf']
Q['tigre']=['#4a3a48','#6a5560','#8f7880','#b39ba0','#d6c2c2']
Q['fuego']=['#5c1a1c','#8a2a1e','#bc4422','#e2682e','#ffa257'];Q['naranja']=['#8a3a1c','#b85a24','#e8843a','#ffab5c','#ffd498']
Q['bravo']=['#2a1a1c','#452a26','#654032','#8a5c42','#b88660'];Q['humo']=['#17161f','#282631','#3d3a48','#5a5667','#868197']
B['quiltro']=dict(pelaje=Q['miel'],punta=Q['crema'],linea='#5a2a1c',cont='#2a1220',cad=(14.5,28.2),pecho=(27.5,27.6),rc=5.6,rp=6.7,lomo=[(.5,.5,5.5)],cab=(33.2,17.2),rh=6.2,pata=(3.3,1.75),calcetin=4.2,
 cola=[(0,0,2.1),(-3.6,-4.6,2.3),(-3.4,-10,2.2),(.2,-13,1.5)],colan=5.4,panza=(Q['crema'],[(.1,6.7,1.6),(.6,7.4,2.1)]),marcas=[(lambda x,y:(y<25.4+np.sin(x*.9)*.9)&(x<29),'miel2')],
 cuellom=lambda hx_,hy:[(rig.xx>hx_+.6,Q['crema'])],collar=('panuelo','rojo'),oreja=dict(t='caida',x=-2.6,y=-3.6,l=5.6,r=2.3,p=Q['miel2']),oreja2=dict(t='punta',x=-3.6,y=-3.4,l=6.6,r=3.3,p=Q['miel2'],d=-.05),hocico=dict(l=5.6,a=.10,r0=3.5,r1=2.5,y=1.9,p=Q['crema']),
 cabm=[(lambda x,y:(x>2.2)&(y>1.2),'crema'),(lambda x,y:(np.abs(x-3.0)<1.3)&(y<0),'crema'),(lambda x,y:(x<.4)&(y<-1.5),'miel2')],ojo=(1.9,-1.2),cejac='#ffe9b8',iris='#7a3a12',parp=1,boca=1)
B['pitbull']=dict(pelaje=Q['azulado'],punta=Q['blanco'],linea='#1d2136',cont='#0e1020',cad=(14,29.6),pecho=(27.6,28.4),rc=5.8,rp=8.0,lomo=[(.5,.4,6.2)],cab=(34.4,18.6),rh=6.8,craneo=[(-1.8,.6,6.6),(.8,2.6,5.8)],pata=(3.7,2.2),calcetin=2.4,cuello=(7.0,6.4),sepd=4.4,atrasd=2.4,
 cola=[(0,0,1.7),(-4.2,.2,1.3),(-7.4,-1.8,.8)],panza=(Q['blanco'],[(.86,5.8,2.2),(1.1,3.0,4.8)]),collar=('puas','rojo'),oreja=dict(t='atras',x=-1.8,y=-5.4,l=4.4,r=1.9,p=Q['azulado2']),
 hocico=dict(l=3.6,a=.08,r0=4.5,r1=3.9,y=2.4,p=Q['azulado']),hocm=[(lambda x,y:y>3.6,'blanco')],cabm=[(lambda x,y:(np.abs(x-4.4)<.9)&(y<1.6)&(y>-5),'blanco')],ojo=(1.8,-.9),iris='#ffb428',claro=1,nariz='#5a2c44',ceja='#1d2136',cejac='#8fa0c4',boca=1)
B['galgo']=dict(pelaje=Q['blanco'],linea='#6a7396',cont='#23264a',cad=(12.4,25.0),pecho=(26.8,25.8),rc=4.5,rp=6.4,lomo=[(.32,-1.8,3.5),(.6,-1.0,4.4)],cab=(34.6,12.8),rh=3.9,craneo=[(-1.2,.2,3.6)],pata=(2.6,1.15),calcetin=0,cuello=(4.0,2.7),sep=3.4,sepd=4.0,atrasd=1.2,zanc=.74,
 cola=[(0,0,1.2),(-2.6,5,1.0),(-3.4,11,.8),(-.4,14.6,.6)],marcas=[(lambda x,y:((x-14)**2/34+(y-22)**2/11<1)|((x-24.5)**2/16+(y-20.5)**2/9<1),'tigre')],collar=('panuelo','azul'),
 oreja=dict(t='atras',x=-1.8,y=-2.0,l=5.0,r=1.35,p=Q['tigre']),hocico=dict(l=7.6,a=.20,r0=2.5,r1=1.15,y=.8),cabm=[(lambda x,y:(x<.8)&(y<1.4),'tigre')],ojo=(1.2,-.5),iris='#6a3a1c',cejac='#ffffff')
B['beagle']=dict(pelaje=Q['tan'],punta=Q['blanco'],linea='#4a2214',cont='#221018',cad=(14.4,29.6),pecho=(27.4,29.2),rc=5.6,rp=6.7,lomo=[(.5,.3,5.7)],cab=(33.2,18.4),rh=6.6,pata=(3.2,1.95),calcetin=7,
 cola=[(0,0,1.9),(-2.6,-4.6,1.9),(-2.4,-9.6,1.7),(-.8,-13.4,1.2)],colan=7,panza=(Q['blanco'],[(.1,6.0,2.0),(.6,6.6,2.8),(1.12,2.8,4.6)]),marcas=[(lambda x,y:((x-19.4)/8.8)**2+((y-23.4)/(6.6+np.sin(x*1.3)*.8))**2<1,'negroc')],
 cuellom=lambda hx_,hy:[(rig.xx>hx_-.6,Q['blanco'])],collar=('placa','verde'),oreja=dict(t='caida',x=-2.6,y=-2.4,l=9.6,r=3.1,p=['#4f2214','#74341a','#9a4a20','#bf6a2e','#e0904a']),hocico=dict(l=4.7,a=.08,r0=3.8,r1=3.0,y=2.2,p=Q['blanco']),
 cabm=[(lambda x,y:(x>2.4)&(y>1.0),'blanco'),(lambda x,y:(np.abs(x-3.6)<1.1)&(y<1.2),'blanco')],ojo=(1.5,-1.0),iris='#7a3c16',cejac='#ffd9a0',parp=1,boca=1)
B['chowchow']=dict(pelaje=Q['negro'],patas=['#13162d','#1f2440','#2e3455','#434d73','#6a779f'],contraluz='#3f4970',linea='#10132a',cont='#0a0a18',cad=(14.2,28.8),pecho=(26.6,28.2),rc=7.0,rp=7.6,lomo=[(.5,.2,7.2)],cab=(34.0,20.0),rh=5.6,craneo=[(-1,-.6,5.2)],pata=(4.0,2.9),calcetin=0,pelo=1.0,sep=2.2,sepd=3.4,atrasd=2.0,zanc=.42,
 cola=[(1,-1,3.2),(-2.6,-6.4,3.8),(.8,-10.2,3.4),(3.6,-7.6,2.2)],melena=[(-6.8,3.4,5.6),(-6.4,-2.2,5.4),(-3.4,-5.6,4.6),(-3.8,8.0,5.4),(.8,8.6,4.2),(-2.6,2,6.8)],melenap=['#1a2040','#2d3860','#475787','#6b7db3','#a3b3dc'],
 oreja=dict(t='punta',x=-3.4,y=-5.2,l=4.2,r=2.0,**{'in':['#3a2a50','#5a4070','#7a5890','#5a4070','#7a5890']}),hocico=dict(l=3.0,a=.10,r0=3.5,r1=3.0,y=2.0,p=['#4c5a8c','#6f80b4','#98a8d4','#bfcbea','#e6ecfa']),
 cabp=['#0e1226','#1a2040','#2a3358','#414f7e','#6a7cb0'],ojo=(1.6,-1.2),iris='#ffb83a',claro=1,cejac='#98a8d4',ceja='#98a8d4',lengua=['#6a2aa8','#b46cf0'],boca=2)
B['grandanes']=dict(pelaje=Q['leon'],linea='#5a3320',cont='#24121a',cad=(13.4,23.6),pecho=(27.0,22.6),rc=5.2,rp=7.2,lomo=[(.40,-.6,4.8)],cab=(34.0,11.0),rh=4.9,craneo=[(-1.4,.4,4.6)],pata=(3.2,1.7),calcetin=0,cuello=(5.4,3.9),sep=3.2,sepd=4.4,atrasd=1.4,zanc=.6,
 cola=[(0,0,1.6),(-3.4,4,1.4),(-4.6,10,1.1),(-3.4,15,.7)],angulo=.78,collar=('placa','rojo'),oreja=dict(t='caida',x=-2.2,y=-2.4,l=5.8,r=2.0,p=Q['masc']),hocico=dict(l=5.8,a=.05,r0=3.5,r1=3.3,y=1.5,p=Q['masc']),
 cabm=[(lambda x,y:(x>2.8)&(y>.2),'masc')],ojo=(1.4,-.9),iris='#c87a20',cejac='#fde2aa',punta=Q['leon'],boca=0)
# Shar pei: la cabeza (hocico de hipopótamo, orejitas dobladas, ceño y papada) se dibuja a mano, píxel por píxel, sobre la del esqueleto
Q['canela']=['#8f4c22','#b86d2c','#dc923e','#efae56','#ffd592']
SHARPEI_PAL=dict(zip('12345',Q['canela']));SHARPEI_PAL.update(o='#4a2013',q='#6b3318',r='#94501f',R='#b8702c',s='#c98440',b='#8c4c24',c='#b06a34',d='#cd8a48',e='#e3a661',f='#f6c98a',n='#4a1f16',N='#7a3a28',W='#d09a84',k='#1a0f1c',i='#6a3418',w='#ffffff',m='#4a1626',t='#5c4a8c',T='#8a74c0',D='#fff6e0',u='#cfe0ea')
SHARPEI_CARA=['.......34455443..........',
              '....345515555154qRR......',
              '...344455111115554rRr....',
              '..34445555555555143rr....',
              '..344415555555114543.....',
              '.3344441111111555443.....',
              '.3344444555555541143443..',
              '.3334444441155551433eed..',
              '.333444441kkkkq34deffnNn.',
              '.2333344431kwiq3deefnNWNn',
              '.2333344332qkkq3deeennNNn',
              '.12333444322112ddeeeennn.',
              '.1233444332333cddeeeeeond',
              '..123334433213cddeeeeeode',
              '..122333322121cddddeeeode',
              '...11233332121bccddddeode',
              '....1122221111bbccccddocd']
SHARPEI_BOCA=[['.....1112211..obbccccccob',
               '......111111...oobbbbboo.',
               '................obbbbbo..',
               '.................ooooo...'],
              ['.....1112211..obbcccccoob',
               '......111111..oobbbboomo.',
               '...............ommmtTTmo.',
               '...............obmttTTo..',
               '................obbbbo...',
               '.................oooo....'],
              ['.....1112211..obbccccoob.',
               '......111111..ooDbboomDo.',
               '...............ommmmmmmo.',
               '...............ommmtTTmo.',
               '...............obDttTTDo.',
               '................obbbbbo..',
               '.................ooooo...']]
SHARPEI_OREJA=['.qqqqq...',
               'qRssRRqq.',
               'qRRssRRRq',
               '.qRRRRRrq',
               '.qrRRRrq.',
               '..qrrrq..',
               '...qrq...',
               '....q....']
def arrugas(L,zona,x,y,x1,y1):
    if zona!='cuerpo':return
    m=getattr(L,'meneo',0)*1.5                 # al sacudirse, los rollos van de lado a lado
    for d,a,z in((-14.4,-6.4,.6),):     # rollo del lomo: un surco con la luz al lado
        for k in range(14):
            t=k/13;X=int(round(x1+d-math.sin(t*3.1)*1.7+m*(1-t)));Y=int(round(y1+a+(z-a)*t))
            if L.a[Y,X] and L.a[Y,X+1]:L.c[Y,X]=hx('#8f4c22' if t<.85 else '#b86d2c');L.c[Y,X+1]=hx(Q['canela'][4 if t<.4 else 3 if t<.8 else 2])
def cara_sharpei(L,x,y,px_,py,b):
    pose,f,boca,parp=L.gesto;m=getattr(L,'meneo',0);x0,y0=math.floor(x-12.5),math.floor(y-10.5)
    for k in range(13):                        # rollo grande del cogote, sobre el hombro
        t=k/12;X=int(round(x0-1.4-math.sin(t*3.14)*1.8+t*3+m*1.6));Y=int(round(y0+10.4+t*11))
        if 1<=X<46 and L.a[Y,X] and L.a[Y,X+1]:L.c[Y,X]=hx('#a35a26');L.c[Y,X+1]=hx(Q['canela'][4 if t<.35 else 3 if t<.8 else 2])
    for ax,ay,bx,by,h in((3.5,18.6,12,22.6,1.2),(5,22.4,16,24.4,1.6)):   # papada: dos pliegues que cuelgan bajo el hocico
        for i in range(25):
            t=i/24;X=int(round(x0+ax+(bx-ax)*t+m*1.4));Y=int(round(y0+ay+(by-ay)*t+math.sin(t*3.14)*h))
            if 1<=X<47 and 1<=Y<46 and L.a[Y,X] and L.a[Y+1,X]:
                L.c[Y,X]=hx('#7d3f1c')
                if .12<t<.8:L.c[Y+1,X]=hx(Q['canela'][2 if t<.5 else 1])
    C=list(SHARPEI_CARA);cierra=parp or pose=='sacudida'
    if cierra:C[8]='.333444441333343deeffnNn.';C[9]='.2333344431111q3deefnNWNn' if pose!='dano' else '.23333444kk111q3deefnNWNn';C[10]='.2333344332kkkk3deeennNNn' if pose!='dano' else '.233334433kkkk13deeennNNn'
    if pose=='ataque':C[7]='.33344444qqq555114 3eed..'.replace(' ','3');C[8]='.333444441qqqqq34deffnNn.'
    filas=C+SHARPEI_BOCA[min(boca,2)]
    for j,r in enumerate(filas):               # al sacudirse, los belfos quedan atrás y la frente adelante
        L.sello(x0+int(round(m*(8-j)*.38)),y0+j,[r],SHARPEI_PAL)
    if pose=='idle' and f>1:L.sello(x0+15,y0+len(filas)-1,['u','u','w'][:f],SHARPEI_PAL)      # la baba de la portada
    alza=round(math.sin(f/6*2*math.pi+1)*1.2) if pose=='correr' else {'dano':-1,'ataque':-1,'sacudida':-round(abs(m)*2)}.get(pose,0)
    L.sello(x0+1+int(round(m*3)),y0+1+alza,SHARPEI_OREJA,SHARPEI_PAL)
B['sharpei']=dict(pelaje=Q['canela'],linea='#844520',cont='#26120e',cad=(14.6,29.2),pecho=(26.4,29.0),rc=6.4,rp=7.6,lomo=[(.5,.0,6.6)],cab=(32.6,19.6),rh=4.6,pata=(3.7,2.1),calcetin=0,cuello=(7.0,6.0),sepd=4.2,atrasd=2.2,zanc=.52,
 cola=[(1.8,-1.6,2.1),(-1.4,-5.4,2.2),(1.0,-9.0,2.0),(4.4,-7.6,1.6),(3.6,-5.0,1.0)],melena=[(-6.6,7.0,5.2),(-4.8,3.0,5.0)],
 oreja=dict(t='caida',x=-3,y=-1,l=2,r=1.5),hocico=dict(l=2.0,a=.06,r0=2.4,r1=2.2,y=1.0),lengua=['#4a1626','#4a1626'],ojo=(1.8,-1.4),boca=0,parp=1,pliegues=arrugas,extra=cara_sharpei)
B['perroJabon']=dict(pelaje=Q['vainilla'],linea='#7a5a3a',cont='#2c1c1c',cad=(15.6,28.4),pecho=(28.0,27.8),rc=5.8,rp=7.0,lomo=[(.5,.4,5.9)],cab=(33.4,17.4),rh=6.4,pata=(3.4,2.0),calcetin=0,pelo=.55,
 cola=[(0,0,2.2),(-4.6,-1.4,2.9),(-8.4,-4.8,2.2)],collar=('panuelo','verde'),oreja=dict(t='caida',x=-2.8,y=-2.6,l=8.4,r=2.8,p=['#7a5836','#a57e4c','#c9a266','#e2c288','#f6dfb0']),hocico=dict(l=5.0,a=.08,r0=3.8,r1=3.0,y=2.0,p=Q['crema']),
 cabm=[(lambda x,y:(x>2.6)&(y>1.4),'crema')],ojo=(1.6,-1.2),iris='#5a3214',cejac='#fff3cf',fiero=1,ceja='#7a5a3a',boca=1)
B['perroMalandra']=dict(pelaje=Q['choco'],linea='#170a0c',cont='#120810',cad=(13.4,27.4),pecho=(27.8,26.4),rc=5.0,rp=7.0,lomo=[(.42,.1,4.6)],cab=(34,15.8),rh=5.6,pata=(3.4,1.75),calcetin=3.4,punta=Q['tan'],cuello=(5.8,4.8),
 cola=[(0,0,1.7),(-4,-2.6,1.5),(-7.0,-7,1.0)],panza=(Q['tan'],[(.92,3.2,2.2),(1.12,1.4,3.4)]),collar=('puas','rojo'),oreja=dict(t='punta',x=-1.8,y=-3.8,l=7.4,r=2.3,d=-.22),hocico=dict(l=6.0,a=.12,r0=3.3,r1=2.4,y=1.7,p=Q['choco']),
 hocm=[(lambda x,y:y>2.6,'tan')],cabm=[(lambda x,y:(x>1.4)&(y>2.6),'tan'),(lambda x,y:((x-1.6)**2+(y+3.2)**2<1.6),'tan')],ojo=(1.4,-1.0),iris='#ffd23a',claro=1,fiero=1,ceja='#120810',boca=2)
B['perroSenora']=dict(pelaje=Q['negroc'],linea='#0c0a18',cont='#0c0814',cad=(17.6,34.2),pecho=(27.4,33.6),rc=5.0,rp=5.6,lomo=[(.5,.2,5.1)],cab=(32.2,25.0),rh=6.0,pata=(2.6,1.65),calcetin=2.8,punta=Q['tan'],pelo=.75,sep=2.0,zanc=.5,cuello=(4.4,4.2),
 cola=[(0,0,1.8),(-2.8,-4,2.4),(-.6,-7.2,2.0)],panza=(Q['tan'],[(1.0,2.4,2.4),(1.14,1.0,2.8)]),collar=('placa','rosa'),oreja=dict(t='punta',x=-1.8,y=-4.0,l=6.0,r=2.4),hocico=dict(l=3.4,a=.10,r0=3.0,r1=2.3,y=2.0,p=Q['tan']),
 cabm=[(lambda x,y:(x>1.6)&(y>1.8),'tan'),(lambda x,y:((x-2.0)**2+(y+3.2)**2<1.5),'tan')],ojo=(1.8,-.8),iris='#d03030',claro=1,fiero=1,ceja='#0c0814',boca=2)

Q['jef']=['#4a2418','#74401f','#a8672c','#cf9040','#f2c26a']
Q['azulado']=['#2a3150','#414c72','#5d6b94','#8391b6','#b4c0da'];Q['azulado2']=['#1f2540','#30395c','#46527a','#63719a','#8d9abf']
Q['tigre']=['#4a3a48','#6a5560','#8f7880','#b39ba0','#d6c2c2']
def corona(L,hx_,hy,px_,py,b):
    o=['#8a4a10','#c47a14','#f2b21e','#ffdc4a','#fff6b0'];x,y=hx_-7,hy-9.5
    L.forma([(x,y+4.4),(x-1.4,y-6),(x+3,y-1.4),(x+5.6,y-8.4),(x+8.6,y-1.6),(x+13.4,y-5.4),(x+12.4,y+4)],o,linea='#5a2c0c')
    for i,c in enumerate(('#e8323c','#7ed04a','#fff6e0')):L.sello(x+1.4+i*3.8,y+1.4,['cc','cc'],dict(c=c))
    if not b.get('aulla'):
        a,q=hx_+8,hy+3.4                       # hocico: nariz grande, arrugas y dientes
        L.sello(a+8.4,q-3.4,['.kkkk.','kwwkkk','kkkkkk','.kkkk.'],dict(k='#170d18',w='#8f8aa8'))
        L.sello(a+1,q-2.6,['c..c','.c..c'],dict(c='#5a2c14'))
        for i,(dx,h) in enumerate(((-1,2),(2,2),(4,4),(7,2),(9,3))):
            for k in range(h):L.px(a+dx,q+4.0+k+dx*.12,'#ffffff');k<h-1 and L.px(a+dx+1,q+4.0+k+dx*.12,'#dfe6f4')
        for dx,h in((2,3),(6,2)):
            for k in range(h):L.px(a+dx,q+9.6-k,'#ffffff')
    for i in range(6):L.sello(hx_-3+i*.7,hy-1+i*1.1,['r'],dict(r='#ff8a7a'))      # cicatriz
    for i in range(7):                       # crin erizada
        t=i/6;X=hx_-10.5-t*20;Y=hy+7.0+t*7.6-math.sin(t*3.1)*1.4
        L.forma([(X-1.6,Y+3),(X-4.6-(i%2),Y-4.4),(X+3.2,Y+2)],Q['choco'],luz=.1)
    for i in range(7):
        t=i/6;L.sello(px_+3.6+t*6.6-0,py-1.6+math.sin(t*3.14)*5.6,['oy','do'],dict(o='#f2b21e',y='#fff2a0',d='#a8620f'))
    L.sello(px_+5.4,py+6,['.yyyy.','yoooyo','yodddo','.oooo.'],dict(y='#fff2a0',o='#f2b21e',d='#c8323c'))
def rayas(x,y):return (np.sin(x*.8+np.sin(y*.5)*.9)>.35+np.clip(y-35,0,99)*.075)&(x<37)   # se afinan hacia el costado
B['jefe']=dict(jefe=1,n=72,pelaje=['#4a2418','#74401f','#a8672c','#cf9040','#f2c26a'],punta=Q['crema'],patas=['#4a2418','#74401f','#a8672c','#cf9040','#f2c26a'],linea='#2c1410',cont='#1c0c12',cad=(20.5,44),pecho=(39.5,41),rc=9.6,rp=13,lomo=[(.42,-1,9.4)],cab=(47.5,25.6),rh=10.4,craneo=[(-2,3,9)],pata=(6.4,3.6),calcetin=5,cuello=(11,8.8),pelo=.9,sep=4.4,zanc=.5,
 cola=[(0,0,3.2),(-6,-6,3.4),(-6.6,-13.6,2.8),(-3.4,-18,1.6)],panza=(Q['crema'],[(.3,10.4,3.0),(.7,11.4,3.2),(1.12,5.6,7.4)]),marcas=[(rayas,'choco')],collar=('panuelo','rojo'),oreja=dict(t='punta',x=-4.6,y=-6.8,l=9.4,r=4.0,p=Q['choco'],d=-.5),
 hocico=dict(l=10.6,a=.13,r0=5.8,r1=3.9,y=2.6,p=Q['jef']),hocm=[(lambda x,y:y>4.4,'crema')],cabm=[(lambda x,y:(x>1)&(y>4.6),'crema'),(lambda x,y:(np.sin(x*1.1+y*.5)>.45)&(x<1),'choco')],ojo=(2.4,-1.6),iris='#ff4a2a',ceja='#2c1410',boca=3,extra=corona)
B['rival']=dict(pelaje=Q['fuego'],punta=Q['crema'],linea='#4a1418',cont='#210a12',cad=(14.4,28.4),pecho=(27.0,27.8),rc=5.4,rp=6.6,lomo=[(.5,.3,5.2)],cab=(33.6,17.2),rh=5.8,pata=(3.2,1.7),calcetin=2.2,sepd=4.0,pelo=.55,
 cola=[(0,0,2.0),(-3.8,-3.6,2.4),(-4.4,-9,1.8),(-3,-12,1.0)],panza=(Q['crema'],[(.9,3.4,2.4),(1.12,1.4,3.6)]),oreja=dict(t='punta',x=-2.2,y=-3.8,l=7.4,r=2.5,d=-.25),hocico=dict(l=5.8,a=.10,r0=3.4,r1=2.4,y=1.9,p=Q['fuego']),
 hocm=[(lambda x,y:y>2.8,'crema')],cabm=[(lambda x,y:(x>.8)&(y>2.6),'crema')],ojo=(1.6,-1.0),iris='#ffd23a',claro=1,fiero=1,ceja='#210a12',boca=2,crin='fuego')
B['manada']=dict(pelaje=Q['naranja'],punta=Q['crema'],linea='#7a3018',cont='#331216',cad=(17.8,34.6),pecho=(27.0,34.0),rc=4.4,rp=5.0,lomo=[(.5,.2,4.4)],cab=(32.0,25.6),rh=5.8,pata=(2.4,1.45),calcetin=2.0,sep=2.2,sepd=3.2,atrasd=1.2,cuello=(4.0,3.8),
 cola=[(0,0,1.7),(-3.2,-3.4,2.0),(-2.6,-7.4,1.4)],panza=(Q['crema'],[(1.0,2.2,2.0),(1.14,.8,2.6)]),oreja=dict(t='punta',x=-2.0,y=-3.8,l=7.6,r=2.6),hocico=dict(l=3.8,a=.10,r0=2.9,r1=2.1,y=2.0,p=Q['crema']),
 cabm=[(lambda x,y:(x>1.8)&(y>1.4),'crema')],ojo=(1.8,-.9),iris='#5a2410',claro=1,fiero=1,ceja='#331216',boca=2)
B['bravo']=dict(pelaje=Q['bravo'],punta=Q['tan'],linea='#1c1012',cont='#120a0e',cad=(14.2,28.0),pecho=(27.4,26.6),rc=6.2,rp=8.2,lomo=[(.5,-.2,6.4)],cab=(34.0,16.6),rh=6.4,pata=(4.0,2.3),calcetin=2.0,sepd=4.4,atrasd=2.2,pelo=.8,cuello=(6.8,5.8),
 cola=[(0,0,2.4),(-4,-4,2.6),(-4.2,-10,2.2),(-2.4,-13.4,1.2)],panza=(Q['tan'],[(1.0,3.6,3.0),(1.1,2.8,4.0)]),collar=('puas','negro'),oreja=dict(t='punta',x=-2.8,y=-4.2,l=5.4,r=2.5,d=-.4),hocico=dict(l=5.0,a=.08,r0=4.2,r1=3.2,y=2.0,p=Q['bravo']),
 hocm=[(lambda x,y:y>3.2,'tan')],cabm=[(lambda x,y:(x>1)&(y>3),'tan'),(lambda x,y:np.abs(x-1.2-y*.35)<.6,'rosa')],ojo=(1.8,-1.2),iris='#ff5a2a',claro=1,fiero=1,ceja='#120a0e',boca=2,crin='bravo')
B['pitbullPandilla']=dict(pelaje=Q['humo'],linea='#0f0e16',cont='#0a0910',cad=(14,29.6),pecho=(27.4,28.2),rc=5.9,rp=8.2,lomo=[(.5,.4,6.4)],cab=(34.2,18.2),rh=6.8,craneo=[(-1.8,.8,6.6),(.8,2.6,5.8)],pata=(3.9,2.3),calcetin=0,cuello=(7.2,6.4),sepd=4.4,atrasd=2.4,
 cola=[(0,0,1.7),(-4,-.6,1.3),(-7.0,-3,.8)],panza=(Q['azulado'],[(1.0,4.4,3.0),(1.14,2.4,3.6)]),collar=('puas','rojo'),oreja=dict(t='doblada',x=-4.2,y=-2.6,l=3.4,r=1.5,p=Q['negroc'],d=-.4),hocico=dict(l=4.0,a=.08,r0=4.5,r1=3.8,y=2.4,p=Q['humo']),
 hocm=[(lambda x,y:y>4.0,'azulado')],ojo=(1.9,-.6),iris='#ff4a3a',claro=1,fiero=1,ceja='#0a0910',boca=2,extra=lambda L,hx_,hy,px_,py,b:bandana(L,hx_,hy))
def bandana(L,x,y):
    L.forma([(x-7.6,y-2.6),(x-6.0,y-6.6),(x-1,y-8.4),(x+4.4,y-6.6),(x+6.4,y-3.0),(x+.4,y-4.2)],R['rojo'],linea='#0a0910',luz=.1)
    L.forma([(x-7.0,y-4.2),(x-11.4,y-6.4),(x-11,y-2.6)],R['rojo'],linea='#0a0910');L.forma([(x-7.0,y-3.2),(x-11.6,y-.6),(x-8.6,y+1.8)],R['rojo'],linea='#0a0910')
    for dx,dy in((-3,-6),(1,-6.6),(4,-5)):L.sello(x+dx,y+dy,['w'],dict(w='#fff6e0'))

# ---------------- Personas ----------------
P={}
claro=['#8a4a3c','#bf7a58','#eab088','#ffd0a6','#ffe6c8'];palido=['#6e6470','#9a8d92','#c9bab2','#e6d9cc','#f8f0e4'];moreno=['#4a2820','#734230','#a0643f','#c88a56','#e8b27a']
pelon=['#0e0a14','#1a1422','#2a2234','#413650','#665a78'];cana=['#4c4a5c','#6f6d80','#9896a6','#c0bfca','#e6e6ec'];jean=['#141c36','#22305a','#34487e','#4e68a4','#7c98cc'];cuero=['#100c14','#1c1722','#2e2734','#463d4c','#6a6070']
verdeb=['#0e3a24','#17603a','#25904e','#4cc070','#b4f0b8']
def botella(L,m,a,pose,f):
    d=1 if pose=='ataque' else 0;u=(math.sin(a+(1.5 if d else .15)),math.cos(a+(1.5 if d else .15)))
    if d:u=(math.sin(a+.7),math.cos(a+.7))
    q=lambda k:(m[0]+u[0]*k,m[1]+u[1]*k);L.parte([(*q(1.5),1.0),(*q(3.4),1.1)],verdeb,linea='#0a1a14');L.parte([(*q(4.6),2.0),(*q(8.2),2.1)],verdeb,linea='#0a1a14',luz=.08);a_=q(6.4);L.sello(a_[0]-1,a_[1]-1,['ww','ww'],dict(w='#fff3d0'))
def pelo_melena(L,X,Y):
    L.parte([(X-3.4,Y-3.4,4.6),(X+1.6,Y-5.2,3.9),(X+4.6,Y-4.6,2.2)],pelon,linea=None,luz=.02,grupo=901);L.parte([(X-5.4,Y-1,3.0),(X-6,Y+5,2.7),(X-5.4,Y+10,1.8)],pelon,linea='#0a0810',grupo=901)
P['borracho']=dict(piel=claro,ropa=R['azul'][:1]+['#142a5c','#1e3f86','#2f5cb0','#5c8cdc'],manga=['#0e1c40','#142a5c','#1e3f86','#2f5cb0','#5c8cdc'],pantalon=cuero,zapato=pelon,pelo=pelo_melena,ancho=1.08,panza=1.0,brazo=.45,tambaleo=.14,mano=botella,ojos=['wwkk','wwki','rrrr'],labio='#8a2c30',
 cara=lambda L,X,Y:(L.sello(X+6,Y+1.4,['nn','nn'],dict(n='#f0705c')),L.sello(X+1,Y+2.4,['r.r'],dict(r='#f08a70')),[L.px(X-1+i,Y+6.6+(i%2)*.8,'#8a5a4c') for i in range(6)]),
 detalle=lambda L,cx,cad,h,dy:L.sello(h[0]-1.4,h[1]+3.4,['www.','w..w','www.','w.w.','w..w'],dict(w='#fff6e0')))
def pelo_loco(L,X,Y):
    for i,(x,y) in enumerate(((-6.4,-1),(-6,-4.6),(-3.6,-7.4),(0,-8.6),(3.4,-7.4),(-6.6,2.4))):L.forma([(X+x*.55-1.8,Y+y*.5),(X+x*1.28,Y+y*1.22),(X+x*.55+2.0,Y+y*.55)],cana,linea='#2c2a38')
    L.parte([(X-3.4,Y-3.6,3.9),(X+1.8,Y-5.0,3.2)],cana,linea=None,grupo=901)
def pucho(L,X,Y):
    L.sello(X+6,Y+4,['wwwo'],dict(w='#fff6e0',o='#ff7a2a'));L.sello(X+10,Y+.4,['.h','h.','.h'],dict(h='#c8c6d8'));L.sello(X+2,Y+1.6,['ooo'],dict(o='#8a6a86'))
P['drogadicto']=dict(piel=palido,ropa=['#5c2420','#8a3c2c','#bc5e40','#e08a5e','#ffbc8c'],manga=palido,corta=1,pantalon=['#2a3038','#434c58','#66717e','#8c98a4','#b8c2ca'],zapato=cuero,pelo=pelo_loco,cara=pucho,ancho=.80,panza=-.8,inc=.16,brazo=.55,largo=(5.2,5.4),ojos=['wwww','wwkw','oooo'],iris='#c03a3a',tambaleo=.08,ceja='#6f6d80',labios=['mm'],
 marcas=[(lambda x,y:(np.abs(x-1.6)<1.3)&(y<31),palido)],detalle=lambda L,cx,cad,h,dy:[L.px(h[0]+1.4+(i%2),h[1]+4+i*1.6,'#9a8d92') for i in range(4)])
def jockey(c,vis):
    def f(L,X,Y):
        L.parte([(X-4.6,Y+.6,2.0),(X-4.8,Y+2.6,1.4)],pelon,linea=None);L.parte([(X-2.2,Y-3.8,4.9),(X+2.2,Y-4.0,4.5)],c,linea='#0c1030',luz=.04);L.parte([(X+4.4,Y-2.6,1.4),(X+10,Y-1.9,1.2)],vis,linea='#0c1030');L.sello(X+2.2,Y-6.4,['ry','yr'],dict(r='#f0503c',y='#ffd84a'));L.sello(X-.6,Y-9,['cc'],dict(c=c[3]))
    return f
def vaso(L,m,a,pose,f):L.sello(m[0]+.4,m[1]-5.4,['wwwww','wrrrw','wrrrw','.www.','.www.'],dict(w='#fff6ee',r='#f0705c'));L.sello(m[0]+1.4,m[1]-6.6,['oo'],dict(o='#ffd84a'))
P['auxiliar']=dict(piel=moreno,ropa=['#a04c10','#d4761a','#ff9f24','#ffc04a','#ffe28c'],manga=['#141c36','#22305a','#34487e','#4e68a4','#7c98cc'],pantalon=['#1c1f2c','#2c3142','#434a60','#616a84','#8a94ac'],zapato=cuero,pelo=jockey(R['azul'],['#0c2456','#163c84','#2260b8','#3a88dc','#7cc0f8']),ancho=1.0,brazo=1.05,mano=vaso,serio=1,
 marcas=[(lambda x,y:np.abs(y-27.4)<1.0,['#c8ccd8','#e4e8f0','#f8fbff','#ffffff','#ffffff']),(lambda x,y:np.abs(x+1.2)<.9,['#c8ccd8','#e4e8f0','#f8fbff','#ffffff','#ffffff'])],cara=lambda L,X,Y:[L.sello(X+1.6,Y+3.6,['hhhhh','h...h'],dict(h='#1a1016'))])
def mono(L,X,Y):
    L.parte([(X-5.4,Y-6.6,3.7)],pelon,linea='#0a0810',luz=.05);L.parte([(X-3.0,Y-2.8,5.0),(X+1.8,Y-5.0,3.8),(X+4.4,Y-4,2.0)],pelon,linea='#0a0810',grupo=901);L.parte([(X-5,Y+1.4,2.2)],pelon,linea=None,grupo=901)
    for i,(x,y) in enumerate(((-4,-5),(-1,-7),(2,-6.6),(-6,-8),(-3,-2.6))):L.px(X+x,Y+y,'#c0bfca')
    L.sello(X-2.4,Y+3.2,['y','y'],dict(y='#ffd84a'))
cart=['#3a1a10','#62301a','#915028','#bd7a3e','#e8b06a']
def cartera(L,m,a,pose,f):
    u=(math.sin(a+.2),math.cos(a+.2)) if pose=='ataque' else (0.1,1);c=(m[0]+u[0]*5.4,m[1]+u[1]*5.4);linea_(L,m,(c[0]-1.6,c[1]-1.6),cart,.6);linea_(L,m,(c[0]+1.8,c[1]-1.6),cart,.6);L.forma([(c[0]-4,c[1]-2),(c[0]+4,c[1]-2),(c[0]+4.6,c[1]+3.6),(c[0]-4.6,c[1]+3.6)],cart,linea='#1c0c0a',luz=.1);L.sello(c[0]-1,c[1]-1,['yy'],dict(y='#ffd84a'))
P['senora']=dict(piel=claro,ropa=['#7a1c5a','#b03a80','#e062a6','#ff94c8','#ffc8e4'],manga=['#7a1c5a','#b03a80','#e062a6','#ff94c8','#ffc8e4'],pantalon=claro,zapato=['#3a1030','#5c1c4a','#8a3070','#b85a98','#e090c4'],pelo=mono,ancho=1.14,panza=1.0,torso=10.6,falda=5.4,brazo=.5,mano=cartera,serio=1,labios=['ppp'],labio='#d42a5a',
 cara=lambda L,X,Y:(L.sello(X+.4,Y+2.6,['rr'],dict(r='#ff9a8a')),L.px(X+4,Y+3.4,'#c88a6e')),detalle=lambda L,cx,cad,h,dy:[L.sello(cx+2.2,h[1]+4+i*3.6,['y'],dict(y='#ffe28c')) for i in range(4)])
