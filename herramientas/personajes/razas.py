from rig import *
Q=R
B={}
B['quiltro']=dict(pelaje=Q['miel'],punta=Q['crema'],linea='#5a2a1c',cont='#2a1220',cad=(14.5,28.2),pecho=(27.5,27.6),rc=5.6,rp=6.7,lomo=[(.5,.5,5.5)],cab=(33.2,17.2),rh=6.2,pata=(3.3,1.75),calcetin=4.2,
 cola=[(0,0,2.1),(-3.6,-4.6,2.3),(-3.4,-10,2.2),(.2,-13,1.5)],colan=1.2,panza=(Q['crema'],[(.15,5.2,2.2),(.6,5.6,2.6),(1.12,3.2,4.4)]),marcas=[(lambda x,y:(y<25.4+np.sin(x*.9)*.9)&(x<29),'miel2')],
 cuellom=lambda hx_,hy:[(xx>hx_+.6,Q['crema'])],collar=('panuelo','rojo'),oreja=dict(t='doblada',x=-2.6,y=-4.0,l=7.4,r=2.7,p=Q['miel2']),hocico=dict(l=5.6,a=.10,r0=3.5,r1=2.5,y=1.9,p=Q['crema']),
 cabm=[(lambda x,y:(x>2.2)&(y>1.2),'crema'),(lambda x,y:(np.abs(x-3.0)<1.3)&(y<0),'crema'),(lambda x,y:(x<.4)&(y<-1.5),'miel2')],ojo=(1.9,-1.2),cejac='#ffe9b8',iris='#7a3a12',parp=1,boca=1)
B['pitbull']=dict(pelaje=Q['gris'],punta=Q['blanco'],linea='#24253a',cont='#121226',cad=(14,29.4),pecho=(28,28.2),rc=5.9,rp=8.2,lomo=[(.5,.4,6.2)],cab=(34,17.6),rh=7.0,craneo=[(-1.2,1.8,6.2)],pata=(4.1,2.35),calcetin=2.8,cuello=(7.2,6.2),
 cola=[(0,0,1.9),(-4.2,.4,1.6),(-7.6,-1.6,1.1)],panza=(Q['blanco'],[(.8,5.6,2.5),(1.08,2.6,5.2)]),cuellom=lambda hx_,hy:[(xx>hx_+1.4,Q['blanco'])],collar=('puas','rojo'),oreja=dict(t='doblada',x=-3.6,y=-4.6,l=6.2,r=2.4,p=Q['gris2']),
 hocico=dict(l=4.3,a=.05,r0=4.7,r1=3.9,y=2.2,p=Q['blanco']),cabm=[(lambda x,y:(x>2.6)&(y>1.4),'blanco'),(lambda x,y:(np.abs(x-4.2)<1.2)&(y<1),'blanco')],ojo=(1.6,-1.4),iris='#e8a020',claro=1,fiero=0,nariz='#3a2030',cejac='#c9d3e4',boca=1)
B['galgo']=dict(pelaje=Q['blanco'],linea='#59607f',cont='#1e2140',cad=(12.6,25.6),pecho=(27.4,25.8),rc=4.7,rp=6.6,lomo=[(.35,-1.4,3.7),(.62,-.6,4.7)],cab=(34.2,13),rh=4.5,pata=(2.9,1.35),calcetin=0,cuello=(4.3,3.0),sep=3.2,zanc=.8,
 cola=[(0,0,1.4),(-2.6,5,1.2),(-3.6,11,1.0),(-.6,15,.8)],marcas=[(lambda x,y:((x-15)**2/30+(y-22.5)**2/9<1)|((x-23)**2/22+(y-20.5)**2/8<1),'plata')],collar=('panuelo','azul'),
 oreja=dict(t='doblada',x=-2.4,y=-2.4,l=5.4,r=1.9,p=Q['plata'],d=-.9),hocico=dict(l=6.6,a=.14,r0=2.7,r1=1.5,y=1.2),cabm=[(lambda x,y:(x<1.6)&(y<.6),'plata')],ojo=(1.2,-.6),iris='#3a7bd0',cejac='#ffffff')
B['beagle']=dict(pelaje=Q['tan'],punta=Q['blanco'],linea='#4a2214',cont='#221018',cad=(14.4,29.6),pecho=(27.4,29.2),rc=5.6,rp=6.7,lomo=[(.5,.3,5.7)],cab=(33.2,18.4),rh=6.6,pata=(3.2,1.95),calcetin=7,
 cola=[(0,0,1.9),(-2.6,-4.6,1.9),(-2.4,-9.6,1.7),(-.8,-13.4,1.2)],colan=99,panza=(Q['blanco'],[(.1,5.4,2.4),(.6,5.6,3.0),(1.1,2.8,5.0)]),marcas=[(lambda x,y:(y<30.5+np.sin(x*.8)*1.2)&(x>12)&(x<27.5),'negroc')],
 cuellom=lambda hx_,hy:[(xx>hx_-.6,Q['blanco'])],collar=('placa','verde'),oreja=dict(t='caida',x=-2.6,y=-2.4,l=9.6,r=3.1,p=['#4f2214','#74341a','#9a4a20','#bf6a2e','#e0904a']),hocico=dict(l=4.7,a=.08,r0=3.8,r1=3.0,y=2.2,p=Q['blanco']),
 cabm=[(lambda x,y:(x>2.4)&(y>1.0),'blanco'),(lambda x,y:(np.abs(x-3.6)<1.1)&(y<1.2),'blanco')],ojo=(1.5,-1.0),iris='#7a3c16',cejac='#ffd9a0',parp=1,boca=1)
B['chowchow']=dict(pelaje=Q['negro'],linea='#0c0d1c',cont='#0a0a18',cad=(14.6,28.6),pecho=(27.4,27.6),rc=7.2,rp=8.0,lomo=[(.5,.2,7.4)],cab=(33.2,19.0),rh=6.4,pata=(4.4,3.0),calcetin=0,pelo=1.15,sep=2.2,zanc=.42,
 cola=[(1,-1,3.4),(-2.6,-6.4,4.0),(.8,-10.2,3.6),(3.6,-7.6,2.4)],cabp=['#1c2444','#2c3760','#46557f','#6677a6','#9dadd4'],melena=[(-6.6,3.4,6.0),(-5.4,-2.6,5.6),(-2.4,-5.2,4.8),(-3.2,7.6,5.6),(1.2,8.0,4.4),(-1.6,2,7.2)],melenap=['#1c2444','#303c66','#4a5988','#6d7fb2','#a9b8dd'],
 oreja=dict(t='punta',x=-2.0,y=-4.6,l=4.6,r=2.2,**{'in':['#3a2a50','#5a4070','#7a5890','#5a4070','#7a5890']}),hocico=dict(l=3.3,a=.10,r0=4.0,r1=3.3,y=2.2,p=['#3a4470','#566494','#7d8dbd','#a6b5da','#d3dcf2']),ojo=(1.9,-1.0),iris='#e8a83a',claro=1,cejac='#93a4cc',lengua=['#5a2a90','#a566e0'],boca=1)
B['grandanes']=dict(pelaje=Q['leon'],linea='#5a3320',cont='#24121a',cad=(12.8,24.4),pecho=(27.6,24.0),rc=5.6,rp=7.6,lomo=[(.42,-.3,5.2)],cab=(33.4,13.4),rh=5.6,pata=(3.7,2.0),calcetin=2.4,cuello=(5.8,4.6),sep=3.0,zanc=.6,
 cola=[(0,0,1.8),(-3.4,4,1.6),(-4.4,9.6,1.4),(-3.0,14,1.0)],panza=(Q['crema'],[(.95,3.4,2.4),(1.1,1.0,3.6)]),collar=('placa','rojo'),oreja=dict(t='punta',x=-2.2,y=-3.6,l=6.8,r=2.0,p=Q['masc'],d=-.3),hocico=dict(l=5.6,a=.06,r0=3.6,r1=3.2,y=1.7,p=Q['masc']),
 cabm=[(lambda x,y:(x>2.6)&(y>-1.4),'masc')],ojo=(1.2,-1.0),iris='#c87a20',cejac='#fde2aa',punta=Q['leon'],boca=0)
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
def rayas(x,y):return (np.sin(x*.8+np.sin(y*.5)*.9)>.35)&(y<46)&(x<37)
B['jefe']=dict(jefe=1,n=72,pelaje=['#4a2418','#74401f','#a8672c','#cf9040','#f2c26a'],punta=Q['crema'],patas=['#4a2418','#74401f','#a8672c','#cf9040','#f2c26a'],linea='#2c1410',cont='#1c0c12',cad=(20.5,44),pecho=(39.5,41),rc=9.6,rp=13,lomo=[(.42,-1,9.4)],cab=(47.5,25.6),rh=10.4,craneo=[(-2,3,9)],pata=(6.4,3.6),calcetin=5,cuello=(11,8.8),pelo=.9,sep=4.4,zanc=.5,
 cola=[(0,0,3.2),(-6,-6,3.4),(-6.6,-13.6,2.8),(-3.4,-18,1.6)],panza=(Q['crema'],[(.3,8.8,3.4),(.75,9.6,4.4),(1.12,5.6,7.4)]),marcas=[(rayas,'choco')],collar=('panuelo','rojo'),oreja=dict(t='punta',x=-4.6,y=-6.8,l=9.4,r=4.0,p=Q['choco'],d=-.5),
 hocico=dict(l=10.6,a=.13,r0=5.8,r1=3.9,y=2.6,p=Q['jef']),hocm=[(lambda x,y:y>4.4,'crema')],cabm=[(lambda x,y:(x>1)&(y>4.6),'crema'),(lambda x,y:(np.sin(x*1.1+y*.5)>.45)&(x<1),'choco')],ojo=(2.4,-1.6),iris='#ff4a2a',ceja='#2c1410',boca=3,extra=corona)
