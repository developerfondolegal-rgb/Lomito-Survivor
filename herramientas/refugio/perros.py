# Las razas jugables echadas (48x48, 2 cuadros: respira), para el refugio. Sale de los mismos datos de herramientas/personajes.
import os,sys
import numpy as np
from PIL import Image
AQUI=os.environ.get('PERSONAJES') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','personajes')
sys.path.insert(0,AQUI)
import rig,razas
JUGABLES=[k for k in('quiltro','pitbull','galgo','beagle','chowchow','grandanes','sharpei') if k in razas.B]
def echado(b,f=0):
    b=dict(b);cx,cy=b['cad'];px,py=b['pecho'];hx,hy=b['cab'];b['n']=56;S=56-2.6
    b['cad']=(cx,S-b['rc']*.9);b['pecho']=(px,S-b['rp']*.86);b['cab']=(hx+1.6,S-b['rh']*1.02+(f*.9));b['lomo']=[(.5,-.2-f*.7,(b['rc']+b['rp'])*.47)]
    b['cola']=[(-i*3.0,1.8+min(i,1)*1.0,r) for i,(x,y,r) in enumerate(b['cola'])]
    b.update(angulo=.3,parp=1,boca=0,calcetin=1.2);b.pop('panza',None);return b
def cuadros(k):
    # se dibuja en 56 y se recorta: así no se sale nada por abajo
    rig.lienzo(56);return [rig.sombra(rig.perro(echado(razas.B[k],f),'idle',3),54)[8:56,:48] for f in(0,1)]
if __name__=='__main__':
    o=Image.new('RGBA',(96*len(JUGABLES),96),(150,100,60,255))
    for i,k in enumerate(JUGABLES):
        for f,q in enumerate(cuadros(k)):q=Image.fromarray(q);o.alpha_composite(q,(i*48,f*48))
    o.crop((0,0,48*len(JUGABLES),96)).resize((48*4*len(JUGABLES),384),0).save(sys.argv[1])
