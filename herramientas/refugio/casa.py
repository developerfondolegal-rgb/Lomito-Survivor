# La casona en corte: dibuja la escena completa para un estado dado de cada pieza (0 ruinas a 3 terminada).
# exportar.py recorta de aquí cada pieza en cada etapa y arma src/refugio_arte.js.
from luz import *
W,H=480,270
F1,F2,TOP1,TOP2=232,154,160,82              # piso de abajo, piso de arriba y sus techos
RX=dict(a=(10,98),b=(103,191),c=(196,332))  # columnas: izquierda, medio, derecha (con la escalera)
PIEZA=dict(taller=('a',TOP2),dormitorio=('b',TOP2),trofeos=('c',TOP2),bano=('a',TOP1),cocina=('b',TOP1),living=('c',TOP1))
PX=337                                      # donde empieza el patio
ORDEN=('trofeos','patio','cocina','dormitorio','bano','taller')
rec=lambda n:(RX[PIEZA[n][0]][0],PIEZA[n][1],RX[PIEZA[n][0]][1]-RX[PIEZA[n][0]][0],72)
PINO=RA['pino'];MAD=RA['madera'];MA2=RA['madera2'];HIE=RA['hierro'];LAT=RA['lata'];COB=RA['cobre'];MUR=RA['muro'];ADO=RA['adobe'];HOJ=RA['hoja']

# ---------- cosas nuevas ----------
def telarana(c,x,y,s=1,n=13):
    q='#8f8ba6'
    for k in range(n):c.p(x+s*k,y,q) if k%3 else 0;c.p(x,y+k,q) if k%3 else 0;c.p(x+s*int(k*.72),y+int(k*.72),q)
    for r in(5,9):
        for k in range(r+1):
            if k%2==0:c.p(x+s*k,y+r-k+int(abs(k-r/2)*.5),q)
def charco(c,x,y,w):c.e(x-w//2,y-1,x+w//2,y+1,'#27407c');c.r(x-w//4,y-1,w//3,1,'#7fa4e0')
def planta_mala(s=0,n=20):
    P=((-6,8),(6,9),(-3,13),(3,12),(0,15)) if s==0 else ((-8,6),(8,7),(-5,17),(5,14),(-1,21),(2,18))
    return lz(n+6,lambda L:[L.forma([(12,n+4),(11+dx*.5,n-4),(12+dx,n+4-l),(13+dx*.5,n-3),(14,n+4)],HOJ,linea=HOJ[0]) for dx,l in P])
def pasto(c,x0,x1,y,alto,sem=1,q=HOJ):
    r=np.random.default_rng(sem)
    for x in range(x0,x1):
        a=int(alto*(.35+.65*r.random()));t=int(r.choice([1,1,2,2,3]));d=int(r.integers(-1,2))
        c.r(x,y-a//2,1,a//2,q[t]);c.r(x+d,y-a,1,a-a//2,q[min(4,t+1)])
def rueda(r=8):
    def f(c):c.e(0,0,2*r,2*r,'#1c1f2c');c.e(1,1,2*r-1,2*r-1,'#2e3344');c.e(4,4,2*r-4,2*r-4,'#74809a');c.e(6,6,2*r-6,2*r-6,'#1c1f2c');c.r(3,2,4,1,'#74809a')
    return obj(2*r+1,2*r+1,f)
def estufa():
    """Estufa a leña con el cañón a la izquierda y la tetera"""
    def f(c):
        q=HIE;c.b(3,0,5,24,q);c.r(2,7,7,2,q[3]);c.b(0,24,30,3,q);c.b(2,27,26,18,q);c.r(3,45,3,3,q[1]);c.r(24,45,3,3,q[1])
        c.b(7,30,16,11,q);c.r(8,31,14,9,'#a8300c');c.r(9,33,12,7,'#f07018');c.r(10,35,10,5,'#ffb83a');c.r(12,37,6,3,'#fff0a0')
        for x in(11,15,19):c.r(x,31,1,9,q[1])
        c.r(25,34,1,3,COB[3]);c.r(5,42,20,1,q[3])
    e=obj(30,48,f);t=tetera();c=C(e.width+2,e.height);c.pon(e,0,0);c.pon(t,14,25-t.height+1);return c.im
def cocina_lena(fuego=True):
    """Cocina a leña de fierro: cubierta, horno, cañón que sale por el muro"""
    def f(c):
        q=HIE;c.b(1,0,5,22,q);c.r(0,12,7,2,q[3]);c.b(0,22,32,3,q);c.r(0,22,32,1,'#9aa6be');c.b(1,25,30,17,q);c.r(3,42,3,4,q[1]);c.r(26,42,3,4,q[1])
        c.b(3,27,11,8,q)
        if fuego:c.r(4,28,9,6,'#a8300c');c.r(5,30,7,4,'#f07018');c.r(6,31,5,3,'#ffd060')
        for x in(6,9):c.r(x,28,1,6,q[1])
        c.b(16,27,13,12,q);c.r(18,29,9,1,COB[3]);c.r(19,32,7,5,q[1]);c.b(3,37,11,3,q);c.r(7,38,3,1,COB[3]);c.r(2,24,28,1,COB[2])
    return obj(32,46,f)
def olla_grande():
    def f(c):
        q=LAT;c.b(2,3,20,13,q);c.r(4,4,3,11,q[4]);c.r(17,4,3,11,q[1]);c.r(1,1,22,3,q[3]);c.r(1,1,22,1,q[4]);c.r(0,6,2,4,q[1]);c.r(22,6,2,4,q[1]);c.r(3,0,18,2,'#a8561c');c.r(5,0,3,1,'#f4aa48');c.r(11,0,3,1,'#4c9a48');c.r(16,0,3,1,'#f4d088')
    return obj(24,16,f)
def camarote():
    """Dos camas de cajón, una sobre otra"""
    def f(c):
        m=PINO
        for x in(0,29):c.b(x,0,3,50,m)
        for y,q in((12,RA['tela']),(36,RA['vino'])):
            c.b(0,y,32,6,m);c.r(10,y+1,1,4,m[1]);c.r(21,y+1,1,4,m[1]);c.r(3,y-5,26,5,q[2]);c.r(3,y-5,26,1,q[4])
            for x in range(12,29,5):c.r(x,y-4,2,4,q[1]);c.r(x+2,y-4,1,4,q[3])
            c.r(4,y-7,7,4,MUR[4]);c.r(4,y-4,7,1,MUR[2])
        for y in(20,26,32):c.r(3,y,5,1,m[3])
        c.r(8,17,1,18,m[3])
    return obj(32,50,f)
def catre():
    """Catre de fierro vencido, con el colchón roto"""
    def f(c):
        q=HIE
        for x in(0,3,6):c.r(x,0,1,12,q[3])
        c.r(0,0,7,1,q[4]);c.r(0,12,1,10,q[2]);c.l(0,14,36,19,q[2],2);c.r(35,12,1,9,q[3]);c.r(31,12,5,1,q[3])
        c.pol([(3,9),(20,12),(33,14),(35,18),(18,17),(2,13)],'#8c7c74');c.l(3,9,33,14,'#b8a898');c.r(12,12,3,3,'#5e4c48');c.r(22,14,5,2,'#d8cfc8')
        for x in range(5,32,6):c.r(x,11+x//9,2,4,'#7484a8')
    return obj(37,23,f)
def parafina():
    def f(c):
        q=RA['ladrillo'];c.r(3,0,6,2,HIE[3]);c.b(1,2,10,13,q);c.r(3,4,6,8,'#2a1a1c');c.r(4,6,4,6,'#f07018');c.r(4,8,4,4,'#ffd060')
        for x in(3,5,7):c.r(x,4,1,8,HIE[3])
        c.b(0,15,12,3,q);c.r(1,18,2,1,HIE[1]);c.r(9,18,2,1,HIE[1])
    return obj(12,19,f)
def excusado(roto=False):
    def f(c):
        q=['#5e6a8c','#98a4c0','#ccd6e6','#e8eef8','#ffffff'] if not roto else MUR
        c.b(7,0,7,11,q);c.r(6,0,9,2,q[3]);c.e(0,9,11,17,q[2]);c.r(0,10,12,3,q[4] if not roto else q[2]);c.r(0,13,12,1,q[0]);c.b(3,16,7,6,q)
        if roto:c.pol([(0,9),(5,9),(3,13)],'#2a1c24');c.l(9,1,12,8,'#3a2c38');c.l(12,8,10,11,'#3a2c38')
    return obj(15,22,f)
def lavamanos():
    def f(c):
        q=['#5e6a8c','#98a4c0','#ccd6e6','#e8eef8','#ffffff'];c.b(0,3,16,5,q);c.b(5,8,6,12,q);c.r(6,0,1,3,LAT[3]);c.r(6,0,4,1,LAT[4]);c.r(2,4,12,1,q[1])
    return obj(16,20,f)
def tina_blanca(agua=False,sucia=False):
    def f(c):
        q=['#5e6a8c','#98a4c0','#ccd6e6','#e8eef8','#ffffff'] if not sucia else ['#3c3a4c','#5e5a72','#8c8698','#a49cac','#b8b0b4']
        c.r(0,0,36,3,q[4]);c.r(1,3,34,1,q[1]);c.r(1,4,34,9,q[2]);c.r(2,4,30,8,q[3]);c.r(3,4,3,8,q[4]);c.r(28,4,5,9,q[2]);c.r(4,13,28,2,q[1])
        for x in(5,27):c.r(x,15,4,3,COB[3]);c.r(x,15,4,1,COB[4])
        if agua:c.r(3,-0,30,1,'#8ce0ff')
        if sucia:c.r(12,4,2,9,'#7a4a34');c.r(13,2,1,6,'#a8643c');c.r(24,5,1,6,'#7a4a34')
    return obj(36,18,f)
def calefont():
    def f(c):c.b(0,0,13,20,MUR);c.r(2,2,9,2,MUR[1]);c.r(4,12,5,4,'#16204a');c.r(5,13,3,3,'#46aef0');c.r(6,14,1,2,'#ffffff');c.r(2,20,2,5,COB[3]);c.r(9,20,2,5,COB[3]);c.r(10,17,2,2,'#e8323c')
    return obj(13,25,f)
def ducha_():return obj(9,34,lambda c:(c.r(1,0,1,34,LAT[3]),c.r(2,0,5,1,LAT[4]),c.r(4,1,5,2,LAT[3]),c.r(0,26,4,2,COB[3])))
def cortina_bano(hh=44):
    def f(c):
        c.r(0,0,20,1,LAT[4]);cl=['#f2ebdc','#f2ebdc','#e8a0a8','#f2ebdc','#d8cfc8','#e8a0a8']
        for x in range(0,11):c.r(x,1,1,hh-(x%4==0),cl[x%6])
        for x in(2,7):c.r(x,0,1,3,LAT[2])
    return obj(20,hh,f)
def toalla(q):return obj(9,14,lambda c:(c.r(0,0,9,1,LAT[4]),c.r(1,1,7,13,q[2]),c.r(1,1,2,13,q[3]),c.r(1,9,7,1,q[4]),c.r(1,11,7,1,q[4])))
def banco():
    """Banco de carpintero con la prensa"""
    def f(c):
        m=PINO;c.b(0,4,38,4,m);c.b(2,8,4,16,m);c.b(32,8,4,16,m);c.b(6,16,26,3,m);c.b(8,9,14,6,MA2);c.r(14,11,2,1,COB[4])
        c.b(28,0,5,4,HIE);c.b(34,0,3,4,HIE);c.r(26,1,2,1,HIE[4]);c.b(9,2,10,2,RA['ladrillo']);c.r(8,19,6,1,m[1])
    return obj(38,24,f)
def panel_herram():
    """Tablero con herramientas colgadas"""
    def f(c):
        c.b(0,0,36,20,MA2);g_=LAT
        c.r(4,3,1,12,PINO[3]);c.r(2,3,5,3,g_[3]);c.r(2,3,5,1,g_[4])                         # martillo
        c.pol([(10,4),(20,7),(20,9),(10,12)],g_[3]);c.b(20,5,4,6,PINO)                       # serrucho
        for x in range(10,20,2):c.p(x,12-(x-10)//4,g_[1])
        c.r(27,3,2,11,g_[3]);c.r(26,2,4,3,g_[4]);c.r(27,2,2,1,MA2[2]);c.r(32,4,1,6,g_[4]);c.r(31,10,3,5,'#c4302c') # llave y destornillador
        c.r(10,15,12,2,'#f8c848');c.p(13,15,'#2e3344');c.p(17,15,'#2e3344')
    return obj(36,20,f)
def puntal(hh):return obj(4,hh,lambda c:(c.b(0,0,4,hh,PINO),c.r(0,hh//2,4,1,PINO[1])))
def farol_mano():return obj(8,12,lambda c:(c.r(2,0,4,1,HIE[4]),c.b(1,2,6,2,HIE),c.r(1,4,6,5,'#ffb83a'),c.r(3,5,2,4,'#fff6b0'),c.b(0,9,8,3,HIE)))
def caja_carton(w=30,hh=14):
    def f(c):
        q=['#5a3a28','#86603c','#b48a58','#d0a872','#ecc998'];c.b(0,3,w,hh-3,q);c.r(0,3,w,1,'#3c2418');c.pol([(0,3),(-0,0),(3,1),(5,3)],q[3]);c.pol([(w-1,3),(w-1,0),(w-4,1),(w-6,3)],q[1]);c.r(w//2-1,4,3,hh-4,q[4]);c.r(3,7,6,3,q[1]);c.r(4,8,3,1,q[0])
    return obj(w,hh,f)
def escoba():return obj(7,40,lambda c:(c.r(3,0,1,30,PINO[3]),c.b(1,29,5,2,COB),c.r(0,31,7,9,'#d9a95a'),*[c.r(x,32,1,8,'#a87838') for x in(1,3,5)]))
def sabana():
    """Algo tapado con una sábana: adentro espera el mueble de los trofeos"""
    return lz(44,lambda L:L.forma([(4,42),(5,26),(9,20),(15,18),(18,10),(24,8),(29,11),(31,18),(37,21),(40,28),(41,42),(36,40),(31,42),(26,40),(20,42),(14,40),(9,42)],['#3e4264','#5c6288','#8890b4','#b0b8d4','#d8def0'],linea='#2a2d4a'))
def lampchica():return obj(9,11,lambda c:(c.pol([(2,0),(6,0),(8,6),(0,6)],'#ffe49a'),c.r(0,6,9,1,'#c89030'),c.r(3,7,3,3,RA['celeste'][2]),c.r(2,10,5,1,RA['celeste'][1])))
def pantalla(q=None):
    """Lámpara de techo con pantalla de lata"""
    q=q or RA['menta'];return obj(15,14,lambda c:(c.r(7,0,1,6,HIE[0]),c.pol([(5,5),(9,5),(14,10),(0,10)],q[2]),c.r(5,5,2,1,q[4]),c.l(5,5,1,9,q[3]),c.r(0,10,15,1,q[0]),c.r(5,11,5,2,'#fffbe0')))
def cajon_vacio(w=20):return cajon('vacio',w)
def carretilla():
    def f(c):
        c.pol([(6,3),(25,3),(21,12),(10,12)],'#3a78a8');c.r(6,3,20,1,'#8cc4e8');c.l(25,4,33,1,PINO[3],2);c.l(20,12,24,17,HIE[3]);c.e(6,11,13,18,'#1c1f2c');c.r(9,14,2,2,'#74809a')
        for x,y in((9,1),(13,0),(17,1),(20,2)):c.r(x,y,4,3,HOJ[2+(x%2)])
    return obj(34,19,f)
def muro_pandereta(c,x0,x1,y0,y1):
    q=RA['cemento']
    for x in range(x0,x1,24):
        for y in range(y0,y1,13):
            w=min(24,x1-x);a=min(13,y1-y);c.r(x,y,w,a,q[2]);c.r(x,y,w,1,q[4]);c.r(x,y+a-1,w,1,q[0]);c.r(x+3,y+3,w-6,1,q[1]);c.r(x+3,y+9,w-6,1,q[3])
    for x in range(x0,x1,24):c.b(x-2,y0-3,4,y1-y0+3,q)
def reja_vieja(c,x0,x1,y0,y1,rota=True,sem=3):
    """Cerco de tablas y latas. rota: con tablas caídas"""
    r=np.random.default_rng(sem);x=x0
    while x<x1:
        w=int(r.integers(5,8));t=r.random();d=int(r.integers(0,6));q=[MA2,MAD,MA2,LAT][int(r.integers(4))]
        if rota and t<.26:c.l(x,y1-2,x+13,y1-int(r.integers(16,26)),q[1],4)
        else:
            hh=y1-y0-d-(int(r.integers(8,26)) if rota and t<.5 else 0);c.b(x,y1-hh,w-1,hh,q);c.r(x-1,y1-hh,1,hh,OSC)
            for k in range(3):c.r(x+1,y1-hh+int(r.integers(3,max(4,hh-3))),w-3,1,q[1])
            if q is LAT:
                for yy in range(y1-hh+4,y1-2,7):c.p(x+2,yy,'#a8643c');c.p(x+3,yy+1,'#8c4a2c')
        x+=w
    for y in(y0+14,y1-12):c.r(x0,y,x1-x0,2,MA2[2]) if not rota else None
def manchas(c,x,y,w,hh,sem,col,niv=.35,s=4):
    m=ruido(w,hh,s,sem)>niv;a=np.array(c.im);z=a[y:y+hh,x:x+w];z[m[:z.shape[0],:z.shape[1]]]=(z[m[:z.shape[0],:z.shape[1]]]*np.array(col+(1,))).astype(np.uint8);a[y:y+hh,x:x+w]=z;c.im=Image.fromarray(a);c.d=ImageDraw.Draw(c.im)
def pared_rota(w,q,zoc,dib,nivel,sem):return descascarar(pared(w,72,q,zoc,20,dib),adobe(w,72,sem),nivel,sem+7,6)
def parchada(w,sem):
    """Muro limpio: el adobe con parches de yeso, listo para pintar"""
    a=adobe(w,72,sem);y=C(w,72);y.r(0,0,w,72,MUR[2]);y.im=moteado(y.im,MUR,.07,sem);y.d=ImageDraw.Draw(y.im);im=descascarar(y.im,a,.12,sem+3,7);c=C(w,72);c.im=im;c.d=ImageDraw.Draw(im);c.r(0,0,w,2,MA2[1]);return c.im

# ---------- piezas: p(c, x, t, w, e) pinta la pieza en su etapa ----------
def base(c,x,t,fondo,piso):c.pon(fondo,x,t);c.pon(piso,x,t+65);c.r(x,t+65,fondo.width,1,OSC)
def piso_roto(w,sem):
    c=C(w,7);c.pon(tablas(w,7,MA2,sem=sem),0,0);r=np.random.default_rng(sem)
    for _ in range(3):x=int(r.integers(4,w-16));c.r(x,2,int(r.integers(6,12)),4,'#0e0a14')
    return c.im
def p_trofeos(c,x,t,w,e):
    b=t+72
    if e==0:
        base(c,x,t,pared_rota(w,RA['vino'],MA2,'rombos',.02,31),piso_roto(w,4));manchas(c,x,t,w,65,8,(.62,.62,.74),.3)
        c.l(x+20,t+21,x+62,t+33,MAD[0],4);c.l(x+20,t+20,x+62,t+32,MAD[2],2);c.r(x+20,t+16,2,8,HIE[3]);c.r(x+74,t+20,30,3,MAD[1]);c.r(x+74,t+20,30,1,MAD[2]);c.r(x+74,t+15,1,6,HIE[3])   # repisas caídas
        c.pie(sabana(),x+49,b-2);c.pie(escombro(38,17,3),x+20,b-1);c.pie(escombro(26,9,9),x+82,b-1);c.pie(caja_carton(20,12),x+76,b-2);c.l(x+3,t+46,x+30,b-3,MA2[1],5);c.l(x+3,t+45,x+30,b-4,MA2[3],2)
        telarana(c,x+w-1,t+3,-1,16);telarana(c,x+13,t+3,1,12);c.pie(planta_mala(),x+34,b-1)
    elif e==1:
        base(c,x,t,descascarar(pared(w,72,RA['vino'],MA2,20,None),parchada(w,12),.16,5,7),tablas(w,7,MAD,sem=5))
        for i,X in enumerate((29,63,97)):c.pie(caja_carton(31,15),x+X-5,b-3)
        c.pie(escoba(),x+w-24,b-22);c.pon(ampolleta(9),x+62,t)
    else:
        f=pared(w,72,RA['vino'],MA2,20,'rombos' if e==3 else '');base(c,x,t,f,tablas(w,7,MAD,sem=5))
        for yy in(19,38):
            c.r(x+11,t+yy,w-13,2,MAD[3 if e==3 else 2]);c.r(x+11,t+yy,w-13,1,MAD[4] if e<3 else COB[4]);c.r(x+11,t+yy+2,w-13,1,OSC)
            for X in range(x+18,x+w-4,36):c.r(X,t+yy+3,2,2,MAD[1])
            if e==3:c.r(x+11,t+yy-18,1,18,COB[2]);c.r(x+w-3,t+yy-18,1,18,COB[2])
        q=MAD if e==2 else MA2;c.pon(obj(54,13,lambda k:(k.b(0,0,54,2,COB if e==3 else MAD),k.b(1,2,52,10,q),*[k.b(3+i*17,4,14,6,q) for i in range(3)],*[k.r(9+i*17,6,2,1,COB[4]) for i in range(3)])),x+10,t+56)
        if e==3:
            c.pon(alfombra(78,RA['morado']),x+8,b-4)
            for X in(26,62,98):c.r(x+X,t+2,8,2,COB[3]);c.r(x+X+1,t+4,6,1,'#fffbe0')
        else:
            for X in(62,):c.pon(ampolleta(3),x+X-3,t)
    if e>=1:telarana(c,x+w-1,t+3,-1,9) if e==1 else None
def p_dormitorio(c,x,t,w,e):
    b=t+72
    if e==0:
        base(c,x,t,pared_rota(w,RA['menta'],RA['crema2'],'flores',-.06,41),piso_roto(w,12));manchas(c,x,t,w,65,18,(.6,.64,.76),.25)
        c.pon(ventana(24,28,rota=True),x+36,t+10);c.pie(catre(),x+24,b-2);c.r(x+54,b-7,24,6,'#0e0a14');c.l(x+53,b-7,x+62,b-14,MAD[2],3);c.l(x+78,b-7,x+72,b-13,MAD[1],3);c.l(x+53,b-8,x+62,b-15,MAD[3])
        c.pie(planta_mala(),x+68,b-3);c.pie(escombro(12,5,2),x+84-4,b-1);telarana(c,x,t+3,1,15);telarana(c,x+w-1,t+3,-1,10)
    elif e==1:
        base(c,x,t,parchada(w,22),tablas(w,7,PINO,sem=3));c.pon(ventana(24,28),x+36,t+10)
        c.pie(obj(38,8,lambda k:(k.r(0,2,38,6,'#a49cac'),k.r(0,2,38,1,'#d8cfc8'),k.r(1,0,9,4,MUR[4]),k.r(12,1,26,5,RA['tela'][2]),k.r(12,1,26,1,RA['tela'][4]),*[k.r(i,1,2,6,RA['tela'][1]) for i in range(16,37,6)])),x+22,b-3)
        c.pie(cajon_vacio(14),x+50,b-3);c.pie(farol_mano(),x+50,b-15)
    else:
        base(c,x,t,pared(w,72,RA['menta'],RA['crema2'],20,'flores' if e==3 else ''),tablas(w,7,MAD,sem=3))
        c.pon(ventana(24,28,RA['mostaza'] if e==3 else RA['tela']),x+36,t+10);c.pie(camarote(),x+18,b-3)
        if e==3:
            c.r(x,t+3,w,4,RA['mostaza'][2]);c.r(x,t+3,w,1,RA['mostaza'][4]);[c.r(x+i,t+4,3,2,RA['vino'][2]) for i in range(2,w-2,7)]
            c.pie(parafina(),x+42,b-3);c.pon(pantalla(RA['mostaza']),x+66,t)
        else:c.pie(velador(),x+42,b-3);c.pie(lampchica(),x+42,b-18)
def p_taller(c,x,t,w,e):
    b=t+72;yy,xx=np.mgrid[0:72,0:w]
    if e<=1:
        f=pared_rota(w,RA['celeste'],RA['tela'],None,-.1 if e==0 else .1,9);a=np.array(f);n=ruido(w,72,2.5,3)
        if e==0:
            Hm=((xx-54)/27.)**2+((yy-6)/27.)**2+n*.45<1;a[Hm]=np.array(cielo(w,72,110,6,(48,15)).im)[Hm];ed=N.binary_dilation(Hm,iterations=2)&~Hm;a[ed]=h(ADO[0]);ed=N.binary_dilation(Hm)&~Hm;a[ed]=h(ADO[4])
        base(c,x,t,Image.fromarray(a),piso_roto(w,8) if e==0 else tablas(w,7,MA2,sem=8))
    else:
        if e==2:f=descascarar(pared(w,72,RA['celeste'],MA2,20,''),adobe(w,72,9),.2,16,7)
        else:
            k=C(w,72);k.r(0,0,w,72,PINO[2])
            for y in range(0,72,6):k.r(0,y,w,1,PINO[3]);k.r(0,y+5,w,1,PINO[1])
            r=np.random.default_rng(5)
            for _ in range(60):X,Y=int(r.integers(0,w-8)),int(r.integers(0,72));k.r(X,Y,int(r.integers(3,8)),1,PINO[1] if Y%6!=0 else PINO[3])
            for X in(28,60):k.r(X,0,1,72,PINO[1])
            f=k.im
        base(c,x,t,f,tablas(w,7,MAD if e==3 else MA2,sem=8))
    if e==0:
        c.pon(ventana(20,24,rota=True),x+4,t+20);c.l(x+26,b-3,x+66,t+4,MA2[0],6);c.l(x+26,b-3,x+66,t+4,MA2[2],4);c.l(x+26,b-5,x+65,t+3,MA2[3]);c.pie(escombro(42,15,6),x+62,b-1);c.pie(escombro(18,6,8),x+12,b-1);c.pie(planta_mala(),x+80,b-2);c.pie(balde(RA['tela']),x+36,b-1);c.pie(planta_mala(),x+24,b-1)
        [c.r(x+82-i%3,t+1+i,2,1,HOJ[1+i%3]) for i in range(16)]
    if e in(1,2):
        # lona azul que tapa el hoyo del techo, y puntales
        q=RA['tela'];c.pol([(x+22,t),(x+86,t),(x+82,t+9),(x+68,t+13),(x+52,t+15),(x+36,t+11),(x+24,t+7)],q[1]);c.pol([(x+22,t),(x+86,t),(x+76,t+6),(x+50,t+10),(x+28,t+5)],q[2]);c.l(x+30,t+2,x+52,t+9,q[3]);c.l(x+78,t+2,x+56,t+9,q[3])
        for X in((30,72) if e==1 else (80,)):c.pie(puntal(62),x+X,b-3);c.r(x+X-7,t+3,14,3,PINO[2]);c.r(x+X-7,t+3,14,1,PINO[4]);c.r(x+X-7,t+6,14,1,OSC)
    if e==1:c.pon(ventana(20,24,rota=True),x+4,t+20);c.pie(farol_mano(),x+50,b-3);c.pie(tarro_pintura(RA['celeste']),x+16,b-3)
    if e>=2:
        c.pie(banco(),x+21,b-3);c.pon(panel_herram(),x+3,t+18);c.pie(serrin(),x+22,b-1)
        if e==2:c.pon(ampolleta(12),x+42,t)
        else:
            c.pon(pantalla(RA['tela']),x+38,t);c.r(x,t,w,3,MAD[1]);c.r(x,t+3,w,1,MAD[3]);[c.b(x+X,t,4,7,MAD) for X in(18,62,82)]
def serrin():return obj(16,2,lambda c:(c.r(1,0,13,1,'#f4d088'),c.r(0,1,16,1,'#d9a95a')),'#7e5234')
def p_cocina(c,x,t,w,e):
    b=t+72
    if e==0:
        base(c,x,t,pared_rota(w,RA['crema2'],RA['celeste'],'azulejo',-.02,51),baldosas(w,7,MUR,RA['tierra'],7));manchas(c,x,t,w,65,28,(.55,.58,.6),.18,5)
        c.pie(ventana(22,24,rota=True),x+48,t+36);k=C(34,29);k.pon(meson(28),0,0);c.pie(k.im.rotate(-9,0,expand=True).crop((0,2,40,32)),x+52,b-1)
        c.pie(cocina_lena(False).crop((0,20,34,48)),x+17,b-2);c.l(x+4,t,x+10,b-30,HIE[2],4);c.l(x+4,t,x+10,b-30,HIE[3]);charco(c,x+38,b-2,18);c.pie(balde(LAT),x+76,b-2)
        c.pie(escombro(16,5,5),x+66,b-1);telarana(c,x+w-1,t+3,-1,15);telarana(c,x+13,t+3,1,10);c.pie(planta_mala(),x+83,b-1)
        for X in(37,75):c.r(x+X-3,t,7,2,'#4a3a3c');c.r(x+X,t+2,1,2,'#6a86b8')
    elif e==1:
        base(c,x,t,parchada(w,33),tablas(w,7,MA2,sem=17));c.pie(ventana(22,24),x+48,t+36)
        for X in(36,72):c.b(x+X-6,t,13,4,LAT);[c.p(x+X-5+i,t+1,HIE[1]) for i in(0,10)]        # latas que tapan las goteras
        c.pie(cajon_vacio(22),x+15,b-3);c.pie(cajon_vacio(22),x+15,b-15);c.pie(ollon(),x+15,b-28);c.pie(balon(),x+34,b-3);c.pie(balde(RA['tela']),x+50,b-3);c.pon(ampolleta(7),x+64,t)
    else:
        base(c,x,t,pared(w,72,RA['crema2'],RA['celeste'],26,'azulejo' if e==3 else ''),baldosas(w,7,RA['crema2'],RA['vino'],7) if e==3 else tablas(w,7,MA2,sem=17))
        c.pie(ventana(22,24,RA['vino'] if e==3 else MUR),x+48,t+36);c.pie(cocina_lena(),x+18,b-3);c.pie(meson(26),x+48,b-3);c.r(x+2,t+2,5,b-t-50,HIE[2]);c.r(x+2,t+2,1,b-t-50,HIE[3])
        if e==2:c.pie(tetera(),x+21,b-26);c.pon(ampolleta(7),x+64,t);c.pie(frasco(RA['vino'],5,7),x+42,b-30);c.pie(frasco(RA['mostaza'],5,9),x+49,b-30)
        else:
            c.pie(olla_grande(),x+21,b-26);c.pon(pantalla(RA['vino']),x+56,t)
            c.pon(repisa(22,[(1,frasco(RA['vino'],5,7)),(8,frasco(RA['mostaza'],5,9)),(15,frasco(HOJ,5,7))]),x+11,t+10)
            c.pie(tarro('cardenal'),x+42,b-28);c.pie(frasco(RA['menta'],5,8),x+55,b-30)
def p_bano(c,x,t,w,e):
    b=t+72;ce=RA['celeste']
    if e==0:
        base(c,x,t,pared_rota(w,ce,MUR,'azulejo',-.12,61),baldosas(w,7,MUR,RA['tierra'],7));manchas(c,x,t,w,65,38,(.5,.62,.6),.2,5)
        c.r(x+56,t,3,30,COB[1]);c.r(x+56,t,1,30,COB[3]);c.r(x+55,t+30,5,2,COB[2]);c.r(x+57,t+33,1,8,'#7fb4f0');c.r(x+30,t+44,20,3,COB[1]);c.r(x+30,t+44,20,1,COB[2])
        c.pie(tina_blanca(sucia=True).rotate(7,0,expand=True),x+20,b);c.pie(excusado(True),x+48,b-2);charco(c,x+60,b-2,22);c.pie(escombro(14,6,7),x+80,b-1);c.pie(planta_mala(),x+70,b-1);telarana(c,x,t+3,1,15);telarana(c,x+w-1,t+3,-1,11)
    elif e==1:
        base(c,x,t,parchada(w,44),baldosas(w,7,MUR,RA['piedra'],7))
        for y in(30,46):c.r(x,t+y,w-10,2,COB[2]);c.r(x,t+y,w-10,1,COB[4])
        for X in(14,44,76):c.r(x+X,t+30,2,36,COB[2]);c.r(x+X,t+30,1,36,COB[4]);c.r(x+X-1,t+29,4,4,COB[3]);c.r(x+X-1,t+45,4,4,COB[3])
        c.r(x+43,t+37,4,1,'#e8323c');c.r(x+44,t+36,2,3,'#e8323c');c.pie(balde(RA['tela']),x+16,b-3);c.pie(excusado(),x+60,b-3);c.pon(ampolleta(8),x+34,t)
        c.pie(obj(16,8,lambda k:(k.b(0,2,16,6,RA['ladrillo']),k.r(5,0,6,1,LAT[3]),k.r(5,0,1,2,LAT[3]),k.r(10,0,1,2,LAT[3]))),x+32,b-3)
    else:
        base(c,x,t,pared(w,72,ce,ce,1,'azulejo'),baldosas(w,7,ce,MUR,7));c.r(x,t+34,w,3,MUR[4]);c.r(x,t+36,w,1,ce[0]);[c.r(x+i,t+34,3,2,RA['tela'][2]) for i in range(1,w,8)]
        c.pie(tina_blanca(e==3),x+21,b-3);c.pie(excusado(),x+51,b-3)
        if e==2:c.pon(ampolleta(8),x+42,t);c.pon(obj(7,12,lambda k:(k.r(1,0,1,12,LAT[3]),k.r(1,0,5,2,LAT[4]),k.r(0,6,3,2,COB[3]))),x+6,b-34)
        else:
            c.pon(ducha_(),x+7,b-56);c.pon(cortina_bano(),x+26,t+6);c.pon(calefont(),x+46,t+6);c.pon(espuma(30,5,5,12),x+3,b-31);c.pon(pantalla(MUR),x+64,t)
def p_living(c,x,t,w):
    b=t+72;base(c,x,t,pared(w,72,RA['mostaza'],MA2,20,'rayas'),tablas(w,7,MAD,sem=9))
    c.pon(ventana(22,26,RA['vino']),x+38,t+9)
    c.b(x+4,t,5,24,HIE);c.r(x+3,t+8,7,2,HIE[3]);c.pie(lenera(),x+w-27,b-3);c.pie(estufa(),x+17,b-3);c.pon(alfombra(58,RA['vino'],4),x+36,b-4)
def escalera(c):
    """Del living a la sala de trofeos: sube hacia la izquierda y sale por un hoyo en el piso"""
    m=MAD
    c.r(286,F2-7,34,13,'#120c16');c.r(286,F2-7,34,1,OSC)
    a,b_=(330,F1-2),(293,F2-4)
    for dx,k in((0,1),(-13,0)):
        c.pol([(a[0]+dx,a[1]),(a[0]+dx-5,a[1]),(b_[0]+dx-5+13,b_[1]),(b_[0]+dx+13,b_[1])],OSC);c.pol([(a[0]+dx-1,a[1]),(a[0]+dx-4,a[1]),(b_[0]+dx-4+13,b_[1]),(b_[0]+dx-1+13,b_[1])],m[2 if k else 1])
    for i in range(10):
        y=F1-9-i*7.6;X=int(311-(i+.9)*2.45+1);y=int(y);c.r(X-1,y-1,19,5,OSC);c.r(X,y,17,1,m[4]);c.r(X,y+1,17,2,m[2])
    for X in range(288,322,8):c.r(X,F2-19,2,13,m[2]);c.r(X,F2-19,1,13,m[3])                      # baranda por detrás del hoyo
    c.r(286,F2-21,36,3,OSC);c.r(286,F2-20,36,1,m[4]);c.r(286,F2-19,36,1,m[2])
def techo(c,e):
    q=RA['teja'];yr=50;c.pol([(30,yr),(320,yr),(341,TOP2),(5,TOP2)],q[0]);v=MA2
    for j,y in enumerate(range(yr,TOP2-3,6)):
        a=30-(y-yr)*25/(TOP2-yr);b=320+(y-yr)*21/(TOP2-yr)
        for i,x in enumerate(range(int(a),int(b),7)):
            t=[2,3,2,1,3][(i*3+j*5)%5];w=min(7,int(b)-x);nueva=e==3 and x<100+j*2
            k=RA['ladrillo'] if nueva else q
            if nueva:t=[2,3,2,3,3][(i*3+j*5)%5]
            c.r(x,y,w,6,k[t]);c.r(x+1,y,2,5,k[min(4,t+1)]);c.r(x+w-1,y,1,6,q[0]);c.r(x,y+5,w,1,k[max(0,t-1)]);c.p(x+1,y+5,k[4])
            if not nueva and (i*7+j*3)%11==0 and x>104:c.r(x+1,y+4,4,1,HOJ[2]);c.p(x+2,y+3,HOJ[3])
    if e<3:   # hoyo del techo: se ven las vigas y la noche
        yy,xx=np.mgrid[0:H,0:W];n=ruido(W,H,3,12);m=(((xx-62)/42.)**2+((yy-66)/17.)**2+n*.55<1)&(yy>yr)&(yy<TOP2-3)
        A=np.array(c.im);A[m]=np.array(cielo(W,H,150,4).im)[m];ed=N.binary_dilation(m,iterations=2)&~m&(yy>=yr)&(yy<TOP2-3);A[ed]=h(q[0]);c.im=Image.fromarray(A);c.d=ImageDraw.Draw(c.im)
        for x in range(26,106,14):
            y1=TOP2-4;c.l(x,yr+3,x-int((190-x)*.05),y1,v[0],4);c.l(x,yr+3,x-int((190-x)*.05),y1,v[2],2)
        c.l(22,yr+11,104,yr+14,v[1],2);c.l(22,yr+10,104,yr+13,v[3]);c.l(16,yr+22,104,yr+23,v[1],2);c.l(16,yr+21,104,yr+22,v[3])
        if e:
            t_=RA['tela'];P=[(26,yr+3),(100,yr+1),(107,TOP2-5),(17,TOP2-4)];c.pol(P,t_[1]);c.pol([(28,yr+4),(98,yr+2),(100,yr+14),(24,yr+17)],t_[2])
            for i in range(5):c.l(34+i*15,yr+4,28+i*18,TOP2-6,t_[3 if i%2 else 1])
            c.l(26,yr+3,100,yr+1,t_[4])
            for X,Y in((26,yr+2),(62,yr+1),(97,yr),(18,TOP2-8),(104,TOP2-9),(60,TOP2-8)):c.b(X,Y,5,4,RA['piedra'])
    for x in range(28,322,8):
        if e==3 or x<24 or x>100 or x<34:c.b(x,yr-3,8,4,RA['ladrillo'] if e==3 and x<100 else q)
    if e==3:
        c.b(56,yr+7,24,16,MAD);c.r(58,yr+9,20,12,'#3a5a9c');c.r(58,yr+9,20,2,'#8fb4f0');c.l(62,yr+20,70,yr+10,'#6f94d8');c.r(67,yr+9,2,12,MAD[2])
    c.r(5,TOP2-3,336,3,MAD[2]);c.r(5,TOP2-3,336,1,MAD[4]);c.r(5,TOP2,336,1,OSC)
    c.b(200,yr-15,6,20,HIE);c.b(197,yr-18,12,4,HIE)                          # cañón de la estufa
    c.r(150,yr-19,1,17,OSC);c.r(143,yr-18,15,1,'#74809a');c.r(145,yr-14,11,1,'#74809a');c.r(147,yr-10,7,1,'#74809a')
def patio(c,e,P):
    x0,y0,gy=PX,170,223;x1=W
    if e<2:reja_vieja(c,x0,x1,y0+8,gy+1,e==0,5)
    else:
        muro_pandereta(c,x0,x1,y0,gy);z=C(x1-x0,gy-y0);z.pon(c.im.crop((x0,y0,x1,gy)),0,0);c.pon(moteado(z.im,RA['cemento'],.10,5),x0,y0);pinta(c,ruido(143,16,3,8)>.2,x0,gy-16,HOJ[0])
    # suelo del patio, con algo de fondo
    n=x1-x0;s=C(n,20);q=RA['tierra'];s.r(0,0,n,20,q[2]);r=ruido(n,20,(1.6,6),5);pinta(s,r>.2,0,0,q[3]);pinta(s,r<-.35,0,0,q[1]);c.pon(s.im,x0,gy)
    if e==0:
        pasto(c,x0,x1,gy+3,17,2);c.pie(obj(22,38,lambda k:(k.b(0,0,22,38,LAT),k.r(1,12,20,1,LAT[0]),k.r(17,5,2,5,LAT[1]),k.r(17,15,2,7,LAT[1]),*[k.r(a,b,3,4,'#a8643c') for a,b in((2,30),(8,33),(4,18),(12,7))])).rotate(-8,0,expand=True),x0+34,gy+8)
        c.pie(rueda(9),x0+76,gy+8);c.pie(rueda(7),x0+72,gy-7);c.pie(tina_blanca(sucia=True).rotate(-5,0,expand=True),x0+110,gy+9);pasto(c,x0,x1,gy+9,13,7);pasto(c,x0,x1,gy+18,17,11);pasto(c,x0+4,x0+26,gy+19,27,4);pasto(c,x1-34,x1,gy+19,30,6);pasto(c,x0+50,x0+70,gy+19,22,9)
        c.pie(planta_mala(1,24),x0+92,gy+17);c.pie(planta_mala(1,24),x0+16,gy+17)
    elif e==1:
        pasto(c,x0,x1,gy+2,4,3);c.pie(carretilla(),x0+30,gy+11);pasto(c,x0,x1,gy+19,4,8)
        for k,(X,Y,hh) in enumerate(((x1-40,gy+9,9),(x1-16,gy+9,9),(x1-28,gy+5,15),(x1-33,gy+10,10),(x1-22,gy+11,9))):pasto(c,X-9,X+9,Y,hh,20+k)
        c.l(x1-46,gy+8,x1-20,gy-20,PINO[2],2);c.l(x1-46,gy+7,x1-20,gy-21,PINO[4]);[c.r(x1-22+i*2,gy-24+i//2,1,6,LAT[3]) for i in range(5)]
        for i in range(12):X=x0+6+(i*37)%134;c.r(X,gy+7+(i*5)%10,3,1,HOJ[2])
    else:
        for i in range(9):X=x0+2+i*16;Y=gy+7+(i%2)*2;c.e(X,Y,X+12,Y+4,RA['piedra'][1]);c.e(X,Y-1,X+12,Y+3,RA['piedra'][3 if i%3 else 2]);c.r(X+3,Y-1,5,1,RA['piedra'][4])
        pasto(c,x0,x1,gy+2,5,3);pasto(c,x0,x1,gy+19,5,8)
        for X in(x0+64,):c.b(X,174,3,gy-172,MA2)
        c.b(x0+1,173,66,3,MA2);c.pon(parron(68),x0-1,161)
        if e==3:
            c.pon(obj(5,8,lambda k:(k.r(2,0,1,2,HIE[0]),k.r(0,2,5,5,'#ffc85a'),k.r(1,3,3,3,'#fffbe0'))),x0+31,174)
            for X in range(x0+72,x1-34,9):
                c.r(X,gy-7,1,7,HOJ[2]);c.r(X-1,gy-10,3,3,['#e8323c','#ffc85a','#ff83ad'][X//9%3]);c.p(X,gy-9,'#fff6d8')
            c.pie(casita(),x1-19,gy+3)
def guirnalda(c,P):
    for x in range(PX+66,W):
        t=(x-PX-66)/(W-PX-66);c.p(x,int(163+4*6*t*(1-t)),'#2a2030')
    for k in range(6):
        t=(k+.5)/6;X=PX+66+(W-PX-66)*t;Y=int(163+4*6*t*(1-t));c.pon(sello(['.k.','yyy','yWy','yyy'],dict(k='#2e3344',y=['#ffc85a','#ff8a5a','#8ce0ff'][k%3],W='#fffbe0')),X-1,Y+1);P.append((X,Y+3,k%3))
def tierra(w,hh,sem=3):
    c=C(w,hh);q=RA['tierra'];c.r(0,0,w,hh,q[2]);m=ruido(w,hh,4,sem);pinta(c,m>.25,0,0,q[1]);pinta(c,m<-.35,0,0,q[3]);c.r(0,0,w,1,q[0]);rr=np.random.default_rng(sem)
    for _ in range(w//9):
        x,y=int(rr.integers(2,w-8)),int(rr.integers(8,hh-3));c.r(x,y,4,2,RA['piedra'][2]);c.r(x+1,y,2,1,RA['piedra'][3]);c.r(x,y+2,4,1,q[0])
    for x,y in((62,14),(216,20),(300,12),(410,18)):c.pon(borde(sello(['ww.....ww','.wwwwwww.','ww.....ww'],dict(w='#d8cfc8')),q[0]),x,y)
    return c.im

# ---------- luz ----------
def luces(L,E,G):
    r=lambda n:L.mascara(rec(n));CO=(1,.80,.52)
    AMB={0:(.44,.52,.82),1:(.50,.50,.66),2:(.54,.50,.58),3:(.60,.53,.54)}
    for n in PIEZA:x,t,w,hh=rec(n);L.zona(x,t,w,hh,AMB[3 if n=='living' else E[n]])
    def foco(n,dx,dy,rad,col,f,halo=16):
        x,t,_,_=rec(n);L.foco(x+dx,t+dy,rad,col,f,r(n))
        if halo:L.halo(x+dx,t+dy,halo,col if col[1]<.7 else CAL,.32)
    def luna(n,dx,ab=.5,f=.95,dy=-22):x,t,w,_=rec(n);L.cono(x+dx,t+dy,math.pi/2,ab,125,(.55,.72,1.),f,r(n))
    e=E['trofeos']
    if e==0:luna('trofeos',100,.42,.8);luna('trofeos',40,.3,.5)
    if e==1:foco('trofeos',65,15,84,CO,.72)
    if e==2:foco('trofeos',65,9,100,CO,.86)
    if e==3:
        for X in(30,66,102):foco('trofeos',X,10,48,CO,.62,0);L.halo(rec('trofeos')[0]+X,TOP2+5,9,CAL,.4)
        foco('trofeos',37,50,34,(1,.86,.6),.42,0)
    e=E['dormitorio']
    if e==0:x,t,_,_=rec('dormitorio');L.cono(x+48,t+16,math.pi/2+.25,.7,72,(.55,.72,1.),1.0,r('dormitorio'));luna('dormitorio',48,.4,.4)
    if e==1:foco('dormitorio',50,51,58,CAL,.85,14)
    if e==2:foco('dormitorio',42,45,70,CAL,.92,16)
    if e==3:foco('dormitorio',74,12,84,CO,.8);foco('dormitorio',42,62,36,(1,.46,.16),.7,14)
    e=E['taller']
    if e==0:luna('taller',52,.62,1.05,-26)
    if e==1:foco('taller',50,64,56,CAL,.95,14)
    if e==2:foco('taller',45,17,80,CO,.85)
    if e==3:foco('taller',45,13,92,CO,.98)
    e=E['cocina']
    if e==0:x,t,_,_=rec('cocina');L.cono(x+48,t+20,math.pi/2-.2,.7,70,(.55,.72,1.),.95,r('cocina'))
    if e==1:foco('cocina',67,13,82,CO,.8)
    if e==2:foco('cocina',67,13,84,CO,.8);foco('cocina',9,41,34,(1,.46,.16),.8,12)
    if e==3:foco('cocina',63,12,92,CO,.98);foco('cocina',9,41,38,(1,.46,.16),.9,14)
    e=E['bano']
    if e==0:luna('bano',58,.5,.9)
    if e==1:foco('bano',37,14,80,CO,.8)
    if e==2:foco('bano',45,14,86,(1,.88,.68),.82)
    if e==3:foco('bano',71,12,92,(1,.86,.64),1.);foco('bano',20,40,40,(1,.8,.6),.4,0);foco('bano',52,21,14,(.4,.6,1.),.4,6)
    foco('living',48,8,86,CAL,.62,0);foco('living',15,59,72,(1,.46,.16),1.05,20);foco('living',96,30,60,CAL,.5,0)
    # patio: farol del poste, y guirnalda en la última etapa
    e=E['patio'];pat=L.mascara((PX,100,W-PX,150));L.foco(472,134,128,(1,.78,.48),.95 if e<3 else .8,pat);L.halo(472,126,18,CAL,.5)
    L.foco(PX,216,46,CAL,.5,pat)                                                               # lo que sale por la puerta
    for x,y,k in G:c={0:CAL,1:(1,.5,.3),2:(.4,.75,1)}[k];L.foco(x,y+10,66,c,.5,pat);L.halo(x,y,11,c,.55)
    if e==3:L.foco(PX+34,186,58,CAL,.62,pat);L.halo(PX+34,178,10,CAL,.5)
    L.foco(230,F1+2,200,CAL,.30,L.mascara((0,F1,W,40)),30)
    for n in PIEZA:
        x0,t,w,_=rec(n)
        for d,k in((2,.74),(5,.88),(9,.95)):L.L[t:t+d,x0:x0+w]*=k;L.L[t:t+72,x0:x0+d//2+1]*=k;L.L[t:t+72,x0+w-d//2-1:x0+w]*=k

def escena(E):
    """E = etapa de cada pieza. Devuelve la imagen 480x270 con la luz puesta"""
    c=cielo(W,H,170);n=np.array(c.im);l=C(30,30);l.e(4,4,25,25,'#ffe9b8');l.e(4,4,22,22,'#fff6dc');l.e(9,9,13,13,'#ead09a');l.e(16,15,20,19,'#ead09a');l.e(15,7,17,9,'#ead09a')
    c.pon(l.im,398,22);nb=ruido(140,40,(3,14),9)-np.clip(np.hypot((np.mgrid[0:40,0:140][1]-72)/70.,(np.mgrid[0:40,0:140][0]-20)/20.)-.35,0,1)*.9;a=np.array(c.im);m=np.zeros((H,W),bool);m[18:58,340:480]=nb>.12;a[m]=h('#1a2349');m[:]=0;m[18:58,340:480]=(nb>.12)&(nb<.2);a[m]=h('#3d4a80');c.im=Image.fromarray(a);c.d=ImageDraw.Draw(c.im)
    cordillera(c,120,56,8);barrio(c,140,2,0,W,.5);L=Luz(W,H,(.52,.58,.88));G=[]
    L.halo(412,36,34,(.75,.8,1.),.35)
    for k,(ya,yb) in enumerate(((112,96),(114,102),(118,108))):
        for x in range(330,W):
            t=(x-338)/(472-338);y=ya+(112-ya)*t+4*(5+k*2)*t*(1-t) if t<=1 else 112+(x-472)*.3+k;c.p(x,y,'#070918')
    techo(c,E['taller']);c.r(6,TOP2,331,F1-TOP2,OSC)
    c.pie(farol_calle(116),472,F1-5);patio(c,E['patio'],G)
    if E['patio']==3:guirnalda(c,G)
    F=dict(trofeos=p_trofeos,dormitorio=p_dormitorio,taller=p_taller,cocina=p_cocina,bano=p_bano)
    for k,f in F.items():x,t,w,_=rec(k);f(c,x,t,w,E[k])
    x,t,w,_=rec('living');p_living(c,x,t,w)
    for X,Y,q in((201,TOP2,HIE),):c.b(X,Y,5,66,q);c.r(X-1,Y+30,7,2,q[3]);c.r(X-1,TOP2+64,7,3,q[2])     # el cañón cruza la sala de trofeos
    # muros, puertas y losa
    for X in(5,98,191,332):
        c.r(X,TOP2,5,F1-TOP2,OSC);q=ADO if X in(5,98) else MUR;c.r(X+1,TOP2,3,F1-TOP2,q[2]);c.r(X+1,TOP2,1,F1-TOP2,q[3])
        for y in range(TOP2,F1,7):c.r(X+1,y,3,1,q[1])
    for X,bb in((98,F2),(98,F1),(191,F2),(191,F1),(332,F1)):
        c.r(X,bb-46,5,46,'#2a1a1c');c.r(X,bb-48,5,3,MAD[3]);c.r(X,bb-48,5,1,MAD[4]);c.r(X,bb-3,5,3,MAD[1]);c.r(X,bb-3,5,1,MAD[3])
    c.r(5,F2,332,6,OSC);c.r(5,F2+1,332,4,MAD[2]);c.r(5,F2+1,332,1,MAD[3])
    for x in range(14,332,13):c.r(x,F2+2,5,3,MAD[1]);c.r(x+1,F2+2,3,2,PINO[2])
    escalera(c)
    c.pon(tierra(W,H-F1-9),0,F1+9);c.r(0,F1,PX,9,RA['tierra'][1]);c.b(2,F1,PX+2,7,RA['piedra'])
    for x in range(2,PX+4,14):c.r(x,F1,1,7,RA['piedra'][0])
    c.r(PX+4,F1+10,W-PX-4,2,HOJ[1]);[c.r(x,F1+9-(x*7%3),1,3+(x*7%3),HOJ[2+(x%5==0)]) for x in range(PX+4,W,3)]
    luces(L,E,G);return L.aplica(c.im)
if __name__=='__main__':
    import sys
    a=[int(v) for v in sys.argv[1]] if len(sys.argv)>1 else [0]*6;im=escena(dict(zip(ORDEN,a)));im.resize((W*3,H*3),0).save(sys.argv[2] if len(sys.argv)>2 else 'casa.png')
