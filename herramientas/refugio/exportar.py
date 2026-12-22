# Crea src/refugio_dibujos.js: la casona del refugio (fondo y cada pieza en cada etapa) y las razas echadas.
# Uso: python3 exportar.py   Las imágenes van adentro del .js como datos, para que se vean con doble clic (file://).
# Después de agregar una raza jugable en herramientas/personajes, súmala a JUGABLES (perros.py) y vuelve a correrlo.
import base64,io,json,os
from PIL import Image
import casa,perros
def dato(im,n):
    b=io.BytesIO();q=im.convert('RGBA') if im.mode=='RGBA' else im
    q=im.quantize(n,method=2 if im.mode=='RGBA' else 0,kmeans=0 if im.mode=='RGBA' else 3,dither=0)
    q.save(b,'PNG',optimize=True);return base64.b64encode(b.getvalue()).decode()
RECORTES={n:casa.rec(n) for n in casa.ORDEN if n!='patio'};RECORTES['patio']=(casa.PX,100,casa.W-casa.PX,150)
TECHO=(0,44,132,38)
corta=lambda im,r:im.crop((r[0],r[1],r[0]+r[2],r[1]+r[3]))
sal={};pos={k:list(v) for k,v in RECORTES.items()};pos['techo']=list(TECHO)
for e in range(4):
    im=casa.escena({k:e for k in casa.ORDEN})
    if e==0:sal['casa']=dato(im,256)
    else:
        for k,r in RECORTES.items():sal['%s_%d'%(k,e)]=dato(corta(im,r),128)
        if e!=2:sal['techo_%d'%e]=dato(corta(im,TECHO),64)   # la etapa 2 deja el techo con la lona de la 1
razas={}
CLAVE={'grandanes':'gran_danes'}
for k in perros.JUGABLES:
    o=Image.new('RGBA',(96,48))
    for f,q in enumerate(perros.cuadros(k)):o.paste(Image.fromarray(q),(f*48,0))
    razas['raza_'+CLAVE.get(k,k)]=dato(o,64)
ruta=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','src','refugio_dibujos.js')
with open(ruta,'w',encoding='utf-8') as f:
    f.write('// La casona del refugio en imágenes (PNG en base64). Generado por herramientas/refugio/exportar.py: no se edita a mano.\n')
    f.write('// REFUGIO_RECORTES: dónde va cada pieza sobre "casa", en píxeles de dibujo [x, y, ancho, alto] (1 = 2 de pantalla).\n')
    f.write('const REFUGIO_RECORTES = '+json.dumps(pos)+';\n')
    for n,d in(('REFUGIO_DIBUJOS',sal),('REFUGIO_ECHADOS',razas)):f.write('const '+n+' = {\n'+',\n'.join("  %s: '%s'"%(k,v) for k,v in d.items())+'\n};\n')
print(os.path.getsize(ruta)//1024,'KB',{k:len(v)//1024 for k,v in list(sal.items())+list(razas.items())})
