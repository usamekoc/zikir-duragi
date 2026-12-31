import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from durus import *
FPS=20
GEC=dict(tekbir=(['dur','tekbir'],[1.1]),bagla=(['tekbir','kiyam'],[1.1]),elkaldir=(['kiyam','tekbir'],[1.0]),salin=(['tekbir','dur'],[1.0]),ruku=(['kiyam','ruku'],[1.5]),kavme=(['ruku','dur'],[1.4]),secde=(['dur','diz','secde'],[1.3,1.1]),celse=(['secde','otur'],[1.4]),secde2=(['otur','secde'],[1.3]),kalk=(['secde','diz','kiyam'],[1.1,1.4]),sag=(['otur','sag'],[1.0]),sol=(['sag','otur','sol'],[.7,.8]),druku=(['dur','ruku'],[1.5]),kiyamdan=(['kiyam','dur'],[.9]),kalkotur=(['otur','diz','kiyam'],[1.0,1.4]))
DURAN=['dur','kiyam','ruku','secde','otur','sag','sol']
def kaydet(s,f):
    f(s);return dict(b={p.name:p.matrix_basis.decompose() for p in s.pb},ay={y:s.p(f'{y} Foot') for y in'LR'},dz={y:s.p(f'{y} Calf') for y in'LR'},to={y:(s.p(f'{y} Toe0')-s.p(f'{y} Foot')).normalized() for y in'LR'})
yum=lambda t:t*t*t*(t*(6*t-15)+10)
def ara(s,a,b,t):
    for p in s.pb:
        (l1,q1,s1),(l2,q2,s2)=a['b'][p.name],b['b'][p.name];p.matrix_basis=M.LocRotScale(l1.lerp(l2,t),q1.slerp(q2,t) if q1.dot(q2)>=0 else q1.slerp(-q2,t),s1)
    s.up()
    for y in'LR':
        k=a['ay'][y].lerp(b['ay'][y],t);d=a['dz'][y].lerp(b['dz'][y],t);h=s.p(f'{y} Thigh');o=(h+k)/2
        s.ik(f'{y} Thigh',f'{y} Calf',f'{y} Foot',k,h+(d-o)*20);s.yonelt(f'{y} Foot',f'{y} Toe0',s.p(f'{y} Foot')+a['to'][y].lerp(b['to'][y],t))
def nefes(s,t,agiz=True):
    """t: 0..1 döngü; nefes, dudak, göz kırpma"""
    s.ek('Spine2',(1,0,0),-.7*math.sin(2*math.pi*t));
    if agiz:
        a=max(0,math.sin(2*math.pi*t*4)*.6+math.sin(2*math.pi*t*7+1)*.5)*5.5
        x=(s.p('REye')-s.p('LEye')).normalized();s.don('MJaw',Q(x,math.radians(-a*s.cy)))
        if abs(t-.5)<.035:
            for y in('REyeBlinkTop','LEyeBlinkTop'):s.don(y,Q(x,math.radians(-28*s.cy)))
Kisi.cy=1
def hazir(k,gen,orn,cenaze=False):
    bpy.ops.wm.read_factory_settings(use_empty=True);S,mat=sahne(gen,gen,orn);oda(mat);(tabut(mat) if cenaze else seccade(S,mat))
    s=Kisi(*(('Male_Adult_15','m204') if k=='e' else ('Female_Adult_06','f202')));corap(s,(.16,.17,.19));P={n:kaydet(s,f) for n,f in (E_ if k=='e' else K).items()};kamera((-4.3,-2.75,1.45),(.02,-.50,.86),76);return s,P
def kareler(ad):
    if ad in GEC:
        d,z=GEC[ad];o=[]
        for i,sn in enumerate(z):
            n=round(sn*FPS);o+=[(d[i],d[i+1],(j/n),None) for j in range(n)]
        n=len(o);tek=len(z)==1
        return [(a,b,yum(t) if tek else (t*t*(3-2*t)*.55+t*.45),None) for a,b,t,_ in o]+[(d[-2],d[-1],1.0,None)]
    p=ad.split('_')[-1];p={'sag2':'asag','sol2':'asol'}.get(p,p);return [(p,p,0,j/50) for j in range(50)]
if __name__=='__main__':
    k,ad,gen,orn=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);atla=int(sys.argv[5]) if len(sys.argv)>5 else 1
    if ad=='resim':
        os.makedirs('/tmp/k',exist_ok=True);s,P=hazir(k,gen,orn)
        Y=dict(dur=((-3.3,-2.4,1.35),(0,-.12,.86),62),ruku=((-3.6,-1.5,1.1),(0,-.18,.62),68),secde=((-3.4,-1.9,1.0),(0,-.42,.34),68),otur=((-3.1,-2.3,1.05),(0,-.33,.47),74),sag=((-2.2,-3.2,1.05),(0,-.33,.50),74),sol=((2.2,-3.2,1.05),(0,-.33,.50),74))
        for d in('dur','tekbir','kiyam','ruku','secde','otur','sag','sol'):ara(s,P[d],P[d],0);kamera(*Y.get(d,Y['dur']));cek(f'/tmp/k/{k}_{d}.png')
        s,P=hazir(k,gen,orn,True);ara(s,P['kiyam'],P['kiyam'],0);kamera((-3.6,2.6,1.75),(0,-.75,.78),58);cek(f'/tmp/k/{k}_cenaze.png');sys.exit()
    CN=ad.startswith('c_')
    if CN:
        GEC.update(c_tekbir=(['dur','tekbir'],[1.1]),c_bagla=(['tekbir','kiyam'],[1.1]),c_sag=(['kiyam','asag'],[1.0]),c_sol=(['asag','kiyam','asol'],[.7,.8]))
    s,P=hazir(k,gen,orn,CN)
    if CN:
        f=E_ if k=='e' else K
        def sel(y):
            def g(x):f['kiyam'](x);x.ek('Head',(1,0,0),-14);x.ek('Neck',(0,0,1),-y*26);x.ek('Head',(0,0,1),-y*42)
            return g
        P['asag']=kaydet(s,sel(1));P['asol']=kaydet(s,sel(-1));kamera((-3.9,2.3,1.75),(0,-.72,.80),60)
    for a_ in ad.split(','):
        os.makedirs(f'/tmp/k/{k}_{a_}',exist_ok=True);L=kareler(a_)
        for i,(a,b,t,n) in enumerate(L):
            if i%atla and i!=len(L)-1:continue
            ara(s,P[a],P[b],t)
            if n is not None:nefes(s,n)
            if a_[0]=='y' and i==0:
                h=s.p('Head');kamera((h.x-1.45,h.y-1.65,h.z+.02),(h.x,h.y-.08,h.z-.17),58)
            cek(f'/tmp/k/{k}_{a_}/{i:03}.png')
